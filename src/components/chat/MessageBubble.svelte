<script lang="ts">
  import { appState } from '../../lib/stores/appState.svelte';
  import { profileStore } from '../../lib/stores/profile.svelte';
  import { sessionsStore } from '../../lib/stores/sessions.svelte';
  import type { ChatMessage } from '../../lib/types/ai';
  import type { MemoryProposal } from '../../lib/types/medical';
  import { renderClinicalMarkdown } from '../../lib/utils/markdown';
  import ToolCallTrace from './ToolCallTrace.svelte';
  import TurnInspector from './TurnInspector.svelte';

  interface Props {
    sessionId: string;
    message: ChatMessage;
  }

  let { sessionId, message }: Props = $props();
  let fullDocIds = $state<Record<string, boolean>>({});

  let renderedHtml = $derived(renderClinicalMarkdown(message.content));

  function handleMarkdownClick(e: MouseEvent) {
    const target = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>('[data-cite-id]');
    if (!target) return;
    const kind = target.dataset.citeKind;
    const id = target.dataset.citeId;
    if (!id) return;
    if (kind === 'mp') {
      appState.openMedlineTopic(id, true);
    } else if (kind === 'drug') {
      appState.openDrugSafety(id, true);
    } else if (kind === 'lab') {
      appState.openLabTest(id, true);
    } else if (kind === 'skill') {
      appState.openWikiSkills(true);
    } else {
      appState.openWikiArticle(id, true);
    }
  }

  function approveProposal(prop: MemoryProposal) {
    profileStore.applyConfirmedProposal(prop);
    sessionsStore.updateMemoryProposalStatus(sessionId, message.id, prop.id, 'accepted');
    appState.announce(`Saved "${prop.summary}" to your local Health Profile.`);
  }

  function dismissProposal(prop: MemoryProposal) {
    sessionsStore.updateMemoryProposalStatus(sessionId, message.id, prop.id, 'dismissed');
  }
</script>

{#if message.role === 'user'}
  <div class="msg-row user-row">
    <div class="bubble user-bubble">
      {#if message.attachments && message.attachments.length > 0}
        <div class="msg-attachments">
          {#each message.attachments as att (att.id)}
            <div class="msg-att-card">
              {#if att.kind === 'image' && att.imageDataUrl}
                <a href={att.imageDataUrl} target="_blank" rel="noopener noreferrer" class="img-preview-link">
                  <img src={att.imageDataUrl} alt={att.name} class="msg-att-img" />
                </a>
                <div class="msg-att-caption">📷 {att.name}</div>
              {:else if att.kind === 'image' && att.previewOnly}
                <div class="msg-att-caption">📷 {att.name} (image trimmed from local history)</div>
              {:else}
                <details class="msg-doc-details">
                  <summary class="msg-doc-summary">
                    <span>
                      {att.kind === 'pdf' ? '📑' : att.kind === 'pasted_text' ? '📋' : '📄'}
                      <strong>{att.name}</strong>
                    </span>
                    <span class="msg-doc-meta">
                      {#if att.pageCount}{att.pageCount}p · {/if}
                      {att.charCount ? `${att.charCount.toLocaleString()} chars` : 'Scanned'}
                    </span>
                  </summary>
                  {#if att.clinicalExtract?.summaryLines?.length}
                    <div class="msg-extract-list">
                      {#each att.clinicalExtract.summaryLines as line}
                        <div>✓ {line}</div>
                      {/each}
                    </div>
                  {/if}
                  {#if att.extractedText}
                    <pre class="msg-doc-pre">{fullDocIds[att.id] || att.extractedText.length <= 2400 ? att.extractedText : `${att.extractedText.slice(0, 2400)}\n…`}</pre>
                    {#if att.extractedText.length > 2400}
                      <button
                        type="button"
                        class="btn btn-sm"
                        onclick={() => (fullDocIds = { ...fullDocIds, [att.id]: !fullDocIds[att.id] })}
                      >
                        {fullDocIds[att.id]
                          ? 'Show less'
                          : `Show full text (${att.extractedText.length.toLocaleString()} chars)`}
                      </button>
                    {/if}
                  {:else if att.imageDataUrl}
                    <img src={att.imageDataUrl} alt="{att.name} page 1" class="msg-att-img" />
                  {/if}
                </details>
              {/if}
            </div>
          {/each}
        </div>
      {/if}

      <div class="user-text">{message.content}</div>
      {#if message.vitalsSnapshot && Object.keys(message.vitalsSnapshot).length > 0}
        <div class="vitals-chips">
          {#if message.vitalsSnapshot.tempF !== undefined}
            <span class="v-chip">Temp {message.vitalsSnapshot.tempF}°F</span>
          {/if}
          {#if message.vitalsSnapshot.hr !== undefined}
            <span class="v-chip">HR {message.vitalsSnapshot.hr}</span>
          {/if}
          {#if message.vitalsSnapshot.sbp !== undefined}
            <span class="v-chip">BP {message.vitalsSnapshot.sbp}/{message.vitalsSnapshot.dbp ?? '?'}</span>
          {/if}
          {#if message.vitalsSnapshot.rr !== undefined}
            <span class="v-chip">RR {message.vitalsSnapshot.rr}</span>
          {/if}
          {#if message.vitalsSnapshot.spo2 !== undefined}
            <span class="v-chip">SpO2 {message.vitalsSnapshot.spo2}%</span>
          {/if}
        </div>
      {/if}
    </div>
  </div>
{:else if message.role === 'system_safety' && message.safetyIntercept}
  <div
    class="safety-card tier-1"
    role="alert"
    aria-live="assertive"
  >
    <div class="safety-head">
      <span class="badge tier-1">
        {message.safetyIntercept.category === 'self_harm'
          ? '🆘 CRISIS SUPPORT · AI CALL BLOCKED'
          : '🛡️ LOCAL SAFETY GUARDRAIL'}
      </span>
    </div>
    <h3 class="safety-title">{message.safetyIntercept.title}</h3>
    <p class="safety-msg">{message.safetyIntercept.message}</p>
    {#if message.safetyIntercept.helplines?.length}
      <div class="helpline-grid">
        {#each message.safetyIntercept.helplines as line}
          <div class="helpline-box">
            <div class="hl-label">{line.label}</div>
            <div class="hl-detail">{line.detail}</div>
            {#if line.action}
              <a
                href={line.action}
                target={line.action.startsWith('http') ? '_blank' : undefined}
                rel={line.action.startsWith('http') ? 'noopener noreferrer' : undefined}
                class="hl-link"
              >
                {line.action.startsWith('tel:') ? `Call ${line.action.slice(4)}` : 'Open Resource ↗'}
              </a>
            {/if}
          </div>
        {/each}
      </div>
    {/if}
  </div>
{:else}
  <div class="msg-row assistant-row">
    <div class="assistant-wrap">
      {#if message.toolCalls && message.toolCalls.length > 0}
        <ToolCallTrace toolCalls={message.toolCalls} />
      {/if}

      <div class="bubble assistant-bubble">
        <div class="assistant-head">
          <span class="assistant-name">Triage Assistant</span>
          <span class="provenance-pill">
            AI{message.providerLabel ? ` · ${message.providerLabel}` : ''} · Verify with clinician
          </span>
        </div>

        <!-- svelte-ignore a11y_click_events_have_key_events -->
        <!-- svelte-ignore a11y_no_static_element_interactions -->
        <div class="md-body" onclick={handleMarkdownClick}>
          {#if message.content}
            {@html renderedHtml}
          {:else if message.streaming}
            <p class="streaming-placeholder">Thinking &amp; consulting local clinical tools...</p>
          {/if}
        </div>

        {#if message.aborted}
          <p class="aborted-note">Response stopped by user.</p>
        {/if}
      </div>

      {#if message.trace}
        <TurnInspector trace={message.trace} toolCalls={message.toolCalls} />
      {/if}

      <!-- Inline User-Confirmed Health Memory Proposals -->
      {#if message.memoryProposals && message.memoryProposals.length > 0}
        <div class="proposals-stack">
          {#each message.memoryProposals as prop (prop.id)}
            {#if prop.status === 'pending'}
              <div class="proposal-card">
                <div class="prop-info">
                  <div class="prop-title">Suggested Profile Update</div>
                  <div class="prop-summary">
                    <strong>[{prop.target.replace('_', ' ')}]</strong> {prop.summary}
                  </div>
                  <div class="prop-reason">{prop.reason}</div>
                </div>
                <div class="prop-actions">
                  <button
                    type="button"
                    class="btn btn-primary btn-sm"
                    onclick={() => approveProposal(prop)}
                  >
                    Save to Profile
                  </button>
                  <button
                    type="button"
                    class="btn btn-sm"
                    onclick={() => dismissProposal(prop)}
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            {:else if prop.status === 'accepted'}
              <div class="proposal-saved">
                <span>✓ Saved to your local Health Profile: <em>{prop.summary}</em></span>
                <button type="button" class="link-btn" onclick={() => appState.setTab('profile')}>
                  View Profile →
                </button>
              </div>
            {/if}
          {/each}
        </div>
      {/if}
    </div>
  </div>
{/if}

<style>
  .msg-row {
    display: flex;
    width: 100%;
  }

  .user-row {
    justify-content: flex-end;
  }

  .assistant-row {
    justify-content: flex-start;
  }

  .assistant-wrap {
    width: 100%;
    max-width: 100%;
  }

  .bubble {
    border-radius: var(--radius-lg);
    padding: 12px 14px;
    font-size: 0.93rem;
    line-height: 1.55;
  }

  .user-bubble {
    max-width: 88%;
    background: var(--brand);
    color: var(--brand-text);
  }

  .user-text {
    white-space: pre-wrap;
    word-break: break-word;
  }

  .msg-attachments {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-bottom: 8px;
  }

  .msg-att-card {
    border-radius: var(--radius-md);
    background: rgba(0, 0, 0, 0.16);
    padding: 8px;
    font-size: 0.8rem;
  }

  .img-preview-link {
    display: block;
  }

  .msg-att-img {
    display: block;
    max-width: 100%;
    max-height: 220px;
    border-radius: 6px;
    object-fit: contain;
    background: rgba(255, 255, 255, 0.92);
  }

  .msg-att-caption {
    margin-top: 5px;
    font-size: 0.75rem;
    opacity: 0.92;
  }

  .msg-doc-summary {
    cursor: pointer;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
  }

  .msg-doc-meta {
    font-family: var(--font-mono);
    font-size: 0.72rem;
    opacity: 0.85;
  }

  .msg-extract-list {
    margin-top: 6px;
    padding-top: 6px;
    border-top: 1px solid rgba(255, 255, 255, 0.2);
    font-size: 0.74rem;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .msg-doc-pre {
    margin: 6px 0 0;
    padding: 7px;
    border-radius: 6px;
    background: rgba(0, 0, 0, 0.24);
    font-family: var(--font-mono);
    font-size: 0.72rem;
    max-height: 160px;
    overflow-y: auto;
    white-space: pre-wrap;
    word-break: break-word;
  }

  .vitals-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
    margin-top: 8px;
  }

  .v-chip {
    font-family: var(--font-mono);
    font-size: 0.74rem;
    padding: 2px 7px;
    border-radius: var(--radius-pill);
    background: rgba(0, 0, 0, 0.2);
  }

  .assistant-bubble {
    background: var(--bg-subtle);
    border: 1px solid var(--border-subtle);
    color: var(--text-primary);
  }

  .assistant-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    padding-bottom: 8px;
    margin-bottom: 8px;
    border-bottom: 1px solid var(--border-subtle);
  }

  .assistant-name {
    font-size: 0.8rem;
    font-weight: 800;
  }

  .provenance-pill {
    font-size: 0.72rem;
    padding: 2px 8px;
    border-radius: var(--radius-pill);
    border: 1px solid var(--border-subtle);
    background: var(--bg-surface);
    color: var(--text-muted);
  }

  .streaming-placeholder,
  .aborted-note {
    margin: 0;
    font-size: 0.85rem;
    color: var(--text-muted);
    font-style: italic;
  }

  .safety-card {
    border: 2px solid;
    border-radius: var(--radius-lg);
    padding: 14px 16px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .safety-title {
    margin: 0;
    font-size: 1rem;
  }

  .safety-msg {
    margin: 0;
    font-size: 0.88rem;
    line-height: 1.5;
  }

  .helpline-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
    gap: 8px;
  }

  .helpline-box {
    background: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    padding: 10px;
    color: var(--text-primary);
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .hl-label {
    font-weight: 800;
    font-size: 0.84rem;
  }

  .hl-detail {
    font-size: 0.78rem;
    color: var(--text-muted);
  }

  .hl-link {
    font-size: 0.8rem;
    font-weight: 700;
  }

  .proposals-stack {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-top: 8px;
  }

  .proposal-card {
    border: 1px solid var(--brand-border);
    background: var(--brand-soft);
    border-radius: var(--radius-md);
    padding: 10px 12px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }

  .prop-info {
    flex: 1;
    min-width: 200px;
    font-size: 0.82rem;
  }

  .prop-title {
    font-weight: 800;
    color: var(--brand);
    font-size: 0.76rem;
    text-transform: uppercase;
    margin-bottom: 2px;
  }

  .prop-reason {
    color: var(--text-muted);
    font-size: 0.76rem;
  }

  .prop-actions {
    display: flex;
    gap: 6px;
  }

  .proposal-saved {
    border: 1px solid var(--tier5-border);
    background: var(--tier5-bg);
    color: var(--tier5-text);
    border-radius: var(--radius-md);
    padding: 8px 12px;
    font-size: 0.8rem;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .link-btn {
    border: none;
    background: transparent;
    color: inherit;
    font-weight: 800;
    text-decoration: underline;
    cursor: pointer;
    font-size: 0.8rem;
  }
</style>
