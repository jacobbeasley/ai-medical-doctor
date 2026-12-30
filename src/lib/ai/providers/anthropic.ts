import { createId } from '../../stores/storage';
import type {
  AgentMessage,
  ProviderAdapter,
  ProviderStreamCallbacks,
  ProviderTurnRequest,
  ProviderTurnResult
} from '../../types/ai';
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

    const body = {
      model: request.model,
      max_tokens: 2048,
      stream: true,
      system: request.systemPrompt,
      messages: buildAnthropicMessages(request.messages),
      tools: request.tools.map((t) => ({
        name: t.name,
        description: t.description,
        input_schema: t.parameters
      }))
    };

    const res = await fetch(ANTHROPIC_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': request.apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true'
      },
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
        content?: Array<{ type: string; text?: string; id?: string; name?: string; input?: Record<string, unknown> }>;
      };
      let text = '';
      const toolCalls: Array<{ id: string; name: string; arguments: Record<string, unknown> }> = [];
      for (const blk of json.content ?? []) {
        if (blk.type === 'text' && blk.text) {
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
      return { text, toolCalls };
    }

    let text = '';
    const activeToolBlocks = new Map<number, { id: string; name: string; jsonRaw: string }>();
    const finalizedCalls: Array<{ id: string; name: string; arguments: Record<string, unknown> }> = [];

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
        }
      } else if (type === 'content_block_delta') {
        const delta = evt.delta as Record<string, unknown> | undefined;
        if (delta?.type === 'text_delta' && typeof delta.text === 'string') {
          text += delta.text;
          callbacks.onTextDelta?.(delta.text);
        } else if (delta?.type === 'input_json_delta' && typeof delta.partial_json === 'string') {
          const entry = activeToolBlocks.get(idx);
          if (entry) entry.jsonRaw += delta.partial_json;
        }
      } else if (type === 'content_block_stop') {
        const entry = activeToolBlocks.get(idx);
        if (entry) {
          let args: Record<string, unknown> = {};
          if (entry.jsonRaw.trim()) {
            try {
              args = JSON.parse(entry.jsonRaw) as Record<string, unknown>;
            } catch {
              args = {};
            }
          }
          finalizedCalls.push({ id: entry.id, name: entry.name, arguments: args });
          activeToolBlocks.delete(idx);
        }
      }
    }

    for (const entry of activeToolBlocks.values()) {
      let args: Record<string, unknown> = {};
      if (entry.jsonRaw.trim()) {
        try {
          args = JSON.parse(entry.jsonRaw) as Record<string, unknown>;
        } catch {
          args = {};
        }
      }
      finalizedCalls.push({ id: entry.id, name: entry.name, arguments: args });
    }

    return { text, toolCalls: finalizedCalls };
  }
};
