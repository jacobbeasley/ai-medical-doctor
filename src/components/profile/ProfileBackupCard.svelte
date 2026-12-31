<script lang="ts">
  import { clearWebLLMCache } from '../../lib/ai/providers/webllm';
  import { appState } from '../../lib/stores/appState.svelte';
  import {
    profileStore,
    validateBackupJson,
    type TriageKitBackupBundle
  } from '../../lib/stores/profile.svelte';
  import { sessionsStore } from '../../lib/stores/sessions.svelte';
  import { settingsStore } from '../../lib/stores/settings.svelte';
  import { wipeTriageKitStorage } from '../../lib/stores/storage';
  import { downloadJsonFile } from '../../lib/utils/exportHandoff';

  let includeChatsInExport = $state(true);
  let pendingImport = $state<TriageKitBackupBundle | null>(null);
  let importError = $state('');
  let statusBanner = $state('');
  let confirmWipe = $state(false);
  let fileInputEl: HTMLInputElement | undefined = $state();

  let p = $derived(profileStore.profile);

  function notify(msg: string) {
    statusBanner = msg;
    appState.announce(msg);
    setTimeout(() => {
      if (statusBanner === msg) statusBanner = '';
    }, 4500);
  }

  function handleExportJson() {
    const bundle = profileStore.buildExportBundle(
      includeChatsInExport ? sessionsStore.sessions : undefined
    );
    const stamp = new Date().toISOString().slice(0, 10);
    downloadJsonFile(`triagekit-backup-${stamp}.json`, bundle);
    notify(
      `Downloaded triagekit-backup-${stamp}.json (${p.memories.length} memories${includeChatsInExport ? `, ${sessionsStore.sessions.length} conversation(s)` : ''}).`
    );
  }

  async function handleFileSelected(e: Event) {
    importError = '';
    pendingImport = null;
    const input = e.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const check = validateBackupJson(text);
      if (!check.valid || !check.bundle) {
        importError = check.error || 'Invalid backup file.';
      } else {
        pendingImport = check.bundle;
      }
    } catch {
      importError = 'Unable to read selected file.';
    } finally {
      input.value = '';
    }
  }

  function applyImport(mode: 'merge' | 'replace') {
    if (!pendingImport) return;
    profileStore.importProfile(pendingImport.profile, mode);
    if (pendingImport.sessions && pendingImport.sessions.length > 0) {
      sessionsStore.importSessions(pendingImport.sessions, mode);
    }
    const chatCount = pendingImport.sessions?.length ?? 0;
    pendingImport = null;
    notify(
      `Successfully imported JSON (${mode === 'merge' ? 'merged with existing data' : 'replaced local data'}${chatCount ? `, ${chatCount} conversation(s)` : ''}).`
    );
  }

  async function handleWipeAll() {
    wipeTriageKitStorage();
    await clearWebLLMCache().catch(() => undefined);
    profileStore.reset();
    sessionsStore.clearAllSessions();
    settingsStore.reset();
    appState.reloadFromStorage();
    confirmWipe = false;
    notify('All TriageKit local profile data, conversations, and keys have been wiped.');
  }
</script>

<!-- Top Backup & Privacy Card -->
<section class="card backup-bar">
  <div class="backup-info">
    <h1>Personal Health Profile &amp; Longitudinal Memories</h1>
    <p>
      Stored <strong>only in your browser’s <code>localStorage</code></strong> under namespaced
      <code>triagekit_v1_*</code> keys (unencrypted on shared computers). Download a
      <code>.json</code> backup anytime or upload one on another browser.
    </p>
  </div>

  <div class="backup-controls">
    <label class="include-chk">
      <input type="checkbox" bind:checked={includeChatsInExport} />
      <span>Include chat history</span>
    </label>

    <button type="button" class="btn btn-primary btn-sm" onclick={handleExportJson}>
      ↓ Download JSON
    </button>

    <input
      bind:this={fileInputEl}
      type="file"
      accept="application/json,.json"
      class="sr-only"
      aria-label="Upload TriageKit JSON backup"
      onchange={handleFileSelected}
    />
    <button type="button" class="btn btn-sm" onclick={() => fileInputEl?.click()}>
      ↑ Upload JSON
    </button>

    {#if confirmWipe}
      <button type="button" class="btn btn-danger btn-sm" onclick={handleWipeAll}>
        Confirm Wipe All
      </button>
      <button type="button" class="btn btn-sm" onclick={() => (confirmWipe = false)}>
        Cancel
      </button>
    {:else}
      <button type="button" class="btn btn-danger btn-sm" onclick={() => (confirmWipe = true)}>
        Wipe All Local Data
      </button>
    {/if}
  </div>
</section>

{#if statusBanner}
  <div class="banner tier-5" role="status" aria-live="polite">{statusBanner}</div>
{/if}

{#if importError}
  <div class="banner tier-1" role="alert">{importError}</div>
{/if}

<!-- Import Preview Card (Merge vs Replace) -->
{#if pendingImport}
  <section class="card import-preview" aria-label="JSON import preview">
    <div class="ip-head">
      <strong>Ready to Import TriageKit Backup</strong>
      <span class="badge badge-brand">Schema v{pendingImport.schemaVersion}</span>
    </div>
    <p class="ip-stats">
      Found: <strong>{pendingImport.profile.allergies.length}</strong> allergies ·
      <strong>{pendingImport.profile.medications.length}</strong> medications ·
      <strong>{pendingImport.profile.chronicConditions.length}</strong> conditions ·
      <strong>{pendingImport.profile.memories.length}</strong> memories
      {#if pendingImport.sessions?.length}
        · <strong>{pendingImport.sessions.length}</strong> chat conversation(s)
      {/if}
    </p>
    <div class="ip-actions">
      <button type="button" class="btn btn-primary btn-sm" onclick={() => applyImport('merge')}>
        Merge (Keep Existing + Add New)
      </button>
      <button type="button" class="btn btn-danger btn-sm" onclick={() => applyImport('replace')}>
        Replace All Existing Data
      </button>
      <button type="button" class="btn btn-sm" onclick={() => (pendingImport = null)}>
        Cancel
      </button>
    </div>
  </section>
{/if}

<style>
  .backup-bar {
    padding: 16px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
  }

  .backup-info {
    flex: 1;
    min-width: 250px;
  }

  .backup-info h1 {
    margin: 0 0 4px;
    font-size: 1.25rem;
  }

  .backup-info p {
    margin: 0;
    font-size: 0.84rem;
    color: var(--text-muted);
  }

  .backup-info code {
    font-family: var(--font-mono);
    font-size: 0.8rem;
  }

  .backup-controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }

  .include-chk {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 10px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-subtle);
    background: var(--bg-subtle);
    font-size: 0.8rem;
    cursor: pointer;
  }

  .include-chk input {
    accent-color: var(--brand);
  }

  .banner {
    padding: 11px 14px;
    border-radius: var(--radius-md);
    border: 1px solid;
    font-size: 0.86rem;
    font-weight: 600;
  }

  .import-preview {
    padding: 14px 16px;
    border-color: var(--brand);
    background: var(--brand-soft);
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .ip-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
  }

  .ip-stats {
    margin: 0;
    font-size: 0.86rem;
  }

  .ip-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
</style>
