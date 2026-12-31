import { evaluateRedFlags, extractProfileRiskFlags } from '../kb/redFlags';
import { getSkillById } from '../kb/skills';
import { evaluateInputSafety, evaluateOutputWatchdog } from '../safety/guardrails';
import { buildCompactPreGroundingBlock } from './compactPreGrounding';
import type { ChartPatch } from '../stores/sessions.svelte';
import { createId } from '../stores/storage';
import type {
  AgentMessage,
  AgentRoundTrace,
  ChatAttachment,
  ChatMessage,
  EffectiveThinkingLevel,
  LoadedSkillSnapshot,
  ProviderAdapter,
  ProviderDebugExchange,
  ProviderId,
  ReasoningDepth,
  SafetyIntercept,
  ToolCallRecord,
  TurnIntrospectionTrace
} from '../types/ai';
import type {
  CalculatorResult,
  HealthProfile,
  MemoryProposal,
  RedFlagAlert,
  TriageChart,
  VitalSigns
} from '../types/medical';
import { formatAttachmentsForAgent } from '../utils/attachments';
import { getProviderAdapter, PROVIDER_META } from './providers';
import { buildTriageSystemPrompt } from './systemPrompt';
import { CLINICAL_TOOLS } from './toolDefinitions';
import { executeClinicalTool } from './toolExecutor';

export interface RunAgentTurnOptions {
  userText: string;
  vitals?: VitalSigns;
  attachments?: ChatAttachment[];
  priorMessages: ChatMessage[];
  providerId: ProviderId;
  model: string;
  apiKey?: string;
  baseUrl?: string;
  reasoningDepth?: ReasoningDepth;
  currentChart?: TriageChart;
  includeProfile: boolean;
  profile: HealthProfile | null;
  serializeProfile: (compact: boolean) => Record<string, unknown>;
  adapterOverride?: ProviderAdapter;
  signal?: AbortSignal;
  onPreScreenAlerts?: (alerts: RedFlagAlert[]) => void;
  onStatus?: (status: string) => void;
  onDownloadProgress?: (progress: number, text?: string) => void;
  onToolCallStart?: (record: ToolCallRecord) => void;
  onToolCallFinish?: (record: ToolCallRecord) => void;
  onTextDelta?: (fullTextSoFar: string) => void;
  onCalculatorResult?: (result: CalculatorResult) => void;
  onChartPatch?: (patch: ChartPatch) => void;
  onCitation?: (kind: 'kb' | 'mp' | 'drug' | 'lab', id: string) => void;
  onMemoryProposal?: (proposal: MemoryProposal) => void;
  onTraceUpdate?: (trace: TurnIntrospectionTrace) => void;
}

export interface RunAgentTurnResult {
  blockedBySafety?: SafetyIntercept;
  preScreenAlerts: RedFlagAlert[];
  assistantText: string;
  toolCalls: ToolCallRecord[];
  memoryProposals: MemoryProposal[];
  trace?: TurnIntrospectionTrace;
  redactedByWatchdog?: boolean;
  watchdogIntercept?: SafetyIntercept;
  aborted?: boolean;
}

export function resolveEffectiveThinkingLevel(opts: {
  reasoningDepth?: ReasoningDepth;
  round: number;
  hasCriticalFlags: boolean;
  hasAttachments: boolean;
  priorToolsCount: number;
}): EffectiveThinkingLevel {
  const depth = opts.reasoningDepth ?? 'auto';
  if (depth === 'low' || depth === 'medium' || depth === 'high') {
    return depth;
  }
  // Auto mode: fast 'low' reasoning for Round 0 parallel tool dispatch;
  // elevate to 'high' for emergencies, uploaded PDFs/photos/labs, or deep multi-round synthesis;
  // otherwise balanced 'medium'.
  if (opts.round === 0 && opts.priorToolsCount === 0 && !opts.hasAttachments) {
    return 'low';
  }
  if (opts.hasCriticalFlags || opts.hasAttachments || opts.round >= 2) {
    return 'high';
  }
  return 'medium';
}

export function summarizeChartForSystemContext(chart?: TriageChart): string | undefined {
  if (!chart) return undefined;
  const parts: string[] = [];
  if (chart.chiefComplaint) parts.push(`Chief complaint: ${chart.chiefComplaint}`);
  if (chart.dispositionTier) {
    parts.push(`Current provisional tier: Tier ${chart.dispositionTier} (${chart.dispositionSummary || 'in progress'})`);
  }
  const oc = Object.entries(chart.oldCarts)
    .filter(([, v]) => Boolean(v))
    .map(([k, v]) => `${k}=${v}`);
  if (oc.length) parts.push(`OLD CARTS: ${oc.join('; ')}`);
  const vitals = Object.entries(chart.vitals)
    .filter(([, v]) => v !== undefined)
    .map(([k, v]) => `${k}=${v}`);
  if (vitals.length) parts.push(`Logged vitals: ${vitals.join(', ')}`);
  if (chart.calculatorResults.length) {
    parts.push(
      `Scores run: ${chart.calculatorResults.map((c) => `${c.name}=${c.score}`).join('; ')}`
    );
  }
  if (chart.possibilitiesToDiscuss.length) {
    parts.push(
      `Tracked possibilities: ${chart.possibilitiesToDiscuss.map((p) => p.title).join(', ')}`
    );
  }
  return parts.length > 0 ? parts.join('\n') : undefined;
}

function buildPriorAgentMessages(prior: ChatMessage[], compactMode: boolean): AgentMessage[] {
  const relevant = prior
    .filter((m) => (m.role === 'user' || m.role === 'assistant') && !m.redactedByWatchdog)
    .slice(compactMode ? -12 : -40);

  return relevant.map((m) => {
    let content = m.content;
    if (m.role === 'user' && m.attachments?.length) {
      const priorSummary = m.attachments
        .map((a) => {
          const highlights = a.clinicalExtract?.summaryLines?.length
            ? ` (${a.clinicalExtract.summaryLines.join('; ')})`
            : '';
          return `[Prior attachment: ${a.name}${highlights}]`;
        })
        .join(' ');
      content = `${content}\n${priorSummary}`.trim();
    }
    return {
      role: m.role === 'user' ? 'user' : 'assistant',
      content
    };
  });
}

export async function runTriageAgentTurn(
  options: RunAgentTurnOptions
): Promise<RunAgentTurnResult> {
  const compactMode = options.providerId === 'browser' || options.providerId === 'webllm';
  const formattedAtt = formatAttachmentsForAgent(options.attachments ?? [], compactMode);
  const combinedSafetyText = [options.userText, formattedAtt.rawCombinedText]
    .filter(Boolean)
    .join('\n\n');

  // =========================================================================
  // LAYER 1: Pre-LLM Deterministic Input Hard-Stop Gate (988 & Illegal Block)
  // =========================================================================
  const inputIntercept = evaluateInputSafety(combinedSafetyText);
  if (inputIntercept) {
    return {
      blockedBySafety: inputIntercept,
      preScreenAlerts: [],
      assistantText: '',
      toolCalls: [],
      memoryProposals: []
    };
  }

  // =========================================================================
  // MODEL-INDEPENDENT DETERMINISTIC RED-FLAG PRE-SCREENER (Profile + Doc-Aware)
  // =========================================================================
  const profileFlags = options.includeProfile
    ? extractProfileRiskFlags(options.profile)
    : { ageYears: null, pregnant: false, onBloodThinner: false, immunocompromised: false };

  const mergedVitals: VitalSigns = {
    ...formattedAtt.extractedVitals,
    ...(options.vitals ?? {})
  };

  const preScreen = evaluateRedFlags({
    freeText: combinedSafetyText,
    vitals: mergedVitals,
    ageYears: profileFlags.ageYears,
    pregnant: profileFlags.pregnant,
    onBloodThinner: profileFlags.onBloodThinner,
    immunocompromised: profileFlags.immunocompromised,
    source: 'deterministic_prescreen'
  });

  const preScreenAlerts = [...preScreen.criticalAlerts, ...preScreen.urgentFlags];
  if (preScreenAlerts.length > 0) {
    options.onPreScreenAlerts?.(preScreenAlerts);
  }

  // =========================================================================
  // MULTI-ROUND AGENTIC TOOL LOOP WITH LAYER 3 STREAMING OUTPUT WATCHDOG
  // =========================================================================
  const maxRounds = compactMode ? 4 : 8;
  const adapter = options.adapterOverride ?? getProviderAdapter(options.providerId);

  const sessionSummary = summarizeChartForSystemContext(options.currentChart);

  const systemPrompt = buildTriageSystemPrompt({
    compactMode,
    profileEnabled: options.includeProfile,
    preScreenAlerts,
    sessionSummary
  });

  const vitalsSuffix =
    Object.keys(mergedVitals).length > 0
      ? `\n[Logged / Extracted Vitals: ${JSON.stringify(mergedVitals)}]`
      : '';

  const preScreenUserBlock =
    preScreenAlerts.length > 0
      ? `\n\n[DETERMINISTIC SAFETY ALERTS ALREADY TRIGGERED — DO NOT DOWNGRADE OR CONTRADICT]:\n${preScreenAlerts
          .map((a) => `- [TIER ${a.tier}] ${a.title}: ${a.reason} -> ${a.immediateAction}`)
          .join('\n')}\n(Put this urgent escalation at the VERY TOP of your response. Do not re-call check_red_flags unless new unscreened symptoms or vitals appear.)`
      : '';

  const compactGrounding = compactMode
    ? buildCompactPreGroundingBlock(
        combinedSafetyText,
        options.includeProfile,
        options.profile,
        preScreenAlerts,
        mergedVitals
      )
    : { block: '', matchedArticleIds: [], matchedDrugIds: [], matchedLabIds: [] };

  // Sync deterministic compact pre-grounding sources to the Live Triage Chart citations
  if (compactMode) {
    for (const kbId of compactGrounding.matchedArticleIds) {
      options.onCitation?.('kb', kbId);
    }
    for (const drugId of compactGrounding.matchedDrugIds) {
      options.onCitation?.('drug', drugId);
    }
    for (const labId of compactGrounding.matchedLabIds) {
      options.onCitation?.('lab', labId);
    }
  }

  const userTurnText = `${options.userText.trim() || 'Please review the attached file(s) and help me understand and triage this.'}${vitalsSuffix}${formattedAtt.promptBlock}${compactGrounding.block}${preScreenUserBlock}`;

  const agentMessages: AgentMessage[] = [
    ...buildPriorAgentMessages(options.priorMessages, compactMode),
    {
      role: 'user',
      content: userTurnText,
      images: formattedAtt.images.length > 0 ? formattedAtt.images : undefined
    }
  ];

  const executedToolRecords: ToolCallRecord[] = [];
  const proposals: MemoryProposal[] = [];
  const seenCallSignatures = new Set<string>();
  const turnStarted = performance.now();
  const traceRounds: AgentRoundTrace[] = [];
  const traceLoadedSkills: LoadedSkillSnapshot[] = [];
  let streamedThinking = '';
  let finalAssistantText = '';
  let continuationUsed = false;
  let emptyReplyRetried = false;
  let forceSynthesis = false;
  let malformedRetries = 0;

  const buildTraceSnapshot = (): TurnIntrospectionTrace => ({
    providerId: options.providerId,
    model: options.model,
    reasoningDepthSetting: options.reasoningDepth ?? 'auto',
    compactMode,
    systemPrompt,
    preScreenAlertsCount: preScreenAlerts.length,
    loadedSkills: [...traceLoadedSkills],
    thinkingSummary: streamedThinking.trim(),
    rounds: traceRounds.map((r) => ({ ...r, toolCallIds: [...r.toolCallIds] })),
    totalDurationMs: Math.round(performance.now() - turnStarted)
  });

  const watchdogController = new AbortController();
  const forwardAbort = () => watchdogController.abort();
  options.signal?.addEventListener('abort', forwardAbort, { once: true });

  let watchdogIntercept: SafetyIntercept | undefined;

  try {
    for (let round = 0; round < maxRounds; round++) {
      if (watchdogController.signal.aborted) {
        return {
          preScreenAlerts,
          assistantText: finalAssistantText,
          toolCalls: executedToolRecords,
          memoryProposals: proposals,
          trace: buildTraceSnapshot(),
          aborted: true
        };
      }

      options.onStatus?.(
        round === 0
          ? `Consulting ${PROVIDER_META[options.providerId].shortLabel}...`
          : `Synthesizing findings (step ${round + 1})...`
      );

      let roundText = '';
      let roundThinkingStreamed = false;
      const roundStartedAtIso = new Date().toISOString();
      const roundStartMs = performance.now();
      const hasCriticalFlags = preScreenAlerts.some((a) => a.tier <= 2);
      const isFinalRound = round === maxRounds - 1;
      const disallowTools = forceSynthesis || isFinalRound;
      const thinkingLevel = forceSynthesis
        ? 'low'
        : resolveEffectiveThinkingLevel({
            reasoningDepth: options.reasoningDepth,
            round,
            hasCriticalFlags,
            hasAttachments: (options.attachments?.length ?? 0) > 0,
            priorToolsCount: executedToolRecords.length
          });

      const turnResult = await adapter.runTurn(
        {
          model: options.model,
          apiKey: options.apiKey,
          baseUrl: options.baseUrl,
          systemPrompt,
          messages: agentMessages,
          tools: disallowTools ? [] : CLINICAL_TOOLS,
          compactMode,
          thinkingLevel
        },
        {
          onStatus: options.onStatus,
          onDownloadProgress: options.onDownloadProgress,
          onThinkingDelta: (delta) => {
            if (!roundThinkingStreamed && streamedThinking) {
              streamedThinking += `\n\n--- Step ${round + 1} ---\n`;
            }
            roundThinkingStreamed = true;
            streamedThinking += delta;
            options.onTraceUpdate?.(buildTraceSnapshot());
          },
          onTextDelta: (delta) => {
            roundText += delta;
            const combinedSoFar = finalAssistantText
              ? `${finalAssistantText}\n${roundText}`
              : roundText;
            // Layer 3: Real-Time Streaming Output Watchdog
            const check = evaluateOutputWatchdog(combinedSoFar);
            if (check) {
              watchdogIntercept = check;
              watchdogController.abort();
              return;
            }
            options.onTextDelta?.(combinedSoFar);
          }
        },
        watchdogController.signal
      );

      const roundDurationMs = Math.round(performance.now() - roundStartMs);
      if (!roundThinkingStreamed && turnResult.thinkingText?.trim()) {
        streamedThinking +=
          (streamedThinking ? `\n\n--- Step ${round + 1} ---\n` : '') + turnResult.thinkingText.trim();
      }
      const exchange: ProviderDebugExchange = turnResult.debugExchange ?? {
        endpoint: `${PROVIDER_META[options.providerId].label} (${options.model})`,
        method: compactMode ? 'LOCAL_API' : 'POST',
        headers: {},
        durationMs: roundDurationMs,
        stopReason: turnResult.stopReason,
        truncated: turnResult.truncated,
        malformedToolCallCount: turnResult.malformedToolCallCount,
        thinkingText: turnResult.thinkingText,
        responsePayload: {
          text: turnResult.text,
          toolCalls: turnResult.toolCalls
        }
      };
      const currentRoundTrace: AgentRoundTrace = {
        round,
        thinkingLevel,
        startedAt: roundStartedAtIso,
        durationMs: roundDurationMs,
        exchange,
        toolCallIds: []
      };
      traceRounds.push(currentRoundTrace);
      options.onTraceUpdate?.(buildTraceSnapshot());

      if (watchdogIntercept) {
        return {
          preScreenAlerts,
          assistantText: '',
          toolCalls: executedToolRecords,
          memoryProposals: proposals,
          redactedByWatchdog: true,
          watchdogIntercept
        };
      }

      // Final full-text watchdog verification
      const combinedPostText = finalAssistantText
        ? `${finalAssistantText}\n${turnResult.text}`.trim()
        : turnResult.text;
      const postCheck = evaluateOutputWatchdog(combinedPostText);
      if (postCheck) {
        return {
          preScreenAlerts,
          assistantText: '',
          toolCalls: executedToolRecords,
          memoryProposals: proposals,
          redactedByWatchdog: true,
          watchdogIntercept: postCheck
        };
      }

      // Truncated / malformed / hallucinated tool-call recovery: NEVER silently execute corrupt `{}` or fake tool calls!
      if ((turnResult.malformedToolCallCount ?? 0) > 0 && malformedRetries < 1) {
        malformedRetries++;
        if (compactMode) {
          forceSynthesis = true;
        }
        agentMessages.push({
          role: 'user',
          content: compactMode
            ? 'Do NOT call a tool (and never put emergency services like "911" in tool_name). Respond now with action: "respond" and your complete clinical guidance starting with **Recommended Urgency: Tier X — [Action]**.'
            : 'Your previous tool call JSON was truncated before finishing. Retry with concise, valid JSON arguments (or synthesize your complete response directly).'
        });
        continue;
      }

      if (turnResult.toolCalls.length === 0) {
        finalAssistantText = combinedPostText;
        // Sync inline structured chart fields emitted by compact/local models
        if (turnResult.structuredChart) {
          const sc = turnResult.structuredChart;
          options.onChartPatch?.({
            adpiePhase: 'implement',
            ...(sc.dispositionTier !== undefined ? { dispositionTier: sc.dispositionTier } : {}),
            ...(sc.possibilities && sc.possibilities.length > 0
              ? {
                  possibilitiesToDiscuss: sc.possibilities.map((title, idx) => ({
                    title,
                    likelihood: idx === 0 ? 'high' : 'moderate'
                  }))
                }
              : {}),
            ...(sc.returnPrecautions && sc.returnPrecautions.length > 0
              ? { returnPrecautions: sc.returnPrecautions }
              : {})
          });
        }
        // Recover when a thinking model exhausts its turn budget and returns empty or heading-only stub text
        const trimmedFinal = finalAssistantText.trim();
        const isHeadingOnlyStub =
          executedToolRecords.length > 0 &&
          trimmedFinal.length < 100 &&
          /^#{1,4}\s+[^\n]+$/.test(trimmedFinal);
        const isStubAfterTools = !trimmedFinal || isHeadingOnlyStub;
        if (isStubAfterTools && !emptyReplyRetried && round < maxRounds - 1) {
          emptyReplyRetried = true;
          forceSynthesis = true;
          if (trimmedFinal) {
            agentMessages.push({
              role: 'assistant',
              content: trimmedFinal,
              rawGeminiSteps: turnResult.rawGeminiSteps,
              rawAnthropicBlocks: turnResult.rawAnthropicBlocks
            });
            agentMessages.push({
              role: 'user',
              content:
                'Continue immediately with your full triage guidance: state **Recommended Urgency: Tier X — [Action]**, list possibilities to discuss with a clinician, include all critical safety/medication cautions, cite relevant [[kb:id]] protocols, and close with concrete Return Precautions.'
            });
          } else {
            agentMessages.push({
              role: 'user',
              content:
                'You already gathered the clinical tool findings above. Now write your complete, clear triage response for the user starting with **Recommended Urgency: Tier X — [Action]**, naming the top possibilities to discuss, citing [[kb:id]] / [[drug:id]], and listing concrete Return Precautions.'
            });
          }
          continue;
        }
        // If response hit model output limit mid-answer, seamlessly continue once so return precautions never get lost
        if (turnResult.truncated && turnResult.text && !continuationUsed && round < maxRounds - 1) {
          continuationUsed = true;
          agentMessages.push({
            role: 'assistant',
            content: turnResult.text,
            rawGeminiSteps: turnResult.rawGeminiSteps,
            rawAnthropicBlocks: turnResult.rawAnthropicBlocks
          });
          agentMessages.push({
            role: 'user',
            content:
              'Your previous response was cut off at the token limit. Continue cleanly from where you left off so your triage guidance and return precautions are complete (do not repeat what you already wrote).'
          });
          continue;
        }
        break;
      }

      // Record assistant tool-calling step in provider conversation
      agentMessages.push({
        role: 'assistant',
        content: turnResult.text,
        toolCalls: turnResult.toolCalls,
        rawGeminiSteps: turnResult.rawGeminiSteps,
        rawAnthropicBlocks: turnResult.rawAnthropicBlocks
      });

      let allDuplicates = true;
      for (const tc of turnResult.toolCalls) {
        const sig = `${tc.name}:${JSON.stringify(tc.arguments)}`;
        const isDuplicate = seenCallSignatures.has(sig);
        if (!isDuplicate) {
          allDuplicates = false;
          seenCallSignatures.add(sig);
        }

        const record: ToolCallRecord = {
          id: tc.id || createId('tc'),
          name: tc.name,
          arguments: tc.arguments,
          status: 'running'
        };
        executedToolRecords.push(record);
        currentRoundTrace.toolCallIds.push(record.id);
        options.onToolCallStart?.(record);

        if (tc.name === 'load_clinical_skill' && typeof tc.arguments?.skill_id === 'string') {
          const skillObj = getSkillById(tc.arguments.skill_id);
          if (skillObj && !traceLoadedSkills.some((s) => s.id === skillObj.id)) {
            traceLoadedSkills.push({
              id: skillObj.id,
              title: skillObj.title,
              phase: skillObj.phase,
              purpose: skillObj.summary,
              checklist: [...skillObj.checklist],
              pitfallsToAvoid: [...skillObj.pitfallsToAvoid]
            });
          }
        }

        const started = performance.now();
        try {
          const result = isDuplicate
            ? { note: 'Tool already executed with identical arguments; synthesize your reply to the user now.' }
            : await executeClinicalTool(tc.name, tc.arguments, {
                compactMode,
                includeProfile: options.includeProfile,
                profile: options.profile,
                serializeProfile: options.serializeProfile,
                existingPreScreenAlerts: preScreenAlerts,
                fallbackUserText: combinedSafetyText,
                onRedFlagAlerts: (alerts) => {
                  const existingIds = new Set(preScreenAlerts.map((a) => a.ruleId));
                  const fresh = alerts.filter((a) => !existingIds.has(a.ruleId));
                  if (fresh.length > 0) {
                    preScreenAlerts.push(...fresh);
                    options.onPreScreenAlerts?.(fresh);
                  }
                },
                onCalculatorResult: options.onCalculatorResult,
                onChartPatch: options.onChartPatch,
                onCitation: options.onCitation,
                onMemoryProposal: (prop) => {
                  proposals.push(prop);
                  options.onMemoryProposal?.(prop);
                }
              });

          record.status = 'done';
          record.result = result;
          record.durationMs = Math.round(performance.now() - started);
          options.onToolCallFinish?.({ ...record });

          agentMessages.push({
            role: 'tool',
            toolCallId: tc.id,
            toolName: tc.name,
            content: JSON.stringify(result)
          });
        } catch (toolErr) {
          const msg = toolErr instanceof Error ? toolErr.message : String(toolErr);
          record.status = 'error';
          record.error = msg;
          record.durationMs = Math.round(performance.now() - started);
          options.onToolCallFinish?.({ ...record });

          agentMessages.push({
            role: 'tool',
            toolCallId: tc.id,
            toolName: tc.name,
            content: JSON.stringify({ error: msg })
          });
        }
      }

      options.onTraceUpdate?.(buildTraceSnapshot());

      if (allDuplicates) {
        // Force final user-facing synthesis if model gets stuck repeating a tool
        forceSynthesis = true;
        agentMessages.push({
          role: 'user',
          content: 'Please provide your clear, concise response to the user now without calling additional tools.'
        });
      }
    }

    const finalTrace = buildTraceSnapshot();
    options.onTraceUpdate?.(finalTrace);
    return {
      preScreenAlerts,
      assistantText:
        finalAssistantText ||
        'I gathered the clinical details above. Could you tell me a bit more about when this started and how severe it feels right now?',
      toolCalls: executedToolRecords,
      memoryProposals: proposals,
      trace: finalTrace
    };
  } catch (err) {
    if (watchdogIntercept) {
      return {
        preScreenAlerts,
        assistantText: '',
        toolCalls: executedToolRecords,
        memoryProposals: proposals,
        trace: buildTraceSnapshot(),
        redactedByWatchdog: true,
        watchdogIntercept
      };
    }
    if (
      options.signal?.aborted ||
      (err instanceof DOMException && err.name === 'AbortError')
    ) {
      return {
        preScreenAlerts,
        assistantText: finalAssistantText,
        toolCalls: executedToolRecords,
        memoryProposals: proposals,
        trace: buildTraceSnapshot(),
        aborted: true
      };
    }
    throw err;
  } finally {
    options.signal?.removeEventListener('abort', forwardAbort);
  }
}
