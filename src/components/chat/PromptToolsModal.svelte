<script lang="ts">
  import { onMount } from 'svelte';
  import { summarizeChartForSystemContext } from '../../lib/ai/agentLoop';
  import { buildTriageSystemPrompt } from '../../lib/ai/systemPrompt';
  import { CLINICAL_TOOLS } from '../../lib/ai/toolDefinitions';
  import { CLINICAL_SKILLS } from '../../lib/kb/skills';
  import { appState } from '../../lib/stores/appState.svelte';
  import { settingsStore } from '../../lib/stores/settings.svelte';
  import type { ChatSession } from '../../lib/types/ai';

  interface Props {
    session: ChatSession;
    onClose: () => void;
  }

  let { session, onClose }: Props = $props();
  let activeTab = $state<'prompt' | 'tools' | 'skills'>('prompt');
  let copied = $state(false);
  let dialogEl: HTMLDivElement | undefined = $state();

  let compactMode = $derived(
    settingsStore.data.activeProvider === 'browser' || settingsStore.data.activeProvider === 'webllm'
  );
  let liveSystemPrompt = $derived(
    buildTriageSystemPrompt({
      compactMode,
      profileEnabled: session.includeProfile,
      preScreenAlerts: session.emergencyAlerts,
      sessionSummary: summarizeChartForSystemContext(session.chart)
    })
  );

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(liveSystemPrompt);
      copied = true;
      setTimeout(() => (copied = false), 1800);
    } catch {
      copied = false;
    }
  }

  function formatJson(v: unknown): string {
    return JSON.stringify(v, null, 2);
  }

  function handleKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      onClose();
      return;
    }
    if (e.key === 'Tab' && dialogEl) {
      const focusable = dialogEl.querySelectorAll<HTMLElement>(
        'button:not([disabled]), summary, a[href], [tabindex]:not([tabindex="-1"])'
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
    return () => {
      prev?.focus?.();
    };
  });
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="modal-backdrop no-print" onkeydown={handleKeydown}>
  <div
    bind:this={dialogEl}
    class="modal-panel inspector-modal"
    role="dialog"
    aria-modal="true"
    aria-labelledby="prompt-inspector-title"
    tabindex="-1"
  >
    <div class="modal-head">
      <div>
        <h2 id="prompt-inspector-title">🔬 Prompt, Tools &amp; Nursing Skills Inspector</h2>
        <p class="subtitle">
          Inspect the exact live system prompt, all {CLINICAL_TOOLS.length} registered clinical tool schemas, and all {CLINICAL_SKILLS.length} progressive-disclosure nursing skills.
        </p>
      </div>
      <button type="button" class="btn btn-sm btn-ghost" onclick={onClose} aria-label="Close inspector">
        ✕ Close
      </button>
    </div>

    <div class="ins-tabs" role="tablist" aria-label="Inspector sections">
      <button
        type="button"
        role="tab"
        aria-selected={activeTab === 'prompt'}
        class={['ins-tab', activeTab === 'prompt' && 'active']}
        onclick={() => (activeTab = 'prompt')}
      >
        📋 Live System Prompt
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={activeTab === 'tools'}
        class={['ins-tab', activeTab === 'tools' && 'active']}
        onclick={() => (activeTab = 'tools')}
      >
        🔧 Tools ({CLINICAL_TOOLS.length})
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={activeTab === 'skills'}
        class={['ins-tab', activeTab === 'skills' && 'active']}
        onclick={() => (activeTab = 'skills')}
      >
        🩺 Nursing Skills ({CLINICAL_SKILLS.length})
      </button>
    </div>

    <div class="ins-panel" role="tabpanel">
      {#if activeTab === 'prompt'}
        <div class="panel-top">
          <span class="meta-line mono">
            {liveSystemPrompt.length.toLocaleString()} chars · {compactMode ? 'compact' : 'full'} mode ·
            profile={session.includeProfile ? 'on' : 'guest'} ·
            alerts={session.emergencyAlerts.length}
          </span>
          <button type="button" class="btn btn-sm" onclick={copyPrompt}>
            {copied ? '✓ Copied Prompt' : 'Copy System Prompt'}
          </button>
        </div>
        <pre class="modal-pre">{liveSystemPrompt}</pre>
      {:else if activeTab === 'tools'}
        <div class="acc-stack">
          {#each CLINICAL_TOOLS as tool (tool.name)}
            <details class="item-acc">
              <summary class="item-sum">
                <span class="mono">{tool.name}</span>
                <span class="item-meta">
                  {Object.keys(tool.parameters.properties).length} param(s)
                  {tool.parameters.required?.length ? ` · req: ${tool.parameters.required.join(', ')}` : ''}
                </span>
              </summary>
              <div class="item-body">
                <p class="item-desc">{tool.description}</p>
                <pre class="modal-pre compact">{formatJson(tool.parameters)}</pre>
              </div>
            </details>
          {/each}
        </div>
      {:else}
        <div class="panel-top">
          <span class="meta-line">
            Progressive-disclosure playbooks loaded on demand via <code>load_clinical_skill</code>.
          </span>
          <button
            type="button"
            class="btn btn-sm"
            onclick={() => {
              onClose();
              appState.openWikiSkills(true);
            }}
          >
            Open Full Skills Tab in Wiki →
          </button>
        </div>
        <div class="acc-stack">
          {#each CLINICAL_SKILLS as skill (skill.id)}
            <details class="item-acc">
              <summary class="item-sum">
                <span>{skill.title}</span>
                <span class="item-meta mono">{skill.id} · {skill.phase.toUpperCase()}</span>
              </summary>
              <div class="item-body">
                <p class="item-desc"><strong>When loaded:</strong> {skill.whenToLoad}</p>
                <p class="item-desc">{skill.summary}</p>
                <ol class="skill-ol">
                  {#each skill.checklist as step}
                    <li>{step}</li>
                  {/each}
                </ol>
              </div>
            </details>
          {/each}
        </div>
      {/if}
    </div>
  </div>
</div>

<style>
  .inspector-modal {
    max-width: 780px;
    max-height: 86dvh;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .modal-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
  }

  .modal-head h2 {
    margin: 0;
    font-size: 1.05rem;
  }

  .subtitle {
    margin: 4px 0 0;
    font-size: 0.8rem;
    color: var(--text-muted);
  }

  .ins-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    border-bottom: 1px solid var(--border-subtle);
    padding-bottom: 8px;
  }

  .ins-tab {
    border: 1px solid var(--border-subtle);
    background: var(--bg-subtle);
    color: var(--text-secondary);
    border-radius: var(--radius-md);
    padding: 6px 10px;
    font-size: 0.8rem;
    font-weight: 700;
    cursor: pointer;
    min-height: 36px;
  }

  .ins-tab.active {
    background: var(--brand);
    border-color: var(--brand);
    color: var(--brand-text);
  }

  .ins-panel {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .panel-top {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .meta-line {
    font-size: 0.74rem;
    color: var(--text-muted);
  }

  .modal-pre {
    margin: 0;
    padding: 10px;
    border-radius: var(--radius-md);
    background: var(--bg-subtle);
    border: 1px solid var(--border-subtle);
    font-family: var(--font-mono);
    font-size: 0.74rem;
    line-height: 1.48;
    white-space: pre-wrap;
    word-break: break-word;
    overflow: auto;
    max-height: 54dvh;
  }

  .modal-pre.compact {
    max-height: 220px;
  }

  .acc-stack {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .item-acc {
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    background: var(--bg-subtle);
    font-size: 0.8rem;
  }

  .item-sum {
    list-style: none;
    cursor: pointer;
    padding: 8px 10px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    font-weight: 700;
  }

  .item-sum::-webkit-details-marker {
    display: none;
  }

  .item-meta {
    font-size: 0.72rem;
    font-weight: 600;
    color: var(--text-muted);
  }

  .item-body {
    padding: 8px 10px 10px;
    border-top: 1px solid var(--border-subtle);
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .item-desc {
    margin: 0;
    font-size: 0.78rem;
    color: var(--text-secondary);
    line-height: 1.45;
  }

  .skill-ol {
    margin: 0;
    padding-left: 18px;
    font-size: 0.76rem;
    line-height: 1.45;
  }
</style>
