<script lang="ts">
  import { runTriageAgentTurn } from '../../lib/ai/agentLoop';
  import { PROVIDER_META } from '../../lib/ai/providers';
  import { appState } from '../../lib/stores/appState.svelte';
  import { profileStore } from '../../lib/stores/profile.svelte';
  import { sessionsStore } from '../../lib/stores/sessions.svelte';
  import { settingsStore } from '../../lib/stores/settings.svelte';
  import { createId } from '../../lib/stores/storage';
  import type { ChatAttachment, ChatMessage, ToolCallRecord } from '../../lib/types/ai';
  import type { VitalSigns } from '../../lib/types/medical';
  import {
    createPastedTextAttachment,
    MAX_ATTACHMENTS_PER_MESSAGE,
    processImageFile,
    processUploadedFile,
    shouldConvertPasteToAttachment
  } from '../../lib/utils/attachments';
  import { TIER_META } from '../../lib/utils/exportHandoff';
  import AttachmentTray from './AttachmentTray.svelte';
  import ConversationList from './ConversationList.svelte';
  import EmergencyBanner from './EmergencyBanner.svelte';
  import MessageBubble from './MessageBubble.svelte';
  import PromptToolsModal from './PromptToolsModal.svelte';
  import QuickVitalsPopover from './QuickVitalsPopover.svelte';
  import ScenarioStarters from './ScenarioStarters.svelte';
  import TriageChartPanel from './TriageChartPanel.svelte';

  let draft = $state('');
  let pendingVitals = $state<VitalSigns>({});
  let pendingAttachments = $state<ChatAttachment[]>([]);
  let parsingFiles = $state(false);
  let dragActive = $state(false);
  let showVitals = $state(false);
  let showPromptInspector = $state(false);
  let sending = $state(false);
  let statusLine = $state('');
  let downloadProgress = $state<{ pct: number; text: string } | null>(null);
  let errorBanner = $state('');
  let activeAbort: AbortController | null = $state(null);
  let feedEl: HTMLDivElement | undefined = $state();
  let fileInputEl: HTMLInputElement | undefined = $state();

  let session = $derived(sessionsStore.activeSession);
  let vitalsCount = $derived(Object.keys(pendingVitals).length);
  let canSend = $derived(Boolean(draft.trim() || pendingAttachments.length > 0));

  async function addFiles(files: FileList | File[]) {
    errorBanner = '';
    const list = Array.from(files);
    if (list.length === 0) return;

    const remainingSlots = MAX_ATTACHMENTS_PER_MESSAGE - pendingAttachments.length;
    if (remainingSlots <= 0) {
      errorBanner = `Maximum ${MAX_ATTACHMENTS_PER_MESSAGE} attachments per message.`;
      return;
    }

    parsingFiles = true;
    try {
      const toProcess = list.slice(0, remainingSlots);
      for (const file of toProcess) {
        const parsed = await processUploadedFile(file);
        pendingAttachments = [...pendingAttachments, parsed];
        appState.announce(`Attached ${parsed.name}`);
      }
      if (list.length > remainingSlots) {
        errorBanner = `Attached ${remainingSlots} file(s); limit is ${MAX_ATTACHMENTS_PER_MESSAGE} per message.`;
      }
    } catch (err) {
      errorBanner = err instanceof Error ? err.message : 'Unable to process uploaded file.';
    } finally {
      parsingFiles = false;
    }
  }

  async function handleFileInputChange(e: Event) {
    const input = e.currentTarget as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      await addFiles(input.files);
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
      errorBanner = '';
      try {
        for (const f of imageFiles) {
          if (pendingAttachments.length >= MAX_ATTACHMENTS_PER_MESSAGE) break;
          const att = await processImageFile(f);
          att.name = `Pasted Image ${pendingAttachments.length + 1}.jpg`;
          pendingAttachments = [...pendingAttachments, att];
          appState.announce(`Attached pasted photo`);
        }
      } catch (err) {
        errorBanner = err instanceof Error ? err.message : 'Unable to process pasted image.';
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

  function handleDragOver(e: DragEvent) {
    e.preventDefault();
    dragActive = true;
  }

  function handleDragLeave(e: DragEvent) {
    if (e.currentTarget === e.target) {
      dragActive = false;
    }
  }

  async function handleDrop(e: DragEvent) {
    e.preventDefault();
    dragActive = false;
    if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) {
      await addFiles(e.dataTransfer.files);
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

  function scrollToBottom() {
    requestAnimationFrame(() => {
      if (feedEl) {
        feedEl.scrollTop = feedEl.scrollHeight;
      }
    });
  }

  function stopStreaming() {
    activeAbort?.abort();
  }

  async function submitPrompt(overrideText?: string) {
    const rawText = (overrideText ?? draft).trim();
    const attachmentsToSend = overrideText ? [] : [...pendingAttachments];
    if ((!rawText && attachmentsToSend.length === 0) || sending || parsingFiles) return;

    if (!appState.hasValidConsent) {
      appState.consentModalOpen = true;
      return;
    }

    const text =
      rawText ||
      `Please review my attached ${attachmentsToSend.map((a) => a.name).join(', ')} and help me understand and triage this.`;

    const sessionId = session.id;
    const vitalsToSend = vitalsCount > 0 ? { ...pendingVitals } : undefined;
    const priorMessages = [...session.messages];

    draft = '';
    pendingVitals = {};
    pendingAttachments = [];
    showVitals = false;
    errorBanner = '';
    downloadProgress = null;

    // 1. Add user message immediately
    const userMsg: ChatMessage = {
      id: createId('msg'),
      role: 'user',
      content: text,
      createdAt: new Date().toISOString(),
      vitalsSnapshot: vitalsToSend,
      attachments: attachmentsToSend.length > 0 ? attachmentsToSend : undefined
    };
    sessionsStore.addMessage(sessionId, userMsg);

    // Sync manually logged OR document-extracted vitals onto the Live Triage Chart
    const docVitals: VitalSigns = {};
    for (const att of attachmentsToSend) {
      if (att.clinicalExtract?.detectedVitals) {
        Object.assign(docVitals, att.clinicalExtract.detectedVitals);
      }
    }
    const combinedVitals = { ...docVitals, ...(vitalsToSend ?? {}) };
    if (Object.keys(combinedVitals).length > 0) {
      sessionsStore.patchTriageChart(sessionId, { vitals: combinedVitals });
    }
    scrollToBottom();

    // 2. Check Layer 1 input safety & deterministic red-flag pre-screening even before verifying AI key!
    sending = true;
    statusLine = 'Running local safety & red-flag screen...';
    const controller = new AbortController();
    activeAbort = controller;

    // Create placeholder assistant message only if we proceed past Layer 1 + key check
    let assistantMsgId: string | null = null;

    const ensureAssistantMsg = () => {
      if (assistantMsgId) return assistantMsgId;
      const pid = settingsStore.data.activeProvider;
      const msg: ChatMessage = {
        id: createId('msg'),
        role: 'assistant',
        content: '',
        createdAt: new Date().toISOString(),
        toolCalls: [],
        memoryProposals: [],
        providerLabel: `${PROVIDER_META[pid].shortLabel} · ${settingsStore.activeModel}`,
        modelLabel: settingsStore.activeModel,
        streaming: true
      };
      sessionsStore.addMessage(sessionId, msg);
      assistantMsgId = msg.id;
      return msg.id;
    };

    const getAssistantMsg = (): ChatMessage | undefined => {
      if (!assistantMsgId) return undefined;
      return sessionsStore.sessions
        .find((s) => s.id === sessionId)
        ?.messages.find((m) => m.id === assistantMsgId);
    };

    try {
      const providerId = settingsStore.data.activeProvider;
      const ready = settingsStore.isActiveProviderReady;

      // Run Layer 1 + Pre-Screener first; if not blocked AND no provider ready, show clear setup prompt
      const result = await runTriageAgentTurn({
        userText: text,
        vitals: vitalsToSend,
        attachments: attachmentsToSend,
        priorMessages,
        providerId,
        model: settingsStore.activeModel,
        apiKey: settingsStore.activeApiKey,
        baseUrl: providerId === 'openai' ? settingsStore.data.openaiBaseUrl : undefined,
        reasoningDepth: settingsStore.data.reasoningDepth,
        currentChart: session.chart,
        includeProfile: session.includeProfile,
        profile: profileStore.profile,
        serializeProfile: (compact) => profileStore.serializeForAI(compact),
        signal: controller.signal,
        // If no AI key is configured yet, still run Layer 1 + Red-Flag pre-screener, then fail cleanly
        adapterOverride: ready
          ? undefined
          : {
              id: providerId,
              async runTurn() {
                throw new Error(
                  `No AI provider is configured yet. Open AI Provider Settings to use free Chrome Built-in AI${settingsStore.showWebLLM ? ', free local WebLLM WebGPU,' : ''} or paste a Gemini, OpenRouter, Anthropic, or OpenAI key.`
                );
              }
            },
        onPreScreenAlerts: (alerts) => {
          sessionsStore.addEmergencyAlerts(sessionId, alerts);
        },
        onStatus: (s) => {
          statusLine = s;
        },
        onDownloadProgress: (pct, msgText) => {
          downloadProgress = { pct, text: msgText || `Downloading model (${pct}%)...` };
        },
        onToolCallStart: (record: ToolCallRecord) => {
          ensureAssistantMsg();
          const m = getAssistantMsg();
          if (m) {
            m.toolCalls = [...(m.toolCalls ?? []), { ...record }];
          }
          scrollToBottom();
        },
        onToolCallFinish: (record: ToolCallRecord) => {
          const m = getAssistantMsg();
          if (m && m.toolCalls) {
            m.toolCalls = m.toolCalls.map((t) => (t.id === record.id ? { ...record } : t));
          }
          scrollToBottom();
        },
        onTextDelta: (fullSoFar) => {
          ensureAssistantMsg();
          const m = getAssistantMsg();
          if (m) {
            m.content = fullSoFar;
          }
          scrollToBottom();
        },
        onCalculatorResult: (calcRes) => {
          sessionsStore.addCalculatorResult(sessionId, calcRes);
        },
        onChartPatch: (patch) => {
          sessionsStore.patchTriageChart(sessionId, patch);
        },
        onCitation: (kind, id) => {
          sessionsStore.addCitation(sessionId, kind, id);
        },
        onMemoryProposal: (prop) => {
          ensureAssistantMsg();
          const m = getAssistantMsg();
          if (m) {
            m.memoryProposals = [...(m.memoryProposals ?? []), prop];
          }
        },
        onTraceUpdate: (trace) => {
          ensureAssistantMsg();
          if (assistantMsgId) {
            sessionsStore.updateMessageTrace(sessionId, assistantMsgId, trace);
          }
        }
      });

      if (result.blockedBySafety) {
        sessionsStore.addMessage(sessionId, {
          id: createId('safety'),
          role: 'system_safety',
          content: result.blockedBySafety.message,
          createdAt: new Date().toISOString(),
          safetyIntercept: result.blockedBySafety
        });
      } else if (result.redactedByWatchdog && result.watchdogIntercept) {
        // Remove partial unsafe assistant bubble and replace with safety card
        const sObj = sessionsStore.sessions.find((s) => s.id === sessionId);
        if (sObj && assistantMsgId) {
          sObj.messages = sObj.messages.filter((m) => m.id !== assistantMsgId);
        }
        sessionsStore.addMessage(sessionId, {
          id: createId('safety'),
          role: 'system_safety',
          content: result.watchdogIntercept.message,
          createdAt: new Date().toISOString(),
          safetyIntercept: result.watchdogIntercept,
          redactedByWatchdog: true
        });
      } else {
        ensureAssistantMsg();
        const m = getAssistantMsg();
        if (m) {
          m.content = result.assistantText;
          if (result.trace) {
            m.trace = result.trace;
          }
          m.streaming = false;
          m.aborted = result.aborted;
          sessionsStore.persist();
        }
      }
    } catch (err) {
      // Remove empty assistant placeholder if it failed before output
      const sObj = sessionsStore.sessions.find((s) => s.id === sessionId);
      if (sObj && assistantMsgId) {
        const m = sObj.messages.find((x) => x.id === assistantMsgId);
        if (m && !m.content && (!m.toolCalls || m.toolCalls.length === 0)) {
          sObj.messages = sObj.messages.filter((x) => x.id !== assistantMsgId);
        } else if (m) {
          m.streaming = false;
        }
        sessionsStore.persist();
      }
      errorBanner = err instanceof Error ? err.message : String(err);
    } finally {
      sending = false;
      statusLine = '';
      downloadProgress = null;
      activeAbort = null;
      scrollToBottom();
    }
  }

  function handleComposerKeydown(e: KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submitPrompt();
    }
  }

  let privacyBadge = $derived(
    settingsStore.isLocalProvider
      ? '🔒 100% On-Device AI'
      : `☁️ Cloud AI (${PROVIDER_META[settingsStore.data.activeProvider].shortLabel}) · Messages leave device`
  );
</script>

<div class="chat-shell">
  <!-- Mobile Sub-Bar (< 1024px) for Slide-Over Conversations & Live Triage Chart -->
  <div class="mobile-chat-bar no-print">
    <button
      type="button"
      class="btn btn-sm"
      onclick={() => {
        appState.mobileConversationsOpen = true;
        appState.mobileChartOpen = false;
      }}
    >
      💬 Cases ({sessionsStore.sessions.length})
    </button>
    <button
      type="button"
      class="btn btn-sm"
      onclick={() => {
        appState.mobileChartOpen = true;
        appState.mobileConversationsOpen = false;
      }}
    >
      📋 Triage Chart
      {#if session.chart.dispositionTier}
        <span class="badge {TIER_META[session.chart.dispositionTier].cssClass}">
          T{session.chart.dispositionTier}
        </span>
      {/if}
    </button>
  </div>

  <!-- 3-Pane Desktop Grid -->
  <div class="chat-grid">
    <!-- Left Pane: Multi-Conversation Sidebar -->
    <aside
      class={['card pane conversations-pane no-print', appState.mobileConversationsOpen && 'mobile-open']}
      aria-label="Conversation history"
    >
      <div class="mobile-drawer-head">
        <strong>Saved Conversations</strong>
        <button
          type="button"
          class="btn btn-sm btn-ghost"
          onclick={() => (appState.mobileConversationsOpen = false)}
        >
          ✕ Close
        </button>
      </div>
      <ConversationList onSelectDone={() => (appState.mobileConversationsOpen = false)} />
    </aside>

    <!-- Center Pane: Triage Chat Stream (Dropzone-Enabled) -->
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <section
      class={['card chat-stream-pane', dragActive && 'drag-over']}
      aria-label="Triage chat"
      ondragover={handleDragOver}
      ondragleave={handleDragLeave}
      ondrop={handleDrop}
    >
      {#if dragActive}
        <div class="drop-overlay" aria-live="polite">
          <div class="drop-box">
            <strong>Drop photos, PDFs, or clinical text files here</strong>
            <span>100% parsed locally in your browser</span>
          </div>
        </div>
      {/if}
      <!-- Top Context Strip: Profile Toggle + Privacy Indicator -->
      <div class="context-strip no-print">
        <label class="profile-toggle" for="session-include-profile">
          <input
            id="session-include-profile"
            name="includeProfile"
            type="checkbox"
            checked={session.includeProfile}
            onchange={() => sessionsStore.toggleIncludeProfile(session.id)}
          />
          <span>
            <strong>Include My Profile</strong>
            <span class="toggle-hint">
              {session.includeProfile ? '(Active for this chat)' : '(Guest — triaging someone else)'}
            </span>
          </span>
        </label>

        <div class="context-right">
          <button
            type="button"
            class="btn btn-sm"
            onclick={() => (showPromptInspector = true)}
            title="Inspect the live system prompt, all 12 tool schemas, and all 10 nursing skills"
          >
            🔬 Prompt &amp; Tools
          </button>
          <span class={['badge', settingsStore.isLocalProvider && 'tier-5']}>
            {privacyBadge}
          </span>
        </div>
      </div>

      <!-- Model-Independent Emergency Banner -->
      {#if session.emergencyAlerts.length > 0}
        <div class="banner-wrap">
          <EmergencyBanner alerts={session.emergencyAlerts} />
        </div>
      {/if}

      <!-- Messages Feed -->
      <div bind:this={feedEl} class="messages-feed">
        {#if session.messages.length === 0}
          <ScenarioStarters onPickScenario={(p) => submitPrompt(p)} />
        {:else}
          {#each session.messages as msg (msg.id)}
            <MessageBubble sessionId={session.id} message={msg} />
          {/each}
        {/if}

        {#if downloadProgress}
          <div class="progress-card" role="status" aria-live="polite">
            <div class="prog-top">
              <span>{downloadProgress.text}</span>
              <span class="mono">{downloadProgress.pct}%</span>
            </div>
            <div class="prog-track">
              <div class="prog-bar" style="width: {downloadProgress.pct}%"></div>
            </div>
          </div>
        {/if}

        {#if errorBanner}
          <div class="error-box tier-2" role="alert">
            <div class="err-msg">{errorBanner}</div>
            <div class="err-actions">
              <button
                type="button"
                class="btn btn-sm"
                onclick={() => (appState.settingsModalOpen = true)}
              >
                Open AI Provider Settings
              </button>
              <button type="button" class="btn btn-sm btn-ghost" onclick={() => (errorBanner = '')}>
                Dismiss
              </button>
            </div>
          </div>
        {/if}
      </div>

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
            submitPrompt();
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
            <button type="button" class="btn btn-danger" onclick={stopStreaming}>
              Stop
            </button>
          {:else}
            <button type="submit" class="btn btn-primary" disabled={!canSend || parsingFiles}>
              Send
            </button>
          {/if}
        </form>
      </div>
    </section>

    <!-- Right Pane: Live Clinical Triage Chart -->
    <aside
      class={['card pane chart-pane', appState.mobileChartOpen && 'mobile-open']}
      aria-label="Live clinical triage chart"
    >
      <div class="mobile-drawer-head no-print">
        <strong>Live Triage Chart</strong>
        <button
          type="button"
          class="btn btn-sm btn-ghost"
          onclick={() => (appState.mobileChartOpen = false)}
        >
          ✕ Close
        </button>
      </div>
      <TriageChartPanel {session} />
    </aside>
  </div>
</div>

<!-- Mobile Drawer Backdrop -->
{#if appState.mobileConversationsOpen || appState.mobileChartOpen}
  <!-- svelte-ignore a11y_click_events_have_key_events -->
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div
    class="drawer-backdrop no-print"
    onclick={() => {
      appState.mobileConversationsOpen = false;
      appState.mobileChartOpen = false;
    }}
  ></div>
{/if}

{#if showPromptInspector}
  <PromptToolsModal {session} onClose={() => (showPromptInspector = false)} />
{/if}

<style>
  .chat-shell {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .mobile-chat-bar {
    display: none;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .chat-grid {
    display: grid;
    grid-template-columns: 260px minmax(0, 1fr) 330px;
    gap: 14px;
    align-items: start;
    height: calc(100dvh - 122px);
    min-height: 540px;
  }

  .pane {
    padding: 14px;
    height: 100%;
    overflow-y: auto;
  }

  .chat-stream-pane {
    position: relative;
    height: 100%;
    display: flex;
    flex-direction: column;
    min-width: 0;
    overflow: hidden;
  }

  .chat-stream-pane.drag-over {
    border-color: var(--brand);
    box-shadow: 0 0 0 2px var(--brand-border);
  }

  .drop-overlay {
    position: absolute;
    inset: 0;
    z-index: 25;
    background: var(--bg-overlay);
    backdrop-filter: blur(3px);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    pointer-events: none;
  }

  .drop-box {
    background: var(--bg-elevated);
    border: 2px dashed var(--brand);
    border-radius: var(--radius-lg);
    padding: 22px 28px;
    text-align: center;
    display: flex;
    flex-direction: column;
    gap: 6px;
    color: var(--text-primary);
  }

  .drop-box span {
    font-size: 0.82rem;
    color: var(--text-muted);
  }

  .context-strip {
    padding: 10px 14px;
    border-bottom: 1px solid var(--border-subtle);
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    font-size: 0.82rem;
  }

  .context-right {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
  }

  .profile-toggle {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
  }

  .profile-toggle input {
    width: 18px;
    height: 18px;
    accent-color: var(--brand);
  }

  .toggle-hint {
    color: var(--text-muted);
    font-size: 0.78rem;
  }

  .banner-wrap {
    padding: 10px 14px 0;
  }

  .messages-feed {
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
    padding: 14px;
    display: flex;
    flex-direction: column;
    gap: 14px;
    min-height: 0;
  }

  .progress-card {
    padding: 10px 12px;
    border-radius: var(--radius-md);
    border: 1px solid var(--brand-border);
    background: var(--brand-soft);
    font-size: 0.82rem;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .prog-top {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    font-weight: 600;
  }

  .mono {
    font-family: var(--font-mono);
  }

  .prog-track {
    height: 8px;
    border-radius: var(--radius-pill);
    background: var(--bg-surface);
    overflow: hidden;
  }

  .prog-bar {
    height: 100%;
    background: var(--brand);
    transition: width 0.2s ease;
  }

  .error-box {
    border: 1px solid;
    border-radius: var(--radius-md);
    padding: 10px 12px;
    font-size: 0.84rem;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .err-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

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

  .mobile-drawer-head {
    display: none;
    align-items: center;
    justify-content: space-between;
    padding-bottom: 10px;
    margin-bottom: 10px;
    border-bottom: 1px solid var(--border-subtle);
  }

  .drawer-backdrop {
    display: none;
  }

  @media (max-width: 1120px) {
    .mobile-chat-bar {
      display: flex;
    }

    .chat-grid {
      grid-template-columns: 1fr;
      height: calc(100dvh - 180px);
      min-height: 460px;
    }

    .conversations-pane,
    .chart-pane {
      position: fixed;
      top: 0;
      bottom: 0;
      width: min(350px, 90vw);
      z-index: 60;
      border-radius: 0;
      display: none;
      box-shadow: var(--shadow-lg);
    }

    .conversations-pane {
      left: 0;
    }

    .chart-pane {
      right: 0;
    }

    .conversations-pane.mobile-open,
    .chart-pane.mobile-open {
      display: block;
    }

    .mobile-drawer-head {
      display: flex;
    }

    .drawer-backdrop {
      display: block;
      position: fixed;
      inset: 0;
      z-index: 50;
      background: var(--bg-overlay);
    }
  }

  @media (max-width: 640px) {
    .chat-grid {
      height: calc(100dvh - 148px);
      min-height: 480px;
    }

    .context-strip {
      padding: 8px 10px;
      gap: 6px;
    }

    .toggle-hint {
      display: none;
    }

    .messages-feed {
      padding: 10px;
    }

    .composer-area {
      padding: 8px 10px calc(8px + env(safe-area-inset-bottom, 0px));
    }
  }
</style>
