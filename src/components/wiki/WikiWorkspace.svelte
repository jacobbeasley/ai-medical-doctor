<script lang="ts">
  import { CATEGORY_META, getArticleById, getCategoryCounts, MEDICAL_ARTICLES } from '../../lib/kb';
  import { CLINICAL_SKILLS } from '../../lib/kb/skills';
  import { searchMedicalKB } from '../../lib/kb/search';
  import { appState, type WikiSubView } from '../../lib/stores/appState.svelte';
  import type { MedicalCategory } from '../../lib/types/medical';
  import ArticleView from './ArticleView.svelte';
  import CalculatorsView from './CalculatorsView.svelte';
  import DrugSafetyView from './DrugSafetyView.svelte';
  import LabTestsView from './LabTestsView.svelte';
  import MedlinePlusView from './MedlinePlusView.svelte';
  import SkillsView from './SkillsView.svelte';

  let searchQuery = $state('');
  let selectedCategory = $state<MedicalCategory | 'all'>('all');
  let readerEl = $state<HTMLElement | null>(null);

  const categoryCounts = getCategoryCounts();
  const categories = Object.keys(CATEGORY_META) as MedicalCategory[];

  let filteredArticles = $derived.by(() => {
    const cat = selectedCategory === 'all' ? undefined : selectedCategory;
    if (!searchQuery.trim()) {
      return cat ? MEDICAL_ARTICLES.filter((a) => a.category === cat) : MEDICAL_ARTICLES;
    }
    return searchMedicalKB(searchQuery, { category: cat, limit: MEDICAL_ARTICLES.length }).map((m) => m.article);
  });

  let activeArticle = $derived(
    getArticleById(appState.selectedArticleId) ?? filteredArticles[0] ?? MEDICAL_ARTICLES[0]
  );

  function setSubView(view: WikiSubView) {
    appState.wikiSubView = view;
    if (typeof window !== 'undefined') {
      const target =
        view === 'protocols' ? `#/wiki/${appState.selectedArticleId}` : `#/wiki/${view}`;
      window.history.replaceState(null, '', target);
    }
  }

  function selectArticle(id: string) {
    appState.selectedArticleId = id;
    appState.wikiSubView = 'protocols';
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', `#/wiki/${id}`);
      if (window.innerWidth <= 960) {
        requestAnimationFrame(() => {
          readerEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      }
    }
  }
</script>

<div class="wiki-shell">
  {#if appState.cameFromChat}
    <div class="return-bar">
      <span>Opened from your active Triage Chat session</span>
      <button type="button" class="btn btn-primary btn-sm" onclick={() => appState.setTab('chat')}>
        ← Back to Chat
      </button>
    </div>
  {/if}

  <!-- Top Wiki Sub-View Switcher -->
  <div class="wiki-subnav card" role="tablist" aria-label="Wiki sections">
    <button
      type="button"
      role="tab"
      aria-selected={appState.wikiSubView === 'protocols'}
      class={['sub-btn', appState.wikiSubView === 'protocols' && 'active']}
      onclick={() => setSubView('protocols')}
    >
      📖 Protocols ({MEDICAL_ARTICLES.length})
    </button>
    <button
      type="button"
      role="tab"
      aria-selected={appState.wikiSubView === 'medlineplus'}
      class={['sub-btn', appState.wikiSubView === 'medlineplus' && 'active']}
      onclick={() => setSubView('medlineplus')}
    >
      🏛️ MedlinePlus
    </button>
    <button
      type="button"
      role="tab"
      aria-selected={appState.wikiSubView === 'drugs'}
      class={['sub-btn', appState.wikiSubView === 'drugs' && 'active']}
      onclick={() => setSubView('drugs')}
    >
      💊 Drug Safety
    </button>
    <button
      type="button"
      role="tab"
      aria-selected={appState.wikiSubView === 'labs'}
      class={['sub-btn', appState.wikiSubView === 'labs' && 'active']}
      onclick={() => setSubView('labs')}
    >
      🧪 Lab Tests
    </button>
    <button
      type="button"
      role="tab"
      aria-selected={appState.wikiSubView === 'skills'}
      class={['sub-btn', appState.wikiSubView === 'skills' && 'active']}
      onclick={() => setSubView('skills')}
    >
      📋 Skills ({CLINICAL_SKILLS.length})
    </button>
    <button
      type="button"
      role="tab"
      aria-selected={appState.wikiSubView === 'calculators'}
      class={['sub-btn', appState.wikiSubView === 'calculators' && 'active']}
      onclick={() => setSubView('calculators')}
    >
      🧮 Calculators (12)
    </button>
  </div>

  {#if appState.wikiSubView === 'protocols'}
    <div class="wiki-grid">
      <!-- Search & Category Rail -->
      <aside class="card wiki-rail" aria-label="Browse medical protocols">
        <div class="rail-search">
          <label class="sr-only" for="wiki-search-input">Search medical protocols</label>
          <input
            id="wiki-search-input"
            type="search"
            class="field-input"
            placeholder="Search conditions, symptoms, synonyms (e.g. pink eye, strep, heart attack)..."
            bind:value={searchQuery}
          />
        </div>

        <div class="cat-chips">
          <button
            type="button"
            class={['cat-chip', selectedCategory === 'all' && 'active']}
            onclick={() => (selectedCategory = 'all')}
          >
            All ({MEDICAL_ARTICLES.length})
          </button>
          {#each categories as cat}
            <button
              type="button"
              class={['cat-chip', selectedCategory === cat && 'active']}
              onclick={() => (selectedCategory = cat)}
            >
              {CATEGORY_META[cat].shortLabel} ({categoryCounts[cat]})
            </button>
          {/each}
        </div>

        <div class="article-list" role="list">
          {#each filteredArticles as art (art.id)}
            <button
              type="button"
              class={['article-row', activeArticle.id === art.id && 'active']}
              onclick={() => selectArticle(art.id)}
            >
              <div class="art-title">{art.title}</div>
              <div class="art-meta">
                <span>{CATEGORY_META[art.category].shortLabel}</span>
                <span>{art.acuityRange}</span>
              </div>
            </button>
          {:else}
            <div class="no-match">
              <p>No Tier 1 triage protocol matched "{searchQuery}".</p>
              <button
                type="button"
                class="btn btn-sm btn-primary"
                onclick={() => setSubView('medlineplus')}
              >
                Search MedlinePlus →
              </button>
            </div>
          {/each}
        </div>
      </aside>

      <!-- Main Monograph Reader -->
      <section bind:this={readerEl} class="card wiki-reader" aria-label="Selected medical monograph">
        <ArticleView article={activeArticle} onSelectArticle={selectArticle} />
      </section>
    </div>
  {:else if appState.wikiSubView === 'medlineplus'}
    <section class="card wiki-full-panel">
      <MedlinePlusView initialQuery={searchQuery} />
    </section>
  {:else if appState.wikiSubView === 'drugs'}
    <section class="card wiki-full-panel">
      <DrugSafetyView initialQuery={searchQuery} />
    </section>
  {:else if appState.wikiSubView === 'labs'}
    <section class="card wiki-full-panel">
      <LabTestsView initialQuery={searchQuery} />
    </section>
  {:else if appState.wikiSubView === 'skills'}
    <section class="card wiki-full-panel">
      <SkillsView />
    </section>
  {:else}
    <section class="card wiki-full-panel">
      <CalculatorsView />
    </section>
  {/if}
</div>

<style>
  .wiki-shell {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .return-bar {
    padding: 10px 14px;
    border-radius: var(--radius-md);
    border: 1px solid var(--brand-border);
    background: var(--brand-soft);
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    font-size: 0.85rem;
    font-weight: 600;
  }

  .wiki-subnav {
    padding: 8px;
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .sub-btn {
    flex: 1 1 160px;
    min-height: 38px;
    padding: 7px 12px;
    border-radius: var(--radius-md);
    border: 1px solid transparent;
    background: var(--bg-subtle);
    color: var(--text-secondary);
    font-size: 0.85rem;
    font-weight: 700;
    cursor: pointer;
  }

  .sub-btn:hover {
    border-color: var(--brand);
    color: var(--text-primary);
  }

  .sub-btn.active {
    background: var(--brand);
    color: var(--brand-text);
  }

  .wiki-grid {
    display: grid;
    grid-template-columns: 330px minmax(0, 1fr);
    gap: 14px;
    align-items: start;
  }

  @media (max-width: 960px) {
    .wiki-grid {
      grid-template-columns: 1fr;
    }
  }

  .wiki-rail {
    padding: 14px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    position: sticky;
    top: 76px;
    max-height: calc(100dvh - 100px);
  }

  @media (max-width: 960px) {
    .wiki-rail {
      position: static;
      max-height: 420px;
    }
  }

  .cat-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
  }

  .cat-chip {
    padding: 4px 9px;
    min-height: 30px;
    border-radius: var(--radius-pill);
    border: 1px solid var(--border-subtle);
    background: var(--bg-subtle);
    color: var(--text-secondary);
    font-size: 0.75rem;
    font-weight: 700;
    cursor: pointer;
  }

  .cat-chip.active {
    background: var(--brand-soft);
    border-color: var(--brand);
    color: var(--brand);
  }

  .article-list {
    flex: 1;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-height: 0;
  }

  .article-row {
    text-align: left;
    padding: 9px 10px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-subtle);
    background: var(--bg-subtle);
    cursor: pointer;
    display: flex;
    flex-direction: column;
    gap: 3px;
  }

  .article-row:hover {
    border-color: var(--brand);
  }

  .article-row.active {
    background: var(--brand-soft);
    border-color: var(--brand);
  }

  .art-title {
    font-size: 0.85rem;
    font-weight: 700;
    color: var(--text-primary);
  }

  .art-meta {
    display: flex;
    justify-content: space-between;
    gap: 6px;
    font-size: 0.73rem;
    color: var(--text-muted);
  }

  .no-match {
    padding: 14px;
    text-align: center;
    font-size: 0.84rem;
    color: var(--text-muted);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
  }

  .wiki-reader,
  .wiki-full-panel {
    padding: 20px;
    min-width: 0;
  }

  @media (max-width: 960px) {
    .wiki-reader {
      scroll-margin-top: 124px;
    }
  }
</style>
