import { createId } from '../../stores/storage';
import type {
  AgentMessage,
  EffectiveThinkingLevel,
  ProviderAdapter,
  ProviderDebugExchange,
  ProviderStreamCallbacks,
  ProviderTurnRequest,
  ProviderTurnResult
} from '../../types/ai';
import { redactHeaders, sanitizeForTrace } from '../../utils/traceSanitizer';
import { parseSseStream } from '../sseParser';

const GEMINI_INTERACTIONS_URL = 'https://generativelanguage.googleapis.com/v1/interactions';

function extractThoughtSummaryText(content: unknown): string {
  if (!content) return '';
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) {
    return content.map(extractThoughtSummaryText).filter(Boolean).join('');
  }
  if (typeof content === 'object') {
    const obj = content as { text?: unknown; content?: unknown };
    if (typeof obj.text === 'string') return obj.text;
    if (obj.content !== undefined) return extractThoughtSummaryText(obj.content);
  }
  return '';
}

/**
 * Maps requested reasoning depth to a Gemini Interactions API `thinking_level`
 * supported by the selected model. Never sets a small `max_output_tokens`, since
 * Gemini shares max_output_tokens across thought + output tokens.
 */
export function resolveGeminiThinkingLevel(
  model: string,
  requested?: EffectiveThinkingLevel
): 'minimal' | 'low' | 'medium' | 'high' | undefined {
  if (!requested) return undefined;
  const m = model.toLowerCase();
  if (!/gemini-(4|3|2\.5|helium|flash|pro)/.test(m)) return undefined;
  // gemini-3-pro-preview only supports low | high
  if (m.includes('gemini-3-pro') && requested === 'medium') return 'high';
  return requested;
}

function buildGeminiInputSteps(messages: AgentMessage[]): unknown[] {
  const steps: unknown[] = [];

  for (const m of messages) {
    if (m.role === 'user') {
      const contentParts: unknown[] = [{ type: 'text', text: m.content }];
      if (m.images?.length) {
        for (const img of m.images) {
          contentParts.push({
            type: 'image',
            mime_type: img.mimeType,
            data: img.base64Data
          });
        }
      }
      steps.push({
        type: 'user_input',
        content: contentParts
      });
    } else if (m.role === 'assistant') {
      if (m.rawGeminiSteps && m.rawGeminiSteps.length > 0) {
        steps.push(...m.rawGeminiSteps);
      } else {
        if (m.content) {
          steps.push({
            type: 'model_output',
            content: [{ type: 'text', text: m.content }]
          });
        }
        if (m.toolCalls?.length) {
          for (const tc of m.toolCalls) {
            steps.push({
              type: 'function_call',
              id: tc.id,
              name: tc.name,
              arguments: tc.arguments
            });
          }
        }
      }
    } else if (m.role === 'tool') {
      steps.push({
        type: 'function_result',
        name: m.toolName || 'tool',
        call_id: m.toolCallId || '',
        result: [{ type: 'text', text: m.content }]
      });
    }
  }

  return steps;
}

export function buildGeminiRequestBody(request: ProviderTurnRequest): Record<string, unknown> {
  const generationConfig: Record<string, unknown> = {};
  const thinkingLevel = resolveGeminiThinkingLevel(request.model, request.thinkingLevel);
  if (thinkingLevel) {
    generationConfig.thinking_level = thinkingLevel;
  }
  // Only forward max_output_tokens when explicitly overridden with generous headroom (>= 4096)
  if (typeof request.maxOutputTokens === 'number' && request.maxOutputTokens >= 4096) {
    generationConfig.max_output_tokens = request.maxOutputTokens;
  }

  return {
    model: request.model,
    store: false,
    stream: true,
    system_instruction: request.systemPrompt,
    input: buildGeminiInputSteps(request.messages),
    ...(Object.keys(generationConfig).length > 0 ? { generation_config: generationConfig } : {}),
    ...(request.tools.length > 0
      ? {
          tools: request.tools.map((t) => ({
            type: 'function',
            name: t.name,
            description: t.description,
            parameters: t.parameters
          }))
        }
      : {})
  };
}

export const geminiProvider: ProviderAdapter = {
  id: 'gemini',

  async runTurn(
    request: ProviderTurnRequest,
    callbacks: ProviderStreamCallbacks,
    signal?: AbortSignal
  ): Promise<ProviderTurnResult> {
    if (!request.apiKey) {
      throw new Error('Google Gemini API key is missing. Add your key in AI Provider Settings.');
    }

    const startedAt = performance.now();
    const body = buildGeminiRequestBody(request);
    const reqHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
      'x-goog-api-key': request.apiKey
    };
    const sanitizedReqBody = sanitizeForTrace(body);
    const redactedHeaders = redactHeaders(reqHeaders);

    const res = await fetch(GEMINI_INTERACTIONS_URL, {
      method: 'POST',
      headers: reqHeaders,
      body: JSON.stringify(body),
      signal
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`Gemini API error (${res.status}): ${errText.slice(0, 280) || res.statusText}`);
    }

    if (!res.body) {
      const json = (await res.json()) as { steps?: Array<Record<string, unknown>> };
      const extracted = extractFromGeminiSteps(json.steps ?? [], callbacks);
      const debugExchange: ProviderDebugExchange = {
        endpoint: GEMINI_INTERACTIONS_URL,
        method: 'POST',
        headers: redactedHeaders,
        requestBody: sanitizedReqBody,
        httpStatus: res.status,
        durationMs: Math.round(performance.now() - startedAt),
        thinkingText: extracted.thinkingText,
        responsePayload: sanitizeForTrace(json)
      };
      return { ...extracted, debugExchange };
    }

    interface StreamStepBuilder {
      index: number;
      type: string;
      id?: string;
      name?: string;
      argsRaw: string;
      argsObj?: Record<string, unknown>;
      text: string;
      signature: string;
      summaryParts: unknown[];
    }

    let text = '';
    let thinkingText = '';
    let hasEncryptedThoughtSignature = false;
    const stepBuilders = new Map<number, StreamStepBuilder>();
    const orderedStepIndices: number[] = [];
    const finalizedCalls: Array<{ id: string; name: string; arguments: Record<string, unknown> }> = [];
    let finalInteractionSteps: unknown[] | undefined;
    let interactionStatus = '';
    let malformedToolCallCount = 0;

    const getOrCreateBuilder = (index: number, type = 'unknown'): StreamStepBuilder => {
      let entry = stepBuilders.get(index);
      if (!entry) {
        entry = {
          index,
          type,
          argsRaw: '',
          text: '',
          signature: '',
          summaryParts: []
        };
        stepBuilders.set(index, entry);
        orderedStepIndices.push(index);
      }
      return entry;
    };

    for await (const sse of parseSseStream(res.body, signal)) {
      if (!sse.data || sse.data === '[DONE]') continue;
      let evt: Record<string, unknown>;
      try {
        evt = JSON.parse(sse.data) as Record<string, unknown>;
      } catch {
        continue;
      }

      const eventType = String(evt.event_type ?? sse.event ?? '');
      const index = typeof evt.index === 'number' ? evt.index : 0;

      if (eventType === 'step.start') {
        const step = evt.step as Record<string, unknown> | undefined;
        const stepType = String(step?.type ?? '');
        const entry = getOrCreateBuilder(index, stepType);
        entry.type = stepType;
        if (typeof step?.signature === 'string') {
          entry.signature += step.signature;
        }
        if (stepType === 'function_call') {
          entry.id = typeof step?.id === 'string' ? step.id : createId('gfc');
          entry.name = String(step?.name ?? '');
          entry.argsObj =
            step?.arguments && typeof step.arguments === 'object'
              ? (step.arguments as Record<string, unknown>)
              : undefined;
        }
      } else if (eventType === 'step.delta') {
        const delta = evt.delta as Record<string, unknown> | undefined;
        const deltaType = String(delta?.type ?? '');
        if (deltaType === 'text' && typeof delta?.text === 'string') {
          const entry = getOrCreateBuilder(index, 'model_output');
          entry.text += delta.text;
          text += delta.text;
          callbacks.onTextDelta?.(delta.text);
        } else if (deltaType === 'arguments_delta' && typeof delta?.arguments === 'string') {
          const entry = getOrCreateBuilder(index, 'function_call');
          entry.argsRaw += delta.arguments;
        } else if (deltaType === 'thought_signature' && typeof delta?.signature === 'string') {
          const entry = getOrCreateBuilder(index, 'thought');
          entry.signature += delta.signature;
          if (delta.signature.length > 0) hasEncryptedThoughtSignature = true;
        } else if (deltaType === 'thought_summary' && delta?.content) {
          const entry = getOrCreateBuilder(index, 'thought');
          entry.summaryParts.push(delta.content);
          const chunk = extractThoughtSummaryText(delta.content);
          if (chunk) {
            thinkingText += chunk;
            callbacks.onThinkingDelta?.(chunk);
          }
        }
      } else if (eventType === 'interaction.completed') {
        const interaction = evt.interaction as { steps?: unknown[]; status?: string } | undefined;
        if (typeof interaction?.status === 'string') {
          interactionStatus = interaction.status;
        }
        if (Array.isArray(interaction?.steps)) {
          finalInteractionSteps = interaction.steps;
        }
      }
    }

    // Reconstruct ordered raw steps (preserving thought blocks & signatures for stateless store:false!)
    const reconstructedSteps: unknown[] = [];
    for (const idx of orderedStepIndices) {
      const entry = stepBuilders.get(idx);
      if (!entry) continue;

      if (entry.type === 'thought') {
        const thoughtStep: Record<string, unknown> = { type: 'thought' };
        if (entry.signature) thoughtStep.signature = entry.signature;
        if (entry.summaryParts.length > 0) thoughtStep.summary = entry.summaryParts;
        reconstructedSteps.push(thoughtStep);
      } else if (entry.type === 'function_call') {
        let parsedArgs: Record<string, unknown> = entry.argsObj ?? {};
        if (entry.argsRaw.trim()) {
          try {
            parsedArgs = JSON.parse(entry.argsRaw) as Record<string, unknown>;
          } catch {
            malformedToolCallCount++;
            parsedArgs = entry.argsObj ?? {};
          }
        }
        const callId = entry.id || createId('gfc');
        const callName = entry.name || '';
        finalizedCalls.push({
          id: callId,
          name: callName,
          arguments: parsedArgs
        });
        const fcStep: Record<string, unknown> = {
          type: 'function_call',
          id: callId,
          name: callName,
          arguments: parsedArgs
        };
        if (entry.signature) fcStep.signature = entry.signature;
        reconstructedSteps.push(fcStep);
      } else if (entry.type === 'model_output' && entry.text) {
        reconstructedSteps.push({
          type: 'model_output',
          content: [{ type: 'text', text: entry.text }]
        });
      }
    }

    const truncated = interactionStatus === 'incomplete' || malformedToolCallCount > 0;

    const durationMs = Math.round(performance.now() - startedAt);

    // If interaction.completed contained steps we didn't get via deltas, recover them
    if (finalizedCalls.length === 0 && finalInteractionSteps) {
      const recovered = extractFromGeminiSteps(
        finalInteractionSteps as Array<Record<string, unknown>>,
        text ? {} : callbacks
      );
      const finalThinking = thinkingText || recovered.thinkingText || '';
      const debugExchange: ProviderDebugExchange = {
        endpoint: GEMINI_INTERACTIONS_URL,
        method: 'POST',
        headers: redactedHeaders,
        requestBody: sanitizedReqBody,
        httpStatus: res.status,
        durationMs,
        stopReason: interactionStatus || undefined,
        truncated: truncated || undefined,
        malformedToolCallCount: malformedToolCallCount || undefined,
        thinkingText: finalThinking || undefined,
        hasEncryptedThoughtSignature: hasEncryptedThoughtSignature || undefined,
        responsePayload: sanitizeForTrace({
          status: interactionStatus || 'completed',
          steps: finalInteractionSteps
        })
      };
      return {
        text: text || recovered.text,
        toolCalls: recovered.toolCalls,
        rawGeminiSteps: finalInteractionSteps,
        truncated: truncated || undefined,
        stopReason: interactionStatus || undefined,
        malformedToolCallCount: malformedToolCallCount || undefined,
        thinkingText: finalThinking || undefined,
        debugExchange
      };
    }

    const rawSteps =
      finalInteractionSteps ??
      (reconstructedSteps.length > 0
        ? reconstructedSteps
        : [
            ...(text ? [{ type: 'model_output', content: [{ type: 'text', text }] }] : []),
            ...finalizedCalls.map((tc) => ({
              type: 'function_call',
              id: tc.id,
              name: tc.name,
              arguments: tc.arguments
            }))
          ]);

    const debugExchange: ProviderDebugExchange = {
      endpoint: GEMINI_INTERACTIONS_URL,
      method: 'POST',
      headers: redactedHeaders,
      requestBody: sanitizedReqBody,
      httpStatus: res.status,
      durationMs,
      stopReason: interactionStatus || undefined,
      truncated: truncated || undefined,
      malformedToolCallCount: malformedToolCallCount || undefined,
      thinkingText: thinkingText || undefined,
      hasEncryptedThoughtSignature: hasEncryptedThoughtSignature || undefined,
      responsePayload: sanitizeForTrace({
        status: interactionStatus || 'completed',
        steps: rawSteps
      })
    };

    return {
      text,
      toolCalls: finalizedCalls,
      rawGeminiSteps: rawSteps,
      truncated: truncated || undefined,
      stopReason: interactionStatus || undefined,
      malformedToolCallCount: malformedToolCallCount || undefined,
      thinkingText: thinkingText || undefined,
      debugExchange
    };
  }
};

function extractFromGeminiSteps(
  steps: Array<Record<string, unknown>>,
  callbacks: ProviderStreamCallbacks
): ProviderTurnResult {
  let text = '';
  let thinkingText = '';
  const toolCalls: Array<{ id: string; name: string; arguments: Record<string, unknown> }> = [];

  for (const step of steps) {
    if (step.type === 'thought' && step.summary) {
      const t = extractThoughtSummaryText(step.summary);
      if (t) thinkingText += (thinkingText ? '\n' : '') + t;
    } else if (step.type === 'model_output' && Array.isArray(step.content)) {
      for (const item of step.content as Array<Record<string, unknown>>) {
        if (item.type === 'text' && typeof item.text === 'string') {
          text += item.text;
          callbacks.onTextDelta?.(item.text);
        }
      }
    } else if (step.type === 'function_call') {
      toolCalls.push({
        id: typeof step.id === 'string' ? step.id : createId('gfc'),
        name: String(step.name ?? ''),
        arguments:
          step.arguments && typeof step.arguments === 'object'
            ? (step.arguments as Record<string, unknown>)
            : {}
      });
    }
  }

  return { text, toolCalls, rawGeminiSteps: steps, thinkingText: thinkingText || undefined };
}
