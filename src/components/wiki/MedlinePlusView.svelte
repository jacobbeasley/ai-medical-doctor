<script lang="ts">
  import { onMount } from 'svelte';
  import {
    loadMedlinePlus,
    MEDLINEPLUS_ATTRIBUTION,
    searchMedlinePlusInMemory
  } from '../../lib/kb/medlinePlus';
  import { appState } from '../../lib/stores/appState.svelte';
  import type { MedlinePlusDataset, MedlinePlusTopic } from '../../lib/types/medical';

  interface Props {
    initialQuery?: string;
  }

  let { initialQuery = '' }: Props = $props();

  let dataset = $state<MedlinePlusDataset | null>(null);
  let loading = $state(true);
  let error = $state('');
  let query = $state('');
  let selectedTopic = $state<MedlinePlusTopic | null>(null);
  let mpReaderEl = $state<HTMLElement | null>(null);

  $effect(() => {
    if (initialQuery) query = initialQuery;
  });

  onMount(async () => {
    try {
      const data = await loadMedlinePlus();
      dataset = data;
      if (appState.selectedMedlineId) {
        selectedTopic =
          data.topics.find((t) => t.id === appState.selectedMedlineId) ?? data.topics[0] ?? null;
      } else {
        selectedTopic = data.topics.find((t) => t.title === 'Gout') ?? data.topics[0] ?? null;
      }
    } catch (err) {
      error = err instanceof Error ? err.message : 'Unable to load NIH MedlinePlus dataset.';
    } finally {
      loading = false;
    }
  });

  $effect(() => {
    if (dataset && appState.selectedMedlineId) {
      const found = dataset.topics.find((t) => t.id === appState.selectedMedlineId);
      if (found) selectedTopic = found;
    }
  });

  let results = $derived(dataset ? searchMedlinePlusInMemory(dataset, query, 40) : []);

  type SummaryBlock = { kind: 'h' | 'p'; text: string } | { kind: 'ul'; items: string[] };

  function parseSummaryBlocks(summary: string): SummaryBlock[] {
    const blocks: SummaryBlock[] = [];
    for (const raw of summary.split('\n')) {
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

  let groupedResources = $derived.by(() => {
    const res = selectedTopic?.resources ?? [];
    const map = new Map<string, typeof res>();
    for (const r of res) {
      const arr = map.get(r.category) ?? [];
      arr.push(r);
      map.set(r.category, arr);
    }
    return Array.from(map.entries());
  });
</script>

<div class="mp-wrap">
  <div class="mp-banner">
    <div>
      <strong>Tier 2 Encyclopedia — NIH MedlinePlus ({dataset?.count ?? '1,000+'} Public-Domain Topics)</strong>
      <p>{dataset?.attribution ?? MEDLINEPLUS_ATTRIBUTION}</p>
    </div>
    {#if dataset?.dateGenerated}
      <span class="badge">Snapshot: {dataset.dateGenerated}</span>
    {/if}
  </div>

  {#if loading}
    <p class="status-msg">Lazy-loading NIH MedlinePlus public-domain index...</p>
  {:else if error}
    <div class="tier-2 err-card">{error}</div>
  {:else}
    <div class="mp-layout">
      <div class="mp-list-pane">
        <input
          type="search"
          class="field-input"
          placeholder="Search 1,000+ NIH health topics (e.g. Gout, Celiac, Bell's Palsy)..."
          aria-label="Search NIH MedlinePlus topics"
          bind:value={query}
        />
        <div class="mp-count">Showing {results.length} topic(s)</div>
        <div class="mp-list">
          {#each results as topic (topic.id)}
            <button
              type="button"
              class={['mp-item', selectedTopic?.id === topic.id && 'active']}
              onclick={() => {
                selectedTopic = topic;
                appState.selectedMedlineId = topic.id;
                if (typeof window !== 'undefined' && window.innerWidth <= 960) {
                  requestAnimationFrame(() => {
                    mpReaderEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  });
                }
              }}
            >
              <span class="mp-title">{topic.title}</span>
              {#if topic.aliases.length > 0}
                <span class="mp-alias">Also: {topic.aliases.slice(0, 2).join(', ')}</span>
              {/if}
            </button>
          {/each}
        </div>
      </div>

      <div bind:this={mpReaderEl} class="mp-reader">
        {#if selectedTopic}
          <div class="mp-head">
            <div class="head-meta-row">
              <span class="badge">NIH MEDLINEPLUS · PUBLIC DOMAIN</span>
              {#if selectedTopic.primaryInstitute}
                <span class="badge badge-brand">{selectedTopic.primaryInstitute}</span>
              {/if}
            </div>
            <h2>{selectedTopic.title}</h2>
            {#if selectedTopic.aliases.length > 0}
              <p class="aliases">Also called: {selectedTopic.aliases.slice(0, 8).join(' · ')}</p>
            {/if}
            {#if selectedTopic.groups.length > 0}
              <div class="tag-row">
                {#each selectedTopic.groups as g}
                  <span class="badge">{g}</span>
                {/each}
              </div>
            {/if}
          </div>

          <div class="mp-summary">
            {#each parseSummaryBlocks(selectedTopic.summary) as blk}
              {#if blk.kind === 'h'}
                <h3 class="mp-sec-h">{blk.text}</h3>
              {:else if blk.kind === 'ul'}
                <ul class="mp-ul">
                  {#each blk.items as item}
                    <li>{item}</li>
                  {/each}
                </ul>
              {:else}
                <p>{blk.text}</p>
              {/if}
            {/each}
          </div>

          {#if groupedResources.length > 0}
            <div class="mp-resources">
              <div class="rel-label">Authoritative NIH &amp; Clinical Deep-Dive Links</div>
              <div class="res-grid">
                {#each groupedResources as [cat, items]}
                  <div class="res-group">
                    <div class="res-cat">{cat}</div>
                    <ul>
                      {#each items as link}
                        <li>
                          <a href={link.url} target="_blank" rel="noopener noreferrer">
                            {link.title} ↗
                          </a>
                          {#if link.organization}
                            <span class="res-org"> ({link.organization})</span>
                          {/if}
                        </li>
                      {/each}
                    </ul>
                  </div>
                {/each}
              </div>
            </div>
          {/if}

          {#if selectedTopic.relatedTopics.length > 0}
            <div class="mp-related">
              <div class="rel-label">Related MedlinePlus Topics</div>
              <div class="tag-row">
                {#each selectedTopic.relatedTopics as relTitle}
                  <button
                    type="button"
                    class="btn btn-sm"
                    onclick={() => {
                      query = relTitle;
                      const match = dataset?.topics.find(
                        (t) => t.title.toLowerCase() === relTitle.toLowerCase()
                      );
                      if (match) selectedTopic = match;
                    }}
                  >
                    {relTitle}
                  </button>
                {/each}
              </div>
            </div>
          {/if}

          <div class="mp-attrib">
            <div>
              <strong>Official NIH Page:</strong>
              <a href={selectedTopic.url} target="_blank" rel="noopener noreferrer">
                {selectedTopic.url} ↗
              </a>
            </div>
            <p>{MEDLINEPLUS_ATTRIBUTION}</p>
          </div>
        {:else}
          <p class="status-msg">Select a topic to read its NIH MedlinePlus summary.</p>
        {/if}
      </div>
    </div>
  {/if}
</div>

<style>
  .mp-wrap {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .mp-banner {
    padding: 12px 14px;
    border-radius: var(--radius-md);
    background: var(--bg-subtle);
    border: 1px solid var(--border-subtle);
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    font-size: 0.84rem;
  }

  .mp-banner p {
    margin: 2px 0 0;
    font-size: 0.78rem;
    color: var(--text-muted);
  }

  .mp-layout {
    display: grid;
    grid-template-columns: 280px minmax(0, 1fr);
    gap: 14px;
    align-items: start;
  }

  @media (max-width: 820px) {
    .mp-layout {
      grid-template-columns: 1fr;
    }
  }

  .mp-list-pane {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .mp-count {
    font-size: 0.75rem;
    color: var(--text-muted);
  }

  .mp-list {
    max-height: 520px;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 5px;
  }

  .mp-item {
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

  .mp-item:hover {
    border-color: var(--brand);
  }

  .mp-item.active {
    background: var(--brand-soft);
    border-color: var(--brand);
  }

  .mp-title {
    font-size: 0.85rem;
    font-weight: 700;
  }

  .mp-alias {
    font-size: 0.74rem;
    color: var(--text-muted);
  }

  .mp-reader {
    padding: 16px;
    border-radius: var(--radius-lg);
    border: 1px solid var(--border-subtle);
    background: var(--bg-subtle);
    display: flex;
    flex-direction: column;
    gap: 14px;
    scroll-margin-top: 124px;
  }

  .mp-head h2 {
    margin: 6px 0 4px;
    font-family: var(--font-serif);
    font-size: 1.4rem;
  }

  .aliases {
    margin: 0 0 8px;
    font-size: 0.82rem;
    color: var(--text-muted);
  }

  .tag-row {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .mp-summary p {
    margin: 0 0 10px;
    font-size: 0.92rem;
    line-height: 1.62;
  }

  .mp-summary p:last-child {
    margin-bottom: 0;
  }

  .head-meta-row {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .mp-sec-h {
    margin: 14px 0 6px;
    font-size: 0.98rem;
    font-weight: 800;
    color: var(--text-primary);
  }

  .mp-sec-h:first-child {
    margin-top: 0;
  }

  .mp-ul {
    margin: 0 0 10px;
    padding-left: 1.25rem;
    font-size: 0.9rem;
    line-height: 1.55;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .mp-resources {
    padding-top: 12px;
    border-top: 1px solid var(--border-subtle);
  }

  .res-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 10px;
  }

  .res-group {
    padding: 10px 12px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-subtle);
    background: var(--bg-surface);
    font-size: 0.8rem;
  }

  .res-cat {
    font-size: 0.72rem;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--brand);
    margin-bottom: 5px;
  }

  .res-group ul {
    margin: 0;
    padding-left: 1.1rem;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .res-org {
    font-size: 0.73rem;
    color: var(--text-muted);
  }

  .rel-label {
    font-size: 0.75rem;
    font-weight: 800;
    text-transform: uppercase;
    color: var(--text-muted);
    margin-bottom: 6px;
  }

  .mp-attrib {
    padding-top: 12px;
    border-top: 1px solid var(--border-subtle);
    font-size: 0.8rem;
    color: var(--text-muted);
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .mp-attrib p {
    margin: 0;
  }

  .status-msg {
    font-size: 0.9rem;
    color: var(--text-muted);
  }

  .err-card {
    padding: 12px;
    border-radius: var(--radius-md);
    border: 1px solid;
  }
</style>
