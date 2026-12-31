import { createId } from '../../stores/storage';
import type { AgentMessage, ProviderTurnResult, ToolDefinition } from '../../types/ai';
import type { DispositionTier } from '../../types/medical';

const COMPACT_ALLOWED_TOOLS = new Set([
  'search_medical_kb',
  'get_kb_article',
  'run_clinical_calculator',
  'lookup_medication_safety',
  'search_medlineplus',
  'lookup_lab_test'
]);

export const COMPACT_TOOL_NAMES = Array.from(COMPACT_ALLOWED_TOOLS);

export const LOCAL_RESPOND_ONLY_SCHEMA = {
  type: 'object',
  properties: {
    action: {
      type: 'string',
      enum: ['respond']
    },
    disposition_tier: {
      type: 'integer',
      minimum: 1,
      maximum: 5
    },
    possibilities: {
      type: 'array',
      items: { type: 'string' }
    },
    return_precautions: {
      type: 'array',
      items: { type: 'string' }
    },
    message: {
      type: 'string'
    }
  },
  required: ['action', 'disposition_tier', 'possibilities', 'return_precautions', 'message']
};

export function getActiveCompactTools(tools: ToolDefinition[]): ToolDefinition[] {
  if (tools.length === 0) return [];
  const filtered = tools.filter((t) => COMPACT_ALLOWED_TOOLS.has(t.name));
  return filtered.length > 0 ? filtered : tools;
}

/**
 * Builds a strict JSON-schema response constraint for local WebLLM / Chrome AI models.
 * - When tools are available: constrains `tool_name` to an explicit enum of valid tool IDs
 *   so small models can never emit hallucinated tool names like "911" or "Emergency Department".
 * - When no tools are passed (final round or forced synthesis): locks `action` strictly to
 *   `"respond"` and requires all clinical chart/message fields.
 */
export function buildLocalResponseSchema(tools: ToolDefinition[]): Record<string, unknown> {
  const activeTools = getActiveCompactTools(tools);
  if (activeTools.length === 0) {
    return LOCAL_RESPOND_ONLY_SCHEMA;
  }

  return {
    type: 'object',
    properties: {
      action: {
        type: 'string',
        enum: ['call_tool', 'respond']
      },
      tool_name: {
        type: 'string',
        enum: activeTools.map((t) => t.name)
      },
      tool_arguments: {
        type: 'object'
      },
      disposition_tier: {
        type: 'integer',
        minimum: 1,
        maximum: 5
      },
      possibilities: {
        type: 'array',
        items: { type: 'string' }
      },
      return_precautions: {
        type: 'array',
        items: { type: 'string' }
      },
      message: {
        type: 'string'
      }
    },
    required: ['action']
  };
}

export const LOCAL_TOOL_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    action: {
      type: 'string',
      enum: ['call_tool', 'respond']
    },
    tool_name: {
      type: 'string',
      enum: COMPACT_TOOL_NAMES
    },
    tool_arguments: {
      type: 'object'
    },
    disposition_tier: {
      type: 'integer',
      minimum: 1,
      maximum: 5
    },
    possibilities: {
      type: 'array',
      items: { type: 'string' }
    },
    return_precautions: {
      type: 'array',
      items: { type: 'string' }
    },
    message: {
      type: 'string'
    }
  },
  required: ['action']
};

export function buildLocalToolSystemInstructions(
  baseSystemPrompt: string,
  tools: ToolDefinition[]
): string {
  const activeTools = getActiveCompactTools(tools);
  if (activeTools.length === 0) {
    return `${baseSystemPrompt}

OUTPUT FORMAT (STRICT JSON OBJECT ONLY — FINAL RESPONSE):
Return a single JSON object with "action": "respond" and ALL required fields:
- "action": "respond"
- "disposition_tier": integer 1, 2, 3, 4, or 5 matching the patient's exact acuity
- "possibilities": JSON array of 1 to 3 condition names to discuss with a clinician
- "return_precautions": JSON array of 2 to 4 concrete worsening warning signs
- "message": your complete plain-English triage reply beginning with **Recommended Urgency: Tier X — [Action]** and citing the exact [[kb:...]], [[drug:...]], or [[lab:...]] tokens from the grounded reference block.`;
  }

  const compactTools = activeTools
    .map((t) => {
      const req = t.parameters.required?.length ? ` req=[${t.parameters.required.join(',')}]` : '';
      const props = Object.keys(t.parameters.properties).join(', ');
      return `- ${t.name}(${props})${req}: ${t.description.slice(0, 95)}`;
    })
    .join('\n');

  return `${baseSystemPrompt}

OUTPUT FORMAT (STRICT JSON OBJECT ONLY):
Return a single JSON object using these fields:
- "action": either "respond" (strongly preferred when [GROUNDED LOCAL KB REFERENCE] is already provided) or "call_tool"
- When "action" is "respond": include "disposition_tier" (integer 1, 2, 3, 4, or 5 matching the patient's exact acuity), "possibilities" (JSON array of 1 to 3 condition names to discuss), "return_precautions" (JSON array of 2 to 4 concrete warning signs), and "message" (your full plain-English triage reply starting with **Recommended Urgency: Tier X — [Action]** and citing the matching [[kb:...]], [[drug:...]], or [[lab:...]] token inline).
- When "action" is "call_tool": "tool_name" MUST be one of the exact tool names listed below (NEVER an emergency service like "911" or "Emergency Department") and "tool_arguments" must be a JSON object.

OPTIONAL TOOLS:
${compactTools}`;
}

/**
 * Semantically compacts oversized tool outputs for small local models while
 * GUARANTEEING clinical safety fields (redFlags, whenToSeekCare, contraindications,
 * criticalAlerts, calculator scores, and full skill checklists) are NEVER cut off.
 */
export function compactToolPayloadForLocal(content: string, maxChars = 2800): string {
  if (content.length <= maxChars) return content;
  try {
    const obj = JSON.parse(content) as Record<string, unknown>;
    const priorityKeys = [
      'id',
      'title',
      'citationToken',
      'acuityRange',
      'highestTier',
      'criticalAlerts',
      'urgentFlags',
      'vitalAbnormalities',
      'redFlags',
      'whenToSeekCare',
      'contraindicationsAndCautions',
      'boxedWarning',
      'contraindications',
      'majorInteractions',
      'score',
      'riskLevel',
      'interpretation',
      'recommendedAction',
      'checklist',
      'pitfallsToAvoid',
      'mustNotMiss',
      'likelyPatterns',
      'summary',
      'references'
    ];
    const prioritized: Record<string, unknown> = {};
    for (const k of priorityKeys) {
      if (obj[k] !== undefined) prioritized[k] = obj[k];
    }
    const serialized = JSON.stringify(prioritized);
    if (serialized.length <= maxChars) return serialized;
    return `${serialized.slice(0, maxChars - 24)}…[prioritized clinical view]`;
  } catch {
    return `${content.slice(0, maxChars - 1)}…`;
  }
}

export function formatLocalConversationHistory(messages: AgentMessage[], maxTurns = 12): string {
  const recent = messages.slice(-maxTurns);
  const lines: string[] = [];
  for (const m of recent) {
    if (m.role === 'user') {
      const imgNotice = m.images?.length
        ? `\n[System note: User attached ${m.images.length} photo/image(s), which this local text-only model cannot see visually. Be honest that you cannot inspect images locally and suggest switching to Gemini, Anthropic, OpenAI, or OpenRouter for visual review while helping with any text details.]`
        : '';
      lines.push(`USER: ${m.content}${imgNotice}`);
    } else if (m.role === 'assistant') {
      if (m.toolCalls?.length) {
        const calls = m.toolCalls
          .map((tc) => `${tc.name}(${JSON.stringify(tc.arguments)})`)
          .join('; ');
        lines.push(`ASSISTANT_TOOL_CALL: ${calls}`);
      } else if (m.content) {
        lines.push(`ASSISTANT: ${m.content}`);
      }
    } else if (m.role === 'tool') {
      const snippet = compactToolPayloadForLocal(m.content, 2800);
      lines.push(`TOOL_RESULT [${m.toolName}]: ${snippet}`);
    }
  }
  return lines.join('\n\n');
}

export function parseLocalEnvelopeOutput(
  raw: string,
  allowedToolNames?: string[]
): ProviderTurnResult {
  let trimmed = raw.trim();
  let thinkingText: string | undefined;

  // Extract Qwen3 / Qwen3.5 / DeepSeek-R1 inline <think>...</think> reasoning blocks before JSON parsing
  const thinkBlocks: string[] = [];
  trimmed = trimmed
    .replace(/<think>([\s\S]*?)<\/think>/gi, (_full, inner: string) => {
      const cleaned = inner.trim();
      if (cleaned) thinkBlocks.push(cleaned);
      return '';
    })
    .trim();
  if (thinkBlocks.length > 0) {
    thinkingText = thinkBlocks.join('\n\n');
  }

  // Strip optional markdown JSON fences
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenceMatch ? fenceMatch[1].trim() : trimmed;
  const withThinking = (res: ProviderTurnResult): ProviderTurnResult =>
    thinkingText ? { ...res, thinkingText } : res;

  try {
    const parsed = JSON.parse(candidate) as {
      action?: string;
      tool_name?: string;
      tool_arguments?: Record<string, unknown>;
      disposition_tier?: unknown;
      possibilities?: unknown;
      return_precautions?: unknown;
      message?: string;
    };

    if (parsed.action === 'call_tool' && typeof parsed.tool_name === 'string' && parsed.tool_name) {
      const cleanedName = parsed.tool_name.trim();
      const allowedSet = allowedToolNames ? new Set(allowedToolNames) : COMPACT_ALLOWED_TOOLS;
      if (!allowedSet.has(cleanedName)) {
        // Reject hallucinated tool names (e.g. "911", "Emergency Department", "TriageKit") so
        // agentLoop recovers cleanly with a respond-only pass instead of wasting tool rounds.
        if (typeof parsed.message === 'string' && parsed.message.trim()) {
          const rawTier = Number(parsed.disposition_tier);
          const dispositionTier =
            Number.isInteger(rawTier) && rawTier >= 1 && rawTier <= 5
              ? (rawTier as DispositionTier)
              : undefined;
          return withThinking({
            text: parsed.message.trim(),
            toolCalls: [],
            ...(dispositionTier ? { structuredChart: { dispositionTier } } : {})
          });
        }
        return withThinking({
          text: '',
          toolCalls: [],
          malformedToolCallCount: 1
        });
      }
      return withThinking({
        text: '',
        toolCalls: [
          {
            id: createId('local_tc'),
            name: cleanedName,
            arguments:
              parsed.tool_arguments && typeof parsed.tool_arguments === 'object'
                ? parsed.tool_arguments
                : {}
          }
        ]
      });
    }

    if (typeof parsed.message === 'string' && parsed.message.trim()) {
      const rawTier = Number(parsed.disposition_tier);
      const dispositionTier =
        Number.isInteger(rawTier) && rawTier >= 1 && rawTier <= 5
          ? (rawTier as DispositionTier)
          : undefined;
      const possibilities = Array.isArray(parsed.possibilities)
        ? parsed.possibilities.map((p) => String(p ?? '').trim()).filter(Boolean)
        : typeof parsed.possibilities === 'string' && parsed.possibilities.trim()
          ? parsed.possibilities.split(/[,;\n]+/).map((s) => s.trim()).filter(Boolean)
          : undefined;
      const returnPrecautions = Array.isArray(parsed.return_precautions)
        ? parsed.return_precautions.map((p) => String(p ?? '').trim()).filter(Boolean)
        : undefined;

      const structuredChart =
        dispositionTier !== undefined ||
        (possibilities && possibilities.length > 0) ||
        (returnPrecautions && returnPrecautions.length > 0)
          ? { dispositionTier, possibilities, returnPrecautions }
          : undefined;

      return withThinking({ text: parsed.message.trim(), toolCalls: [], structuredChart });
    }
  } catch {
    // Detect truncated or slightly malformed JSON envelope (e.g. local model hit token ceiling mid-string)
    if (candidate.startsWith('{')) {
      const tierMatch = candidate.match(/"disposition_tier"\s*:\s*"?([1-5])"?/);
      const dispositionTier = tierMatch ? (Number(tierMatch[1]) as DispositionTier) : undefined;

      let possibilities: string[] | undefined;
      const possMatch = candidate.match(/"possibilities"\s*:\s*\[([^\]]*)\]/);
      if (possMatch) {
        const extracted = Array.from(possMatch[1].matchAll(/"([^"]+)"/g))
          .map((m) => m[1].trim())
          .filter(Boolean);
        if (extracted.length > 0) possibilities = extracted;
      }

      const structuredChart =
        dispositionTier !== undefined || (possibilities && possibilities.length > 0)
          ? { dispositionTier, possibilities }
          : undefined;

      const msgMatch = candidate.match(/"message"\s*:\s*"([\s\S]*)$/);
      if (msgMatch) {
        const recovered = msgMatch[1]
          .replace(/"\s*,?\s*\}?\s*$/, '')
          .replace(/\\n/g, '\n')
          .replace(/\\"/g, '"')
          .replace(/\\t/g, '\t')
          .trim();
        if (recovered) {
          return withThinking({
            text: recovered,
            toolCalls: [],
            structuredChart,
            truncated: !candidate.endsWith('}'),
            stopReason: !candidate.endsWith('}') ? 'length' : undefined
          });
        }
      }
      if (structuredChart && !/"action"\s*:\s*"call_tool"/i.test(candidate)) {
        const synthBits: string[] = [];
        if (dispositionTier) synthBits.push(`Recommended Urgency: Tier ${dispositionTier}.`);
        if (possibilities?.length) {
          synthBits.push(`Possibilities to discuss with a clinician: ${possibilities.join(', ')}.`);
        }
        return withThinking({
          text: synthBits.join(' '),
          toolCalls: [],
          structuredChart,
          truncated: true,
          stopReason: 'length'
        });
      }
      if (/"action"\s*:\s*"call_tool"/i.test(candidate)) {
        return withThinking({
          text: '',
          toolCalls: [],
          truncated: true,
          stopReason: 'length',
          malformedToolCallCount: 1
        });
      }
    }
  }

  return withThinking({ text: trimmed, toolCalls: [] });
}
