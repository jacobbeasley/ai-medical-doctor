<script lang="ts">
  import { onMount } from 'svelte';
  import { checkBrowserAiAvailability } from '../lib/ai/providers/browserAi';
  import { PROVIDER_META, testProviderConnection } from '../lib/ai/providers';
  import { fetchOpenRouterToolModels } from '../lib/ai/providers/openrouter';
  import { fetchSelfHostedModels } from '../lib/ai/providers/selfhosted';
  import { clearWebLLMCache } from '../lib/ai/providers/webllm';
  import { getCompatibleWebLLMModels } from '../lib/ai/providers/webllmHardware';
  import { appState } from '../lib/stores/appState.svelte';
  import { settingsStore } from '../lib/stores/settings.svelte';
  import type { ProviderId, ProviderPreset } from '../lib/types/ai';

  interface Props {
    onClose: () => void;
  }

  let { onClose }: Props = $props();

  let visibleProviders = $derived<ProviderId[]>(
    settingsStore.showWebLLM
      ? ['browser', 'webllm', 'selfhosted', 'gemini', 'openrouter', 'anthropic', 'openai']
      : ['browser', 'selfhosted', 'gemini', 'openrouter', 'anthropic', 'openai']
  );

  let selectedTab = $state<ProviderId>(settingsStore.data.activeProvider);
  let testResult = $state<{ ok: boolean; message: string } | null>(null);
  let testing = $state(false);

  // OpenRouter live model catalog
  let orCatalog = $state<ProviderPreset[]>([]);
  let orCatalogLoading = $state(false);
  let orCatalogError = $state('');
  let orSearch = $state('');

  // Self-Hosted / Ollama live model discovery
  let selfModels = $state<ProviderPreset[]>([]);
  let selfModelsLoading = $state(false);
  let selfModelsError = $state('');
  let selfModelsEndpoint = $state('');
  let selfModelsLoaded = $state(false);
  let selfModelsSearch = $state('');
  let selfModelsAutoTriggered = $state(false);

  // WebLLM cache purge status
  let cacheMsg = $state('');

  let dialogEl: HTMLDivElement | undefined = $state();

  $effect(() => {
    if (selectedTab === 'webllm' && !settingsStore.showWebLLM) {
      selectedTab = 'browser';
    }
  });

  $effect(() => {
    if (selectedTab === 'selfhosted') {
      if (!selfModelsAutoTriggered) {
        selfModelsAutoTriggered = true;
        void loadSelfHostedModels();
      }
    } else {
      selfModelsAutoTriggered = false;
    }
  });

  let compatibleWebLLMModels = $derived(getCompatibleWebLLMModels(settingsStore.webgpu));

  let filteredSelfModels = $derived(
    selfModelsSearch.trim()
      ? selfModels.filter((m) => m.id.toLowerCase().includes(selfModelsSearch.toLowerCase()))
      : selfModels
  );

  let filteredOrCatalog = $derived(
    orSearch.trim()
      ? orCatalog
          .filter(
            (m) =>
              m.id.toLowerCase().includes(orSearch.toLowerCase()) ||
              m.label.toLowerCase().includes(orSearch.toLowerCase())
          )
          .slice(0, 30)
      : orCatalog.slice(0, 30)
  );

  function selectProviderTab(id: ProviderId) {
    selectedTab = id;
    settingsStore.setProvider(id);
    testResult = null;
  }

  async function refreshBrowserAi() {
    const status = await checkBrowserAiAvailability();
    settingsStore.setBrowserAiStatus(status);
  }

  async function handleTestConnection() {
    testing = true;
    testResult = null;
    try {
      const p = selectedTab;
      const key = p === 'browser' || p === 'webllm' ? undefined : settingsStore.data.keys[p];
      const baseUrl =
        p === 'selfhosted'
          ? settingsStore.data.selfhostedBaseUrl
          : p === 'openai'
            ? settingsStore.data.openaiBaseUrl
            : undefined;
      testResult = await testProviderConnection({
        provider: p,
        model: settingsStore.data.models[p],
        apiKey: key,
        baseUrl
      });
    } finally {
      testing = false;
    }
  }

  async function loadSelfHostedModels() {
    selfModelsLoading = true;
    selfModelsError = '';
    try {
      const res = await fetchSelfHostedModels(
        settingsStore.data.selfhostedBaseUrl,
        settingsStore.data.keys.selfhosted
      );
      selfModels = res.models;
      selfModelsEndpoint = res.endpointUsed;
      selfModelsLoaded = true;
    } catch (err) {
      selfModels = [];
      selfModelsLoaded = false;
      selfModelsError = err instanceof Error ? err.message : 'Unable to discover models from server.';
    } finally {
      selfModelsLoading = false;
    }
  }

  function applySelfHostedPresetUrl(url: string) {
    settingsStore.setSelfhostedBaseUrl(url);
    selfModelsAutoTriggered = true;
    void loadSelfHostedModels();
  }

  async function handleClearWebLLMCache() {
    const count = await clearWebLLMCache();
    cacheMsg =
      count > 0
        ? `Cleared ${count} cached WebLLM weight store(s) from browser storage.`
        : 'No cached WebLLM model weights found.';
  }

  async function loadOpenRouterModels() {
    orCatalogLoading = true;
    orCatalogError = '';
    try {
      orCatalog = await fetchOpenRouterToolModels();
    } catch (err) {
      orCatalogError = err instanceof Error ? err.message : 'Failed to fetch model catalog';
    } finally {
      orCatalogLoading = false;
    }
  }

  function handleKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      onClose();
      return;
    }
    if (e.key === 'Tab' && dialogEl) {
      const focusable = dialogEl.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), select:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }

  onMount(() => {
    const prev = document.activeElement as HTMLElement | null;
    dialogEl?.focus();
    return () => prev?.focus?.();
  });

  let activeMeta = $derived(PROVIDER_META[selectedTab]);
</script>

<svelte:window onkeydown={handleKeydown} />

<div
  class="modal-backdrop"
  role="presentation"
  onclick={(e) => {
    if (e.target === e.currentTarget) onClose();
  }}
>
  <div
    bind:this={dialogEl}
    class="modal-panel settings-modal"
    role="dialog"
    aria-modal="true"
    aria-labelledby="settings-title"
    tabindex="-1"
  >
    <div class="settings-head">
      <div>
        <h2 id="settings-title">Bring Your Own AI — Provider Settings</h2>
        <p class="subtitle">
          100% direct browser connection · Zero backend proxy · Keys go only from your browser to your chosen API.
        </p>
      </div>
      <button type="button" class="btn btn-sm btn-ghost close-btn" onclick={onClose} aria-label="Close settings">
        ✕ Close
      </button>
    </div>

    <!-- Provider Selector Tabs -->
    <div class="provider-tabs" role="tablist" aria-label="AI Providers">
      {#each visibleProviders as pid}
        <button
          type="button"
          role="tab"
          aria-selected={selectedTab === pid}
          class={['prov-tab', selectedTab === pid && 'active']}
          onclick={() => selectProviderTab(pid)}
        >
          <span>{PROVIDER_META[pid].shortLabel}</span>
          {#if PROVIDER_META[pid].isOnDevice}
            <span class="on-device-tag">Free · Local</span>
          {:else if pid === 'selfhosted'}
            <span class="on-device-tag">URL + Key</span>
          {/if}
        </button>
      {/each}
    </div>

    <!-- Selected Provider Config Panel -->
    <div class="provider-body" role="tabpanel">
      <div class="prov-desc-row">
        <div>
          <h3>{activeMeta.label}</h3>
          <p class="desc">{activeMeta.description}</p>
        </div>
        {#if activeMeta.keyUrl}
          <a
            href={activeMeta.keyUrl}
            target="_blank"
            rel="noopener noreferrer"
            class="btn btn-sm"
          >
            {activeMeta.keyUrlLabel} ↗
          </a>
        {/if}
      </div>

      {#if selectedTab === 'browser'}
        <div class="local-status-box">
          <div class="status-line">
            <span>
              Runtime Status:
              <strong
                class={[
                  settingsStore.browserAiStatus.availability === 'available' ? 'text-ok' : 'text-warn'
                ]}
              >
                {settingsStore.browserAiStatus.availability.toUpperCase()}
              </strong>
            </span>
            <button type="button" class="btn btn-sm" onclick={refreshBrowserAi}>
              Re-check Browser AI
            </button>
          </div>
          <p class="hint">{settingsStore.browserAiStatus.detail}</p>
          <p class="hint">
            Tip: Uses Chrome’s native <code>LanguageModel</code> API with automatic JSON-schema tool-calling support. Zero health data ever leaves your device.
          </p>
        </div>
      {:else if selectedTab === 'webllm'}
        <div class="local-status-box">
          <div class="status-line">
            <span>
              WebGPU Hardware:
              <strong class="text-ok">{settingsStore.webgpu.adapterDescription || 'Verified Desktop GPU'}</strong>
            </span>
            <span class="badge">
              {settingsStore.webgpu.hasF16 ? 'shader-f16' : 'f32'} · {settingsStore.webgpu.maxBufferSizeMB} MB buf
            </span>
          </div>
          <p class="hint">
            <strong>Experimental On-Device GPU Mode:</strong> Runs 3B–9B open-weight models directly in a browser Web Worker using TriageKit’s pre-grounded compact harness (weights download once into browser cache; sub-1B models are excluded). For maximum clinical reasoning depth, prefer a 9B+ local Ollama server or a frontier cloud model.
          </p>

          <div>
            <label class="field-label" for="webllm-model-select">
              Compatible WebGPU Model ({compatibleWebLLMModels.length} available for this GPU)
            </label>
            <select
              id="webllm-model-select"
              class="field-select"
              value={settingsStore.data.models.webllm}
              onchange={(e) => settingsStore.setModel('webllm', e.currentTarget.value)}
            >
              {#each compatibleWebLLMModels as preset}
                <option value={preset.id}>{preset.label}</option>
              {/each}
            </select>
          </div>

          <div class="cache-row">
            <button type="button" class="btn btn-sm btn-danger" onclick={handleClearWebLLMCache}>
              Delete Cached WebLLM Models
            </button>
            {#if cacheMsg}
              <span class="hint">{cacheMsg}</span>
            {/if}
          </div>
        </div>
      {:else if selectedTab === 'selfhosted'}
        <div class="cloud-fields">
          <div>
            <label class="field-label" for="selfhosted-base-url">
              Server Base URL (Ollama, LM Studio, vLLM, llama.cpp, or any OpenAI-compatible API)
            </label>
            <input
              id="selfhosted-base-url"
              type="url"
              class="field-input mono"
              placeholder="http://127.0.0.1:11434/v1"
              value={settingsStore.data.selfhostedBaseUrl}
              oninput={(e) => settingsStore.setSelfhostedBaseUrl(e.currentTarget.value)}
              onkeydown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  void loadSelfHostedModels();
                }
              }}
            />
            <div class="preset-url-row">
              <button
                type="button"
                class="btn btn-sm"
                onclick={() => applySelfHostedPresetUrl('http://127.0.0.1:11434/v1')}
              >
                Ollama (:11434)
              </button>
              <button
                type="button"
                class="btn btn-sm"
                onclick={() => applySelfHostedPresetUrl('http://127.0.0.1:1234/v1')}
              >
                LM Studio (:1234)
              </button>
              <button
                type="button"
                class="btn btn-sm"
                onclick={() => applySelfHostedPresetUrl('http://127.0.0.1:8000/v1')}
              >
                vLLM (:8000)
              </button>
            </div>
          </div>

          <div>
            <label class="field-label" for="selfhosted-api-key">
              API Key (Optional — leave blank for local Ollama / LM Studio)
            </label>
            <input
              id="selfhosted-api-key"
              type="password"
              autocomplete="off"
              class="field-input mono"
              placeholder={activeMeta.keyPlaceholder}
              value={settingsStore.data.keys.selfhosted}
              oninput={(e) => settingsStore.setApiKey('selfhosted', e.currentTarget.value)}
            />
          </div>

          <div>
            <label class="field-label" for="selfhosted-model-input">
              Model ID (Pick from discovered models below or type any model name)
            </label>
            <div class="self-model-row">
              <input
                id="selfhosted-model-input"
                type="text"
                class="field-input mono"
                placeholder="e.g. qwen3.5:9b, llama3.1:8b, gemma3:12b..."
                value={settingsStore.data.models.selfhosted}
                oninput={(e) => settingsStore.setModel('selfhosted', e.currentTarget.value)}
              />
              <button
                type="button"
                class="btn btn-sm"
                disabled={selfModelsLoading}
                onclick={loadSelfHostedModels}
              >
                {selfModelsLoading ? 'Listing...' : '🔍 List Models'}
              </button>
            </div>
          </div>

          <div class="or-catalog">
            {#if selfModelsError}
              <p class="hint text-warn">{selfModelsError}</p>
            {:else if selfModelsLoaded && selfModels.length === 0}
              <p class="hint">
                Connected to <code>{selfModelsEndpoint}</code>, but no models were listed yet (e.g. run <code>ollama pull qwen3.5:9b</code>). You can still type any model ID above.
              </p>
            {:else if selfModels.length > 0}
              <div class="or-head">
                <span class="hint text-ok">
                  ✓ Discovered {selfModels.length} model(s) from <code>{selfModelsEndpoint}</code>
                </span>
                {#if selfModels.length > 6}
                  <input
                    type="search"
                    class="field-input or-search"
                    placeholder="Filter server models..."
                    bind:value={selfModelsSearch}
                  />
                {/if}
              </div>
              <div class="or-list" role="listbox" aria-label="Discovered self-hosted models">
                {#each filteredSelfModels as m}
                  <button
                    type="button"
                    class={['or-item', settingsStore.data.models.selfhosted === m.id && 'or-item-active']}
                    onclick={() => settingsStore.setModel('selfhosted', m.id)}
                  >
                    <span class="mono">{m.id}</span>
                    {#if m.note}
                      <span class="hint">{m.note}</span>
                    {/if}
                  </button>
                {/each}
              </div>
            {:else if !selfModelsLoading}
              <div class="preset-url-row">
                <span class="hint">Suggested IDs:</span>
                {#each activeMeta.presets as preset}
                  <button
                    type="button"
                    class="btn btn-sm"
                    onclick={() => settingsStore.setModel('selfhosted', preset.id)}
                  >
                    {preset.id}
                  </button>
                {/each}
              </div>
            {/if}
          </div>

          <!-- Reasoning Depth (Thinking Level) -->
          <div>
            <label class="field-label" for="selfhosted-reasoning-depth">
              Reasoning Depth (For thinking models like Qwen3 / Qwen3.5 / DeepSeek-R1)
            </label>
            <select
              id="selfhosted-reasoning-depth"
              class="field-select"
              value={settingsStore.data.reasoningDepth}
              onchange={(e) =>
                settingsStore.setReasoningDepth(
                  e.currentTarget.value as 'auto' | 'low' | 'medium' | 'high'
                )}
            >
              <option value="auto">Auto (Recommended — Fast tool calls, Deep for emergencies &amp; PDFs)</option>
              <option value="low">Fast / Low Thinking</option>
              <option value="medium">Balanced / Medium Thinking</option>
              <option value="high">Deep / High Thinking</option>
            </select>
          </div>

          <p class="hint">
            <strong>CORS &amp; HTTPS Tip:</strong> Local loopback (<code>http://127.0.0.1</code> / <code>localhost</code>) works from HTTPS sites like GitHub Pages when CORS is enabled (for Ollama, launch with <code>OLLAMA_ORIGINS=*</code>). Remote non-localhost servers must use <code>https://</code>.
          </p>
        </div>
      {:else}
        <div class="cloud-fields">
          <div>
            <label class="field-label" for="api-key-input">{activeMeta.label} API Key</label>
            <input
              id="api-key-input"
              type="password"
              autocomplete="off"
              class="field-input mono"
              placeholder={activeMeta.keyPlaceholder}
              value={settingsStore.data.keys[selectedTab]}
              oninput={(e) =>
                settingsStore.setApiKey(
                  selectedTab as 'gemini' | 'openrouter' | 'anthropic' | 'openai',
                  e.currentTarget.value
                )}
            />
          </div>

          <div class="model-grid">
            <div>
              <label class="field-label" for="model-preset-select">Recommended Model</label>
              <select
                id="model-preset-select"
                class="field-select"
                value={settingsStore.data.models[selectedTab]}
                onchange={(e) => settingsStore.setModel(selectedTab, e.currentTarget.value)}
              >
                {#each activeMeta.presets as preset}
                  <option value={preset.id}>{preset.label}</option>
                {/each}
                {#if !activeMeta.presets.some((p) => p.id === settingsStore.data.models[selectedTab])}
                  <option value={settingsStore.data.models[selectedTab]}>
                    Custom: {settingsStore.data.models[selectedTab]}
                  </option>
                {/if}
              </select>
            </div>

            <div>
              <label class="field-label" for="model-custom-input">Custom Model ID</label>
              <input
                id="model-custom-input"
                type="text"
                class="field-input mono"
                value={settingsStore.data.models[selectedTab]}
                oninput={(e) => settingsStore.setModel(selectedTab, e.currentTarget.value)}
              />
            </div>
          </div>

          {#if selectedTab === 'openai'}
            <div>
              <label class="field-label" for="openai-base-url">
                Base URL (Optional — set for local Ollama / LM Studio)
              </label>
              <input
                id="openai-base-url"
                type="url"
                class="field-input mono"
                placeholder="https://api.openai.com/v1"
                value={settingsStore.data.openaiBaseUrl}
                oninput={(e) => settingsStore.setOpenaiBaseUrl(e.currentTarget.value)}
              />
            </div>
          {/if}

          {#if selectedTab === 'openrouter'}
            <div class="or-catalog">
              <div class="or-head">
                <button
                  type="button"
                  class="btn btn-sm"
                  disabled={orCatalogLoading}
                  onclick={loadOpenRouterModels}
                >
                  {orCatalogLoading ? 'Loading catalog...' : 'Browse Live Tool-Capable Models'}
                </button>
                {#if orCatalog.length > 0}
                  <input
                    type="search"
                    class="field-input or-search"
                    placeholder="Filter OpenRouter models..."
                    bind:value={orSearch}
                  />
                {/if}
              </div>
              {#if orCatalogError}
                <p class="hint text-err">{orCatalogError}</p>
              {/if}
              {#if filteredOrCatalog.length > 0}
                <div class="or-list">
                  {#each filteredOrCatalog as m}
                    <button
                      type="button"
                      class="or-item"
                      onclick={() => settingsStore.setModel('openrouter', m.id)}
                    >
                      <span class="mono">{m.id}</span>
                      <span class="hint">{m.note}</span>
                    </button>
                  {/each}
                </div>
              {/if}
            </div>
          {/if}
          <!-- Reasoning Depth (Thinking Level) -->
          <div>
            <label class="field-label" for="reasoning-depth-select">
              Reasoning Depth (Thinking Level · Prevents Output Cutoffs)
            </label>
            <select
              id="reasoning-depth-select"
              class="field-select"
              value={settingsStore.data.reasoningDepth}
              onchange={(e) =>
                settingsStore.setReasoningDepth(
                  e.currentTarget.value as 'auto' | 'low' | 'medium' | 'high'
                )}
            >
              <option value="auto">Auto (Recommended — Fast tool calls, Deep for emergencies &amp; PDFs)</option>
              <option value="low">Fast / Low Thinking (Lowest latency &amp; cost)</option>
              <option value="medium">Balanced / Medium Thinking</option>
              <option value="high">Deep / High Thinking (Max clinical reasoning depth)</option>
            </select>
            <p class="hint">
              Controls model reasoning effort while keeping generous output token headroom so safety netting &amp; tool calls never truncate.
            </p>
          </div>
        </div>
      {/if}

      <!-- Connection Test -->
      <div class="test-bar">
        <button
          type="button"
          class="btn btn-sm"
          disabled={testing || (selectedTab === 'browser' && settingsStore.browserAiStatus.availability === 'unavailable')}
          onclick={handleTestConnection}
        >
          {testing ? 'Testing...' : '⚡ Test Connection'}
        </button>
        {#if testResult}
          <span
            class={['test-msg', testResult.ok ? 'text-ok' : 'text-err']}
            role="status"
            aria-live="polite"
          >
            {testResult.ok ? '✓ ' : '✕ '}{testResult.message}
          </span>
        {/if}
      </div>
    </div>

    <!-- Key Storage & Privacy Footer -->
    <div class="storage-footer">
      <fieldset class="storage-radios">
        <legend class="sr-only">API Key Storage Mode</legend>
        <span class="storage-label">API key storage:</span>
        <label>
          <input
            type="radio"
            name="key-storage-mode"
            value="local"
            checked={settingsStore.data.keyStorageMode === 'local'}
            onchange={() => settingsStore.setKeyStorageMode('local')}
          />
          Remember on this device
        </label>
        <label>
          <input
            type="radio"
            name="key-storage-mode"
            value="session"
            checked={settingsStore.data.keyStorageMode === 'session'}
            onchange={() => settingsStore.setKeyStorageMode('session')}
          />
          Session only (forget on tab close)
        </label>
      </fieldset>

      <div class="footer-btns">
        <button
          type="button"
          class="btn btn-sm btn-danger"
          onclick={() => {
            settingsStore.clearAllKeys();
            appState.announce('All stored API keys cleared.');
          }}
        >
          Clear Keys
        </button>
        <button type="button" class="btn btn-primary" onclick={onClose}>
          Save &amp; Done
        </button>
      </div>
    </div>

    {#if !settingsStore.showWebLLM && settingsStore.webgpu.checked}
      <p class="hw-footnote">
        Local WebGPU (WebLLM) is automatically hidden on this device: {settingsStore.webgpu.reasonIfUnsupported}
      </p>
    {/if}
  </div>
</div>

<style>
  .settings-modal {
    display: flex;
    flex-direction: column;
    gap: 14px;
    max-width: 680px;
  }

  .settings-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
  }

  .close-btn {
    flex-shrink: 0;
    white-space: nowrap;
  }

  h2 {
    margin: 0 0 4px;
    font-size: 1.15rem;
  }

  h3 {
    margin: 0 0 4px;
    font-size: 0.98rem;
  }

  .subtitle,
  .desc,
  .hint {
    margin: 0;
    font-size: 0.82rem;
    color: var(--text-muted);
  }

  .provider-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .prov-tab {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 36px;
    padding: 6px 11px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-subtle);
    background: var(--bg-subtle);
    color: var(--text-secondary);
    font-size: 0.82rem;
    font-weight: 700;
    cursor: pointer;
  }

  .prov-tab.active {
    background: var(--brand-soft);
    border-color: var(--brand);
    color: var(--brand);
  }

  .on-device-tag {
    font-size: 0.68rem;
    padding: 1px 6px;
    border-radius: var(--radius-pill);
    background: var(--tier5-bg);
    color: var(--tier5-text);
  }

  .provider-body {
    padding: 14px;
    border-radius: var(--radius-lg);
    background: var(--bg-subtle);
    border: 1px solid var(--border-subtle);
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .prov-desc-row {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    justify-content: space-between;
    gap: 10px;
  }

  .local-status-box,
  .cloud-fields {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .status-line {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    font-size: 0.86rem;
  }

  .model-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
  }

  @media (max-width: 560px) {
    .model-grid {
      grid-template-columns: 1fr;
    }
  }

  .mono {
    font-family: var(--font-mono);
    font-size: 0.84rem;
  }

  .or-catalog {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .or-head {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
  }

  .or-search {
    flex: 1;
    min-width: 160px;
  }

  .or-list {
    max-height: 150px;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 4px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-subtle);
    background: var(--bg-surface);
  }

  .or-item {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    text-align: left;
    padding: 6px 8px;
    border-radius: 6px;
    border: none;
    background: transparent;
    cursor: pointer;
  }

  .or-item:hover,
  .or-item-active {
    background: var(--brand-soft);
  }

  .preset-url-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    margin-top: 6px;
  }

  .self-model-row {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: stretch;
  }

  .self-model-row .field-input {
    flex: 1;
    min-width: 190px;
  }

  .cache-row,
  .test-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
  }

  .test-msg {
    font-size: 0.82rem;
    font-weight: 600;
  }

  .text-ok {
    color: var(--tier5-text);
  }

  .text-warn {
    color: var(--tier3-text);
  }

  .text-err {
    color: var(--tier1-text);
  }

  .storage-footer {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding-top: 10px;
    border-top: 1px solid var(--border-subtle);
  }

  .storage-radios {
    border: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px;
    font-size: 0.82rem;
  }

  .storage-radios label {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    cursor: pointer;
  }

  .storage-label {
    font-weight: 700;
    color: var(--text-secondary);
  }

  .footer-btns {
    display: flex;
    gap: 8px;
    align-items: center;
  }

  .hw-footnote {
    margin: 0;
    font-size: 0.75rem;
    color: var(--text-muted);
  }
</style>
