import type {
  BrowserAiStatus,
  ProviderAdapter,
  ProviderDebugExchange,
  ProviderStreamCallbacks,
  ProviderTurnRequest,
  ProviderTurnResult
} from '../../types/ai';
import {
  buildLocalResponseSchema,
  buildLocalToolSystemInstructions,
  formatLocalConversationHistory,
  getActiveCompactTools,
  parseLocalEnvelopeOutput
} from './localToolEnvelope';

interface ChromeLanguageModelSession {
  prompt: (
    input: string,
    options?: { responseConstraint?: unknown; signal?: AbortSignal }
  ) => Promise<string>;
  promptStreaming?: (
    input: string,
    options?: { responseConstraint?: unknown; signal?: AbortSignal }
  ) => AsyncIterable<string>;
  destroy?: () => void;
}

interface ChromeLanguageModelApi {
  availability?: (options?: Record<string, unknown>) => Promise<string>;
  capabilities?: () => Promise<{ available?: string }>;
  create: (options?: {
    initialPrompts?: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>;
    systemPrompt?: string;
    expectedOutputs?: Array<{ type: 'text'; languages: string[] }>;
    signal?: AbortSignal;
    monitor?: (m: EventTarget) => void;
  }) => Promise<ChromeLanguageModelSession>;
}

function getChromeLanguageModelApi(): ChromeLanguageModelApi | null {
  const g = globalThis as unknown as {
    LanguageModel?: ChromeLanguageModelApi;
    ai?: { languageModel?: ChromeLanguageModelApi };
  };
  if (g.LanguageModel && typeof g.LanguageModel.create === 'function') {
    return g.LanguageModel;
  }
  if (g.ai?.languageModel && typeof g.ai.languageModel.create === 'function') {
    return g.ai.languageModel;
  }
  return null;
}

export async function checkBrowserAiAvailability(): Promise<BrowserAiStatus> {
  const api = getChromeLanguageModelApi();
  if (!api) {
    return {
      checked: true,
      availability: 'unavailable',
      detail:
        'Chrome Built-in AI (LanguageModel API) is not detected in this browser. Requires desktop Chrome with Gemini Nano enabled.'
    };
  }

  try {
    let rawState = 'unavailable';
    if (typeof api.availability === 'function') {
      rawState = await api.availability({
        expectedOutputs: [{ type: 'text', languages: ['en'] }]
      });
    } else if (typeof api.capabilities === 'function') {
      const caps = await api.capabilities();
      rawState = caps?.available ?? 'unavailable';
    }

    if (rawState === 'available' || rawState === 'readily') {
      return {
        checked: true,
        availability: 'available',
        detail: 'On-device Gemini Nano is ready (100% private, zero API key).'
      };
    }
    if (rawState === 'downloadable' || rawState === 'after-download') {
      return {
        checked: true,
        availability: 'downloadable',
        detail:
          'Chrome Built-in AI is supported and ready to download Gemini Nano on first use.'
      };
    }
    if (rawState === 'downloading') {
      return {
        checked: true,
        availability: 'downloading',
        detail: 'Chrome is currently downloading the on-device Gemini Nano model...'
      };
    }
    return {
      checked: true,
      availability: 'unavailable',
      detail:
        'Chrome Built-in AI reported unavailable on this device (check chrome://flags/#prompt-api-for-gemini-nano and hardware requirements).'
    };
  } catch (err) {
    return {
      checked: true,
      availability: 'unavailable',
      detail: `Browser AI check failed: ${err instanceof Error ? err.message : String(err)}`
    };
  }
}

export const browserAiProvider: ProviderAdapter = {
  id: 'browser',

  async runTurn(
    request: ProviderTurnRequest,
    callbacks: ProviderStreamCallbacks,
    signal?: AbortSignal
  ): Promise<ProviderTurnResult> {
    const api = getChromeLanguageModelApi();
    if (!api) {
      throw new Error(
        'Chrome Built-in AI (LanguageModel API) is unavailable in this browser. Open AI Settings to pick another provider.'
      );
    }

    const activeTools = getActiveCompactTools(request.tools);
    const responseSchema = buildLocalResponseSchema(request.tools);
    const systemText = buildLocalToolSystemInstructions(request.systemPrompt, request.tools);
    const historyText = formatLocalConversationHistory(request.messages, 8);

    callbacks.onStatus?.('Initializing on-device Chrome Built-in AI...');

    const session = await api.create({
      initialPrompts: [{ role: 'system', content: systemText }],
      systemPrompt: systemText,
      expectedOutputs: [{ type: 'text', languages: ['en'] }],
      signal,
      monitor(m: EventTarget) {
        m.addEventListener('downloadprogress', (evt: Event) => {
          const e = evt as unknown as { loaded?: number; total?: number };
          const pct =
            typeof e.loaded === 'number'
              ? e.total && e.total > 1
                ? Math.round((e.loaded / e.total) * 100)
                : Math.round(e.loaded * 100)
              : 0;
          callbacks.onDownloadProgress?.(pct, `Downloading Gemini Nano (${pct}%)...`);
        });
      }
    });

    const startedAt = performance.now();
    try {
      const promptPayload =
        activeTools.length === 0
          ? `${historyText}\n\nRespond strictly with the final JSON object (action: "respond"):`
          : `${historyText}\n\nRespond strictly in the JSON format (respond or call_tool):`;
      let rawOutput = '';
      try {
        rawOutput = await session.prompt(promptPayload, {
          responseConstraint: responseSchema,
          signal
        });
      } catch (constraintErr) {
        if (signal?.aborted) throw constraintErr;
        // Graceful retry without responseConstraint if older Chrome build rejects schema
        rawOutput = await session.prompt(promptPayload, { signal });
      }

      const parsed = parseLocalEnvelopeOutput(
        rawOutput,
        activeTools.map((t) => t.name)
      );
      if (parsed.text && parsed.toolCalls.length === 0) {
        callbacks.onTextDelta?.(parsed.text);
      }
      const debugExchange: ProviderDebugExchange = {
        endpoint: 'Chrome LanguageModel API (On-Device)',
        method: 'LOCAL_API',
        headers: {},
        requestBody: {
          systemPrompt: systemText,
          prompt: promptPayload,
          responseConstraint: responseSchema
        },
        durationMs: Math.round(performance.now() - startedAt),
        stopReason: parsed.stopReason || 'stop',
        truncated: parsed.truncated,
        malformedToolCallCount: parsed.malformedToolCallCount,
        responsePayload: {
          rawOutput,
          parsedText: parsed.text,
          parsedToolCalls: parsed.toolCalls
        }
      };
      return { ...parsed, debugExchange };
    } finally {
      session.destroy?.();
    }
  }
};
