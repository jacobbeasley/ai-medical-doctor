import type { ProviderAdapter, ProviderId, ProviderPreset } from '../../types/ai';
import { anthropicProvider } from './anthropic';
import { browserAiProvider } from './browserAi';
import { geminiProvider } from './gemini';
import { openaiProvider } from './openai';
import { openrouterProvider } from './openrouter';
import { selfhostedProvider } from './selfhosted';
import { webllmProvider } from './webllm';
import { WEBLLM_MODEL_PRESETS } from './webllmHardware';

export interface ProviderMetadata {
  id: ProviderId;
  label: string;
  shortLabel: string;
  isOnDevice: boolean;
  requiresKey: boolean;
  keyUrl?: string;
  keyUrlLabel?: string;
  keyPlaceholder?: string;
  description: string;
  presets: ProviderPreset[];
}

export const PROVIDER_META: Record<ProviderId, ProviderMetadata> = {
  browser: {
    id: 'browser',
    label: 'Browser Built-in AI',
    shortLabel: 'Browser AI',
    isOnDevice: true,
    requiresKey: false,
    description:
      'Runs Chrome’s built-in on-device Gemini Nano model via the LanguageModel API. 100% private, zero API key, zero network traffic.',
    presets: [{ id: 'gemini-nano', label: 'Gemini Nano (Chrome Built-in)' }]
  },
  webllm: {
    id: 'webllm',
    label: 'WebLLM (Local WebGPU)',
    shortLabel: 'WebLLM GPU',
    isOnDevice: true,
    requiresKey: false,
    description:
      'Runs open-weight models directly on your GPU inside a Web Worker via WebGPU. 100% private after one-time cached download; shown only on capable hardware.',
    presets: WEBLLM_MODEL_PRESETS
  },
  selfhosted: {
    id: 'selfhosted',
    label: 'Ollama / Self-Hosted',
    shortLabel: 'Ollama / Custom',
    isOnDevice: false,
    requiresKey: false,
    keyPlaceholder: 'Optional API key (leave blank for local Ollama / LM Studio)',
    description:
      'Connect to any OpenAI-compatible server — local Ollama, LM Studio, vLLM, llama.cpp, LiteLLM, or your own private endpoint — with any URL, optional API key, automatic model discovery, and free-text model selection.',
    presets: [
      { id: 'qwen3.5:9b', label: 'qwen3.5:9b (Benchmarked 88% / 95% Hard Exact on Ollama)' },
      { id: 'qwen3:8b', label: 'qwen3:8b (Ollama)' },
      { id: 'qwen3:4b', label: 'qwen3:4b (Lighter Ollama)' },
      { id: 'llama3.1:8b', label: 'llama3.1:8b (Ollama)' },
      { id: 'gemma3:12b', label: 'gemma3:12b (Ollama)' }
    ]
  },
  gemini: {
    id: 'gemini',
    label: 'Google Gemini',
    shortLabel: 'Gemini',
    isOnDevice: false,
    requiresKey: true,
    keyUrl: 'https://aistudio.google.com/apikey',
    keyUrlLabel: 'Get Gemini API Key',
    keyPlaceholder: 'AIzaSy...',
    description:
      'Direct browser connection to the Google Gemini Interactions API (v1/interactions, store: false) with native streaming & tool calling.',
    presets: [
      { id: 'gemini-4-hydrogen', label: 'Gemini 4 Hydrogen (Default · Fast & Balanced)' },
      { id: 'gemini-4-helium', label: 'Gemini 4 Helium (Fast & Cost-Effective)' },
      { id: 'gemini-4-neon', label: 'Gemini 4 Neon (Frontier Intelligence)' },
      { id: 'gemini-4-carbon', label: 'Gemini 4 Carbon (Deepest Reasoning)' },
      { id: 'gemini-3.5-flash-lite', label: 'Gemini 3.5 Flash-Lite (Lowest Cost / Fast)' }
    ]
  },
  openrouter: {
    id: 'openrouter',
    label: 'OpenRouter',
    shortLabel: 'OpenRouter',
    isOnDevice: false,
    requiresKey: true,
    keyUrl: 'https://openrouter.ai/keys',
    keyUrlLabel: 'Get OpenRouter Key',
    keyPlaceholder: 'sk-or-v1-...',
    description:
      'Unified gateway to 100+ tool-calling models across providers with direct browser CORS support and searchable live catalog.',
    presets: [
      { id: 'anthropic/claude-sonnet-4.6', label: 'Claude Sonnet 4.6 (via OpenRouter)' },
      { id: 'google/gemini-2.5-pro', label: 'Gemini Pro (via OpenRouter)' },
      { id: 'openai/gpt-4.1', label: 'OpenAI GPT-4.1 (via OpenRouter)' },
      { id: 'openai/gpt-4.1-mini', label: 'OpenAI GPT-4.1 Mini (Fast & Low Cost)' },
      { id: 'meta-llama/llama-3.3-70b-instruct', label: 'Llama 3.3 70B Instruct' }
    ]
  },
  anthropic: {
    id: 'anthropic',
    label: 'Anthropic Claude',
    shortLabel: 'Anthropic',
    isOnDevice: false,
    requiresKey: true,
    keyUrl: 'https://console.anthropic.com/settings/keys',
    keyUrlLabel: 'Get Anthropic Key',
    keyPlaceholder: 'sk-ant-...',
    description:
      'Direct browser connection to Anthropic Messages API using anthropic-dangerous-direct-browser-access for BYOK usage.',
    presets: [
      { id: 'claude-sonnet-4-6', label: 'Claude Sonnet 4.6 (Balanced)' },
      { id: 'claude-opus-4-6', label: 'Claude Opus 4.6 (Highest Reasoning)' },
      { id: 'claude-haiku-4-5', label: 'Claude Haiku 4.5 (Fastest)' }
    ]
  },
  openai: {
    id: 'openai',
    label: 'OpenAI / Compatible',
    shortLabel: 'OpenAI',
    isOnDevice: false,
    requiresKey: true,
    keyUrl: 'https://platform.openai.com/api-keys',
    keyUrlLabel: 'Get OpenAI Key',
    keyPlaceholder: 'sk-proj-...',
    description:
      'Direct browser connection to OpenAI Chat Completions — or set a custom Base URL (e.g., Ollama / LM Studio) for local OpenAI-compatible servers.',
    presets: [
      { id: 'gpt-4.1', label: 'GPT-4.1 (Recommended)' },
      { id: 'gpt-4.1-mini', label: 'GPT-4.1 Mini (Fast & Cost-Effective)' },
      { id: 'gpt-4o', label: 'GPT-4o' },
      { id: 'o4-mini', label: 'o4-mini (Reasoning)' }
    ]
  }
};

export const PROVIDER_ADAPTERS: Record<ProviderId, ProviderAdapter> = {
  browser: browserAiProvider,
  webllm: webllmProvider,
  selfhosted: selfhostedProvider,
  gemini: geminiProvider,
  openrouter: openrouterProvider,
  anthropic: anthropicProvider,
  openai: openaiProvider
};

export function getProviderAdapter(id: ProviderId): ProviderAdapter {
  return PROVIDER_ADAPTERS[id];
}

export async function testProviderConnection(params: {
  provider: ProviderId;
  model: string;
  apiKey?: string;
  baseUrl?: string;
}): Promise<{ ok: boolean; message: string }> {
  const adapter = getProviderAdapter(params.provider);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 18000);

  try {
    const res = await adapter.runTurn(
      {
        model: params.model,
        apiKey: params.apiKey,
        baseUrl: params.baseUrl,
        systemPrompt: 'Reply with the single word OK.',
        messages: [{ role: 'user', content: 'Connection check: reply with OK.' }],
        tools: [],
        compactMode: true
      },
      {},
      controller.signal
    );
    return {
      ok: true,
      message: `Connected cleanly to ${PROVIDER_META[params.provider].label} (${params.model}). Sample reply: "${(res.text || 'OK').slice(0, 60)}"`
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : String(err)
    };
  } finally {
    clearTimeout(timer);
  }
}
