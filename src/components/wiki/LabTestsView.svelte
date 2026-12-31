<script lang="ts">
  import { onMount } from 'svelte';
  import {
    LAB_TESTS_ATTRIBUTION,
    loadLabTests,
    searchLabTestsInMemory
  } from '../../lib/kb/labTests';
  import { appState } from '../../lib/stores/appState.svelte';
  import type { LabTestEntry, LabTestsDataset } from '../../lib/types/medical';

  interface Props {
    initialQuery?: string;
  }

  let { initialQuery = '' }: Props = $props();

  let dataset = $state<LabTestsDataset | null>(null);
  let loading = $state(true);
  let error = $state('');
  let query = $state('');
  let selectedTest = $state<LabTestEntry | null>(null);
  let labReaderEl = $state<HTMLElement | null>(null);

  const quickPicks = ['CBC', 'CMP', 'Potassium', 'Troponin', 'D-dimer', 'A1C', 'TSH', 'Urinalysis'];

  $effect(() => {
    if (initialQuery) query = initialQuery;
  });

  onMount(async () => {
    try {
      const data = await loadLabTests();
      dataset = data;
      if (appState.selectedLabTestId) {
        selectedTest =
          data.tests.find((t) => t.id === appState.selectedLabTestId) ?? data.tests[0] ?? null;
      } else {
        selectedTest =
          data.tests.find((t) => t.id === 'lab-complete-blood-count-cbc') ??
          data.tests.find((t) => t.title.toLowerCase().includes('complete blood count')) ??
          data.tests[0] ??
          null;
      }
    } catch (err) {
      error = err instanceof Error ? err.message : 'Unable to load NIH Lab Tests index.';
    } finally {
      loading = false;
    }
  });

  $effect(() => {
    if (dataset && appState.selectedLabTestId) {
      const found = dataset.tests.find((t) => t.id === appState.selectedLabTestId);
      if (found) selectedTest = found;
    }
  });

  let results = $derived(dataset ? searchLabTestsInMemory(dataset, query, 50) : []);

  type ContentBlock = { kind: 'h' | 'p'; text: string } | { kind: 'ul'; items: string[] };

  function parseBlocks(text: string): ContentBlock[] {
    const blocks: ContentBlock[] = [];
    for (const raw of text.split('\n')) {
      const line = raw.trim();
      if (!line) continue;
      if (line.startsWith('## ')) {
        blocks.push({ kind: 'h', text: line.slice(3).trim() });
      } else if (line.startsWith('• ')) {
        const prev = blocks[blocks.length - 1];
        if (prev && prev.kind === 'ul') {
          prev.items.push(line.slice(2).trim());
        } else {
          blocks.push({ kind: 'ul', items: [line.slice(2).trim()] });
        }
      } else {
        blocks.push({ kind: 'p', text: line });
      }
    }
    return blocks;
  }
</script>

<div class="lab-wrap">
  <div class="lab-banner">
    <div>
      <strong>Tier 4 Medical &amp; Lab Tests — NIH MedlinePlus ({dataset?.count ?? '300+'} Public-Domain Test Guides)</strong>
      <p>{dataset?.attribution ?? LAB_TESTS_ATTRIBUTION}</p>
    </div>
    {#if dataset?.dateGenerated}
      <span class="badge">Snapshot: {dataset.dateGenerated}</span>
    {/if}
  </div>

  {#if loading}
    <p class="status-msg">Lazy-loading NIH MedlinePlus Medical &amp; Lab Tests index...</p>
  {:else if error}
    <div class="tier-2 err-card">{error}</div>
  {:else}
    <div class="lab-layout">
      <div class="lab-list-pane">
        <input
          type="search"
          class="field-input"
          placeholder="Search test or code (e.g. K+, CBC, troponin, D-dimer, A1C, TSH)..."
          aria-label="Search NIH medical and lab tests"
          bind:value={query}
        />

        <div class="quick-chips">
          {#each quickPicks as qp}
            <button
              type="button"
              class={['q-chip', query.toLowerCase() === qp.toLowerCase() && 'active']}
              onclick={() => {
                const next = query.toLowerCase() === qp.toLowerCase() ? '' : qp;
                query = next;
                if (next && dataset) {
                  const top = searchLabTestsInMemory(dataset, next, 1)[0];
                  if (top) {
                    selectedTest = top;
                    appState.selectedLabTestId = top.id;
                  }
                }
              }}
            >
              {qp}
            </button>
          {/each}
        </div>

        <div class="lab-count">Showing {results.length} test(s)</div>
        <div class="lab-list">
          {#each results as test (test.id)}
            <button
              type="button"
              class={['lab-item', selectedTest?.id === test.id && 'active']}
              onclick={() => {
                selectedTest = test;
                appState.selectedLabTestId = test.id;
                if (typeof window !== 'undefined' && window.innerWidth <= 960) {
                  requestAnimationFrame(() => {
                    labReaderEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  });
                }
              }}
            >
              <span class="lab-title">{test.title}</span>
              {#if test.aliases.length > 0}
                <span class="lab-alias">{test.aliases.slice(0, 3).join(', ')}</span>
              {/if}
            </button>
          {/each}
        </div>
      </div>

      <div bind:this={labReaderEl} class="lab-reader">
        {#if selectedTest}
          <div class="lab-head">
            <span class="badge">NIH MEDLINEPLUS MEDICAL TEST · PUBLIC DOMAIN</span>
            <h2>{selectedTest.title}</h2>
            {#if selectedTest.aliases.length > 0}
              <p class="aliases">Other names: {selectedTest.aliases.join(' · ')}</p>
            {/if}
          </div>

          {#if selectedTest.whatResultsMean}
            <section class="sec-card highlight-card">
              <h3>What Do the Results Mean?</h3>
              {#each parseBlocks(selectedTest.whatResultsMean) as blk}
                {#if blk.kind === 'h'}
                  <h4>{blk.text}</h4>
                {:else if blk.kind === 'ul'}
                  <ul class="blk-ul">
                    {#each blk.items as it}
                      <li>{it}</li>
                    {/each}
                  </ul>
                {:else}
                  <p>{blk.text}</p>
                {/if}
              {/each}
            </section>
          {/if}

          {#if selectedTest.whatIsIt}
            <section class="sec-card">
              <h3>What Is This Test?</h3>
              {#each parseBlocks(selectedTest.whatIsIt) as blk}
                {#if blk.kind === 'ul'}
                  <ul class="blk-ul">
                    {#each blk.items as it}
                      <li>{it}</li>
                    {/each}
                  </ul>
                {:else}
                  <p>{blk.text}</p>
                {/if}
              {/each}
            </section>
          {/if}

          {#if selectedTest.usedFor}
            <section class="sec-card">
              <h3>What Is It Used For?</h3>
              {#each parseBlocks(selectedTest.usedFor) as blk}
                {#if blk.kind === 'ul'}
                  <ul class="blk-ul">
                    {#each blk.items as it}
                      <li>{it}</li>
                    {/each}
                  </ul>
                {:else}
                  <p>{blk.text}</p>
                {/if}
              {/each}
            </section>
          {/if}

          {#if selectedTest.whyNeeded}
            <section class="sec-card">
              <h3>Why Might This Test Be Ordered?</h3>
              {#each parseBlocks(selectedTest.whyNeeded) as blk}
                {#if blk.kind === 'ul'}
                  <ul class="blk-ul">
                    {#each blk.items as it}
                      <li>{it}</li>
                    {/each}
                  </ul>
                {:else}
                  <p>{blk.text}</p>
                {/if}
              {/each}
            </section>
          {/if}

          {#if selectedTest.preparation || selectedTest.extraNotes}
            <section class="sec-card">
              <h3>Preparation &amp; Additional Notes</h3>
              {#if selectedTest.preparation}
                {#each parseBlocks(selectedTest.preparation) as blk}
                  {#if blk.kind === 'ul'}
                    <ul class="blk-ul">
                      {#each blk.items as it}
                        <li>{it}</li>
                      {/each}
                    </ul>
                  {:else}
                    <p>{blk.text}</p>
                  {/if}
                {/each}
              {/if}
              {#if selectedTest.extraNotes}
                {#each parseBlocks(selectedTest.extraNotes) as blk}
                  {#if blk.kind === 'ul'}
                    <ul class="blk-ul">
                      {#each blk.items as it}
                        <li>{it}</li>
                      {/each}
                    </ul>
                  {:else}
                    <p>{blk.text}</p>
                  {/if}
                {/each}
              {/if}
            </section>
          {/if}

          <div class="lab-attrib">
            <div>
              <strong>Official NIH Page:</strong>
              <a href={selectedTest.url} target="_blank" rel="noopener noreferrer">
                {selectedTest.url} ↗
              </a>
            </div>
            <p class="attrib-note">
              Reference ranges vary by lab, age, and sex — always review official results with your ordering clinician.
            </p>
          </div>
        {:else}
          <p class="status-msg">Select a lab test to read its NIH MedlinePlus guide.</p>
        {/if}
      </div>
    </div>
  {/if}
</div>

<style>
  .lab-wrap {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .lab-banner {
    padding: 10px 12px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-subtle);
    background: var(--bg-subtle);
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    font-size: 0.84rem;
  }

  .lab-banner p {
    margin: 2px 0 0;
    font-size: 0.78rem;
    color: var(--text-muted);
  }

  .lab-layout {
    display: grid;
    grid-template-columns: 300px minmax(0, 1fr);
    gap: 14px;
    align-items: start;
  }

  .lab-list-pane {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .quick-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
  }

  .q-chip {
    border: 1px solid var(--border-subtle);
    background: var(--bg-subtle);
    color: var(--text-secondary);
    border-radius: 999px;
    padding: 4px 9px;
    font-size: 0.72rem;
    font-weight: 700;
    cursor: pointer;
  }

  .q-chip.active {
    background: var(--brand);
    border-color: var(--brand);
    color: var(--brand-text);
  }

  .lab-count {
    font-size: 0.75rem;
    color: var(--text-muted);
  }

  .lab-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
    max-height: 580px;
    overflow-y: auto;
  }

  .lab-item {
    text-align: left;
    padding: 8px 10px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-subtle);
    background: var(--bg-subtle);
    cursor: pointer;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .lab-item:hover,
  .lab-item.active {
    border-color: var(--brand);
    background: var(--brand-soft);
  }

  .lab-title {
    font-size: 0.85rem;
    font-weight: 700;
    color: var(--text-primary);
  }

  .lab-alias {
    font-size: 0.73rem;
    color: var(--text-muted);
  }

  .lab-reader {
    display: flex;
    flex-direction: column;
    gap: 12px;
    scroll-margin-top: 124px;
  }

  .lab-head h2 {
    margin: 6px 0 4px;
    font-family: var(--font-serif);
    font-size: 1.35rem;
  }

  .aliases {
    margin: 0;
    font-size: 0.82rem;
    color: var(--text-muted);
  }

  .sec-card {
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    padding: 12px 14px;
    background: var(--bg-subtle);
    display: flex;
    flex-direction: column;
    gap: 7px;
  }

  .highlight-card {
    border-color: var(--brand-border);
    background: var(--brand-soft);
  }

  .sec-card h3 {
    margin: 0;
    font-size: 0.9rem;
    color: var(--text-primary);
  }

  .sec-card h4 {
    margin: 4px 0 0;
    font-size: 0.84rem;
    color: var(--brand);
  }

  .sec-card p {
    margin: 0;
    font-size: 0.86rem;
    line-height: 1.55;
  }

  .blk-ul {
    margin: 0;
    padding-left: 1.2rem;
    font-size: 0.85rem;
    line-height: 1.5;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .lab-attrib {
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
    .lab-layout {
      grid-template-columns: 1fr;
    }

    .lab-list {
      max-height: 260px;
    }
  }
</style>
