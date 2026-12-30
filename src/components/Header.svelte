<script lang="ts">
  import { PROVIDER_META } from '../lib/ai/providers';
  import { appState, type AppTab } from '../lib/stores/appState.svelte';
  import { profileStore } from '../lib/stores/profile.svelte';
  import { settingsStore } from '../lib/stores/settings.svelte';

  const tabs: Array<{ id: AppTab; label: string }> = [
    { id: 'chat', label: 'Triage Chat' },
    { id: 'wiki', label: 'Medical Wiki' },
    { id: 'profile', label: 'Health Profile' }
  ];

  function handleTabKeydown(e: KeyboardEvent, idx: number) {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = tabs[(idx + 1) % tabs.length];
      appState.setTab(next.id);
      document.getElementById(`nav-tab-${next.id}`)?.focus();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = tabs[(idx - 1 + tabs.length) % tabs.length];
      appState.setTab(prev.id);
      document.getElementById(`nav-tab-${prev.id}`)?.focus();
    }
  }

  let providerMeta = $derived(PROVIDER_META[settingsStore.data.activeProvider]);
  let providerReady = $derived(settingsStore.isActiveProviderReady);
</script>

<header class="app-header no-print">
  <div class="header-inner">
    <div class="brand-group">
      <a
        href="#/chat"
        class="brand-link"
        onclick={(e) => {
          e.preventDefault();
          appState.setTab('chat');
        }}
      >
        <span class="brand-icon" aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 64 64" fill="none">
            <rect x="9" y="16" width="46" height="36" rx="7" stroke="currentColor" stroke-width="5" />
            <path d="M23 16v-4a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5v4" stroke="currentColor" stroke-width="5" stroke-linecap="round" />
            <path d="M32 25v18M23 34h18" stroke="currentColor" stroke-width="5.5" stroke-linecap="round" />
          </svg>
        </span>
        <span class="brand-text">
          <span class="brand-title">TriageKit</span>
          <span class="brand-sub">Educational Health Triage &amp; Visit Prep · Emergencies: 911 / 988</span>
        </span>
      </a>
    </div>

    <nav class="primary-tabs" aria-label="Main sections">
      <div class="tabs-inner" role="tablist" aria-label="Workspace views">
        {#each tabs as tab, idx}
          <button
            id="nav-tab-{tab.id}"
            type="button"
            role="tab"
            aria-selected={appState.activeTab === tab.id}
            tabindex={appState.activeTab === tab.id ? 0 : -1}
            class={['tab-btn', appState.activeTab === tab.id && 'active']}
            onclick={() => appState.setTab(tab.id)}
            onkeydown={(e) => handleTabKeydown(e, idx)}
          >
            <span>{tab.label}</span>
            {#if tab.id === 'wiki'}
              <span class="tab-pill">1k+</span>
            {:else if tab.id === 'profile' && profileStore.totalItemsCount > 0}
              <span class="tab-pill">{profileStore.totalItemsCount}</span>
            {/if}
          </button>
        {/each}
      </div>
    </nav>

    <div class="header-actions">
      <button
        type="button"
        class="provider-pill"
        onclick={() => (appState.settingsModalOpen = true)}
        aria-label="Configure AI Provider"
      >
        <span
          class={['status-dot', providerReady && 'ready']}
          aria-hidden="true"
        ></span>
        <span class="provider-name">{providerMeta.shortLabel}</span>
        <span class="provider-model">{settingsStore.activeModel}</span>
      </button>

      <button
        type="button"
        class="btn btn-sm icon-btn"
        onclick={() => appState.toggleTheme()}
        aria-label={appState.theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
        title={appState.theme === 'light' ? 'Dark mode' : 'Light mode'}
      >
        {appState.theme === 'light' ? '🌙' : '☀️'}
      </button>
    </div>
  </div>
</header>

<style>
  .app-header {
    position: sticky;
    top: 0;
    z-index: 40;
    background: var(--bg-surface);
    border-bottom: 1px solid var(--border-subtle);
    box-shadow: var(--shadow-sm);
  }

  .header-inner {
    max-width: 1480px;
    margin: 0 auto;
    padding: 10px 16px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 10px 16px;
  }

  .brand-link {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    text-decoration: none;
    color: var(--text-primary);
  }

  .brand-icon {
    width: 38px;
    height: 38px;
    border-radius: 10px;
    background: var(--brand);
    color: var(--brand-text);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .brand-text {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .brand-title {
    font-size: 1.08rem;
    font-weight: 800;
    letter-spacing: -0.02em;
    line-height: 1.15;
  }

  .brand-sub {
    font-size: 0.74rem;
    color: var(--text-muted);
    line-height: 1.25;
  }

  .primary-tabs {
    background: var(--bg-subtle);
    padding: 4px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-subtle);
    overflow-x: auto;
    max-width: 100%;
  }

  .tabs-inner {
    display: flex;
    align-items: center;
    gap: 4px;
    width: 100%;
  }

  .tab-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 34px;
    padding: 5px 13px;
    border-radius: 7px;
    border: 1px solid transparent;
    background: transparent;
    color: var(--text-secondary);
    font-size: 0.85rem;
    font-weight: 700;
    cursor: pointer;
    white-space: nowrap;
  }

  .tab-btn:hover {
    color: var(--text-primary);
  }

  .tab-btn.active {
    background: var(--bg-surface);
    color: var(--brand);
    border-color: var(--border-subtle);
    box-shadow: var(--shadow-sm);
  }

  .tab-pill {
    font-size: 0.72rem;
    font-weight: 700;
    padding: 1px 6px;
    border-radius: var(--radius-pill);
    background: var(--brand-soft);
    color: var(--brand);
  }

  .header-actions {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .provider-pill {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    min-height: 36px;
    max-width: 240px;
    padding: 5px 11px;
    border-radius: var(--radius-pill);
    border: 1px solid var(--border-subtle);
    background: var(--bg-subtle);
    color: var(--text-primary);
    font-size: 0.8rem;
    cursor: pointer;
  }

  .provider-pill:hover {
    border-color: var(--brand);
  }

  .status-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--tier3-solid);
    flex-shrink: 0;
  }

  .status-dot.ready {
    background: var(--tier5-solid);
  }

  .provider-name {
    font-weight: 700;
    white-space: nowrap;
  }

  .provider-model {
    font-family: var(--font-mono);
    font-size: 0.72rem;
    color: var(--text-muted);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .icon-btn {
    min-width: 36px;
    padding: 5px 8px;
  }

  @media (max-width: 720px) {
    .brand-sub {
      display: none;
    }

    .provider-model {
      display: none;
    }

    .primary-tabs {
      order: 3;
      width: 100%;
      justify-content: space-between;
    }

    .tab-btn {
      flex: 1;
      justify-content: center;
      min-height: 40px;
      padding: 6px 8px;
      font-size: 0.82rem;
    }
  }
</style>
