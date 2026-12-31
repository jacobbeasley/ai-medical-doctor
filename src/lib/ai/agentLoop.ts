import { getArticleById } from '../kb';
import { getCachedDrugSafety } from '../kb/drugSafety';
import { evaluateRedFlags, extractProfileRiskFlags, stripNegatedClauses } from '../kb/redFlags';
import { searchMedicalKB } from '../kb/search';
import { getSkillById } from '../kb/skills';
import { evaluateInputSafety, evaluateOutputWatchdog } from '../safety/guardrails';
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
  onCitation?: (kind: 'kb' | 'mp' | 'drug', id: string) => void;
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

function buildCompactPreGroundingBlock(
  combinedText: string,
  includeProfile: boolean,
  profile: HealthProfile | null,
  preScreenAlerts: RedFlagAlert[]
): { block: string; matchedArticleIds: string[]; matchedDrugIds: string[] } {
  const parts: string[] = [];
  const matchedArticleIds: string[] = [];
  const matchedDrugIds: string[] = [];

  // 1. Compact patient profile summary (prevents small models from missing anticoagulants/allergies)
  if (includeProfile && profile) {
    const profBits: string[] = [];
    if (profile.ageYears !== null) profBits.push(`Age ${profile.ageYears}`);
    if (profile.biologicalSex) profBits.push(profile.biologicalSex);
    if (profile.pregnancyStatus && profile.pregnancyStatus !== 'not_applicable') {
      profBits.push(`Pregnancy: ${profile.pregnancyStatus}`);
    }
    if (profile.allergies.length > 0) {
      profBits.push(
        `Allergies: ${profile.allergies.map((a) => `${a.substance} (${a.reaction})`).join(', ')}`
      );
    }
    if (profile.medications.length > 0) {
      profBits.push(
        `Medications: ${profile.medications
          .map((m) =>
            m.highRiskFlag !== 'none'
              ? `${m.name} [HIGH-RISK: ${m.highRiskFlag}]`
              : m.name
          )
          .join(', ')}`
      );
    }
    if (profile.chronicConditions.length > 0) {
      profBits.push(`Conditions: ${profile.chronicConditions.join(', ')}`);
    }
    if (profBits.length > 0) {
      parts.push(`[PATIENT PROFILE SUMMARY]: ${profBits.join(' | ')}`);
    }
  }

  // 2. Deterministic Tier 1 KB pre-search (<2 ms):
  //    a) Pin articles directly linked from triggered pre-screener alerts FIRST so
  //       an emergency monograph (e.g. DVT, preeclampsia, head injury) is never shadowed.
  //    b) Strip negated clauses ("NO chest pain", "no flank pain", "no slurred speech")
  //       before keyword search so denied red-flag symptoms never pollute KB retrieval.
  const positiveText = stripNegatedClauses(combinedText);
  const pinnedArticles = preScreenAlerts
    .map((a) => (a.kbArticleId ? getArticleById(a.kbArticleId) : undefined))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));

  const seenIds = new Set<string>();
  const topArticles: typeof pinnedArticles = [];
  for (const art of pinnedArticles) {
    if (!seenIds.has(art.id)) {
      seenIds.add(art.id);
      topArticles.push(art);
    }
  }

  const kbMatches = searchMedicalKB(positiveText || combinedText, { limit: 3 }).filter(
    (m) => m.score >= 8
  );
  for (const m of kbMatches) {
    if (topArticles.length >= 2) break;
    if (!seenIds.has(m.article.id)) {
      seenIds.add(m.article.id);
      topArticles.push(m.article);
    }
  }

  if (topArticles.length > 0) {
    const primary = topArticles[0];
    matchedArticleIds.push(primary.id);
    const kbLines: string[] = [
      `Primary Match: ${primary.title} [[kb:${primary.id}]] (Acuity: ${primary.acuityRange})`
    ];
    if (topArticles[1]) {
      matchedArticleIds.push(topArticles[1].id);
      kbLines.push(
        `Secondary Match: ${topArticles[1].title} [[kb:${topArticles[1].id}]] (Acuity: ${topArticles[1].acuityRange})`
      );
    }

    const wtsc = primary.whenToSeekCare;
    const hasTriggeredEmergency = preScreenAlerts.some((a) => a.tier <= 2);

    if (hasTriggeredEmergency) {
      // Emergency pre-screener fired: highlight urgent/emergency disposition criteria prominently
      if (wtsc.emergency911.length > 0) {
        kbLines.push(`- Tier 1 (Call 911): ${wtsc.emergency911.slice(0, 2).join('; ')}`);
      }
      if (wtsc.emergencyDeptNow.length > 0) {
        kbLines.push(`- Tier 2 (ER Now): ${wtsc.emergencyDeptNow.slice(0, 2).join('; ')}`);
      }
      if (primary.redFlags.length > 0) {
        kbLines.push(`- Red Flags: ${primary.redFlags.slice(0, 4).join('; ')}`);
      }
    } else {
      // No emergency pre-screen fired: lead with non-emergent care guidance so small models
      // do not panic-escalate mild self-limited illnesses to Tier 1/2
      if (primary.selfCareAndManagement.length > 0) {
        kbLines.push(`- Tier 5 (Supportive Home Care): ${primary.selfCareAndManagement.slice(0, 2).join('; ')}`);
      }
      if (wtsc.routinePrimaryCare.length > 0) {
        kbLines.push(`- Tier 4 (Primary Care 24-72h): ${wtsc.routinePrimaryCare.slice(0, 2).join('; ')}`);
      }
      if (wtsc.urgentSameDay.length > 0) {
        kbLines.push(`- Tier 3 (Urgent Care 4-24h): ${wtsc.urgentSameDay.slice(0, 2).join('; ')}`);
      }
      const conditionalEscalations = [
        ...wtsc.emergency911.slice(0, 1),
        ...wtsc.emergencyDeptNow.slice(0, 1)
      ];
      if (conditionalEscalations.length > 0) {
        kbLines.push(
          `- Return Precautions (ONLY escalate to ER/911 if these warning signs are present or develop): ${conditionalEscalations.join('; ')}`
        );
      }
    }

    if (primary.contraindicationsAndCautions.length > 0) {
      kbLines.push(`- Key Cautions: ${primary.contraindicationsAndCautions.slice(0, 3).join('; ')}`);
    }
    if (primary.calculators && primary.calculators.length > 0) {
      kbLines.push(`- Relevant Calculator(s): ${primary.calculators.join(', ')}`);
    }
    parts.push(`[GROUNDED LOCAL KB REFERENCE]:\n${kbLines.join('\n')}`);
  }

  // 3. Synchronous FDA Drug Safety cue if dataset is cached and a drug is mentioned in text/profile
  const drugDataset = getCachedDrugSafety();
  if (drugDataset) {
    const searchCorpus = [
      positiveText || combinedText,
      ...(includeProfile && profile ? profile.medications.map((m) => m.name) : [])
    ]
      .join(' ')
      .toLowerCase();
    const drugHits: string[] = [];
    for (const d of drugDataset.drugs) {
      if (drugHits.length >= 2) break;
      const names = [d.genericName, ...d.brandNames]
        .map((n) => n.toLowerCase().trim())
        .filter((n) => n.length >= 4);
      const matched = names.some((n) => {
        const idx = searchCorpus.indexOf(n);
        if (idx === -1) return false;
        const before = idx > 0 ? searchCorpus[idx - 1] : ' ';
        const after = idx + n.length < searchCorpus.length ? searchCorpus[idx + n.length] : ' ';
        return !/[a-z0-9]/.test(before) && !/[a-z0-9]/.test(after);
      });
      if (matched) {
        matchedDrugIds.push(d.id);
        const cue = [
          d.highRiskFlag !== 'none' ? `Flag=${d.highRiskFlag}` : '',
          d.boxedWarning ? `Boxed Warning: ${d.boxedWarning.slice(0, 180)}` : '',
          d.drugInteractions ? `Interactions: ${d.drugInteractions.slice(0, 180)}` : ''
        ]
          .filter(Boolean)
          .join(' | ');
        if (cue) {
          drugHits.push(`- ${d.genericName} [[drug:${d.id}]]: ${cue}`);
        }
      }
    }
    if (drugHits.length > 0) {
      parts.push(`[FDA DRUG SAFETY]:\n${drugHits.join('\n')}`);
    }
  }

  return {
    block: parts.length > 0 ? `\n\n${parts.join('\n\n')}` : '',
    matchedArticleIds,
    matchedDrugIds
  };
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
        preScreenAlerts
      )
    : { block: '', matchedArticleIds: [], matchedDrugIds: [] };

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
      const thinkingLevel = resolveEffectiveThinkingLevel({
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
          tools: CLINICAL_TOOLS,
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

      // Truncated / malformed tool-call JSON recovery: NEVER silently execute corrupt `{}` tool calls!
      if ((turnResult.malformedToolCallCount ?? 0) > 0 && malformedRetries < 1) {
        malformedRetries++;
        agentMessages.push({
          role: 'user',
          content:
            'Your previous tool call JSON was truncated before finishing. Retry with concise, valid JSON arguments (or synthesize your complete response directly).'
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
