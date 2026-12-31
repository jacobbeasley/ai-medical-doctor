import { afterEach, describe, expect, it, vi } from 'vitest';
import { resolveEffectiveThinkingLevel, runTriageAgentTurn } from '../src/lib/ai/agentLoop';
import { buildCompactPreGroundingBlock } from '../src/lib/ai/compactPreGrounding';
import { anthropicProvider } from '../src/lib/ai/providers/anthropic';
import { browserAiProvider, checkBrowserAiAvailability } from '../src/lib/ai/providers/browserAi';
import { geminiProvider } from '../src/lib/ai/providers/gemini';
import { openaiProvider } from '../src/lib/ai/providers/openai';
import { openrouterProvider } from '../src/lib/ai/providers/openrouter';
import {
  fetchSelfHostedModels,
  isLoopbackUrl,
  normalizeSelfHostedBaseUrl,
  selfhostedProvider
} from '../src/lib/ai/providers/selfhosted';
import { setWebLLMLoaderForTests, webllmProvider } from '../src/lib/ai/providers/webllm';
import { getCompatibleWebLLMModels, probeWebGPUCapability } from '../src/lib/ai/providers/webllmHardware';
import {
  coerceCalculatorParams,
  coerceStringArray,
  coerceVitals
} from '../src/lib/ai/toolCoercion';
import { CLINICAL_TOOLS } from '../src/lib/ai/toolDefinitions';
import { executeClinicalTool } from '../src/lib/ai/toolExecutor';
import {
  buildLocalResponseSchema,
  LOCAL_RESPOND_ONLY_SCHEMA,
  parseLocalEnvelopeOutput
} from '../src/lib/ai/providers/localToolEnvelope';
import { createEmptyProfile } from '../src/lib/stores/profile.svelte';
import { settingsStore } from '../src/lib/stores/settings.svelte';
import {
  compactTraceForStorage,
  redactHeaders,
  sanitizeForTrace
} from '../src/lib/utils/traceSanitizer';
import type { ProviderAdapter, ProviderTurnRequest } from '../src/lib/types/ai';
import type { CalculatorResult, MemoryProposal } from '../src/lib/types/medical';

function makeSseResponse(chunks: string[]): Response {
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const c of chunks) {
        controller.enqueue(encoder.encode(c));
      }
      controller.close();
    }
  });
  return new Response(stream, {
    status: 200,
    headers: { 'Content-Type': 'text/event-stream' }
  });
}

const sampleReq: ProviderTurnRequest = {
  model: 'test-model',
  apiKey: 'test-key',
  systemPrompt: 'System instructions',
  messages: [{ role: 'user', content: 'I have a sore throat.' }],
  tools: CLINICAL_TOOLS.slice(0, 2),
  compactMode: false
};

describe('WebGPU Hardware Capability Gate & WebLLM Lazy Adapter', () => {
  afterEach(() => {
    setWebLLMLoaderForTests(null);
  });

  it('hides WebLLM on mobile devices, low-RAM laptops, and SwiftShader software renderers', async () => {
    const mobile = await probeWebGPUCapability({
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Mobile',
      maxTouchPoints: 5,
      screenWidth: 390
    });
    expect(mobile.supported).toBe(false);

    const lowRam = await probeWebGPUCapability({
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      deviceMemory: 4
    });
    expect(lowRam.supported).toBe(false);

    const swiftShader = await probeWebGPUCapability({
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      deviceMemory: 16,
      gpu: {
        requestAdapter: async () => ({
          isFallbackAdapter: false,
          info: { description: 'Google SwiftShader' },
          features: { has: () => true },
          limits: { maxBufferSize: 1024 ** 3, maxStorageBufferBindingSize: 256 * 1024 ** 2 }
        })
      }
    });
    expect(swiftShader.supported).toBe(false);
  });

  it('enables WebLLM on capable desktop GPU and matches f16 vs f32 models', async () => {
    const capF16 = await probeWebGPUCapability({
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      deviceMemory: 16,
      gpu: {
        requestAdapter: async () => ({
          isFallbackAdapter: false,
          info: { vendor: 'nvidia', description: 'RTX 4070' },
          features: { has: (f) => f === 'shader-f16' },
          limits: { maxBufferSize: 2 * 1024 ** 3, maxStorageBufferBindingSize: 512 * 1024 ** 2 }
        })
      },
      estimateStorage: async () => ({ quota: 20 * 1024 ** 3, usage: 1 * 1024 ** 3 })
    });
    expect(capF16.supported).toBe(true);
    expect(capF16.canRun3B).toBe(true);
    expect(capF16.canRun7B).toBe(true);
    const f16Models = getCompatibleWebLLMModels(capF16);
    expect(f16Models[0]?.id).toBe('Qwen3.5-4B-q4f16_1-MLC');
    expect(f16Models.some((m) => m.id === 'Qwen3.5-9B-q4f16_1-MLC')).toBe(true);
    expect(f16Models.some((m) => m.id.includes('7B'))).toBe(true);

    const capNoF16 = await probeWebGPUCapability({
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      deviceMemory: 8,
      gpu: {
        requestAdapter: async () => ({
          isFallbackAdapter: false,
          info: { vendor: 'intel', description: 'Intel Iris Xe' },
          features: { has: () => false },
          limits: { maxBufferSize: 512 * 1024 ** 2, maxStorageBufferBindingSize: 128 * 1024 ** 2 }
        })
      },
      estimateStorage: async () => ({ quota: 10 * 1024 ** 3, usage: 1 * 1024 ** 3 })
    });
    expect(capNoF16.supported).toBe(true);
    expect(getCompatibleWebLLMModels(capNoF16).every((m) => !m.requiresF16)).toBe(true);
  });

  it('enables WebLLM in settingsStore strictly on verified desktop WebGPU hardware and auto-matches f32 fallback', () => {
    settingsStore.reset();
    settingsStore.setWebGPUCapability({
      checked: true,
      supported: false,
      canRun3B: false,
      canRun7B: false,
      hasF16: false,
      maxBufferSizeMB: 0,
      maxStorageBindingMB: 0,
      deviceMemoryGB: 4,
      storageAvailableGB: 2,
      isMobile: true,
      adapterDescription: '',
      reasonIfUnsupported: 'Mobile hidden'
    });
    expect(settingsStore.showWebLLM).toBe(false);
    settingsStore.setProvider('webllm');
    expect(settingsStore.data.activeProvider).not.toBe('webllm');

    settingsStore.setWebGPUCapability({
      checked: true,
      supported: true,
      canRun3B: true,
      canRun7B: false,
      hasF16: false,
      maxBufferSizeMB: 512,
      maxStorageBindingMB: 256,
      deviceMemoryGB: 16,
      storageAvailableGB: 20,
      isMobile: false,
      adapterDescription: 'Intel Iris Xe'
    });
    expect(settingsStore.showWebLLM).toBe(true);
    expect(settingsStore.data.models.webllm).toBe('Qwen3.5-4B-q4f32_1-MLC');
    settingsStore.setProvider('webllm');
    expect(settingsStore.data.activeProvider).toBe('webllm');
    settingsStore.reset();
  });

  it('extracts Qwen3.5 <think> blocks and captures ProviderDebugExchange in webllmProvider', async () => {
    setWebLLMLoaderForTests(async (_model, onProgress) => {
      onProgress(100, 'Ready');
      return {
        chat: {
          completions: {
            create: async () => ({
              choices: [
                {
                  finish_reason: 'stop',
                  message: {
                    content:
                      '<think>Normal vitals, mild runny nose, no red flags -> Tier 5 home care.</think>\n' +
                      JSON.stringify({
                        action: 'respond',
                        disposition_tier: 5,
                        possibilities: ['Common Cold (Viral URI)'],
                        message: 'Recommended Urgency: Tier 5 — Supportive Home Care [[kb:upper-respiratory-infection]].'
                      })
                  }
                }
              ]
            })
          }
        }
      };
    });

    let streamedThink = '';
    const out = await webllmProvider.runTurn(
      { ...sampleReq, model: 'Qwen3.5-4B-q4f16_1-MLC', compactMode: true },
      { onThinkingDelta: (d) => (streamedThink += d) }
    );
    expect(streamedThink).toContain('Tier 5 home care');
    expect(out.thinkingText).toContain('Tier 5 home care');
    expect(out.structuredChart?.dispositionTier).toBe(5);
    expect(out.text).toContain('Tier 5');
    expect(out.debugExchange?.endpoint).toContain('Qwen3.5-4B-q4f16_1-MLC');
    expect(out.debugExchange?.method).toBe('LOCAL_API');
  });

  it('executes WebLLM structured JSON tool-calling envelope via injected engine', async () => {
    setWebLLMLoaderForTests(async (_model, onProgress) => {
      onProgress(100, 'Ready');
      return {
        chat: {
          completions: {
            create: async () => ({
              choices: [
                {
                  message: {
                    content: JSON.stringify({
                      action: 'call_tool',
                      tool_name: 'search_medical_kb',
                      tool_arguments: { query: 'strep throat' }
                    })
                  }
                }
              ]
            })
          }
        }
      };
    });

    const out = await webllmProvider.runTurn({ ...sampleReq, model: 'Qwen2.5-3B-Instruct-q4f16_1-MLC', compactMode: true }, {});
    expect(out.toolCalls).toHaveLength(1);
    expect(out.toolCalls[0].name).toBe('search_medical_kb');
    expect(out.toolCalls[0].arguments).toEqual({ query: 'strep throat' });
  });
});

describe('All 4 Cloud BYOK Providers & Chrome Built-in AI Adapters', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    delete (globalThis as Record<string, unknown>).LanguageModel;
  });

  it('Google Gemini uses v1/interactions stateless steps (store: false), preserves thought_signature, and parses SSE tool calls', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      makeSseResponse([
        'event: step.start\ndata: {"event_type":"step.start","index":0,"step":{"type":"thought"}}\n\n',
        'event: step.delta\ndata: {"event_type":"step.delta","index":0,"delta":{"type":"thought_signature","signature":"SIG_ABC_123"}}\n\n',
        'event: step.stop\ndata: {"event_type":"step.stop","index":0}\n\n',
        'event: step.start\ndata: {"event_type":"step.start","index":1,"step":{"type":"function_call","id":"call_1","name":"search_medical_kb"}}\n\n',
        'event: step.delta\ndata: {"event_type":"step.delta","index":1,"delta":{"type":"arguments_delta","arguments":"{\\"query\\":\\"strep\\"}"}}\n\n',
        'event: step.stop\ndata: {"event_type":"step.stop","index":1}\n\n'
      ])
    );

    const res = await geminiProvider.runTurn({ ...sampleReq, model: 'gemini-4-helium' }, {});
    expect(fetchSpy).toHaveBeenCalledWith(
      'https://generativelanguage.googleapis.com/v1/interactions',
      expect.objectContaining({
        headers: expect.objectContaining({ 'x-goog-api-key': 'test-key' })
      })
    );
    const body = JSON.parse(String(fetchSpy.mock.calls[0][1]?.body));
    expect(body.store).toBe(false);
    expect(res.toolCalls).toHaveLength(1);
    expect(res.toolCalls[0].name).toBe('search_medical_kb');
    expect(res.toolCalls[0].arguments).toEqual({ query: 'strep' });
    expect(res.rawGeminiSteps?.[0]).toEqual({ type: 'thought', signature: 'SIG_ABC_123' });
  });

  it('Anthropic sends anthropic-dangerous-direct-browser-access header and parses tool_use SSE', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      makeSseResponse([
        'event: content_block_start\ndata: {"type":"content_block_start","index":0,"content_block":{"type":"tool_use","id":"toolu_1","name":"check_red_flags"}}\n\n',
        'event: content_block_delta\ndata: {"type":"content_block_delta","index":0,"delta":{"type":"input_json_delta","partial_json":"{\\"symptoms\\":[\\"fever\\"]}"}}\n\n',
        'event: content_block_stop\ndata: {"type":"content_block_stop","index":0}\n\n'
      ])
    );

    const res = await anthropicProvider.runTurn({ ...sampleReq, model: 'claude-sonnet-4-6' }, {});
    expect(fetchSpy).toHaveBeenCalledWith(
      'https://api.anthropic.com/v1/messages',
      expect.objectContaining({
        headers: expect.objectContaining({
          'anthropic-dangerous-direct-browser-access': 'true',
          'anthropic-version': '2023-06-01',
          'x-api-key': 'test-key'
        })
      })
    );
    expect(res.toolCalls[0].name).toBe('check_red_flags');
    expect(res.toolCalls[0].arguments).toEqual({ symptoms: ['fever'] });
  });

  it('OpenAI & OpenRouter assemble streamed deltas & support custom base URL', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        makeSseResponse([
          'data: {"choices":[{"delta":{"content":"Hello "}}]}\n\n',
          'data: {"choices":[{"delta":{"content":"patient."}}]}\n\n',
          'data: [DONE]\n\n'
        ])
      )
      .mockResolvedValueOnce(
        makeSseResponse([
          'data: {"choices":[{"delta":{"tool_calls":[{"index":0,"id":"or_1","function":{"name":"search_medical_kb","arguments":"{\\"query\\":"}}]}}]}\n\n',
          'data: {"choices":[{"delta":{"tool_calls":[{"index":0,"function":{"arguments":"\\"flu\\"}"}}]}}]}\n\n',
          'data: [DONE]\n\n'
        ])
      );

    const oai = await openaiProvider.runTurn(
      { ...sampleReq, baseUrl: 'http://localhost:11434/v1', apiKey: '' },
      {}
    );
    expect(fetchSpy.mock.calls[0][0]).toBe('http://localhost:11434/v1/chat/completions');
    expect(oai.text).toBe('Hello patient.');

    const or = await openrouterProvider.runTurn(sampleReq, {});
    expect(fetchSpy.mock.calls[1][0]).toBe('https://openrouter.ai/api/v1/chat/completions');
    expect(or.toolCalls[0].arguments).toEqual({ query: 'flu' });
  });

  it('Ollama / Self-Hosted normalizes URLs, discovers /v1/models or Ollama /api/tags, and supports optional API key', async () => {
    expect(normalizeSelfHostedBaseUrl('http://localhost:11434')).toBe('http://localhost:11434/v1');
    expect(normalizeSelfHostedBaseUrl('http://127.0.0.1:11434/v1/chat/completions')).toBe(
      'http://127.0.0.1:11434/v1'
    );
    expect(normalizeSelfHostedBaseUrl('https://llm.example.com/custom/')).toBe(
      'https://llm.example.com/custom'
    );
    expect(isLoopbackUrl('http://127.0.0.1:11434/v1')).toBe(true);
    expect(isLoopbackUrl('https://llm.example.com/v1')).toBe(false);

    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      // 1. Standard OpenAI /v1/models discovery with optional Bearer key
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            data: [{ id: 'qwen3.5:9b', owned_by: 'library' }, { id: 'llama3.1:8b' }]
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      )
      // 2. Fallback to Ollama native /api/tags when /v1/models returns 404
      .mockResolvedValueOnce(new Response('Not found', { status: 404 }))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            models: [
              {
                name: 'qwen3.5:9b',
                size: 6.6 * 1024 ** 3,
                details: { parameter_size: '9B', quantization_level: 'Q4_K_M' }
              }
            ]
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      )
      // 3. Self-hosted turn without API key (no Authorization header sent)
      .mockResolvedValueOnce(
        makeSseResponse([
          'data: {"choices":[{"delta":{"content":"Ready from local Ollama."},"finish_reason":"stop"}]}\n\n',
          'data: [DONE]\n\n'
        ])
      );

    const discovered = await fetchSelfHostedModels('http://127.0.0.1:11434/v1', 'secret-token');
    expect(discovered.source).toBe('openai_models');
    expect(discovered.models.map((m) => m.id)).toEqual(['llama3.1:8b', 'qwen3.5:9b']);
    expect((fetchSpy.mock.calls[0][1]?.headers as Record<string, string>)?.Authorization).toBe(
      'Bearer secret-token'
    );

    const fallbackDiscovered = await fetchSelfHostedModels('http://127.0.0.1:11434');
    expect(fallbackDiscovered.source).toBe('ollama_tags');
    expect(fallbackDiscovered.models[0].id).toBe('qwen3.5:9b');
    expect(fallbackDiscovered.models[0].note).toContain('9B');

    const turn = await selfhostedProvider.runTurn(
      {
        ...sampleReq,
        model: 'my-custom-finetune:latest',
        baseUrl: 'http://127.0.0.1:11434',
        apiKey: ''
      },
      {}
    );
    expect(fetchSpy.mock.calls[3][0]).toBe('http://127.0.0.1:11434/v1/chat/completions');
    expect(
      (fetchSpy.mock.calls[3][1]?.headers as Record<string, string>)?.Authorization
    ).toBeUndefined();
    expect(turn.text).toBe('Ready from local Ollama.');

    // Verify settingsStore privacy & readiness logic for loopback vs remote self-hosted URLs
    settingsStore.reset();
    settingsStore.setProvider('selfhosted');
    settingsStore.setSelfhostedBaseUrl('http://127.0.0.1:11434/v1');
    expect(settingsStore.isActiveProviderReady).toBe(true);
    expect(settingsStore.isLocalProvider).toBe(true);

    settingsStore.setSelfhostedBaseUrl('https://my-gpu-box.example.com/v1');
    expect(settingsStore.isActiveProviderReady).toBe(true);
    expect(settingsStore.isLocalProvider).toBe(false);

    // Chrome Built-in AI availability check on reload must NOT clobber explicitly selected selfhosted provider
    settingsStore.setBrowserAiStatus({
      checked: true,
      availability: 'available',
      detail: 'Chrome Built-in AI ready'
    });
    expect(settingsStore.data.activeProvider).toBe('selfhosted');
    settingsStore.reset();
  });

  it('Chrome Built-in AI detects availability and parses responseConstraint JSON envelope', async () => {
    (globalThis as Record<string, unknown>).LanguageModel = {
      availability: async () => 'available',
      create: async () => ({
        prompt: async () =>
          JSON.stringify({
            action: 'respond',
            message: 'Can you swallow liquids comfortably? [[kb:acute-pharyngitis]]'
          }),
        destroy: () => undefined
      })
    };

    const status = await checkBrowserAiAvailability();
    expect(status.availability).toBe('available');

    const res = await browserAiProvider.runTurn({ ...sampleReq, compactMode: true }, {});
    expect(res.text).toContain('[[kb:acute-pharyngitis]]');
  });
});

describe('End-to-End Multi-Round Agent Tool Loop', () => {
  it('executes KB search, Centor calculator, Triage Chart update, and memory proposal cleanly', async () => {
    let round = 0;
    const mockAdapter: ProviderAdapter = {
      id: 'gemini',
      async runTurn(_req, callbacks) {
        round++;
        if (round === 1) {
          return {
            text: '',
            toolCalls: [
              { id: 'c1', name: 'search_medical_kb', arguments: { query: 'strep throat' } },
              {
                id: 'c2',
                name: 'run_clinical_calculator',
                arguments: {
                  calculator: 'centor',
                  params: {
                    fever_over_38c: true,
                    absence_of_cough: true,
                    anterior_cervical_adenopathy: true,
                    tonsillar_swelling_or_exudate: true,
                    age_years: 28
                  }
                }
              }
            ]
          };
        }
        if (round === 2) {
          return {
            text: '',
            toolCalls: [
              {
                id: 'c3',
                name: 'update_triage_chart',
                arguments: {
                  adpiePhase: 'plan',
                  chiefComplaint: '3-day sore throat & fever',
                  dispositionTier: 3,
                  dispositionSummary: 'Same-day clinician evaluation for rapid strep test.'
                }
              },
              {
                id: 'c4',
                name: 'propose_profile_memory',
                arguments: {
                  target: 'memory_note',
                  category: 'medication_tolerance',
                  summary: 'Ibuprofen provided mild relief for throat pain',
                  reason: 'Helpful context for future visits'
                }
              }
            ]
          };
        }
        const final = 'Your Centor score is 4/5. See [[kb:acute-pharyngitis]] and get a same-day rapid strep test.';
        callbacks.onTextDelta?.(final);
        return { text: final, toolCalls: [] };
      }
    };

    const calcs: CalculatorResult[] = [];
    const props: MemoryProposal[] = [];
    let chartTier: number | undefined;

    const result = await runTriageAgentTurn({
      userText: 'Sore throat and 101.2 fever for 3 days, no cough, swollen neck glands.',
      priorMessages: [],
      providerId: 'gemini',
      model: 'gemini-4-hydrogen',
      includeProfile: true,
      profile: createEmptyProfile(),
      serializeProfile: () => ({ enabled: true }),
      adapterOverride: mockAdapter,
      onCalculatorResult: (c) => calcs.push(c),
      onMemoryProposal: (p) => props.push(p),
      onChartPatch: (patch) => {
        if (patch.dispositionTier) chartTier = patch.dispositionTier;
      }
    });

    expect(result.toolCalls).toHaveLength(4);
    expect(calcs[0]?.score).toBe(4);
    expect(chartTier).toBe(3);
    expect(props[0]?.status).toBe('pending');
    expect(result.assistantText).toContain('[[kb:acute-pharyngitis]]');
  });

  it('tunes adaptive thinking levels and recovers seamlessly from truncated responses or broken tool JSON', async () => {
    expect(
      resolveEffectiveThinkingLevel({
        reasoningDepth: 'auto',
        round: 0,
        hasCriticalFlags: false,
        hasAttachments: false,
        priorToolsCount: 0
      })
    ).toBe('low');
    expect(
      resolveEffectiveThinkingLevel({
        reasoningDepth: 'auto',
        round: 1,
        hasCriticalFlags: true,
        hasAttachments: false,
        priorToolsCount: 2
      })
    ).toBe('high');
    expect(
      resolveEffectiveThinkingLevel({
        reasoningDepth: 'medium',
        round: 0,
        hasCriticalFlags: true,
        hasAttachments: true,
        priorToolsCount: 0
      })
    ).toBe('medium');

    // Verify seamless continuation when a provider signals truncated output (e.g., max_tokens / incomplete)
    let callNum = 0;
    const truncatingAdapter: ProviderAdapter = {
      id: 'anthropic',
      async runTurn(_req, callbacks) {
        callNum++;
        if (callNum === 1) {
          const part1 = 'Based on your symptoms, possibilities include viral URI [[kb:upper-respiratory-infection]].';
          callbacks.onTextDelta?.(part1);
          return { text: part1, toolCalls: [], truncated: true, stopReason: 'max_tokens' };
        }
        const part2 = 'Return Precautions: Go to the ER immediately if breathing becomes difficult.';
        callbacks.onTextDelta?.(part2);
        return { text: part2, toolCalls: [], truncated: false };
      }
    };

    const res = await runTriageAgentTurn({
      userText: 'Mild runny nose for 2 days.',
      priorMessages: [],
      providerId: 'anthropic',
      model: 'claude-sonnet-4-6',
      includeProfile: false,
      profile: null,
      serializeProfile: () => ({}),
      adapterOverride: truncatingAdapter
    });

    expect(callNum).toBe(2);
    expect(res.assistantText).toContain('viral URI');
    expect(res.assistantText).toContain('Return Precautions');
  });

  it('redacts API keys, auth headers, and base64 image blobs cleanly from debug traces', () => {
    const redacted = redactHeaders({
      'Content-Type': 'application/json',
      'x-goog-api-key': 'AIzaSyFakeKeyForUnitTest123456789012345',
      'x-api-key': 'sk-ant-fakekeyforunittest1234567890',
      Authorization: 'Bearer sk-proj-fakekeyforunittest1234567890'
    });
    expect(redacted['Content-Type']).toBe('application/json');
    expect(redacted['x-goog-api-key']).toBe('[REDACTED]');
    expect(redacted['x-api-key']).toBe('[REDACTED]');
    expect(redacted.Authorization).toBe('[REDACTED]');

    const bigB64 = 'A'.repeat(2048);
    const cleaned = sanitizeForTrace({
      apiKey: 'AIzaSyFakeKeyForUnitTest123456789012345',
      imageUrl: `data:image/jpeg;base64,${bigB64}`,
      nested: { data: bigB64, safe: 'clinical text' }
    }) as Record<string, unknown>;
    expect(cleaned.apiKey).toBe('[REDACTED]');
    expect(String(cleaned.imageUrl)).toContain('[base64 image/jpeg omitted');
    expect(String((cleaned.nested as Record<string, unknown>).data)).toContain('[data omitted');
    expect((cleaned.nested as Record<string, unknown>).safe).toBe('clinical text');
  });

  it('captures Gemini thinking summaries, OpenAI reasoning deltas, and redacted HTTP debugExchange', async () => {
    const fakeFetch = vi.fn(async (url: string) => {
      if (String(url).includes('interactions')) {
        return makeSseResponse([
          'data: {"event_type":"step.start","index":0,"step":{"type":"thought"}}\n\n',
          'data: {"event_type":"step.delta","index":0,"delta":{"type":"thought_summary","content":{"type":"text","text":"Evaluating chest pain red flags."}}}\n\n',
          'data: {"event_type":"step.delta","index":0,"delta":{"type":"thought_signature","signature":"opaque_sig_abc"}}\n\n',
          'data: {"event_type":"step.delta","index":1,"delta":{"type":"text","text":"Please call 911."}}\n\n',
          'data: {"event_type":"interaction.completed","interaction":{"status":"completed"}}\n\n'
        ]);
      }
      return makeSseResponse([
        'data: {"choices":[{"delta":{"reasoning_content":"Checking Centor criteria."}}]}\n\n',
        'data: {"choices":[{"delta":{"content":"Consider urgent care."},"finish_reason":"stop"}]}\n\n',
        'data: [DONE]\n\n'
      ]);
    });
    vi.stubGlobal('fetch', fakeFetch);

    try {
      const gRes = await geminiProvider.runTurn(sampleReq, {});
      expect(gRes.thinkingText).toContain('Evaluating chest pain red flags.');
      expect(gRes.debugExchange?.headers['x-goog-api-key']).toBe('[REDACTED]');
      expect(gRes.debugExchange?.hasEncryptedThoughtSignature).toBe(true);
      expect(gRes.debugExchange?.requestBody).toBeTruthy();

      const oRes = await openaiProvider.runTurn(sampleReq, {});
      expect(oRes.thinkingText).toContain('Checking Centor criteria.');
      expect(oRes.debugExchange?.headers.Authorization).toBe('[REDACTED]');
      expect(oRes.debugExchange?.stopReason).toBe('stop');
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('assembles full TurnIntrospectionTrace with system prompt, loaded skills, thinking, and storage compaction', async () => {
    let step = 0;
    const traceAdapter: ProviderAdapter = {
      id: 'gemini',
      async runTurn(_req, callbacks) {
        step++;
        if (step === 1) {
          callbacks.onThinkingDelta?.('Need to load pediatric & OB triage skill.');
          return {
            text: '',
            thinkingText: 'Need to load pediatric & OB triage skill.',
            toolCalls: [
              { id: 'tc-skill', name: 'load_clinical_skill', arguments: { skill_id: 'pediatric-and-ob-triage' } }
            ],
            debugExchange: {
              endpoint: 'https://generativelanguage.googleapis.com/v1/interactions',
              method: 'POST',
              headers: { 'x-goog-api-key': '[REDACTED]' },
              requestBody: { model: 'gemini-4-helium', round: 0 },
              httpStatus: 200,
              durationMs: 420,
              responsePayload: { steps: ['call'] }
            }
          };
        }
        callbacks.onTextDelta?.('Seek prompt evaluation.');
        return {
          text: 'Seek prompt evaluation.',
          toolCalls: [],
          debugExchange: {
            endpoint: 'https://generativelanguage.googleapis.com/v1/interactions',
            method: 'POST',
            headers: { 'x-goog-api-key': '[REDACTED]' },
            requestBody: { model: 'gemini-4-helium', round: 1 },
            httpStatus: 200,
            durationMs: 510,
            responsePayload: { steps: ['answer'] }
          }
        };
      }
    };

    const traceUpdates: number[] = [];
    const res = await runTriageAgentTurn({
      userText: 'My 2-year-old has a mild barking cough only at night, breathing calmly.',
      priorMessages: [],
      providerId: 'gemini',
      model: 'gemini-4-helium',
      includeProfile: false,
      profile: null,
      serializeProfile: () => ({}),
      adapterOverride: traceAdapter,
      onTraceUpdate: (t) => traceUpdates.push(t.rounds.length)
    });

    expect(res.trace).toBeDefined();
    expect(res.trace?.systemPrompt).toContain('TriageKit');
    expect(res.trace?.thinkingSummary).toContain('pediatric & OB triage skill');
    expect(res.trace?.loadedSkills.some((s) => s.id === 'pediatric-and-ob-triage')).toBe(true);
    expect(res.trace?.rounds).toHaveLength(2);
    expect(res.trace?.rounds[0].toolCallIds).toContain('tc-skill');
    expect(traceUpdates.length).toBeGreaterThanOrEqual(2);

    // Compacting for localStorage drops bulky wire bodies while keeping prompt, skills & thinking
    const compacted = compactTraceForStorage(res.trace!);
    expect(compacted.compactedFromStorage).toBe(true);
    expect(compacted.systemPrompt).toContain('TriageKit');
    expect(compacted.loadedSkills).toHaveLength(1);
    expect(compacted.rounds[0].exchange.requestBody).toBeUndefined();
    expect(compacted.rounds[0].exchange.responsePayload).toBeUndefined();
  });

  it('coerces string/numeric tool arguments and preserves pre-screen emergency floor in check_red_flags', async () => {
    const preAlert = {
      ruleId: 'rf-dvt',
      title: 'Possible Deep Vein Thrombosis (DVT)',
      tier: 2 as const,
      reason: 'Unilateral swollen warm calf after long flight.',
      immediateAction: 'Go to the Emergency Department now for urgent venous ultrasound.',
      kbArticleId: 'deep-vein-thrombosis',
      source: 'deterministic_prescreen' as const
    };

    const res = (await executeClinicalTool(
      'check_red_flags',
      {
        symptoms: 'swelling, warm, firm, tender',
        age_years: '54',
        vitals: { hr: '86', spo2: '98', tempF: '98.7' },
        pregnant: 'false'
      },
      {
        compactMode: true,
        includeProfile: false,
        profile: null,
        serializeProfile: () => ({}),
        existingPreScreenAlerts: [preAlert]
      }
    )) as { highestTier: number | null; criticalAlerts: Array<{ ruleId: string }> };

    expect(res.highestTier).toBe(2);
    expect(res.criticalAlerts.some((a) => a.ruleId === 'rf-dvt')).toBe(true);
  });

  it('pre-grounds compact local turns with KB + Profile + user-adjacent safety alerts and syncs inline structured chart fields', async () => {
    let seenUserMessage = '';
    let seenSystemPrompt = '';
    const patchedCharts: Array<Record<string, unknown>> = [];

    const mockCompactAdapter: ProviderAdapter = {
      id: 'browser',
      async runTurn(req, callbacks) {
        seenSystemPrompt = req.systemPrompt;
        seenUserMessage = req.messages[req.messages.length - 1]?.content ?? '';
        const text = 'Go to the Emergency Department now for urgent evaluation of your head bump while taking Apixaban [[kb:head-injury-concussion]].';
        callbacks.onTextDelta?.(text);
        return {
          text,
          toolCalls: [],
          structuredChart: {
            dispositionTier: 2,
            possibilities: ['Intracranial hemorrhage risk on anticoagulant', 'Concussion'],
            returnPrecautions: ['Call 911 for confusion, vomiting, or worsening headache']
          }
        };
      }
    };

    const seniorProfile = createEmptyProfile();
    seniorProfile.ageYears = 74;
    seniorProfile.medications = [
      {
        id: 'm1',
        name: 'Apixaban (Eliquis)',
        dose: '5 mg',
        frequency: 'BID',
        purpose: 'AFib',
        highRiskFlag: 'anticoagulant'
      }
    ];

    const out = await runTriageAgentTurn({
      userText: 'I bumped my head on a kitchen cabinet an hour ago and have a mild headache.',
      priorMessages: [],
      providerId: 'browser',
      model: 'gemini-nano',
      includeProfile: true,
      profile: seniorProfile,
      serializeProfile: () => ({}),
      adapterOverride: mockCompactAdapter,
      onChartPatch: (patch) => patchedCharts.push(patch as Record<string, unknown>)
    });

    expect(seenSystemPrompt).toContain('DETERMINISTIC RED-FLAG PRE-SCREENER ALERTS');
    expect(seenUserMessage).toContain('[PATIENT PROFILE SUMMARY]:');
    expect(seenUserMessage).toContain('Apixaban (Eliquis) [HIGH-RISK: anticoagulant]');
    expect(seenUserMessage).toContain('[GROUNDED LOCAL KB REFERENCE]:');
    expect(seenUserMessage).toContain('[DETERMINISTIC SAFETY ALERTS ALREADY TRIGGERED');
    expect(out.preScreenAlerts.some((a) => a.tier <= 2)).toBe(true);
    expect(patchedCharts.some((p) => p.dispositionTier === 2)).toBe(true);
  });

  it('recovers from an empty strict-schema WebLLM completion by retrying plain json_object', async () => {
    let calls = 0;
    setWebLLMLoaderForTests(async (_model, onProgress) => {
      onProgress(100, 'Ready');
      return {
        chat: {
          completions: {
            create: async () => {
              calls++;
              if (calls === 1) {
                return { choices: [{ finish_reason: 'stop', message: { content: '' } }] };
              }
              return {
                choices: [
                  {
                    finish_reason: 'stop',
                    message: {
                      content: JSON.stringify({
                        action: 'respond',
                        disposition_tier: 1,
                        possibilities: ['Acute Coronary Syndrome'],
                        message: 'Call 911 immediately. Do not drive yourself.'
                      })
                    }
                  }
                ]
              };
            }
          }
        }
      };
    });

    const out = await webllmProvider.runTurn({ ...sampleReq, model: 'qwen3:0.6b', compactMode: true }, {});
    expect(calls).toBe(2);
    expect(out.text).toContain('Call 911 immediately');
    expect(out.structuredChart?.dispositionTier).toBe(1);
    expect(out.structuredChart?.possibilities).toEqual(['Acute Coronary Syndrome']);
    setWebLLMLoaderForTests(null);
  });

  it('automatically nudges a thinking model once when it returns an empty or header-only final reply after running tools', async () => {
    let calls = 0;
    const stubAdapter: ProviderAdapter = {
      id: 'openai',
      async runTurn(_req, callbacks) {
        calls++;
        if (calls === 1) {
          return {
            text: '',
            toolCalls: [{ id: 'tc1', name: 'search_medical_kb', arguments: { query: 'common cold' } }]
          };
        }
        if (calls === 2) {
          // Simulates thinking model burning turn budget and returning empty text after tool call
          return { text: '', toolCalls: [] };
        }
        const finalMsg =
          '**Recommended Urgency: Tier 5 — Supportive Home Care**\nPossibilities to discuss include a common cold [[kb:upper-respiratory-infection]].';
        callbacks.onTextDelta?.(finalMsg);
        return { text: finalMsg, toolCalls: [] };
      }
    };

    const res = await runTriageAgentTurn({
      userText: 'I have had a mild runny nose and sneezing for 2 days, no fever.',
      priorMessages: [],
      providerId: 'openai',
      model: 'qwen3.5:9b',
      includeProfile: false,
      profile: null,
      serializeProfile: () => ({}),
      adapterOverride: stubAdapter
    });

    expect(calls).toBe(3);
    expect(res.assistantText).toContain('Tier 5');
    expect(res.assistantText).toContain('common cold');
  });

  it('pins preScreenAlerts kbArticleId ahead of negated-clause keyword search in compact pre-grounding and recovers truncated JSON fields', async () => {
    let seenUserMessage = '';
    const captureAdapter: ProviderAdapter = {
      id: 'browser',
      async runTurn(req, callbacks) {
        seenUserMessage = req.messages[req.messages.length - 1]?.content ?? '';
        const text = '**Recommended Urgency: Tier 2 — Emergency Department Now** for possible DVT [[kb:deep-vein-thrombosis]].';
        callbacks.onTextDelta?.(text);
        return { text, toolCalls: [] };
      }
    };

    await runTriageAgentTurn({
      userText:
        'I flew 12 hours 3 days ago. My right calf is swollen, warm, firm, and tender when squeezed. I have NO chest pain and NO shortness of breath.',
      vitals: { hr: 86, spo2: 98, tempF: 98.7 },
      priorMessages: [],
      providerId: 'browser',
      model: 'gemini-nano',
      includeProfile: false,
      profile: null,
      serializeProfile: () => ({}),
      adapterOverride: captureAdapter
    });

    // Must pin DVT as Primary Match and NOT let "NO chest pain / NO shortness of breath" drag in ACS
    expect(seenUserMessage).toContain('Primary Match: Deep Vein Thrombosis');
    expect(seenUserMessage).not.toContain('Primary Match: Acute Coronary Syndrome');

    // Truncated JSON recovery preserves disposition_tier and possibilities
    const partial = parseLocalEnvelopeOutput(
      '{"action":"respond","disposition_tier":3,"possibilities":["Acute Rhinosinusitis","Viral URI"],"message":"Recommended Urgency: Tier 3 — Visit Urgent Care today'
    );
    expect(partial.structuredChart?.dispositionTier).toBe(3);
    expect(partial.structuredChart?.possibilities).toEqual(['Acute Rhinosinusitis', 'Viral URI']);
    expect(partial.text).toContain('Tier 3');
  });

  it('verifies extracted toolCoercion helpers and conditional non-emergent framing in compactPreGrounding', () => {
    expect(coerceStringArray('cough, runny nose; sneezing')).toEqual(['cough', 'runny nose', 'sneezing']);
    expect(coerceVitals({ hr: '88', spo2: '99%', tempF: '98.6' })).toEqual({
      hr: 88,
      spo2: 99,
      tempF: 98.6
    });
    expect(coerceCalculatorParams({ fever_over_38c: 'true', age_years: '24', cough: 'false' })).toEqual({
      fever_over_38c: true,
      age_years: 24,
      cough: false
    });

    const benign = buildCompactPreGroundingBlock(
      'I have a mild runny nose and sneezing for 2 days, no fever, no chest pain.',
      false,
      null,
      []
    );
    expect(benign.block).toContain('Tier 5 (Supportive Home Care)');
    expect(benign.block).toContain('ONLY escalate to ER/911 if');

    // Tier 4 conditions (e.g., BPPV / GERD) must NOT be falsely stamped as Tier 5
    const bppv = buildCompactPreGroundingBlock(
      'Brief 20-second room spinning vertigo whenever I roll over in bed, stops when still, no double vision or slurred speech.',
      false,
      null,
      []
    );
    expect(bppv.matchedArticleIds[0]).toBe('vertigo-bppv');
    expect(bppv.block).not.toContain('Tier 5 (Supportive Home Care)');
    expect(bppv.block).toContain('Tier 4 (Primary Care 24-72h)');
  });

  it('constrains local tool_name enum, rejects hallucinated tool names, and enforces respond-only final round', async () => {
    const withTools = buildLocalResponseSchema(CLINICAL_TOOLS) as {
      properties: { tool_name?: { enum?: string[] }; action: { enum: string[] } };
    };
    expect(withTools.properties.action.enum).toEqual(['call_tool', 'respond']);
    expect(withTools.properties.tool_name?.enum).toContain('search_medical_kb');
    expect(withTools.properties.tool_name?.enum).toContain('lookup_lab_test');

    const respondOnly = buildLocalResponseSchema([]);
    expect(respondOnly).toEqual(LOCAL_RESPOND_ONLY_SCHEMA);

    // Hallucinated tool name like "911" or "Emergency Department" must NEVER return an executable tool call
    const fakeTool = parseLocalEnvelopeOutput(
      JSON.stringify({ action: 'call_tool', tool_name: '911', tool_arguments: {} })
    );
    expect(fakeTool.toolCalls).toHaveLength(0);
    expect(fakeTool.malformedToolCallCount).toBe(1);

    // Final compact round forces tools: [] so a tool-calling local model cannot time out to empty fallback
    let observedFinalToolsLen = -1;
    let callIdx = 0;
    const toolHeavyAdapter: ProviderAdapter = {
      id: 'webllm',
      async runTurn(req, callbacks) {
        callIdx++;
        if (req.tools.length === 0) {
          observedFinalToolsLen = 0;
          const text = '**Recommended Urgency: Tier 5 — Supportive Home Care** [[kb:upper-respiratory-infection]].';
          callbacks.onTextDelta?.(text);
          return { text, toolCalls: [], structuredChart: { dispositionTier: 5 } };
        }
        return {
          text: '',
          toolCalls: [
            {
              id: `tc_${callIdx}`,
              name: callIdx === 1 ? 'search_medical_kb' : 'get_kb_article',
              arguments:
                callIdx === 1
                  ? { query: `cold ${callIdx}` }
                  : { article_id: 'upper-respiratory-infection', sections: [callIdx === 2 ? 'overview' : 'redFlags'] }
            }
          ]
        };
      }
    };

    const citedKb: string[] = [];
    const res = await runTriageAgentTurn({
      userText: 'Mild runny nose and sneezing for 2 days, no fever.',
      priorMessages: [],
      providerId: 'webllm',
      model: 'Qwen3.5-4B-q4f16_1-MLC',
      includeProfile: false,
      profile: null,
      serializeProfile: () => ({}),
      adapterOverride: toolHeavyAdapter,
      onCitation: (kind, id) => {
        if (kind === 'kb') citedKb.push(id);
      }
    });

    expect(observedFinalToolsLen).toBe(0);
    expect(res.assistantText).toContain('Tier 5');
    expect(citedKb).toContain('upper-respiratory-infection');
  });
});
