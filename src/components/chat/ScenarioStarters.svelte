<script lang="ts">
  import { PROVIDER_META } from '../../lib/ai/providers';
  import { appState } from '../../lib/stores/appState.svelte';
  import { settingsStore } from '../../lib/stores/settings.svelte';

  interface Props {
    onPickScenario: (prompt: string) => void;
  }

  let { onPickScenario }: Props = $props();

  const scenarios = [
    {
      title: 'Sore throat & fever (3 days)',
      tag: 'Centor Score · Tier 3',
      prompt:
        'I have had a really painful sore throat for 3 days, a fever of 101.2°F, tender swollen glands in the front of my neck, and no cough. Ibuprofen only helped a little.'
    },
    {
      title: 'Swollen painful calf after long flight',
      tag: 'Wells DVT · Red-Flag Check',
      prompt:
        'Two days after a 9-hour international flight, my right calf became noticeably swollen, warm, and aching when I walk.'
    },
    {
      title: 'Twisted right ankle playing basketball',
      tag: 'Ottawa Ankle Rules',
      prompt:
        'I rolled my right ankle inward playing basketball an hour ago. It is swollen on the outside, bruised a little, and sore, though I can limp more than 4 steps.'
    },
    {
      title: 'Sudden severe headache & stiff neck',
      tag: 'Immediate Red-Flag Demo',
      prompt:
        'I suddenly developed a severe headache with a fever of 102.5°F and a really stiff neck where it hurts to bend my chin forward.'
    }
  ];

  let providerReady = $derived(settingsStore.isActiveProviderReady);
  let activeMeta = $derived(PROVIDER_META[settingsStore.data.activeProvider]);
</script>

<div class="starter-wrap">
  <div class="welcome-head">
    <h2>Start a Systematic Health Triage</h2>
    <p>
      Describe your symptoms in plain English. TriageKit checks deterministic red flags first, walks
      through nursing <strong>OLD CARTS</strong> questions (1–2 at a time), consults our local
      Medical Knowledge Base, and builds an exportable <strong>SBAR</strong> clinician handoff.
    </p>
  </div>

  {#if !providerReady}
    <div class="onboarding-card">
      <div class="ob-head">
        <strong>Connect Your AI to Start Chatting</strong>
        <span class="badge badge-brand">Zero Backend · BYOK</span>
      </div>
      <p class="ob-desc">
        You can browse the full <button type="button" class="inline-link" onclick={() => appState.setTab('wiki')}>Medical Wiki &amp; Calculators</button> right now without an AI key, or connect one in 10 seconds:
      </p>

      <div class="ob-options">
        {#if settingsStore.browserAiStatus.availability === 'available' || settingsStore.browserAiStatus.availability === 'downloadable'}
          <button
            type="button"
            class="btn btn-primary btn-sm"
            onclick={() => settingsStore.setProvider('browser')}
          >
            ✨ Use Free On-Device Chrome AI
          </button>
        {/if}

        {#if settingsStore.showWebLLM}
          <button
            type="button"
            class="btn btn-primary btn-sm"
            onclick={() => settingsStore.setProvider('webllm')}
          >
            ⚡ Use Free Local WebGPU (WebLLM)
          </button>
        {/if}

        <button
          type="button"
          class="btn btn-sm"
          onclick={() => (appState.settingsModalOpen = true)}
        >
          🔑 Configure AI Provider (Ollama / Gemini / Claude / OpenAI / OpenRouter)
        </button>
      </div>
    </div>
  {:else}
    <div class="ready-strip">
      <span>
        Connected: <strong>{activeMeta.label}</strong> (<code>{settingsStore.activeModel}</code>)
      </span>
      <button type="button" class="inline-link" onclick={() => (appState.settingsModalOpen = true)}>
        Switch AI
      </button>
    </div>
  {/if}

  <div class="scenario-section">
    <div class="scenario-label">Or try an example scenario:</div>
    <div class="scenario-grid">
      {#each scenarios as sc}
        <button
          type="button"
          class="scenario-card"
          onclick={() => onPickScenario(sc.prompt)}
        >
          <span class="sc-title">{sc.title}</span>
          <span class="sc-tag">{sc.tag}</span>
        </button>
      {/each}
    </div>
  </div>
</div>

<style>
  .starter-wrap {
    padding: 12px 4px;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .welcome-head h2 {
    margin: 0 0 6px;
    font-size: 1.15rem;
  }

  .welcome-head p {
    margin: 0;
    font-size: 0.88rem;
    color: var(--text-secondary);
    line-height: 1.55;
  }

  .onboarding-card {
    padding: 14px;
    border-radius: var(--radius-lg);
    border: 1px solid var(--brand-border);
    background: var(--brand-soft);
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .ob-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    font-size: 0.92rem;
  }

  .ob-desc {
    margin: 0;
    font-size: 0.84rem;
    color: var(--text-secondary);
  }

  .ob-options {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .ready-strip {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 8px 12px;
    border-radius: var(--radius-md);
    background: var(--bg-subtle);
    border: 1px solid var(--border-subtle);
    font-size: 0.82rem;
  }

  .ready-strip code {
    font-family: var(--font-mono);
    font-size: 0.78rem;
  }

  .inline-link {
    border: none;
    background: transparent;
    color: var(--brand);
    font-weight: 700;
    text-decoration: underline;
    cursor: pointer;
    padding: 0;
    font-size: inherit;
  }

  .scenario-label {
    font-size: 0.78rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--text-muted);
    margin-bottom: 8px;
  }

  .scenario-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
    gap: 8px;
  }

  .scenario-card {
    text-align: left;
    padding: 11px 12px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-subtle);
    background: var(--bg-subtle);
    cursor: pointer;
    display: flex;
    flex-direction: column;
    gap: 4px;
    transition: border-color 0.14s ease, background-color 0.14s ease;
  }

  .scenario-card:hover {
    border-color: var(--brand);
    background: var(--brand-soft);
  }

  .sc-title {
    font-size: 0.86rem;
    font-weight: 700;
    color: var(--text-primary);
  }

  .sc-tag {
    font-size: 0.74rem;
    color: var(--text-muted);
  }
</style>
