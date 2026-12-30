import { createId } from '../../stores/storage';
import type { AgentMessage, ProviderTurnResult, ToolDefinition } from '../../types/ai';

export const LOCAL_TOOL_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    action: {
      type: 'string',
      enum: ['call_tool', 'respond']
    },
    tool_name: {
      type: 'string'
    },
    tool_arguments: {
      type: 'object'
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
  const compactTools = tools
    .map((t) => {
      const req = t.parameters.required?.length ? ` required=[${t.parameters.required.join(',')}]` : '';
      const props = Object.keys(t.parameters.properties).join(', ');
      return `- ${t.name}(${props})${req}: ${t.description.slice(0, 120)}`;
    })
    .join('\n');

  return `${baseSystemPrompt}

TOOL EXECUTION PROTOCOL (STRICT JSON ONLY):
You MUST respond with a single JSON object matching this format:
- To invoke a clinical tool: {"action":"call_tool","tool_name":"<name>","tool_arguments":{...}}
- To reply to the user: {"action":"respond","message":"<empathetic response with [[kb:id]] citations>"}

AVAILABLE TOOLS:
${compactTools}`;
}

export function formatLocalConversationHistory(messages: AgentMessage[], maxTurns = 10): string {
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
      const snippet = m.content.length > 900 ? `${m.content.slice(0, 900)}…` : m.content;
      lines.push(`TOOL_RESULT [${m.toolName}]: ${snippet}`);
    }
  }
  return lines.join('\n\n');
}

export function parseLocalEnvelopeOutput(raw: string): ProviderTurnResult {
  const trimmed = raw.trim();
  // Strip optional markdown JSON fences
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenceMatch ? fenceMatch[1].trim() : trimmed;

  try {
    const parsed = JSON.parse(candidate) as {
      action?: string;
      tool_name?: string;
      tool_arguments?: Record<string, unknown>;
      message?: string;
    };

    if (parsed.action === 'call_tool' && typeof parsed.tool_name === 'string' && parsed.tool_name) {
      return {
        text: '',
        toolCalls: [
          {
            id: createId('local_tc'),
            name: parsed.tool_name.trim(),
            arguments:
              parsed.tool_arguments && typeof parsed.tool_arguments === 'object'
                ? parsed.tool_arguments
                : {}
          }
        ]
      };
    }

    if (typeof parsed.message === 'string' && parsed.message.trim()) {
      return { text: parsed.message.trim(), toolCalls: [] };
    }
  } catch {
    // Graceful fallback if local model returned plain text directly
  }

  return { text: trimmed, toolCalls: [] };
}
