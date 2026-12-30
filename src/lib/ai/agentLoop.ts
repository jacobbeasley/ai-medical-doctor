import { evaluateRedFlags, extractProfileRiskFlags } from '../kb/redFlags';
import { evaluateInputSafety, evaluateOutputWatchdog } from '../safety/guardrails';
import type { ChartPatch } from '../stores/sessions.svelte';
import { createId } from '../stores/storage';
import type {
  AgentMessage,
  ChatAttachment,
  ChatMessage,
  ProviderAdapter,
  ProviderId,
  SafetyIntercept,
  ToolCallRecord
} from '../types/ai';
import type {
  CalculatorResult,
  HealthProfile,
  MemoryProposal,
  RedFlagAlert,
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
  onCitation?: (kind: 'kb' | 'mp', id: string) => void;
  onMemoryProposal?: (proposal: MemoryProposal) => void;
}

export interface RunAgentTurnResult {
  blockedBySafety?: SafetyIntercept;
  preScreenAlerts: RedFlagAlert[];
  assistantText: string;
  toolCalls: ToolCallRecord[];
  memoryProposals: MemoryProposal[];
  redactedByWatchdog?: boolean;
  watchdogIntercept?: SafetyIntercept;
  aborted?: boolean;
}

function buildPriorAgentMessages(prior: ChatMessage[], compactMode: boolean): AgentMessage[] {
  const relevant = prior
    .filter((m) => (m.role === 'user' || m.role === 'assistant') && !m.redactedByWatchdog)
    .slice(compactMode ? -8 : -20);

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

  const systemPrompt = buildTriageSystemPrompt({
    compactMode,
    profileEnabled: options.includeProfile,
    preScreenAlerts
  });

  const vitalsSuffix =
    Object.keys(mergedVitals).length > 0
      ? `\n[Logged / Extracted Vitals: ${JSON.stringify(mergedVitals)}]`
      : '';

  const userTurnText = `${options.userText.trim() || 'Please review the attached file(s) and help me understand and triage this.'}${vitalsSuffix}${formattedAtt.promptBlock}`;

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
  let finalAssistantText = '';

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
          aborted: true
        };
      }

      options.onStatus?.(
        round === 0
          ? `Consulting ${PROVIDER_META[options.providerId].shortLabel}...`
          : `Synthesizing findings (step ${round + 1})...`
      );

      let roundText = '';
      const turnResult = await adapter.runTurn(
        {
          model: options.model,
          apiKey: options.apiKey,
          baseUrl: options.baseUrl,
          systemPrompt,
          messages: agentMessages,
          tools: CLINICAL_TOOLS,
          compactMode
        },
        {
          onStatus: options.onStatus,
          onDownloadProgress: options.onDownloadProgress,
          onTextDelta: (delta) => {
            roundText += delta;
            // Layer 3: Real-Time Streaming Output Watchdog
            const check = evaluateOutputWatchdog(roundText);
            if (check) {
              watchdogIntercept = check;
              watchdogController.abort();
              return;
            }
            options.onTextDelta?.(roundText);
          }
        },
        watchdogController.signal
      );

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
      const postCheck = evaluateOutputWatchdog(turnResult.text);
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

      if (turnResult.toolCalls.length === 0) {
        finalAssistantText = turnResult.text;
        break;
      }

      // Record assistant tool-calling step in provider conversation
      agentMessages.push({
        role: 'assistant',
        content: turnResult.text,
        toolCalls: turnResult.toolCalls,
        rawGeminiSteps: turnResult.rawGeminiSteps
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
        options.onToolCallStart?.(record);

        const started = performance.now();
        try {
          const result = isDuplicate
            ? { note: 'Tool already executed with identical arguments; synthesize your reply to the user now.' }
            : await executeClinicalTool(tc.name, tc.arguments, {
                compactMode,
                includeProfile: options.includeProfile,
                profile: options.profile,
                serializeProfile: options.serializeProfile,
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

      if (allDuplicates) {
        // Force final user-facing synthesis if model gets stuck repeating a tool
        agentMessages.push({
          role: 'user',
          content: 'Please provide your clear, concise response to the user now without calling additional tools.'
        });
      }
    }

    return {
      preScreenAlerts,
      assistantText:
        finalAssistantText ||
        'I gathered the clinical details above. Could you tell me a bit more about when this started and how severe it feels right now?',
      toolCalls: executedToolRecords,
      memoryProposals: proposals
    };
  } catch (err) {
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
    if (
      options.signal?.aborted ||
      (err instanceof DOMException && err.name === 'AbortError')
    ) {
      return {
        preScreenAlerts,
        assistantText: finalAssistantText,
        toolCalls: executedToolRecords,
        memoryProposals: proposals,
        aborted: true
      };
    }
    throw err;
  } finally {
    options.signal?.removeEventListener('abort', forwardAbort);
  }
}
