import { createId } from '../../stores/storage';
import type {
  AgentMessage,
  ProviderAdapter,
  ProviderDebugExchange,
  ProviderStreamCallbacks,
  ProviderTurnRequest,
  ProviderTurnResult
} from '../../types/ai';
import { redactHeaders, sanitizeForTrace } from '../../utils/traceSanitizer';
import { parseSseStream } from '../sseParser';

const ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages';

export function buildAnthropicMessages(messages: AgentMessage[]): unknown[] {
  const out: Array<{ role: 'user' | 'assistant'; content: unknown[] }> = [];

  const pushBlock = (role: 'user' | 'assistant', block: unknown) => {
    const last = out[out.length - 1];
    if (last && last.role === role) {
      last.content.push(block);
    } else {
      out.push({ role, content: [block] });
    }
  };

  for (const m of messages) {
    if (m.role === 'user') {
      if (m.images?.length) {
        for (const img of m.images) {
          pushBlock('user', {
            type: 'image',
            source: {
              type: 'base64',
              media_type: img.mimeType,
              data: img.base64Data
            }
          });
        }
      }
      pushBlock('user', { type: 'text', text: m.content });
    } else if (m.role === 'assistant') {
      if (m.rawAnthropicBlocks && m.rawAnthropicBlocks.length > 0) {
        for (const blk of m.rawAnthropicBlocks) {
          pushBlock('assistant', blk);
        }
      } else {
        if (m.content) {
          pushBlock('assistant', { type: 'text', text: m.content });
        }
        if (m.toolCalls?.length) {
          for (const tc of m.toolCalls) {
            pushBlock('assistant', {
              type: 'tool_use',
              id: tc.id,
              name: tc.name,
              input: tc.arguments
            });
          }
        }
      }
    } else if (m.role === 'tool') {
      pushBlock('user', {
        type: 'tool_result',
        tool_use_id: m.toolCallId || '',
        content: m.content
      });
    }
  }

  return out;
}

export const anthropicProvider: ProviderAdapter = {
  id: 'anthropic',

  async runTurn(
    request: ProviderTurnRequest,
    callbacks: ProviderStreamCallbacks,
    signal?: AbortSignal
  ): Promise<ProviderTurnResult> {
    if (!request.apiKey) {
      throw new Error('Anthropic API key is missing. Add your key in AI Provider Settings.');
    }

    const supportsExtendedThinking = /claude-(?:sonnet-4|opus-4|3-7-sonnet)/i.test(request.model);
    const enableThinking = supportsExtendedThinking && request.thinkingLevel === 'high';
    const thinkingBudget = 4096;
    const maxTokens = enableThinking
      ? Math.max(request.maxOutputTokens ?? 16384, thinkingBudget + 4096)
      : Math.max(request.maxOutputTokens ?? 8192, 4096);

    const body: Record<string, unknown> = {
      model: request.model,
      max_tokens: maxTokens,
      stream: true,
      system: request.systemPrompt,
      messages: buildAnthropicMessages(request.messages),
      ...(request.tools.length > 0
        ? {
            tools: request.tools.map((t) => ({
              name: t.name,
              description: t.description,
              input_schema: t.parameters
            }))
          }
        : {})
    };
    if (enableThinking) {
      body.thinking = { type: 'enabled', budget_tokens: thinkingBudget };
    }

    const startedAt = performance.now();
    const reqHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
      'x-api-key': request.apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true'
    };
    const sanitizedReqBody = sanitizeForTrace(body);
    const redactedHeaders = redactHeaders(reqHeaders);

    const res = await fetch(ANTHROPIC_URL, {
      method: 'POST',
      headers: reqHeaders,
      body: JSON.stringify(body),
      signal
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(
        `Anthropic API error (${res.status}): ${errText.slice(0, 280) || res.statusText}`
      );
    }

    if (!res.body) {
      const json = (await res.json()) as {
        stop_reason?: string;
        content?: Array<{
          type: string;
          text?: string;
          thinking?: string;
          id?: string;
          name?: string;
          input?: Record<string, unknown>;
        }>;
      };
      let text = '';
      let thinkingText = '';
      const toolCalls: Array<{ id: string; name: string; arguments: Record<string, unknown> }> = [];
      for (const blk of json.content ?? []) {
        if (blk.type === 'thinking' && blk.thinking) {
          thinkingText += (thinkingText ? '\n' : '') + blk.thinking;
          callbacks.onThinkingDelta?.(blk.thinking);
        } else if (blk.type === 'text' && blk.text) {
          text += blk.text;
          callbacks.onTextDelta?.(blk.text);
        } else if (blk.type === 'tool_use' && blk.name) {
          toolCalls.push({
            id: blk.id || createId('atc'),
            name: blk.name,
            arguments: blk.input ?? {}
          });
        }
      }
      const debugExchange: ProviderDebugExchange = {
        endpoint: ANTHROPIC_URL,
        method: 'POST',
        headers: redactedHeaders,
        requestBody: sanitizedReqBody,
        httpStatus: res.status,
        durationMs: Math.round(performance.now() - startedAt),
        stopReason: json.stop_reason,
        thinkingText: thinkingText || undefined,
        responsePayload: sanitizeForTrace(json)
      };
      return { text, toolCalls, thinkingText: thinkingText || undefined, debugExchange };
    }

    let text = '';
    let thinkingText = '';
    const activeToolBlocks = new Map<number, { id: string; name: string; jsonRaw: string }>();
    const activeThinkingBlocks = new Map<number, { thinking: string; signature: string }>();
    const rawBlocks: unknown[] = [];
    const finalizedCalls: Array<{ id: string; name: string; arguments: Record<string, unknown> }> = [];
    let stopReason = '';
    let malformedToolCallCount = 0;

    for await (const sse of parseSseStream(res.body, signal)) {
      if (!sse.data || sse.data === '[DONE]') continue;
      let evt: Record<string, unknown>;
      try {
        evt = JSON.parse(sse.data) as Record<string, unknown>;
      } catch {
        continue;
      }

      const type = String(evt.type ?? sse.event ?? '');
      const idx = typeof evt.index === 'number' ? evt.index : 0;

      if (type === 'content_block_start') {
        const blk = evt.content_block as Record<string, unknown> | undefined;
        if (blk?.type === 'tool_use') {
          activeToolBlocks.set(idx, {
            id: typeof blk.id === 'string' ? blk.id : createId('atc'),
            name: String(blk.name ?? ''),
            jsonRaw: ''
          });
        } else if (blk?.type === 'thinking') {
          activeThinkingBlocks.set(idx, {
            thinking: typeof blk.thinking === 'string' ? blk.thinking : '',
            signature: typeof blk.signature === 'string' ? blk.signature : ''
          });
        }
      } else if (type === 'content_block_delta') {
        const delta = evt.delta as Record<string, unknown> | undefined;
        if (delta?.type === 'text_delta' && typeof delta.text === 'string') {
          text += delta.text;
          callbacks.onTextDelta?.(delta.text);
        } else if (delta?.type === 'input_json_delta' && typeof delta.partial_json === 'string') {
          const entry = activeToolBlocks.get(idx);
          if (entry) entry.jsonRaw += delta.partial_json;
        } else if (delta?.type === 'thinking_delta' && typeof delta.thinking === 'string') {
          const entry = activeThinkingBlocks.get(idx);
          if (entry) entry.thinking += delta.thinking;
          thinkingText += delta.thinking;
          callbacks.onThinkingDelta?.(delta.thinking);
        } else if (delta?.type === 'signature_delta' && typeof delta.signature === 'string') {
          const entry = activeThinkingBlocks.get(idx);
          if (entry) entry.signature += delta.signature;
        }
      } else if (type === 'content_block_stop') {
        const thinkEntry = activeThinkingBlocks.get(idx);
        if (thinkEntry) {
          rawBlocks.push({
            type: 'thinking',
            thinking: thinkEntry.thinking,
            ...(thinkEntry.signature ? { signature: thinkEntry.signature } : {})
          });
          activeThinkingBlocks.delete(idx);
        }
        const entry = activeToolBlocks.get(idx);
        if (entry) {
          let args: Record<string, unknown> = {};
          if (entry.jsonRaw.trim()) {
            try {
              args = JSON.parse(entry.jsonRaw) as Record<string, unknown>;
            } catch {
              malformedToolCallCount++;
              args = {};
            }
          }
          finalizedCalls.push({ id: entry.id, name: entry.name, arguments: args });
          rawBlocks.push({ type: 'tool_use', id: entry.id, name: entry.name, input: args });
          activeToolBlocks.delete(idx);
        }
      } else if (type === 'message_delta') {
        const delta = evt.delta as { stop_reason?: string } | undefined;
        if (typeof delta?.stop_reason === 'string') {
          stopReason = delta.stop_reason;
        }
      }
    }

    for (const entry of activeToolBlocks.values()) {
      let args: Record<string, unknown> = {};
      if (entry.jsonRaw.trim()) {
        try {
          args = JSON.parse(entry.jsonRaw) as Record<string, unknown>;
        } catch {
          malformedToolCallCount++;
          args = {};
        }
      }
      finalizedCalls.push({ id: entry.id, name: entry.name, arguments: args });
      rawBlocks.push({ type: 'tool_use', id: entry.id, name: entry.name, input: args });
    }

    if (text) {
      // Preserve text alongside thinking/tool blocks if present
      rawBlocks.push({ type: 'text', text });
    }

    const truncated = stopReason === 'max_tokens' || malformedToolCallCount > 0;
    const debugExchange: ProviderDebugExchange = {
      endpoint: ANTHROPIC_URL,
      method: 'POST',
      headers: redactedHeaders,
      requestBody: sanitizedReqBody,
      httpStatus: res.status,
      durationMs: Math.round(performance.now() - startedAt),
      stopReason: stopReason || undefined,
      truncated: truncated || undefined,
      malformedToolCallCount: malformedToolCallCount || undefined,
      thinkingText: thinkingText || undefined,
      responsePayload: sanitizeForTrace({
        stop_reason: stopReason || 'end_turn',
        content: rawBlocks
      })
    };

    return {
      text,
      toolCalls: finalizedCalls,
      rawAnthropicBlocks: rawBlocks.length > 0 ? rawBlocks : undefined,
      truncated: truncated || undefined,
      stopReason: stopReason || undefined,
      malformedToolCallCount: malformedToolCallCount || undefined,
      thinkingText: thinkingText || undefined,
      debugExchange
    };
  }
};
