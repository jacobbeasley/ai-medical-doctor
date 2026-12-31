<script lang="ts">
  import { onMount } from 'svelte';
  import {
    DRUG_SAFETY_ATTRIBUTION,
    loadDrugSafety,
    searchDrugSafetyInMemory
  } from '../../lib/kb/drugSafety';
  import { appState } from '../../lib/stores/appState.svelte';
  import type { DrugSafetyDataset, DrugSafetyEntry } from '../../lib/types/medical';

  interface Props {
    initialQuery?: string;
  }

  let { initialQuery = '' }: Props = $props();

  let dataset = $state<DrugSafetyDataset | null>(null);
  let loading = $state(true);
  let error = $state('');
  let query = $state('');
  let filterMode = $state<'all' | 'boxed' | 'high_risk' | 'serotonergic' | 'otc'>('all');
  let selectedDrug = $state<DrugSafetyEntry | null>(null);
  let drugReaderEl = $state<HTMLElement | null>(null);

  $effect(() => {
    if (initialQuery) query = initialQuery;
  });

  onMount(async () => {
    try {
      const data = await loadDrugSafety();
      dataset = data;
      if (appState.selectedDrugId) {
        selectedDrug =
          data.drugs.find((d) => d.id === appState.selectedDrugId) ?? data.drugs[0] ?? null;
      } else {
        selectedDrug = data.drugs.find((d) => d.id === 'drug-apixaban') ?? data.drugs[0] ?? null;
      }
    } catch (err) {
      error = err instanceof Error ? err.message : 'Unable to load FDA drug safety index.';
    } finally {
      loading = false;
    }
  });

  $effect(() => {
    if (dataset && appState.selectedDrugId) {
      const found = dataset.drugs.find((d) => d.id === appState.selectedDrugId);
      if (found) selectedDrug = found;
    }
  });

  let results = $derived.by(() => {
    if (!dataset) return [];
    let list = searchDrugSafetyInMemory(dataset, query, dataset.drugs.length);
    if (filterMode === 'boxed') {
      list = list.filter((d) => Boolean(d.boxedWarning));
    } else if (filterMode === 'high_risk') {
      list = list.filter((d) => d.highRiskFlag !== 'none');
    } else if (filterMode === 'serotonergic') {
      list = list.filter((d) => /seroton|sjs|maoi|nms/i.test(d.category));
    } else if (filterMode === 'otc') {
      list = list.filter((d) => /otc|nsaid|antihistamine|decongestant|expectorant/i.test(d.category));
    }
    return list;
  });
</script>

<div class="drug-wrap">
  <div class="drug-banner">
    <div>
      <strong>Tier 3 Medication Safety Index — Public-Domain FDA Drug Labels ({dataset?.count ?? '148'} High-Yield Rx &amp; OTC Meds)</strong>
      <p>{dataset?.attribution ?? DRUG_SAFETY_ATTRIBUTION}</p>
    </div>
    {#if dataset?.dateGenerated}
      <span class="badge">Snapshot: {dataset.dateGenerated}</span>
    {/if}
  </div>

  {#if loading}
    <p class="status-msg">Lazy-loading FDA public-domain medication safety index...</p>
  {:else if error}
    <div class="tier-2 err-card">{error}</div>
  {:else}
    <div class="drug-layout">
      <div class="drug-list-pane">
        <input
          type="search"
          class="field-input"
          placeholder="Search generic, brand, or class (e.g. Eliquis, sertraline, linezolid, NSAID)..."
          aria-label="Search FDA medication safety profiles"
          bind:value={query}
        />

        <div class="filter-chips">
          <button
            type="button"
            class={['f-chip', filterMode === 'all' && 'active']}
            onclick={() => (filterMode = 'all')}
          >
            All
          </button>
          <button
            type="button"
            class={['f-chip', filterMode === 'boxed' && 'active']}
            onclick={() => (filterMode = 'boxed')}
          >
            ⚠️ Boxed Warning
          </button>
          <button
            type="button"
            class={['f-chip', filterMode === 'high_risk' && 'active']}
            onclick={() => (filterMode = 'high_risk')}
          >
            🛡️ Blood Thinners / High-Risk
          </button>
          <button
            type="button"
            class={['f-chip', filterMode === 'serotonergic' && 'active']}
            onclick={() => (filterMode = 'serotonergic')}
          >
            Serotonergic / SJS
          </button>
          <button
            type="button"
            class={['f-chip', filterMode === 'otc' && 'active']}
            onclick={() => (filterMode = 'otc')}
          >
            OTC &amp; NSAIDs
          </button>
        </div>

        <div class="drug-count">Showing {results.length} medication(s)</div>
        <div class="drug-list">
          {#each results as drug (drug.id)}
            <button
              type="button"
              class={['drug-item', selectedDrug?.id === drug.id && 'active']}
              onclick={() => {
                selectedDrug = drug;
                appState.selectedDrugId = drug.id;
                if (typeof window !== 'undefined' && window.innerWidth <= 960) {
                  requestAnimationFrame(() => {
                    drugReaderEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  });
                }
              }}
            >
              <div class="drug-top">
                <span class="drug-title">{drug.genericName}</span>
                {#if drug.boxedWarning}
                  <span class="badge tier-1">Boxed</span>
                {/if}
              </div>
              {#if drug.brandNames.length > 0}
                <span class="drug-brands">Brands: {drug.brandNames.slice(0, 3).join(', ')}</span>
              {/if}
              <span class="drug-cat">{drug.category}</span>
            </button>
          {/each}
        </div>
      </div>

      <div bind:this={drugReaderEl} class="drug-reader">
        {#if selectedDrug}
          <div class="drug-head">
            <div class="head-badges">
              <span class="badge">FDA SPL · U.S. PUBLIC DOMAIN</span>
              <span class="badge badge-brand">{selectedDrug.category}</span>
              {#if selectedDrug.highRiskFlag !== 'none'}
                <span class="badge tier-2">High-Risk Modifier: {selectedDrug.highRiskFlag}</span>
              {/if}
            </div>
            <h2>{selectedDrug.genericName}</h2>
            {#if selectedDrug.brandNames.length > 0}
              <p class="brands-line">Common brand names: {selectedDrug.brandNames.join(' · ')}</p>
            {/if}
            {#if selectedDrug.pharmClass.length > 0}
              <p class="class-line">Pharmacologic class: {selectedDrug.pharmClass.join(' · ')}</p>
            {/if}
          </div>

          {#if selectedDrug.boxedWarning}
            <section class="boxed-card tier-1">
              <h3>🚨 FDA BOXED WARNING</h3>
              <p>{selectedDrug.boxedWarning}</p>
            </section>
          {/if}

          {#if selectedDrug.contraindications}
            <section class="sec-card">
              <h3>Contraindications (When NOT to Use)</h3>
              <p>{selectedDrug.contraindications}</p>
            </section>
          {/if}

          {#if selectedDrug.drugInteractions}
            <section class="sec-card">
              <h3>Major Drug Interactions</h3>
              <p>{selectedDrug.drugInteractions}</p>
            </section>
          {/if}

          {#if selectedDrug.warnings}
            <section class="sec-card">
              <h3>Warnings &amp; Precautions</h3>
              <p>{selectedDrug.warnings}</p>
            </section>
          {/if}

          {#if selectedDrug.pregnancyCaution}
            <section class="sec-card">
              <h3>Pregnancy &amp; Specific Populations</h3>
              <p>{selectedDrug.pregnancyCaution}</p>
            </section>
          {/if}

          {#if selectedDrug.adverseReactions}
            <section class="sec-card">
              <h3>Key Adverse Reactions</h3>
              <p>{selectedDrug.adverseReactions}</p>
            </section>
          {/if}

          <div class="drug-attrib">
            <strong>Official FDA / DailyMed Label:</strong>
            <a href={selectedDrug.dailymedUrl} target="_blank" rel="noopener noreferrer">
              {selectedDrug.dailymedUrl} ↗
            </a>
            <p class="attrib-note">
              Educational reference only — never start, stop, or adjust prescription medications without consulting your prescribing clinician or pharmacist.
            </p>
          </div>
        {:else}
          <p class="status-msg">Select a medication on the left to inspect its FDA safety profile.</p>
        {/if}
      </div>
    </div>
  {/if}
</div>

<style>
  .drug-wrap {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .drug-banner {
    padding: 10px 12px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-subtle);
    background: var(--bg-subtle);
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .drug-banner p {
    margin: 2px 0 0;
    font-size: 0.78rem;
    color: var(--text-muted);
  }

  .drug-layout {
    display: grid;
    grid-template-columns: 320px 1fr;
    gap: 14px;
    align-items: start;
  }

  .drug-list-pane {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .filter-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
  }

  .f-chip {
    border: 1px solid var(--border-subtle);
    background: var(--bg-subtle);
    color: var(--text-secondary);
    border-radius: 999px;
    padding: 4px 9px;
    font-size: 0.72rem;
    font-weight: 700;
    cursor: pointer;
  }

  .f-chip.active {
    background: var(--brand);
    border-color: var(--brand);
    color: var(--brand-text);
  }

  .drug-count {
    font-size: 0.75rem;
    color: var(--text-muted);
  }

  .drug-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
    max-height: 620px;
    overflow-y: auto;
  }

  .drug-item {
    text-align: left;
    padding: 8px 10px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-subtle);
    background: var(--bg-surface);
    cursor: pointer;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .drug-item.active,
  .drug-item:hover {
    border-color: var(--brand);
    background: var(--brand-soft);
  }

  .drug-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
  }

  .drug-title {
    font-weight: 700;
    font-size: 0.88rem;
    color: var(--text-primary);
  }

  .drug-brands,
  .drug-cat {
    font-size: 0.73rem;
    color: var(--text-muted);
  }

  .drug-reader {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .drug-head h2 {
    margin: 6px 0 4px;
    font-size: 1.3rem;
  }

  .head-badges {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .brands-line,
  .class-line {
    margin: 2px 0;
    font-size: 0.83rem;
    color: var(--text-secondary);
  }

  .boxed-card {
    border: 2px solid;
    border-radius: var(--radius-md);
    padding: 12px 14px;
  }

  .boxed-card h3 {
    margin: 0 0 6px;
    font-size: 0.86rem;
    letter-spacing: 0.03em;
  }

  .boxed-card p,
  .sec-card p {
    margin: 0;
    font-size: 0.85rem;
    line-height: 1.55;
    white-space: pre-wrap;
  }

  .sec-card {
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    padding: 12px 14px;
    background: var(--bg-subtle);
  }

  .sec-card h3 {
    margin: 0 0 6px;
    font-size: 0.86rem;
    color: var(--text-primary);
  }

  .drug-attrib {
    padding-top: 10px;
    border-top: 1px solid var(--border-subtle);
    font-size: 0.8rem;
    word-break: break-word;
  }

  .attrib-note {
    margin: 4px 0 0;
    color: var(--text-muted);
    font-size: 0.76rem;
  }

  .status-msg,
  .err-card {
    padding: 12px;
    border-radius: var(--radius-md);
    font-size: 0.86rem;
  }

  @media (max-width: 860px) {
    .drug-layout {
      grid-template-columns: 1fr;
    }

    .drug-reader {
      scroll-margin-top: 124px;
    }

    .drug-list {
      max-height: 260px;
    }
  }
</style>
