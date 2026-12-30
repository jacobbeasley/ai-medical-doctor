<script lang="ts">
  import { PROVIDER_META } from '../../lib/ai/providers';
  import { appState } from '../../lib/stores/appState.svelte';
  import { settingsStore } from '../../lib/stores/settings.svelte';
  import type { ChatAttachment } from '../../lib/types/ai';
  import { formatBytes, providerSupportsImages } from '../../lib/utils/attachments';

  interface Props {
    attachments: ChatAttachment[];
    onRemove: (id: string) => void;
    onMoveTextToComposer?: (att: ChatAttachment) => void;
  }

  let { attachments, onRemove, onMoveTextToComposer }: Props = $props();

  let expandedId = $state<string | null>(null);
  let fullTextIds = $state<Record<string, boolean>>({});

  let hasVisualAttachment = $derived(
    attachments.some(
      (a) =>
        a.kind === 'image' ||
        (a.kind === 'pdf' && (!a.extractedText || a.extractedText.length < 40) && Boolean(a.scannedPageImages?.length))
    )
  );

  let visionUnsupported = $derived(
    hasVisualAttachment && !providerSupportsImages(settingsStore.data.activeProvider)
  );

  let activeMeta = $derived(PROVIDER_META[settingsStore.data.activeProvider]);
</script>

{#if attachments.length > 0}
  <div class="tray-wrap" aria-label="Pending attachments">
    <div class="tray-list">
      {#each attachments as att (att.id)}
        <div class="att-chip">
          <div class="att-top">
            {#if att.kind === 'image' && att.imageDataUrl}
              <img src={att.imageDataUrl} alt={att.name} class="att-thumb" />
            {:else if att.kind === 'pdf'}
              <span class="att-icon" aria-hidden="true">📑</span>
            {:else if att.kind === 'pasted_text'}
              <span class="att-icon" aria-hidden="true">📋</span>
            {:else}
              <span class="att-icon" aria-hidden="true">📄</span>
            {/if}

            <div class="att-meta">
              <div class="att-name" title={att.name}>{att.name}</div>
              <div class="att-sub">
                {#if att.kind === 'pdf'}
                  PDF · {att.pageCount ?? 1}p ·
                  {#if att.extractedText}
                    {att.charCount?.toLocaleString()} chars extracted
                  {:else if att.scannedPageImages?.length}
                    Scanned ({att.scannedPageImages.length} page image{att.scannedPageImages.length > 1 ? 's' : ''})
                  {:else}
                    No text found
                  {/if}
                {:else if att.kind === 'pasted_text' || att.kind === 'text_file'}
                  {att.charCount?.toLocaleString()} chars · {att.lineCount} lines
                {:else}
                  Photo · {formatBytes(att.sizeBytes)}
                {/if}
              </div>
            </div>

            <div class="att-controls">
              {#if att.extractedText}
                <button
                  type="button"
                  class="mini-btn"
                  aria-expanded={expandedId === att.id}
                  onclick={() => (expandedId = expandedId === att.id ? null : att.id)}
                >
                  {expandedId === att.id ? 'Hide' : 'Preview'}
                </button>
              {/if}
              {#if att.kind === 'pasted_text' && onMoveTextToComposer}
                <button
                  type="button"
                  class="mini-btn"
                  title="Move pasted text back into the text input"
                  onclick={() => onMoveTextToComposer(att)}
                >
                  Edit
                </button>
              {/if}
              <button
                type="button"
                class="remove-btn"
                aria-label="Remove attachment {att.name}"
                onclick={() => onRemove(att.id)}
              >
                ×
              </button>
            </div>
          </div>

          {#if att.clinicalExtract && att.clinicalExtract.summaryLines.length > 0}
            <div class="extract-pills">
              {#each att.clinicalExtract.summaryLines as line}
                <span class="extract-pill">✓ {line}</span>
              {/each}
            </div>
          {/if}

          {#if expandedId === att.id && att.extractedText}
            <pre class="att-preview">{fullTextIds[att.id] || att.extractedText.length <= 2400 ? att.extractedText : `${att.extractedText.slice(0, 2400)}\n…`}</pre>
            {#if att.extractedText.length > 2400}
              <button
                type="button"
                class="mini-btn"
                onclick={() => (fullTextIds = { ...fullTextIds, [att.id]: !fullTextIds[att.id] })}
              >
                {fullTextIds[att.id]
                  ? 'Collapse preview'
                  : `Show full text (${att.extractedText.length.toLocaleString()} chars)`}
              </button>
            {/if}
          {/if}
        </div>
      {/each}
    </div>

    {#if visionUnsupported}
      <div class="tray-notice tier-3" role="status">
        <span>
          <strong>Visual Note:</strong> {activeMeta.label} is text-only for photos/scanned images.
          Switch to Gemini, Anthropic, OpenAI, or OpenRouter to inspect images directly.
        </span>
        <button
          type="button"
          class="btn btn-sm"
          onclick={() => (appState.settingsModalOpen = true)}
        >
          Switch to Vision AI
        </button>
      </div>
    {:else if !settingsStore.isLocalProvider}
      <div class="tray-privacy">
        ☁️ Attached files/text will be sent to <strong>{activeMeta.shortLabel}</strong> when you click Send. Tip: Consider cropping or redacting SSNs/account numbers on lab reports.
      </div>
    {/if}
  </div>
{/if}

<style>
  .tray-wrap {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-bottom: 8px;
  }

  .tray-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .att-chip {
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    background: var(--bg-subtle);
    padding: 8px 10px;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .att-top {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .att-thumb {
    width: 44px;
    height: 44px;
    object-fit: cover;
    border-radius: 6px;
    border: 1px solid var(--border-subtle);
    flex-shrink: 0;
  }

  .att-icon {
    width: 36px;
    height: 36px;
    border-radius: 8px;
    background: var(--brand-soft);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 1.15rem;
    flex-shrink: 0;
  }

  .att-meta {
    flex: 1;
    min-width: 0;
  }

  .att-name {
    font-size: 0.83rem;
    font-weight: 700;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .att-sub {
    font-size: 0.74rem;
    color: var(--text-muted);
  }

  .att-controls {
    display: flex;
    align-items: center;
    gap: 5px;
    flex-shrink: 0;
  }

  .mini-btn {
    border: 1px solid var(--border-subtle);
    background: var(--bg-surface);
    color: var(--text-secondary);
    border-radius: 6px;
    padding: 3px 8px;
    font-size: 0.74rem;
    font-weight: 700;
    cursor: pointer;
    min-height: 28px;
  }

  .mini-btn:hover {
    border-color: var(--brand);
    color: var(--brand);
  }

  .remove-btn {
    border: none;
    background: transparent;
    color: var(--text-muted);
    font-size: 1.15rem;
    font-weight: 800;
    cursor: pointer;
    min-width: 30px;
    min-height: 30px;
    border-radius: 6px;
  }

  .remove-btn:hover {
    background: var(--tier1-bg);
    color: var(--tier1-text);
  }

  .extract-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
  }

  .extract-pill {
    font-size: 0.72rem;
    font-weight: 600;
    padding: 2px 8px;
    border-radius: var(--radius-pill);
    background: var(--brand-soft);
    border: 1px solid var(--brand-border);
    color: var(--brand);
  }

  .att-preview {
    margin: 0;
    padding: 8px;
    border-radius: 6px;
    background: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    font-family: var(--font-mono);
    font-size: 0.74rem;
    max-height: 150px;
    overflow-y: auto;
    white-space: pre-wrap;
    word-break: break-word;
  }

  .tray-notice {
    border: 1px solid;
    border-radius: var(--radius-md);
    padding: 8px 10px;
    font-size: 0.78rem;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .tray-privacy {
    font-size: 0.74rem;
    color: var(--text-muted);
  }
</style>
