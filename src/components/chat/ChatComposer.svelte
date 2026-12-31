<script lang="ts">
  import { appState } from '../../lib/stores/appState.svelte';
  import type { ChatAttachment } from '../../lib/types/ai';
  import type { VitalSigns } from '../../lib/types/medical';
  import {
    createPastedTextAttachment,
    MAX_ATTACHMENTS_PER_MESSAGE,
    processImageFile,
    shouldConvertPasteToAttachment
  } from '../../lib/utils/attachments';
  import AttachmentTray from './AttachmentTray.svelte';
  import QuickVitalsPopover from './QuickVitalsPopover.svelte';

  interface Props {
    draft: string;
    pendingVitals: VitalSigns;
    pendingAttachments: ChatAttachment[];
    showVitals: boolean;
    parsingFiles: boolean;
    sending: boolean;
    statusLine: string;
    onAddFiles: (files: FileList | File[]) => Promise<void> | void;
    onSubmit: () => void;
    onStop: () => void;
    onError: (msg: string) => void;
  }

  let {
    draft = $bindable(),
    pendingVitals = $bindable(),
    pendingAttachments = $bindable(),
    showVitals = $bindable(),
    parsingFiles = $bindable(),
    sending,
    statusLine,
    onAddFiles,
    onSubmit,
    onStop,
    onError
  }: Props = $props();

  let fileInputEl: HTMLInputElement | undefined = $state();
  let vitalsCount = $derived(Object.keys(pendingVitals).length);
  let canSend = $derived(Boolean(draft.trim() || pendingAttachments.length > 0));

  async function handleFileInputChange(e: Event) {
    const input = e.currentTarget as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      await onAddFiles(input.files);
    }
    input.value = '';
  }

  async function handleComposerPaste(e: ClipboardEvent) {
    const dt = e.clipboardData;
    if (!dt) return;

    // 1. Check for pasted image(s) (e.g., screenshot of labs or rash photo)
    const imageFiles: File[] = [];
    for (const item of Array.from(dt.items)) {
      if (item.kind === 'file' && item.type.startsWith('image/')) {
        const f = item.getAsFile();
        if (f) imageFiles.push(f);
      }
    }
    if (imageFiles.length > 0) {
      e.preventDefault();
      parsingFiles = true;
      onError('');
      try {
        for (const f of imageFiles) {
          if (pendingAttachments.length >= MAX_ATTACHMENTS_PER_MESSAGE) break;
          const att = await processImageFile(f);
          att.name = `Pasted Image ${pendingAttachments.length + 1}.jpg`;
          pendingAttachments = [...pendingAttachments, att];
          appState.announce('Attached pasted photo');
        }
      } catch (err) {
        onError(err instanceof Error ? err.message : 'Unable to process pasted image.');
      } finally {
        parsingFiles = false;
      }
      return;
    }

    // 2. Check for large pasted text bodies (e.g., MyChart labs, visit summaries)
    const pastedText = dt.getData('text/plain');
    if (pastedText && shouldConvertPasteToAttachment(pastedText)) {
      if (pendingAttachments.length < MAX_ATTACHMENTS_PER_MESSAGE) {
        e.preventDefault();
        const att = createPastedTextAttachment(pastedText);
        pendingAttachments = [...pendingAttachments, att];
        appState.announce(
          `Converted large paste (${att.charCount} characters) into parsed text attachment.`
        );
      }
    }
  }

  function removeAttachment(id: string) {
    pendingAttachments = pendingAttachments.filter((a) => a.id !== id);
  }

  function movePastedTextToComposer(att: ChatAttachment) {
    if (att.extractedText) {
      draft = draft.trim() ? `${draft}\n\n${att.extractedText}` : att.extractedText;
    }
    removeAttachment(att.id);
  }

  function handleComposerKeydown(e: KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSubmit();
    }
  }
</script>

<!-- Composer Bar (Safe-Area Aware) -->
<div class="composer-area no-print">
  {#if showVitals}
    <QuickVitalsPopover
      vitals={pendingVitals}
      onApply={(v) => (pendingVitals = v)}
      onClose={() => (showVitals = false)}
    />
  {/if}

  <AttachmentTray
    attachments={pendingAttachments}
    onRemove={removeAttachment}
    onMoveTextToComposer={movePastedTextToComposer}
  />

  {#if parsingFiles}
    <div class="status-strip" role="status" aria-live="polite">
      Parsing uploaded file locally in your browser...
    </div>
  {:else if statusLine}
    <div class="status-strip" role="status" aria-live="polite">{statusLine}</div>
  {/if}

  <input
    bind:this={fileInputEl}
    id="chat-file-upload"
    name="chatFiles"
    type="file"
    multiple
    accept="image/*,application/pdf,.pdf,.txt,.md,.csv,.json"
    class="sr-only"
    aria-label="Upload photo, PDF, or text file"
    onchange={handleFileInputChange}
  />

  <form
    class="composer-form"
    onsubmit={(e) => {
      e.preventDefault();
      onSubmit();
    }}
  >
    <div class="composer-tools">
      <button
        type="button"
        class={['btn btn-sm', pendingAttachments.length > 0 && 'btn-primary']}
        title="Attach photos, PDFs (lab reports / visit summaries), or text files"
        aria-label="Attach photo, PDF, or text file"
        disabled={sending || parsingFiles}
        onclick={() => fileInputEl?.click()}
      >
        📎 Attach{pendingAttachments.length > 0 ? ` (${pendingAttachments.length})` : ''}
      </button>

      <button
        type="button"
        class={['btn btn-sm vitals-btn', vitalsCount > 0 && 'btn-primary']}
        onclick={() => (showVitals = !showVitals)}
        aria-expanded={showVitals}
      >
        + Vitals{vitalsCount > 0 ? ` (${vitalsCount})` : ''}
      </button>
    </div>

    <textarea
      id="chat-composer-input"
      name="chatMessage"
      class="field-textarea composer-input"
      rows="2"
      placeholder="Describe symptoms, paste labs/photos, or attach a PDF..."
      aria-label="Message to TriageKit"
      bind:value={draft}
      onkeydown={handleComposerKeydown}
      onpaste={handleComposerPaste}
      disabled={sending}
    ></textarea>

    {#if sending}
      <button type="button" class="btn btn-danger" onclick={onStop}>
        Stop
      </button>
    {:else}
      <button type="submit" class="btn btn-primary" disabled={!canSend || parsingFiles}>
        Send
      </button>
    {/if}
  </form>
</div>

<style>
  .composer-area {
    padding: 10px 12px calc(10px + env(safe-area-inset-bottom, 0px));
    border-top: 1px solid var(--border-subtle);
    background: var(--bg-surface);
  }

  .status-strip {
    font-size: 0.76rem;
    color: var(--brand);
    font-weight: 600;
    margin-bottom: 6px;
  }

  .composer-form {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: 8px;
  }

  .composer-tools {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
  }

  .composer-input {
    flex: 1;
    min-width: 180px;
    resize: vertical;
    min-height: 44px;
    max-height: 140px;
  }

  .vitals-btn {
    flex-shrink: 0;
  }

  @media (max-width: 640px) {
    .composer-area {
      padding: 8px 10px calc(8px + env(safe-area-inset-bottom, 0px));
    }
  }
</style>
