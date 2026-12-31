<script lang="ts">
  import { onMount } from 'svelte';
  import { appState, CONSENT_VERSION } from '../lib/stores/appState.svelte';

  interface Props {
    blocking?: boolean;
    onClose?: () => void;
  }

  let { blocking = false, onClose }: Props = $props();

  let chkEducational = $state(false);
  let chkEmergency = $state(false);
  let chkByok = $state(false);
  let chkPrivacy = $state(false);

  $effect(() => {
    if (appState.hasValidConsent && !blocking) {
      chkEducational = true;
      chkEmergency = true;
      chkByok = true;
      chkPrivacy = true;
    }
  });

  let allChecked = $derived(chkEducational && chkEmergency && chkByok && chkPrivacy);

  let dialogEl: HTMLDivElement | undefined = $state();

  function handleKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape' && !blocking && onClose) {
      onClose();
    }
    if (e.key === 'Tab' && dialogEl) {
      const focusable = dialogEl.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }

  onMount(() => {
    const prev = document.activeElement as HTMLElement | null;
    dialogEl?.focus();
    return () => prev?.focus?.();
  });

  function browseWikiOnly() {
    appState.consentModalOpen = false;
    appState.setTab('wiki');
    onClose?.();
  }
</script>

<svelte:window onkeydown={handleKeydown} />

<div class="modal-backdrop" role="presentation">
  <div
    bind:this={dialogEl}
    class="modal-panel consent-modal"
    role="dialog"
    aria-modal="true"
    aria-labelledby="consent-title"
    tabindex="-1"
  >
    <div class="modal-head">
      <div class="head-badges">
        <span class="badge tier-3">REQUIRED BEFORE AI CHAT · TERMS v{CONSENT_VERSION}</span>
        {#if !blocking && onClose}
          <button type="button" class="btn btn-sm btn-ghost" onclick={onClose} aria-label="Close terms dialog">
            ✕ Close
          </button>
        {/if}
      </div>
      <h2 id="consent-title">Important Clinical Safety &amp; Bring-Your-Own-AI Notice</h2>
      <p class="subtitle">
        TriageKit is an open-source educational health reference and visit-preparation toolkit.
        Please confirm all four items below before unlocking AI Triage Chat.
      </p>
    </div>

    <div class="checks-list">
      <label class="check-row">
        <input type="checkbox" bind:checked={chkEducational} />
        <span>
          <strong>1. Educational &amp; Visit-Prep Only (Not Medical Advice):</strong>
          TriageKit is not a doctor, nurse, or medical device. It does <strong>not</strong> diagnose
          conditions, prescribe medications, or create a clinician–patient relationship.
        </span>
      </label>

      <label class="check-row">
        <input type="checkbox" bind:checked={chkEmergency} />
        <span>
          <strong>2. Not for Medical or Mental-Health Emergencies:</strong>
          If I or someone else has chest pain, difficulty breathing, stroke signs, severe bleeding,
          allergic swelling, or thoughts of self-harm, I will immediately call <strong>911</strong>
          or <strong>988</strong> (Suicide &amp; Crisis Lifeline) or local emergency services.
        </span>
      </label>

      <label class="check-row">
        <input type="checkbox" bind:checked={chkByok} />
        <span>
          <strong>3. Bring-Your-Own-AI &amp; No Responsibility for AI Outputs:</strong>
          I understand I am connecting my own third-party or on-device AI model. AI models can
          hallucinate, make errors, or miss critical signs. <strong>TriageKit’s creators do not
          control, audit, or assume responsibility or liability for what my connected AI says or
          for any medical decisions or health outcomes.</strong>
        </span>
      </label>

      <label class="check-row">
        <input type="checkbox" bind:checked={chkPrivacy} />
        <span>
          <strong>4. Local Storage &amp; Cloud AI Privacy:</strong>
          My Health Profile, memories, and conversations stay solely in browser
          <code>localStorage</code> on this device (unencrypted on shared computers),
          <em>except</em> chat messages — and profile context when enabled — are sent directly to
          whichever cloud or remote AI provider I connect under that provider’s privacy terms (Chrome Built-in
          AI, WebLLM, and local Ollama run on-device).
        </span>
      </label>
    </div>

    {#if appState.hasValidConsent && appState.consent}
      <p class="consent-stamp">
        Previously accepted v{appState.consent.version} on {new Date(appState.consent.acceptedAt).toLocaleString()}.
      </p>
    {/if}

    <div class="modal-actions">
      {#if appState.hasValidConsent && !blocking}
        <button
          type="button"
          class="btn btn-danger btn-sm"
          onclick={() => appState.revokeConsent()}
        >
          Revoke Consent
        </button>
      {:else}
        <button type="button" class="btn" onclick={browseWikiOnly}>
          Browse Medical Wiki Without AI
        </button>
      {/if}

      <button
        type="button"
        class="btn btn-primary"
        disabled={!allChecked}
        onclick={() => appState.acceptConsent()}
      >
        I Understand &amp; Agree — Unlock Triage Chat
      </button>
    </div>
  </div>
</div>

<style>
  .consent-modal {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .head-badges {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 8px;
  }

  h2 {
    margin: 0 0 6px;
    font-size: 1.2rem;
    line-height: 1.3;
  }

  .subtitle {
    margin: 0;
    font-size: 0.88rem;
    color: var(--text-muted);
  }

  .checks-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .check-row {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    padding: 12px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-subtle);
    background: var(--bg-subtle);
    font-size: 0.86rem;
    line-height: 1.48;
    cursor: pointer;
  }

  .check-row:hover {
    border-color: var(--brand);
  }

  .check-row input[type='checkbox'] {
    width: 20px;
    height: 20px;
    min-width: 20px;
    margin-top: 2px;
    accent-color: var(--brand);
    cursor: pointer;
  }

  .check-row code {
    font-family: var(--font-mono);
    font-size: 0.82em;
  }

  .consent-stamp {
    margin: 0;
    font-size: 0.8rem;
    color: var(--text-muted);
  }

  .modal-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding-top: 6px;
    border-top: 1px solid var(--border-subtle);
  }

  @media (max-width: 520px) {
    .modal-actions {
      flex-direction: column-reverse;
      align-items: stretch;
    }

    .modal-actions .btn {
      width: 100%;
    }
  }
</style>
