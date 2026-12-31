<script lang="ts">
  import { getArticleById } from '../../lib/kb';
  import { getCachedDrugById } from '../../lib/kb/drugSafety';
  import { getCachedLabTestById } from '../../lib/kb/labTests';
  import { getCachedMedlineTopicById } from '../../lib/kb/medlinePlus';
  import { appState } from '../../lib/stores/appState.svelte';
  import { profileStore } from '../../lib/stores/profile.svelte';
  import type { ChatSession } from '../../lib/types/ai';
  import type { AdpiePhase } from '../../lib/types/medical';
  import { generateSbarMarkdown, TIER_META } from '../../lib/utils/exportHandoff';

  interface Props {
    session: ChatSession;
  }

  let { session }: Props = $props();

  const phases: Array<{ id: AdpiePhase; label: string }> = [
    { id: 'assess', label: 'Assess' },
    { id: 'determine', label: 'Determine' },
    { id: 'plan', label: 'Plan' },
    { id: 'implement', label: 'Guide' },
    { id: 'evaluate', label: 'Verify' }
  ];

  let copyFeedback = $state('');

  let chart = $derived(session.chart);
  let activePhaseIdx = $derived(phases.findIndex((p) => p.id === chart.adpiePhase));
  let tierInfo = $derived(chart.dispositionTier ? TIER_META[chart.dispositionTier] : null);

  let oldCartsPairs = $derived(
    [
      ['Onset', chart.oldCarts.onset],
      ['Location', chart.oldCarts.location],
      ['Duration', chart.oldCarts.duration],
      ['Characteristics', chart.oldCarts.characteristics],
      ['Aggravating', chart.oldCarts.aggravating],
      ['Relieving', chart.oldCarts.relieving],
      ['Treatments Tried', chart.oldCarts.treatmentsTried],
      ['Severity', chart.oldCarts.severity]
    ].filter(([, v]) => Boolean(v)) as Array<[string, string]>
  );

  let citedKbArticles = $derived(
    chart.citedKbIds
      .map((id) => getArticleById(id))
      .filter((a): a is NonNullable<typeof a> => Boolean(a))
  );

  let citedMedlineTopics = $derived(
    chart.citedMedlineIds.map((id) => {
      const cached = getCachedMedlineTopicById(id);
      return {
        id,
        title:
          cached?.title ??
          id
            .replace(/^mp-/, '')
            .replace(/-/g, ' ')
            .replace(/\b\w/g, (c) => c.toUpperCase()),
        url: cached?.url
      };
    })
  );

  let citedDrugs = $derived(
    (chart.citedDrugIds ?? []).map((id) => {
      const cached = getCachedDrugById(id);
      return {
        id,
        title:
          cached?.genericName ??
          id
            .replace(/^drug-/, '')
            .replace(/-/g, ' ')
            .replace(/\b\w/g, (c) => c.toUpperCase()),
        url: cached?.dailymedUrl
      };
    })
  );

  let citedLabs = $derived(
    (chart.citedLabIds ?? []).map((id) => {
      const cached = getCachedLabTestById(id);
      return {
        id,
        title:
          cached?.title ??
          id
            .replace(/^lab-/, '')
            .replace(/-/g, ' ')
            .replace(/\b\w/g, (c) => c.toUpperCase()),
        url: cached?.url
      };
    })
  );

  async function copySbar() {
    const md = generateSbarMarkdown(session, session.includeProfile ? profileStore.profile : null);
    try {
      await navigator.clipboard.writeText(md);
      copyFeedback = 'SBAR handoff copied to clipboard!';
      appState.announce(copyFeedback);
    } catch {
      copyFeedback = 'Unable to copy automatically — use Print / Save PDF.';
    }
    setTimeout(() => (copyFeedback = ''), 3200);
  }

  function printSbar() {
    window.print();
  }
</script>

<div class="chart-root triage-chart-printable">
  <!-- Print-only clinical handoff notice -->
  <div class="print-only-header">
    <h1>TriageKit — Patient-Reported Symptom Summary (SBAR Handoff)</h1>
    <p>
      <strong>UNVERIFIED PATIENT SUMMARY:</strong> Prepared using a user-connected AI tool. Not a
      medical diagnosis or clinician note. Verify all details with a licensed healthcare professional.
    </p>
  </div>

  <div class="chart-head">
    <h2>Live Triage Chart</h2>
    <span class="mono-tag">AAACN ADPIE</span>
  </div>

  <!-- 5-Stage ADPIE Stepper -->
  <div class="adpie-stepper" aria-label="AAACN Nursing Triage Progress">
    {#each phases as phase, idx}
      <div
        class={['step-cell', idx < activePhaseIdx && 'done', idx === activePhaseIdx && 'current']}
      >
        {phase.label}
      </div>
    {/each}
  </div>

  <!-- Top-Down Disposition Card (Non-Color-Only: Icon + Tier Number + Label) -->
  {#if tierInfo}
    <div class="disp-card {tierInfo.cssClass}">
      <div class="disp-top">
        <strong>{tierInfo.icon} PROVISIONAL DISPOSITION</strong>
        <span class="mono-tag">TIER {chart.dispositionTier} / 5</span>
      </div>
      <div class="disp-label">{tierInfo.label}</div>
      <div class="disp-time">Timeframe: {tierInfo.timeframe}</div>
      {#if chart.dispositionSummary}
        <p class="disp-summary">{chart.dispositionSummary}</p>
      {/if}
      <p class="disp-caveat">Suggested urgency only — verify with a healthcare professional.</p>
    </div>
  {:else}
    <div class="disp-empty">
      <div class="disp-empty-title">Awaiting Triage Assessment</div>
      <p>As you chat, TriageKit populates your OLD CARTS details, clinical scores, and urgency tier here.</p>
    </div>
  {/if}

  <!-- Chief Complaint & Vitals -->
  {#if chart.chiefComplaint}
    <div class="chart-block">
      <h3>Chief Concern</h3>
      <p class="block-text">{chart.chiefComplaint}</p>
    </div>
  {/if}

  {#if Object.keys(chart.vitals).length > 0}
    <div class="chart-block">
      <h3>Logged Vitals</h3>
      <div class="vitals-row">
        {#if chart.vitals.tempF !== undefined}
          <span class="badge">Temp {chart.vitals.tempF}°F</span>
        {/if}
        {#if chart.vitals.hr !== undefined}
          <span class="badge">HR {chart.vitals.hr} bpm</span>
        {/if}
        {#if chart.vitals.sbp !== undefined}
          <span class="badge">BP {chart.vitals.sbp}/{chart.vitals.dbp ?? '?'}</span>
        {/if}
        {#if chart.vitals.rr !== undefined}
          <span class="badge">RR {chart.vitals.rr}/m</span>
        {/if}
        {#if chart.vitals.spo2 !== undefined}
          <span class="badge">SpO2 {chart.vitals.spo2}%</span>
        {/if}
      </div>
    </div>
  {/if}

  <!-- OLD CARTS Structured Grid -->
  {#if oldCartsPairs.length > 0}
    <div class="chart-block">
      <h3>OLD CARTS Assessment</h3>
      <div class="oc-grid">
        {#each oldCartsPairs as [label, val]}
          <div class="oc-cell">
            <div class="oc-k">{label}</div>
            <div class="oc-v">{val}</div>
          </div>
        {/each}
      </div>
    </div>
  {/if}

  <!-- Verified Calculator Scores -->
  {#if chart.calculatorResults.length > 0}
    <div class="chart-block">
      <h3>Deterministic Clinical Scores</h3>
      <div class="scores-list">
        {#each chart.calculatorResults as calc}
          <div class="score-card">
            <div class="sc-head">
              <strong>{calc.name}</strong>
              <span
                class={[
                  'badge',
                  calc.riskLevel === 'critical' && 'tier-1',
                  calc.riskLevel === 'high' && 'tier-2',
                  calc.riskLevel === 'moderate' && 'tier-3',
                  calc.riskLevel === 'low' && 'tier-5'
                ]}
              >
                {calc.score}
              </span>
            </div>
            <p class="sc-interp">{calc.interpretation}</p>
          </div>
        {/each}
      </div>
    </div>
  {/if}

  <!-- Possibilities to Discuss (Explicitly Non-Diagnostic) -->
  {#if chart.possibilitiesToDiscuss.length > 0}
    <div class="chart-block">
      <h3>Possibilities (Not a Diagnosis)</h3>
      <div class="poss-list">
        {#each chart.possibilitiesToDiscuss as item}
          <div class="poss-item">
            <div class="poss-top">
              {#if item.articleId}
                <button
                  type="button"
                  class="poss-link"
                  onclick={() => appState.openWikiArticle(item.articleId!, true)}
                >
                  📖 {item.title}
                </button>
              {:else}
                <strong>{item.title}</strong>
              {/if}
              <span
                class={[
                  'badge',
                  item.likelihood === 'must_not_miss' && 'tier-1',
                  item.likelihood === 'high' && 'tier-3'
                ]}
              >
                {item.likelihood === 'must_not_miss' ? 'Must-Not-Miss' : item.likelihood}
              </span>
            </div>
            {#if item.note}
              <p class="poss-note">{item.note}</p>
            {/if}
          </div>
        {/each}
      </div>
    </div>
  {/if}

  <!-- Return Precautions (Safety Netting) -->
  {#if chart.returnPrecautions.length > 0}
    <div class="chart-block">
      <h3>Return Precautions</h3>
      <ul class="rp-list">
        {#each chart.returnPrecautions as rp}
          <li>{rp}</li>
        {/each}
      </ul>
    </div>
  {/if}

  <!-- Sources & Guidelines Consulted -->
  {#if citedKbArticles.length > 0 || citedMedlineTopics.length > 0 || citedDrugs.length > 0 || citedLabs.length > 0}
    <div class="chart-block">
      <h3>Sources &amp; Guidelines Consulted</h3>
      <div class="sources-list">
        {#each citedKbArticles as art (art.id)}
          <div class="source-row">
            <button
              type="button"
              class="poss-link"
              onclick={() => appState.openWikiArticle(art.id, true)}
            >
              📖 {art.title}
            </button>
            {#if art.references.length > 0}
              <div class="source-refs">{art.references.join(' · ')}</div>
            {/if}
          </div>
        {/each}

        {#each citedMedlineTopics as mp (mp.id)}
          <div class="source-row">
            <div class="source-mp-line">
              <button
                type="button"
                class="poss-link"
                onclick={() => appState.openMedlineTopic(mp.id, true)}
              >
                📚 NIH: {mp.title}
              </button>
              {#if mp.url}
                <a
                  href={mp.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  class="source-ext-link"
                >
                  medlineplus.gov ↗
                </a>
              {/if}
            </div>
          </div>
        {/each}

        {#each citedDrugs as dr (dr.id)}
          <div class="source-row">
            <div class="source-mp-line">
              <button
                type="button"
                class="poss-link"
                onclick={() => appState.openDrugSafety(dr.id, true)}
              >
                💊 FDA: {dr.title}
              </button>
              {#if dr.url}
                <a
                  href={dr.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  class="source-ext-link"
                >
                  dailymed ↗
                </a>
              {/if}
            </div>
          </div>
        {/each}

        {#each citedLabs as lab (lab.id)}
          <div class="source-row">
            <div class="source-mp-line">
              <button
                type="button"
                class="poss-link"
                onclick={() => appState.openLabTest(lab.id, true)}
              >
                🧪 Lab: {lab.title}
              </button>
              {#if lab.url}
                <a
                  href={lab.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  class="source-ext-link"
                >
                  medlineplus.gov ↗
                </a>
              {/if}
            </div>
          </div>
        {/each}
      </div>
    </div>
  {/if}

  <!-- SBAR Handoff Export Actions -->
  <div class="chart-footer no-print">
    <button type="button" class="btn btn-sm" onclick={copySbar}>
      📋 Copy SBAR
    </button>
    <button type="button" class="btn btn-sm" onclick={printSbar}>
      🖨️ Print / PDF
    </button>
  </div>

  {#if copyFeedback}
    <div class="copy-toast tier-5 no-print" role="status" aria-live="polite">
      {copyFeedback}
    </div>
  {/if}
</div>

<style>
  .chart-root {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .chart-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  h2 {
    margin: 0;
    font-size: 0.78rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--text-muted);
  }

  h3 {
    margin: 0 0 6px;
    font-size: 0.74rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--text-muted);
  }

  .mono-tag {
    font-family: var(--font-mono);
    font-size: 0.72rem;
    font-weight: 700;
  }

  .adpie-stepper {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 4px;
  }

  .step-cell {
    text-align: center;
    font-size: 0.71rem;
    font-weight: 700;
    padding: 5px 2px;
    border-radius: 6px;
    border: 1px solid var(--border-subtle);
    background: var(--bg-subtle);
    color: var(--text-muted);
  }

  .step-cell.done {
    background: var(--tier5-bg);
    border-color: var(--tier5-border);
    color: var(--tier5-text);
  }

  .step-cell.current {
    background: var(--brand-soft);
    border-color: var(--brand);
    color: var(--brand);
  }

  .disp-card {
    border: 1.5px solid;
    border-radius: var(--radius-md);
    padding: 11px 12px;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .disp-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 0.72rem;
  }

  .disp-label {
    font-size: 0.92rem;
    font-weight: 800;
  }

  .disp-time {
    font-size: 0.78rem;
    font-weight: 600;
  }

  .disp-summary,
  .disp-caveat {
    margin: 2px 0 0;
    font-size: 0.78rem;
    line-height: 1.4;
  }

  .disp-caveat {
    opacity: 0.85;
    font-style: italic;
  }

  .disp-empty {
    padding: 12px;
    border-radius: var(--radius-md);
    border: 1px dashed var(--border-strong);
    background: var(--bg-subtle);
    font-size: 0.8rem;
    color: var(--text-muted);
  }

  .disp-empty-title {
    font-weight: 700;
    color: var(--text-secondary);
    margin-bottom: 3px;
  }

  .disp-empty p {
    margin: 0;
  }

  .chart-block {
    padding-top: 8px;
    border-top: 1px solid var(--border-subtle);
  }

  .block-text {
    margin: 0;
    font-size: 0.86rem;
    font-weight: 600;
  }

  .vitals-row {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
  }

  .oc-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6px;
  }

  .oc-cell {
    padding: 7px 8px;
    border-radius: var(--radius-sm);
    background: var(--bg-subtle);
    border: 1px solid var(--border-subtle);
  }

  .oc-k {
    font-size: 0.7rem;
    color: var(--text-muted);
    font-weight: 700;
  }

  .oc-v {
    font-size: 0.8rem;
    font-weight: 600;
    margin-top: 1px;
  }

  .scores-list,
  .poss-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .score-card,
  .poss-item {
    padding: 8px 10px;
    border-radius: var(--radius-md);
    background: var(--bg-subtle);
    border: 1px solid var(--border-subtle);
    font-size: 0.8rem;
  }

  .sc-head,
  .poss-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
  }

  .sc-interp,
  .poss-note {
    margin: 4px 0 0;
    font-size: 0.76rem;
    color: var(--text-muted);
  }

  .poss-link {
    border: none;
    background: transparent;
    padding: 0;
    color: var(--brand);
    font-weight: 700;
    cursor: pointer;
    text-align: left;
    font-size: 0.82rem;
  }

  .poss-link:hover {
    text-decoration: underline;
  }

  .rp-list {
    margin: 0;
    padding-left: 1.15rem;
    font-size: 0.8rem;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .chart-footer {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    padding-top: 10px;
    border-top: 1px solid var(--border-subtle);
  }

  .copy-toast {
    padding: 8px 10px;
    border-radius: var(--radius-md);
    border: 1px solid;
    font-size: 0.78rem;
    font-weight: 700;
    text-align: center;
  }

  .sources-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .source-row {
    padding: 6px 8px;
    border-radius: 7px;
    border: 1px solid var(--border-subtle);
    background: var(--bg-subtle);
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .source-refs {
    font-size: 0.71rem;
    color: var(--text-muted);
    line-height: 1.35;
  }

  .source-mp-line {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    flex-wrap: wrap;
  }

  .source-ext-link {
    font-size: 0.71rem;
    font-weight: 600;
    color: var(--brand);
    text-decoration: none;
  }

  .source-ext-link:hover {
    text-decoration: underline;
  }
</style>
