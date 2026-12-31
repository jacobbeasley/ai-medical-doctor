<script lang="ts">
  import { appState } from '../../lib/stores/appState.svelte';
  import type { ToolCallRecord } from '../../lib/types/ai';

  interface Props {
    toolCalls: ToolCallRecord[];
  }

  let { toolCalls }: Props = $props();
  let expandedJsonIds = $state<Record<string, boolean>>({});

  function toolMeta(name: string): { icon: string; label: string } {
    switch (name) {
      case 'check_red_flags':
        return { icon: '🛡️', label: 'Red-Flag Safety Check' };
      case 'search_medical_kb':
        return { icon: '📚', label: 'Medical KB Search' };
      case 'get_kb_article':
        return { icon: '📖', label: 'Read Triage Monograph' };
      case 'search_medlineplus':
        return { icon: '🏛️', label: 'NIH MedlinePlus Lookup' };
      case 'get_medlineplus_topic':
        return { icon: '📚', label: 'Read Full NIH MedlinePlus Topic' };
      case 'lookup_medication_safety':
        return { icon: '💊', label: 'FDA Drug Safety Lookup' };
      case 'lookup_lab_test':
        return { icon: '🧪', label: 'NIH Lab Test Lookup' };
      case 'load_clinical_skill':
        return { icon: '📋', label: 'Loaded Nursing Skill' };
      case 'check_symptom_differential':
        return { icon: '🔍', label: 'Symptom Differential Matrix' };
      case 'run_clinical_calculator':
        return { icon: '🧮', label: 'Clinical Score Calculator' };
      case 'update_triage_chart':
        return { icon: '📝', label: 'Updated Triage Chart' };
      case 'get_patient_profile':
        return { icon: '👤', label: 'Checked Local Health Profile' };
      case 'propose_profile_memory':
        return { icon: '💾', label: 'Proposed Profile Memory' };
      default:
        return { icon: '🔧', label: name };
    }
  }

  function summarizeResult(tc: ToolCallRecord): string {
    if (tc.status === 'running') return 'Running...';
    if (tc.status === 'error') return tc.error || 'Error';
    const r = tc.result as Record<string, unknown> | undefined;
    if (!r) return 'Done';

    if (tc.name === 'check_red_flags') {
      const crits = Array.isArray(r.criticalAlerts) ? r.criticalAlerts.length : 0;
      const urg = Array.isArray(r.urgentFlags) ? r.urgentFlags.length : 0;
      return crits > 0
        ? `${crits} critical alert(s)`
        : urg > 0
          ? `${urg} urgent flag(s)`
          : '0 critical triggers';
    }
    if (
      tc.name === 'search_medical_kb' ||
      tc.name === 'search_medlineplus' ||
      tc.name === 'lookup_medication_safety' ||
      tc.name === 'lookup_lab_test'
    ) {
      return `${r.count ?? 0} match(es)`;
    }
    if ((tc.name === 'get_kb_article' || tc.name === 'get_medlineplus_topic') && typeof r.title === 'string') {
      return r.title;
    }
    if (tc.name === 'load_clinical_skill' && typeof r.title === 'string') {
      return String(tc.arguments.skill_id ?? r.title);
    }
    if (tc.name === 'run_clinical_calculator' && r.score !== undefined) {
      return `${r.name}: ${r.score}`;
    }
    if (tc.name === 'update_triage_chart') {
      return r.dispositionTier ? `Tier ${r.dispositionTier} updated` : 'Chart synced';
    }
    if (tc.name === 'get_patient_profile') {
      return r.enabled === false ? 'Guest mode (disabled)' : 'Baseline loaded';
    }
    if (tc.name === 'propose_profile_memory') {
      return 'Awaiting your confirmation';
    }
    return 'Done';
  }
  function getMedlineMatches(tc: ToolCallRecord): Array<{ id: string; title: string; url: string }> {
    if (tc.name !== 'search_medlineplus' || !tc.result || typeof tc.result !== 'object') return [];
    const r = tc.result as { matches?: Array<{ id?: string; title?: string; url?: string }> };
    if (!Array.isArray(r.matches)) return [];
    return r.matches
      .filter((m): m is { id: string; title: string; url: string } =>
        Boolean(m && typeof m.id === 'string' && typeof m.title === 'string')
      )
      .slice(0, 3);
  }

  function getArticleReferences(tc: ToolCallRecord): string[] {
    if (tc.name !== 'get_kb_article' || !tc.result || typeof tc.result !== 'object') return [];
    const r = tc.result as { references?: unknown };
    return Array.isArray(r.references) ? r.references.map(String) : [];
  }

  function getMedlineSingleResult(tc: ToolCallRecord): { title?: string; url?: string } {
    if (!tc.result || typeof tc.result !== 'object') return {};
    const r = tc.result as { title?: unknown; url?: unknown };
    return {
      title: typeof r.title === 'string' ? r.title : undefined,
      url: typeof r.url === 'string' ? r.url : undefined
    };
  }

  function getDrugMatches(tc: ToolCallRecord): Array<{ id: string; genericName: string; dailymedUrl: string }> {
    if (tc.name !== 'lookup_medication_safety' || !tc.result || typeof tc.result !== 'object') return [];
    const r = tc.result as { matches?: Array<{ id?: string; genericName?: string; dailymedUrl?: string }> };
    if (!Array.isArray(r.matches)) return [];
    return r.matches
      .filter((m): m is { id: string; genericName: string; dailymedUrl: string } =>
        Boolean(m && typeof m.id === 'string' && typeof m.genericName === 'string')
      )
      .slice(0, 3);
  }

  function getLabMatches(tc: ToolCallRecord): Array<{ id: string; title: string; url: string }> {
    if (tc.name !== 'lookup_lab_test' || !tc.result || typeof tc.result !== 'object') return [];
    const r = tc.result as { matches?: Array<{ id?: string; title?: string; url?: string }> };
    if (!Array.isArray(r.matches)) return [];
    return r.matches
      .filter((m): m is { id: string; title: string; url: string } =>
        Boolean(m && typeof m.id === 'string' && typeof m.title === 'string')
      )
      .slice(0, 3);
  }

  function formatResultJson(result: unknown): string {
    return JSON.stringify(result, null, 2);
  }
</script>

{#if toolCalls.length > 0}
  <div class="trace-group" aria-label="Verified local tool calls">
    <div class="trace-label">VERIFIED LOCAL KB &amp; CLINICAL TOOLS ({toolCalls.length})</div>
    {#each toolCalls as tc (tc.id)}
      <details class="trace-item">
        <summary class="trace-summary">
          <span class="trace-left">
            <span aria-hidden="true">{toolMeta(tc.name).icon}</span>
            <span class="trace-name">{toolMeta(tc.name).label}</span>
          </span>
          <span class="trace-right">
            <span
              class={['badge', tc.status === 'error' && 'tier-1', tc.status === 'done' && 'badge-brand']}
            >
              {summarizeResult(tc)}
            </span>
          </span>
        </summary>

        <div class="trace-body">
          <div class="trace-links">
            {#if tc.name === 'get_kb_article' && typeof tc.arguments.article_id === 'string'}
              <button
                type="button"
                class="btn btn-sm"
                onclick={() => appState.openWikiArticle(String(tc.arguments.article_id), true)}
              >
                Open in Wiki →
              </button>
            {:else if tc.name === 'load_clinical_skill'}
              <button
                type="button"
                class="btn btn-sm"
                onclick={() => appState.openWikiSkills(true)}
              >
                View in Wiki →
              </button>
            {:else if tc.name === 'run_clinical_calculator' && typeof tc.arguments.calculator === 'string'}
              <button
                type="button"
                class="btn btn-sm"
                onclick={() => appState.openWikiCalculator(String(tc.arguments.calculator), true)}
              >
                Open Calculator →
              </button>
            {:else if tc.name === 'get_medlineplus_topic' && typeof tc.arguments.topic_id === 'string'}
              <button
                type="button"
                class="btn btn-sm"
                onclick={() => appState.openMedlineTopic(String(tc.arguments.topic_id), true)}
              >
                📚 Open {getMedlineSingleResult(tc).title || 'NIH Topic'} in Wiki →
              </button>
              {#if getMedlineSingleResult(tc).url}
                <a
                  href={getMedlineSingleResult(tc).url}
                  target="_blank"
                  rel="noopener noreferrer"
                  class="btn btn-sm"
                >
                  NIH ↗
                </a>
              {/if}
            {:else if tc.name === 'search_medlineplus'}
              {#each getMedlineMatches(tc) as mpMatch}
                <button
                  type="button"
                  class="btn btn-sm"
                  onclick={() => appState.openMedlineTopic(mpMatch.id, true)}
                >
                  📚 {mpMatch.title} (Wiki)
                </button>
                {#if mpMatch.url}
                  <a
                    href={mpMatch.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    class="btn btn-sm"
                  >
                    NIH ↗
                  </a>
                {/if}
              {/each}
            {:else if tc.name === 'lookup_medication_safety'}
              {#each getDrugMatches(tc) as dMatch}
                <button
                  type="button"
                  class="btn btn-sm"
                  onclick={() => appState.openDrugSafety(dMatch.id, true)}
                >
                  💊 {dMatch.genericName} (Wiki)
                </button>
                {#if dMatch.dailymedUrl}
                  <a
                    href={dMatch.dailymedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    class="btn btn-sm"
                  >
                    FDA / DailyMed ↗
                  </a>
                {/if}
              {/each}
            {:else if tc.name === 'lookup_lab_test'}
              {#each getLabMatches(tc) as lMatch}
                <button
                  type="button"
                  class="btn btn-sm"
                  onclick={() => appState.openLabTest(lMatch.id, true)}
                >
                  🧪 {lMatch.title} (Wiki)
                </button>
                {#if lMatch.url}
                  <a
                    href={lMatch.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    class="btn btn-sm"
                  >
                    NIH ↗
                  </a>
                {/if}
              {/each}
            {/if}
          </div>

          {#if getArticleReferences(tc).length > 0}
            <div class="trace-refs">
              <strong>Guideline References:</strong> {getArticleReferences(tc).join(' · ')}
            </div>
          {/if}

          <div class="json-block">
            <div class="json-label">Arguments</div>
            <pre>{JSON.stringify(tc.arguments, null, 2)}</pre>
          </div>
          {#if tc.result !== undefined}
            <div class="json-block">
              <div class="json-label">Deterministic Output {tc.durationMs !== undefined ? `(${tc.durationMs}ms)` : ''}</div>
              <pre>{expandedJsonIds[tc.id] || formatResultJson(tc.result).length <= 2000 ? formatResultJson(tc.result) : `${formatResultJson(tc.result).slice(0, 2000)}\n…`}</pre>
              {#if formatResultJson(tc.result).length > 2000}
                <button
                  type="button"
                  class="btn btn-sm"
                  onclick={() => (expandedJsonIds = { ...expandedJsonIds, [tc.id]: !expandedJsonIds[tc.id] })}
                >
                  {expandedJsonIds[tc.id]
                    ? 'Show compact JSON'
                    : `Show full output (${formatResultJson(tc.result).length.toLocaleString()} chars)`}
                </button>
              {/if}
            </div>
          {/if}
        </div>
      </details>
    {/each}
  </div>
{/if}

<style>
  .trace-group {
    display: flex;
    flex-direction: column;
    gap: 5px;
    margin-bottom: 8px;
  }

  .trace-label {
    font-size: 0.7rem;
    font-weight: 800;
    letter-spacing: 0.05em;
    color: var(--text-muted);
  }

  .trace-item {
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    background: var(--bg-subtle);
    font-size: 0.8rem;
  }

  .trace-summary {
    list-style: none;
    cursor: pointer;
    padding: 7px 10px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .trace-summary::-webkit-details-marker {
    display: none;
  }

  .trace-left {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-weight: 700;
    color: var(--text-primary);
  }

  .trace-body {
    padding: 8px 10px 10px;
    border-top: 1px solid var(--border-subtle);
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .trace-links {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .trace-refs {
    font-size: 0.74rem;
    color: var(--text-secondary);
    line-height: 1.4;
    padding: 5px 8px;
    border-radius: 6px;
    background: var(--bg-subtle);
    border: 1px solid var(--border-subtle);
  }

  .json-block pre {
    margin: 2px 0 0;
    padding: 8px;
    border-radius: var(--radius-sm);
    background: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    font-family: var(--font-mono);
    font-size: 0.74rem;
    overflow-x: auto;
    max-height: 180px;
    white-space: pre-wrap;
    word-break: break-word;
  }

  .json-label {
    font-size: 0.7rem;
    font-weight: 700;
    color: var(--text-muted);
    text-transform: uppercase;
  }
</style>
