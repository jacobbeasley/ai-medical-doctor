<script lang="ts">
  import { sessionsStore } from '../../lib/stores/sessions.svelte';
  import { TIER_META } from '../../lib/utils/exportHandoff';

  interface Props {
    onSelectDone?: () => void;
  }

  let { onSelectDone }: Props = $props();

  let search = $state('');
  let editingId = $state<string | null>(null);
  let editTitle = $state('');
  let confirmClearAll = $state(false);

  let filtered = $derived(
    search.trim()
      ? sessionsStore.sessions.filter(
          (s) =>
            s.title.toLowerCase().includes(search.toLowerCase()) ||
            s.chart.chiefComplaint.toLowerCase().includes(search.toLowerCase())
        )
      : sessionsStore.sessions
  );

  function startRename(id: string, currentTitle: string) {
    editingId = id;
    editTitle = currentTitle;
  }

  function saveRename(id: string) {
    if (editTitle.trim()) {
      sessionsStore.renameSession(id, editTitle);
    }
    editingId = null;
  }

  function formatDate(iso: string): string {
    try {
      const d = new Date(iso);
      const today = new Date();
      if (d.toDateString() === today.toDateString()) {
        return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
      }
      return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
    } catch {
      return '';
    }
  }
</script>

<div class="conv-root">
  <div class="conv-header">
    <h2>Conversations</h2>
    <button
      type="button"
      class="btn btn-primary btn-sm"
      onclick={() => {
        sessionsStore.createSession(true);
        onSelectDone?.();
      }}
    >
      + New Chat
    </button>
  </div>

  <input
    type="search"
    class="field-input conv-search"
    placeholder="Filter conversations..."
    aria-label="Filter conversations"
    bind:value={search}
  />

  <div class="conv-list" role="list">
    {#each filtered as session (session.id)}
      <div
        class={['conv-item', session.id === sessionsStore.activeSessionId && 'active']}
        role="listitem"
      >
        {#if editingId === session.id}
          <form
            class="rename-form"
            onsubmit={(e) => {
              e.preventDefault();
              saveRename(session.id);
            }}
          >
            <input
              type="text"
              class="field-input"
              aria-label="Rename conversation"
              bind:value={editTitle}
            />
            <div class="rename-actions">
              <button type="submit" class="btn btn-primary btn-sm">Save</button>
              <button type="button" class="btn btn-sm" onclick={() => (editingId = null)}>Cancel</button>
            </div>
          </form>
        {:else}
          <button
            type="button"
            class="conv-select-btn"
            aria-current={session.id === sessionsStore.activeSessionId ? 'true' : undefined}
            onclick={() => {
              sessionsStore.selectSession(session.id);
              onSelectDone?.();
            }}
          >
            <div class="conv-top">
              <span class="conv-title">{session.title}</span>
              {#if session.chart.dispositionTier}
                <span
                  class="badge {TIER_META[session.chart.dispositionTier].cssClass}"
                  title={TIER_META[session.chart.dispositionTier].label}
                >
                  {TIER_META[session.chart.dispositionTier].icon} T{session.chart.dispositionTier}
                </span>
              {/if}
            </div>
            <div class="conv-meta">
              <span>{session.includeProfile ? 'My Profile' : 'Guest'}</span>
              <span>{session.messages.length} msg · {formatDate(session.updatedAt)}</span>
            </div>
          </button>

          <div class="conv-row-actions">
            <button
              type="button"
              class="icon-action"
              title="Rename conversation"
              aria-label="Rename {session.title}"
              onclick={() => startRename(session.id, session.title)}
            >
              ✎
            </button>
            <button
              type="button"
              class="icon-action danger"
              title="Delete conversation"
              aria-label="Delete {session.title}"
              onclick={() => sessionsStore.deleteSession(session.id)}
            >
              🗑
            </button>
          </div>
        {/if}
      </div>
    {:else}
      <p class="empty-note">No matching conversations.</p>
    {/each}
  </div>

  <div class="conv-footer">
    <span class="storage-note">Stored locally in browser</span>
    {#if confirmClearAll}
      <div class="clear-confirm">
        <button
          type="button"
          class="btn btn-danger btn-sm"
          onclick={() => {
            sessionsStore.clearAllSessions();
            confirmClearAll = false;
          }}
        >
          Confirm Clear
        </button>
        <button type="button" class="btn btn-sm" onclick={() => (confirmClearAll = false)}>
          Cancel
        </button>
      </div>
    {:else}
      <button type="button" class="text-btn" onclick={() => (confirmClearAll = true)}>
        Clear all
      </button>
    {/if}
  </div>
</div>

<style>
  .conv-root {
    display: flex;
    flex-direction: column;
    gap: 10px;
    height: 100%;
  }

  .conv-header {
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

  .conv-search {
    min-height: 36px;
    padding: 6px 10px;
    font-size: 0.84rem;
  }

  .conv-list {
    flex: 1;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-height: 0;
  }

  .conv-item {
    position: relative;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-subtle);
    background: var(--bg-subtle);
    display: flex;
    align-items: stretch;
    transition: border-color 0.14s ease;
  }

  .conv-item.active {
    background: var(--brand-soft);
    border-color: var(--brand);
  }

  .conv-select-btn {
    flex: 1;
    min-width: 0;
    text-align: left;
    background: transparent;
    border: none;
    padding: 9px 10px;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .conv-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
  }

  .conv-top :global(.badge) {
    white-space: nowrap;
    flex-shrink: 0;
  }

  .conv-title {
    font-size: 0.84rem;
    font-weight: 700;
    color: var(--text-primary);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .conv-meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    font-size: 0.73rem;
    color: var(--text-muted);
  }

  .conv-row-actions {
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 4px 4px 4px 0;
    gap: 2px;
  }

  .icon-action {
    border: none;
    background: transparent;
    color: var(--text-muted);
    cursor: pointer;
    min-width: 28px;
    min-height: 26px;
    border-radius: 5px;
    font-size: 0.82rem;
  }

  .icon-action:hover {
    background: var(--bg-surface);
    color: var(--text-primary);
  }

  .icon-action.danger:hover {
    color: var(--tier1-text);
  }

  .rename-form {
    width: 100%;
    padding: 8px;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .rename-actions {
    display: flex;
    gap: 6px;
  }

  .empty-note {
    margin: 12px 0;
    text-align: center;
    font-size: 0.82rem;
    color: var(--text-muted);
  }

  .conv-footer {
    padding-top: 8px;
    border-top: 1px solid var(--border-subtle);
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    font-size: 0.75rem;
  }

  .storage-note {
    color: var(--text-muted);
  }

  .text-btn {
    border: none;
    background: transparent;
    color: var(--tier1-text);
    font-weight: 700;
    cursor: pointer;
    padding: 2px 4px;
    font-size: 0.76rem;
  }

  .text-btn:hover {
    text-decoration: underline;
  }

  .clear-confirm {
    display: flex;
    gap: 6px;
  }
</style>
