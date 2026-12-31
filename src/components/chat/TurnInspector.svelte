<script lang="ts">
  import { CLINICAL_TOOLS } from '../../lib/ai/toolDefinitions';
  import { appState } from '../../lib/stores/appState.svelte';
  import type { ToolCallRecord, TurnIntrospectionTrace } from '../../lib/types/ai';

  interface Props {
    trace: TurnIntrospectionTrace;
    toolCalls?: ToolCallRecord[];
  }

  let { trace, toolCalls = [] }: Props = $props();
  let expandedBlocks = $state<Record<string, boolean>>({});
  let copiedKey = $state<string>('');

  function formatSec(ms: number): string {
    return ms >= 1000 ? `${(ms / 1000).toFixed(1)}s` : `${ms}ms`;
  }

  function toPrettyJson(val: unknown): string {
    try {
      return JSON.stringify(val, null, 2);
    } catch {
      return String(val);
    }
  }

  function slicePreview(key: string, text: string, limit = 3000): string {
    if (expandedBlocks[key] || text.length <= limit) return text;
    return `${text.slice(0, limit)}\n…`;
  }

  function toggleExpand(key: string) {
    expandedBlocks = { ...expandedBlocks, [key]: !expandedBlocks[key] };
  }

  async function copyText(key: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      copiedKey = key;
      setTimeout(() => {
        if (copiedKey === key) copiedKey = '';
      }, 1800);
    } catch {
      copiedKey = '';
    }
  }

  function downloadTraceJson() {
    const payload = {
      exportedAt: new Date().toISOString(),
      note: 'Sanitized TriageKit AI turn trace (API keys redacted; base64 images omitted).',
      trace,
      toolCalls
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `triagekit-trace-${trace.providerId}-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function hasAnyThoughtSignature(): boolean {
    return trace.rounds.some((r) => Boolean(r.exchange.hasEncryptedThoughtSignature));
  }

  function getRoundForToolCall(tcId: string): number | null {
    const found = trace.rounds.find((r) => r.toolCallIds.includes(tcId));
    return found ? found.round + 1 : null;
  }

  function getEffectiveLevelsLabel(): string {
    const levels = Array.from(new Set(trace.rounds.map((r) => r.thinkingLevel)));
    if (levels.length === 0) return trace.reasoningDepthSetting;
    if (trace.reasoningDepthSetting === 'auto') {
      return `auto (${levels.join('→')})`;
    }
    return levels.join('→');
  }
</script>

<details class="inspector-shell no-print" aria-label="AI turn introspection trace">
  <summary class="inspector-summary">
    <span class="ins-title">
      <span aria-hidden="true">🔬</span>
      <span>Inspect AI Trace</span>
    </span>
    <span class="ins-pills">
      <span class="ins-pill">{trace.rounds.length} round{trace.rounds.length === 1 ? '' : 's'}</span>
      <span class="ins-pill">{toolCalls.length} tool{toolCalls.length === 1 ? '' : 's'}</span>
      <span class="ins-pill">{trace.loadedSkills.length} skill{trace.loadedSkills.length === 1 ? '' : 's'}</span>
      {#if trace.thinkingSummary}
        <span class="ins-pill ins-pill-accent">🧠 Thinking</span>
      {/if}
      <span class="ins-pill mono">{getEffectiveLevelsLabel()}</span>
      <span class="ins-pill mono">{formatSec(trace.totalDurationMs)}</span>
    </span>
  </summary>

  <div class="inspector-body">
    <div class="ins-meta-bar">
      <span class="mono">
        {trace.providerId} · {trace.model} · {trace.compactMode ? 'compact' : 'full'} prompt
      </span>
      <button type="button" class="btn btn-sm" onclick={downloadTraceJson}>
        ⬇ Download Trace (.json)
      </button>
    </div>

    <!-- 1. Internal Thinking / Reasoning -->
    <details class="sub-acc" open={Boolean(trace.thinkingSummary)}>
      <summary class="sub-sum">
        <span>🧠 Model Thinking / Reasoning</span>
        <span class="sub-badge">
          {trace.thinkingSummary
            ? `${trace.thinkingSummary.length.toLocaleString()} chars`
            : hasAnyThoughtSignature()
              ? 'Encrypted signature only'
              : 'Not emitted by model'}
        </span>
      </summary>
      <div class="sub-content">
        {#if trace.thinkingSummary}
          <div class="sub-actions">
            <button
              type="button"
              class="btn btn-sm"
              onclick={() => copyText('thinking', trace.thinkingSummary)}
            >
              {copiedKey === 'thinking' ? '✓ Copied' : 'Copy Thinking'}
            </button>
          </div>
          <pre class="trace-pre">{slicePreview('thinking', trace.thinkingSummary, 4000)}</pre>
          {#if trace.thinkingSummary.length > 4000}
            <button type="button" class="btn btn-sm" onclick={() => toggleExpand('thinking')}>
              {expandedBlocks['thinking']
                ? 'Show compact'
                : `Show full thinking (${trace.thinkingSummary.length.toLocaleString()} chars)`}
            </button>
          {/if}
        {:else if hasAnyThoughtSignature()}
          <p class="ins-note">
            The model returned an encrypted reasoning <code>thought_signature</code> (preserved and replayed across tool rounds), without plain-text thought summary chunks on this turn.
          </p>
        {:else}
          <p class="ins-note">
            This provider/model did not return separate visible thinking text for this turn (some models keep reasoning internal or only emit thinking on <code>high</code> reasoning depth).
          </p>
        {/if}
      </div>
    </details>

    <!-- 2. Exact Dynamic System Prompt -->
    <details class="sub-acc">
      <summary class="sub-sum">
        <span>📋 System Prompt Sent</span>
        <span class="sub-badge mono">
          {trace.systemPrompt.length.toLocaleString()} chars
          {trace.preScreenAlertsCount > 0 ? ` · ${trace.preScreenAlertsCount} pre-screen alert(s)` : ''}
        </span>
      </summary>
      <div class="sub-content">
        <div class="sub-actions">
          <button
            type="button"
            class="btn btn-sm"
            onclick={() => copyText('sysprompt', trace.systemPrompt)}
          >
            {copiedKey === 'sysprompt' ? '✓ Copied' : 'Copy System Prompt'}
          </button>
        </div>
        <pre class="trace-pre">{slicePreview('sysprompt', trace.systemPrompt, 3200)}</pre>
        {#if trace.systemPrompt.length > 3200}
          <button type="button" class="btn btn-sm" onclick={() => toggleExpand('sysprompt')}>
            {expandedBlocks['sysprompt']
              ? 'Show compact'
              : `Show full system prompt (${trace.systemPrompt.length.toLocaleString()} chars)`}
          </button>
        {/if}
      </div>
    </details>

    <!-- 3. Loaded Clinical Skills -->
    <details class="sub-acc">
      <summary class="sub-sum">
        <span>🩺 Clinical Skills Loaded</span>
        <span class="sub-badge">{trace.loadedSkills.length} loaded</span>
      </summary>
      <div class="sub-content">
        <div class="sub-actions">
          <button type="button" class="btn btn-sm" onclick={() => appState.openWikiSkills(true)}>
            View All 10 Nursing Skills in Wiki →
          </button>
        </div>
        {#if trace.loadedSkills.length === 0}
          <p class="ins-note">
            No progressive-disclosure skill was loaded via <code>load_clinical_skill</code> on this turn.
          </p>
        {:else}
          <div class="skill-cards">
            {#each trace.loadedSkills as sk (sk.id)}
              <div class="skill-card">
                <div class="skill-head">
                  <strong>{sk.title}</strong>
                  <span class="ins-pill mono">{sk.id} · {sk.phase.toUpperCase()}</span>
                </div>
                <p class="skill-purpose">{sk.purpose}</p>
                <div class="skill-list-label">Checklist ({sk.checklist.length})</div>
                <ol class="skill-list">
                  {#each sk.checklist as step}
                    <li>{step}</li>
                  {/each}
                </ol>
                {#if sk.pitfallsToAvoid.length > 0}
                  <div class="skill-list-label">Pitfalls to Avoid</div>
                  <ul class="skill-list">
                    {#each sk.pitfallsToAvoid as pit}
                      <li>{pit}</li>
                    {/each}
                  </ul>
                {/if}
              </div>
            {/each}
          </div>
        {/if}
      </div>
    </details>

    <!-- 4. All Tool Calls & Available Tool Schemas -->
    <details class="sub-acc">
      <summary class="sub-sum">
        <span>🔧 Tool Calls &amp; Registered Tool Schemas</span>
        <span class="sub-badge">{toolCalls.length} called · {CLINICAL_TOOLS.length} available</span>
      </summary>
      <div class="sub-content">
        {#if toolCalls.length === 0}
          <p class="ins-note">No tools were invoked on this turn.</p>
        {:else}
          <div class="tool-summary-list">
            {#each toolCalls as tc (tc.id)}
              <details class="nested-acc">
                <summary class="nested-sum">
                  <span class="mono">
                    {#if getRoundForToolCall(tc.id) !== null}R{getRoundForToolCall(tc.id)} · {/if}{tc.name}
                  </span>
                  <span class="sub-badge">
                    {tc.status}{tc.durationMs !== undefined ? ` · ${tc.durationMs}ms` : ''}
                  </span>
                </summary>
                <div class="nested-body">
                  <div class="json-subhead">
                    <span>Arguments</span>
                    <button
                      type="button"
                      class="btn btn-sm"
                      onclick={() => copyText(`arg-${tc.id}`, toPrettyJson(tc.arguments))}
                    >
                      {copiedKey === `arg-${tc.id}` ? '✓ Copied' : 'Copy'}
                    </button>
                  </div>
                  <pre class="trace-pre">{toPrettyJson(tc.arguments)}</pre>
                  {#if tc.result !== undefined}
                    <div class="json-subhead">
                      <span>Result</span>
                      <button
                        type="button"
                        class="btn btn-sm"
                        onclick={() => copyText(`res-${tc.id}`, toPrettyJson(tc.result))}
                      >
                        {copiedKey === `res-${tc.id}` ? '✓ Copied' : 'Copy'}
                      </button>
                    </div>
                    <pre class="trace-pre">{slicePreview(`res-${tc.id}`, toPrettyJson(tc.result), 2400)}</pre>
                    {#if toPrettyJson(tc.result).length > 2400}
                      <button type="button" class="btn btn-sm" onclick={() => toggleExpand(`res-${tc.id}`)}>
                        {expandedBlocks[`res-${tc.id}`] ? 'Show compact' : 'Show full JSON'}
                      </button>
                    {/if}
                  {/if}
                </div>
              </details>
            {/each}
          </div>
        {/if}

        <details class="nested-acc">
          <summary class="nested-sum">
            <span>All {CLINICAL_TOOLS.length} Registered Tool Schemas Sent to Model</span>
            <span class="sub-badge mono">JSON Schema</span>
          </summary>
          <div class="nested-body">
            <div class="json-subhead">
              <span>Tool Definitions</span>
              <button
                type="button"
                class="btn btn-sm"
                onclick={() => copyText('all-tools', toPrettyJson(CLINICAL_TOOLS))}
              >
                {copiedKey === 'all-tools' ? '✓ Copied' : 'Copy Schemas'}
              </button>
            </div>
            <pre class="trace-pre">{slicePreview('all-tools', toPrettyJson(CLINICAL_TOOLS), 3000)}</pre>
            {#if toPrettyJson(CLINICAL_TOOLS).length > 3000}
              <button type="button" class="btn btn-sm" onclick={() => toggleExpand('all-tools')}>
                {expandedBlocks['all-tools'] ? 'Show compact' : 'Show all 12 tool schemas'}
              </button>
            {/if}
          </div>
        </details>
      </div>
    </details>

    <!-- 5. Raw Per-Round API Requests & Responses -->
    <details class="sub-acc">
      <summary class="sub-sum">
        <span>🌐 Raw API Requests &amp; Responses</span>
        <span class="sub-badge">{trace.rounds.length} round{trace.rounds.length === 1 ? '' : 's'}</span>
      </summary>
      <div class="sub-content">
        {#if trace.compactedFromStorage}
          <p class="ins-note">
            Raw HTTP request/response JSON bodies were trimmed when saved to browser <code>localStorage</code> to stay within the 5 MB browser quota. Send a new message to inspect live wire payloads for that session.
          </p>
        {/if}
        {#each trace.rounds as r (r.round)}
          <details class="nested-acc">
            <summary class="nested-sum">
              <span class="mono">
                Round {r.round + 1} · {r.exchange.method}
                {r.exchange.httpStatus ? ` ${r.exchange.httpStatus}` : ''}
                · thinking={r.thinkingLevel}
              </span>
              <span class="sub-badge mono">
                {formatSec(r.durationMs)}
                {r.exchange.stopReason ? ` · ${r.exchange.stopReason}` : ''}
                {r.exchange.truncated ? ' · TRUNCATED' : ''}
              </span>
            </summary>
            <div class="nested-body">
              <div class="endpoint-line mono">{r.exchange.endpoint}</div>

              {#if Object.keys(r.exchange.headers).length > 0}
                <div class="json-subhead">
                  <span>Request Headers (API Keys Redacted)</span>
                </div>
                <pre class="trace-pre">{toPrettyJson(r.exchange.headers)}</pre>
              {/if}

              {#if r.exchange.requestBody !== undefined}
                <div class="json-subhead">
                  <span>Raw Request Body (Sanitized)</span>
                  <button
                    type="button"
                    class="btn btn-sm"
                    onclick={() => copyText(`req-${r.round}`, toPrettyJson(r.exchange.requestBody))}
                  >
                    {copiedKey === `req-${r.round}` ? '✓ Copied' : 'Copy JSON'}
                  </button>
                </div>
                <pre class="trace-pre">{slicePreview(`req-${r.round}`, toPrettyJson(r.exchange.requestBody), 3000)}</pre>
                {#if toPrettyJson(r.exchange.requestBody).length > 3000}
                  <button type="button" class="btn btn-sm" onclick={() => toggleExpand(`req-${r.round}`)}>
                    {expandedBlocks[`req-${r.round}`]
                      ? 'Show compact'
                      : `Show full request (${toPrettyJson(r.exchange.requestBody).length.toLocaleString()} chars)`}
                  </button>
                {/if}
              {/if}

              {#if r.exchange.responsePayload !== undefined}
                <div class="json-subhead">
                  <span>Raw Response Payload</span>
                  <button
                    type="button"
                    class="btn btn-sm"
                    onclick={() => copyText(`resp-${r.round}`, toPrettyJson(r.exchange.responsePayload))}
                  >
                    {copiedKey === `resp-${r.round}` ? '✓ Copied' : 'Copy JSON'}
                  </button>
                </div>
                <pre class="trace-pre">{slicePreview(`resp-${r.round}`, toPrettyJson(r.exchange.responsePayload), 3000)}</pre>
                {#if toPrettyJson(r.exchange.responsePayload).length > 3000}
                  <button type="button" class="btn btn-sm" onclick={() => toggleExpand(`resp-${r.round}`)}>
                    {expandedBlocks[`resp-${r.round}`]
                      ? 'Show compact'
                      : `Show full response (${toPrettyJson(r.exchange.responsePayload).length.toLocaleString()} chars)`}
                  </button>
                {/if}
              {/if}
            </div>
          </details>
        {/each}
      </div>
    </details>
  </div>
</details>

<style>
  .inspector-shell {
    margin-top: 6px;
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    background: var(--bg-surface);
    font-size: 0.78rem;
  }

  .inspector-summary {
    list-style: none;
    cursor: pointer;
    padding: 6px 10px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    color: var(--text-secondary);
  }

  .inspector-summary::-webkit-details-marker {
    display: none;
  }

  .inspector-summary:hover {
    color: var(--text-primary);
  }

  .ins-title {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-weight: 700;
  }

  .ins-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    align-items: center;
  }

  .ins-pill {
    padding: 1px 6px;
    border-radius: var(--radius-pill);
    background: var(--bg-subtle);
    border: 1px solid var(--border-subtle);
    font-size: 0.7rem;
    color: var(--text-muted);
  }

  .ins-pill-accent {
    background: var(--brand-soft);
    border-color: var(--brand-border);
    color: var(--brand);
    font-weight: 700;
  }

  .inspector-body {
    padding: 8px 10px 10px;
    border-top: 1px solid var(--border-subtle);
    display: flex;
    flex-direction: column;
    gap: 7px;
  }

  .ins-meta-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    font-size: 0.73rem;
    color: var(--text-muted);
  }

  .sub-acc,
  .nested-acc {
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
    background: var(--bg-subtle);
  }

  .nested-acc {
    background: var(--bg-surface);
  }

  .sub-sum,
  .nested-sum {
    list-style: none;
    cursor: pointer;
    padding: 6px 9px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    font-weight: 700;
    color: var(--text-primary);
  }

  .sub-sum::-webkit-details-marker,
  .nested-sum::-webkit-details-marker {
    display: none;
  }

  .sub-badge {
    font-size: 0.7rem;
    font-weight: 600;
    color: var(--text-muted);
  }

  .sub-content,
  .nested-body {
    padding: 8px 9px 9px;
    border-top: 1px solid var(--border-subtle);
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .sub-actions,
  .json-subhead {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    font-size: 0.72rem;
    font-weight: 700;
    color: var(--text-muted);
    text-transform: uppercase;
  }

  .trace-pre {
    margin: 0;
    padding: 8px;
    border-radius: var(--radius-sm);
    background: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    font-family: var(--font-mono);
    font-size: 0.72rem;
    line-height: 1.45;
    max-height: 240px;
    overflow: auto;
    white-space: pre-wrap;
    word-break: break-word;
    color: var(--text-primary);
  }

  .ins-note {
    margin: 0;
    font-size: 0.76rem;
    color: var(--text-muted);
    line-height: 1.45;
  }

  .endpoint-line {
    font-size: 0.72rem;
    color: var(--brand);
    word-break: break-all;
  }

  .skill-cards,
  .tool-summary-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .skill-card {
    padding: 8px;
    border-radius: var(--radius-sm);
    background: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .skill-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    font-size: 0.8rem;
  }

  .skill-purpose {
    margin: 0;
    font-size: 0.76rem;
    color: var(--text-secondary);
  }

  .skill-list-label {
    font-size: 0.7rem;
    font-weight: 800;
    text-transform: uppercase;
    color: var(--text-muted);
    margin-top: 3px;
  }

  .skill-list {
    margin: 0;
    padding-left: 18px;
    font-size: 0.75rem;
    color: var(--text-primary);
    line-height: 1.45;
  }
</style>
