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
  import type { HighRiskMedFlag, MemoryCategory } from '../../lib/types/medical';
  import { downloadJsonFile } from '../../lib/utils/exportHandoff';

  // Form drafts
  let newAlgSubstance = $state('');
  let newAlgCategory = $state<'medication' | 'food' | 'environmental' | 'other'>('medication');
  let newAlgReaction = $state('');
  let newAlgSeverity = $state<'mild' | 'moderate' | 'severe'>('moderate');

  let newMedName = $state('');
  let newMedDose = $state('');
  let newMedFreq = $state('');
  let newMedPurpose = $state('');
  let newMedFlag = $state<HighRiskMedFlag>('none');

  let newCondition = $state('');
  let newSurgery = $state('');

  let newMemNote = $state('');
  let newMemCategory = $state<MemoryCategory>('symptom_pattern');
  let memSearch = $state('');

  // Backup Export / Import state
  let includeChatsInExport = $state(true);
  let pendingImport = $state<TriageKitBackupBundle | null>(null);
  let importError = $state('');
  let statusBanner = $state('');
  let confirmWipe = $state(false);
  let fileInputEl: HTMLInputElement | undefined = $state();

  let p = $derived(profileStore.profile);

  let filteredMemories = $derived(
    [...p.memories]
      .filter((m) =>
        memSearch.trim() ? m.note.toLowerCase().includes(memSearch.toLowerCase()) : true
      )
      .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.createdAt.localeCompare(a.createdAt))
  );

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

  const flagLabels: Record<HighRiskMedFlag, string> = {
    none: 'Standard Medication',
    anticoagulant: '⚠ High-Risk: Blood Thinner / Anticoagulant',
    antiplatelet: '⚠ High-Risk: Antiplatelet (e.g., Clopidogrel)',
    immunosuppressant: '⚠ High-Risk: Immunosuppressant / Chemo',
    insulin_sulfonylurea: '⚠ High-Risk: Insulin / Sulfonylurea'
  };

  const memCatLabels: Record<MemoryCategory, string> = {
    symptom_pattern: 'Symptom Pattern',
    medication_tolerance: 'Medication Tolerance',
    past_episode: 'Past Episode',
    care_preference: 'Care Preference',
    lifestyle_context: 'Lifestyle Context'
  };
</script>

<div class="profile-shell">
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

  <div class="profile-grid">
    <!-- Left Column: Structured SAMPLE Baseline -->
    <div class="col-stack">
      <!-- Demographics -->
      <section class="card p-card">
        <h2>Structured Clinical Baseline (SAMPLE)</h2>
        <div class="demo-grid">
          <div>
            <label class="field-label" for="p-name">Display Name (optional)</label>
            <input
              id="p-name"
              type="text"
              class="field-input"
              placeholder="e.g. Alex"
              value={p.displayName}
              oninput={(e) => profileStore.updateDemographics({ displayName: e.currentTarget.value })}
            />
          </div>
          <div>
            <label class="field-label" for="p-age">Age (years)</label>
            <input
              id="p-age"
              type="number"
              min="0"
              max="120"
              class="field-input"
              placeholder="34"
              value={p.ageYears ?? ''}
              oninput={(e) => {
                const v = e.currentTarget.value;
                profileStore.updateDemographics({ ageYears: v === '' ? null : Number(v) });
              }}
            />
          </div>
          <div>
            <label class="field-label" for="p-sex">Sex (for lab/score ranges)</label>
            <select
              id="p-sex"
              class="field-select"
              value={p.biologicalSex}
              onchange={(e) =>
                profileStore.updateDemographics({
                  biologicalSex: e.currentTarget.value as typeof p.biologicalSex
                })}
            >
              <option value="">Not specified</option>
              <option value="female">Female</option>
              <option value="male">Male</option>
              <option value="intersex">Intersex</option>
              <option value="prefer_not_to_say">Prefer not to say</option>
            </select>
          </div>
          <div>
            <label class="field-label" for="p-preg">Pregnancy / Postpartum</label>
            <select
              id="p-preg"
              class="field-select"
              value={p.pregnancyStatus}
              onchange={(e) =>
                profileStore.updateDemographics({
                  pregnancyStatus: e.currentTarget.value as typeof p.pregnancyStatus
                })}
            >
              <option value="">Not specified</option>
              <option value="not_applicable">Not applicable</option>
              <option value="not_pregnant">Not pregnant</option>
              <option value="pregnant">Currently pregnant</option>
              <option value="postpartum">Postpartum (&lt;= 12 weeks)</option>
            </select>
          </div>
          <div>
            <label class="field-label" for="p-ht">Height (inches)</label>
            <input
              id="p-ht"
              type="number"
              class="field-input"
              placeholder="66"
              value={p.heightInches ?? ''}
              oninput={(e) =>
                profileStore.updateDemographics({
                  heightInches: e.currentTarget.value === '' ? null : Number(e.currentTarget.value)
                })}
            />
          </div>
          <div>
            <label class="field-label" for="p-wt">Weight (lbs) {profileStore.bmi ? `· BMI ${profileStore.bmi}` : ''}</label>
            <input
              id="p-wt"
              type="number"
              class="field-input"
              placeholder="150"
              value={p.weightLbs ?? ''}
              oninput={(e) =>
                profileStore.updateDemographics({
                  weightLbs: e.currentTarget.value === '' ? null : Number(e.currentTarget.value)
                })}
            />
          </div>
          <div>
            <label class="field-label" for="p-bp">Typical Baseline BP</label>
            <input
              id="p-bp"
              type="text"
              class="field-input"
              placeholder="118/74"
              value={p.baselineVitals.bp ?? ''}
              oninput={(e) =>
                profileStore.updateDemographics({
                  baselineVitals: { ...p.baselineVitals, bp: e.currentTarget.value }
                })}
            />
          </div>
          <div>
            <label class="field-label" for="p-ec">Emergency / Clinic Contact</label>
            <input
              id="p-ec"
              type="text"
              class="field-input"
              placeholder="Primary Care: (555)..."
              value={p.emergencyContact}
              oninput={(e) =>
                profileStore.updateDemographics({ emergencyContact: e.currentTarget.value })}
            />
          </div>
        </div>
      </section>

      <!-- Allergies -->
      <section class="card p-card">
        <h2>Allergies</h2>
        <div class="chip-list">
          {#each p.allergies as alg (alg.id)}
            <span class={['chip', (alg.severity === 'severe' || alg.category === 'medication') && 'tier-1']}>
              <strong>{alg.substance}</strong>
              {#if alg.reaction} · {alg.reaction}{/if} ({alg.severity})
              <button
                type="button"
                class="chip-x"
                aria-label="Remove allergy {alg.substance}"
                onclick={() => profileStore.removeAllergy(alg.id)}
              >
                ×
              </button>
            </span>
          {:else}
            <span class="empty-txt">No allergies recorded.</span>
          {/each}
        </div>

        <form
          class="inline-add-grid"
          onsubmit={(e) => {
            e.preventDefault();
            profileStore.addAllergy({
              substance: newAlgSubstance,
              category: newAlgCategory,
              reaction: newAlgReaction,
              severity: newAlgSeverity
            });
            newAlgSubstance = '';
            newAlgReaction = '';
          }}
        >
          <input
            type="text"
            class="field-input"
            placeholder="Allergen (e.g. Penicillin)"
            aria-label="Allergen name"
            bind:value={newAlgSubstance}
          />
          <input
            type="text"
            class="field-input"
            placeholder="Reaction (e.g. Hives)"
            aria-label="Allergy reaction"
            bind:value={newAlgReaction}
          />
          <select class="field-select" aria-label="Allergy severity" bind:value={newAlgSeverity}>
            <option value="mild">Mild</option>
            <option value="moderate">Moderate</option>
            <option value="severe">Severe / Anaphylaxis</option>
          </select>
          <button type="submit" class="btn btn-primary btn-sm" disabled={!newAlgSubstance.trim()}>
            + Add Allergy
          </button>
        </form>
      </section>

      <!-- Current Medications (with High-Risk Red-Flag Modifiers) -->
      <section class="card p-card">
        <div class="section-head">
          <h2>Current Medications &amp; High-Risk Flags</h2>
          {#if profileStore.hasHighRiskMed}
            <span class="badge tier-1">High-Risk Red-Flag Auto-Escalation Active</span>
          {/if}
        </div>
        <p class="hint">
          Flagging blood thinners or immunosuppressants automatically alerts our local red-flag engine
          (e.g., head bump + blood thinner → immediate ER alert).
        </p>

        <div class="med-list">
          {#each p.medications as med (med.id)}
            <div class="med-row">
              <div class="med-info">
                <strong>{med.name}</strong>
                {#if med.dose || med.frequency}
                  <span class="med-sub"> · {[med.dose, med.frequency].filter(Boolean).join(' ')}</span>
                {/if}
                {#if med.highRiskFlag !== 'none'}
                  <div class="med-flag-wrap">
                    <span class="badge tier-1">{flagLabels[med.highRiskFlag]}</span>
                  </div>
                {/if}
              </div>
              <button
                type="button"
                class="btn btn-sm btn-ghost"
                aria-label="Remove medication {med.name}"
                onclick={() => profileStore.removeMedication(med.id)}
              >
                Remove
              </button>
            </div>
          {:else}
            <p class="empty-txt">No medications recorded.</p>
          {/each}
        </div>

        <form
          class="med-form"
          onsubmit={(e) => {
            e.preventDefault();
            profileStore.addMedication({
              name: newMedName,
              dose: newMedDose,
              frequency: newMedFreq,
              purpose: newMedPurpose,
              highRiskFlag: newMedFlag
            });
            newMedName = '';
            newMedDose = '';
            newMedFreq = '';
            newMedPurpose = '';
            newMedFlag = 'none';
          }}
        >
          <input
            type="text"
            class="field-input"
            placeholder="Medication name (e.g. Apixaban / Eliquis)"
            aria-label="Medication name"
            bind:value={newMedName}
          />
          <input
            type="text"
            class="field-input"
            placeholder="Dose (e.g. 5 mg)"
            aria-label="Medication dose"
            bind:value={newMedDose}
          />
          <select class="field-select" aria-label="High-risk clinical modifier" bind:value={newMedFlag}>
            <option value="none">Standard medication</option>
            <option value="anticoagulant">Blood Thinner / Anticoagulant</option>
            <option value="antiplatelet">Antiplatelet (Clopidogrel, etc.)</option>
            <option value="immunosuppressant">Immunosuppressant / Chemo</option>
            <option value="insulin_sulfonylurea">Insulin / Sulfonylurea</option>
          </select>
          <button type="submit" class="btn btn-primary btn-sm" disabled={!newMedName.trim()}>
            + Add Med
          </button>
        </form>
      </section>

      <!-- Chronic Conditions & Surgeries -->
      <section class="card p-card">
        <h2>Chronic Conditions &amp; Past Surgeries</h2>
        <div class="sub-block">
          <div class="chip-list">
            {#each p.chronicConditions as cond}
              <span class="chip">
                {cond}
                <button
                  type="button"
                  class="chip-x"
                  aria-label="Remove condition {cond}"
                  onclick={() => profileStore.removeCondition(cond)}
                >
                  ×
                </button>
              </span>
            {:else}
              <span class="empty-txt">No chronic conditions recorded.</span>
            {/each}
          </div>
          <form
            class="single-add"
            onsubmit={(e) => {
              e.preventDefault();
              profileStore.addCondition(newCondition);
              newCondition = '';
            }}
          >
            <input
              type="text"
              class="field-input"
              placeholder="Add condition (e.g. Asthma, Type 2 Diabetes, AFib)"
              aria-label="Chronic condition"
              bind:value={newCondition}
            />
            <button type="submit" class="btn btn-sm" disabled={!newCondition.trim()}>+ Add</button>
          </form>
        </div>

        <div class="sub-block">
          <div class="chip-list">
            {#each p.pastSurgeries as surg}
              <span class="chip">
                {surg}
                <button
                  type="button"
                  class="chip-x"
                  aria-label="Remove surgery {surg}"
                  onclick={() => profileStore.removeSurgery(surg)}
                >
                  ×
                </button>
              </span>
            {:else}
              <span class="empty-txt">No past surgeries recorded.</span>
            {/each}
          </div>
          <form
            class="single-add"
            onsubmit={(e) => {
              e.preventDefault();
              profileStore.addSurgery(newSurgery);
              newSurgery = '';
            }}
          >
            <input
              type="text"
              class="field-input"
              placeholder="Add past surgery (e.g. Appendectomy 2019)"
              aria-label="Past surgery"
              bind:value={newSurgery}
            />
            <button type="submit" class="btn btn-sm" disabled={!newSurgery.trim()}>+ Add</button>
          </form>
        </div>
      </section>
    </div>

    <!-- Right Column: Longitudinal Health Memories -->
    <section class="card p-card memories-col">
      <div class="section-head">
        <h2>Longitudinal Health Memories ({p.memories.length})</h2>
        <span class="badge">User-confirmed only</span>
      </div>
      <p class="hint">
        Save recurring symptom triggers, medication tolerances, or past visit notes. During chat, the
        AI can propose new memories — nothing is saved unless you click <strong>Save to Profile</strong>.
      </p>

      <form
        class="mem-add-form"
        onsubmit={(e) => {
          e.preventDefault();
          profileStore.addMemory(newMemNote, newMemCategory, 'user');
          newMemNote = '';
        }}
      >
        <select class="field-select" aria-label="Memory category" bind:value={newMemCategory}>
          {#each Object.entries(memCatLabels) as [key, label]}
            <option value={key}>{label}</option>
          {/each}
        </select>
        <textarea
          class="field-textarea"
          rows="2"
          placeholder="e.g. Ibuprofen causes stomach upset; prefers acetaminophen..."
          aria-label="New health memory note"
          bind:value={newMemNote}
        ></textarea>
        <button type="submit" class="btn btn-primary btn-sm" disabled={!newMemNote.trim()}>
          + Save Health Memory
        </button>
      </form>

      {#if p.memories.length > 2}
        <input
          type="search"
          class="field-input"
          placeholder="Filter saved memories..."
          aria-label="Filter saved memories"
          bind:value={memSearch}
        />
      {/if}

      <div class="mem-list">
        {#each filteredMemories as mem (mem.id)}
          <article class={['mem-card', mem.pinned && 'pinned']}>
            <div class="mem-top">
              <div class="mem-badges">
                <span class="badge badge-brand">{memCatLabels[mem.category]}</span>
                {#if mem.source === 'ai_confirmed'}
                  <span class="badge">AI-Proposed · Confirmed</span>
                {/if}
              </div>
              <span class="mem-date">{new Date(mem.createdAt).toLocaleDateString()}</span>
            </div>
            <p class="mem-note">{mem.note}</p>
            <div class="mem-actions">
              <button
                type="button"
                class="btn btn-sm btn-ghost"
                onclick={() => profileStore.togglePinMemory(mem.id)}
              >
                {mem.pinned ? '📌 Pinned' : 'Pin'}
              </button>
              <button
                type="button"
                class="btn btn-sm btn-ghost"
                onclick={() => profileStore.removeMemory(mem.id)}
              >
                Delete
              </button>
            </div>
          </article>
        {:else}
          <p class="empty-txt">No saved health memories yet.</p>
        {/each}
      </div>
    </section>
  </div>
</div>

<style>
  .profile-shell {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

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

  .profile-grid {
    display: grid;
    grid-template-columns: 1.35fr 1fr;
    gap: 14px;
    align-items: start;
  }

  @media (max-width: 960px) {
    .profile-grid {
      grid-template-columns: 1fr;
    }
  }

  .col-stack {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .p-card {
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  h2 {
    margin: 0;
    font-size: 0.96rem;
    font-weight: 800;
  }

  .section-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .hint {
    margin: 0;
    font-size: 0.8rem;
    color: var(--text-muted);
  }

  .demo-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(175px, 1fr));
    gap: 10px;
  }

  .chip-list {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 5px 10px;
    border-radius: var(--radius-pill);
    border: 1px solid var(--border-subtle);
    background: var(--bg-subtle);
    font-size: 0.82rem;
  }

  .chip-x {
    border: none;
    background: transparent;
    cursor: pointer;
    font-weight: 800;
    font-size: 1rem;
    line-height: 1;
    padding: 0 2px;
    color: inherit;
  }

  .inline-add-grid,
  .med-form {
    display: grid;
    grid-template-columns: 1.2fr 1fr 1fr auto;
    gap: 8px;
    align-items: center;
  }

  @media (max-width: 700px) {
    .inline-add-grid,
    .med-form {
      grid-template-columns: 1fr;
    }
  }

  .med-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .med-row {
    padding: 10px 12px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-subtle);
    background: var(--bg-subtle);
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    font-size: 0.86rem;
  }

  .med-sub {
    color: var(--text-muted);
  }

  .med-flag-wrap {
    margin-top: 5px;
  }

  .sub-block {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .single-add {
    display: flex;
    gap: 8px;
  }

  .single-add input {
    flex: 1;
  }

  .mem-add-form {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .mem-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .mem-card {
    padding: 11px 12px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-subtle);
    background: var(--bg-subtle);
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .mem-card.pinned {
    border-color: var(--brand);
    background: var(--brand-soft);
  }

  .mem-top {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 6px;
  }

  .mem-badges {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
  }

  .mem-date {
    font-size: 0.74rem;
    color: var(--text-muted);
  }

  .mem-note {
    margin: 0;
    font-size: 0.88rem;
    line-height: 1.48;
  }

  .mem-actions {
    display: flex;
    gap: 6px;
    justify-content: flex-end;
  }

  .empty-txt {
    margin: 0;
    font-size: 0.82rem;
    color: var(--text-muted);
  }
</style>
