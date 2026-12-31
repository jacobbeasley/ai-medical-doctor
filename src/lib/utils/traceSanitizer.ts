/**
 * Strict sanitization utilities for AI Turn Introspection traces.
 * Guarantees API keys, auth headers, and raw multi-MB base64 image payloads
 * NEVER appear in UI accordions, localStorage, or downloaded debug JSON traces.
 */

const SENSITIVE_HEADER_KEYS = new Set([
  'authorization',
  'x-api-key',
  'x-goog-api-key',
  'api-key',
  'proxy-authorization'
]);

const SENSITIVE_FIELD_KEYS = new Set([
  'apikey',
  'api_key',
  'authorization',
  'x-api-key',
  'x-goog-api-key'
]);

const SECRET_VALUE_REGEX =
  /^(?:Bearer\s+\S+|AIza[0-9A-Za-z\-_]{25,}|sk-(?:proj-|ant-|or-)?[0-9A-Za-z\-_]{18,})$/;

export function redactHeaders(headers: Record<string, string>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, val] of Object.entries(headers)) {
    if (SENSITIVE_HEADER_KEYS.has(key.toLowerCase())) {
      out[key] = '[REDACTED]';
    } else {
      out[key] = val;
    }
  }
  return out;
}

function summarizeBase64DataUrl(val: string): string {
  const match = val.match(/^data:([^;]+);base64,(.+)$/s);
  if (!match) return val;
  const mime = match[1];
  const approxKb = Math.max(1, Math.round((match[2].length * 3) / 4 / 1024));
  return `[base64 ${mime} omitted · ~${approxKb} KB]`;
}

function looksLikeLargeBase64Blob(key: string, val: string): boolean {
  if (val.length < 400) return false;
  const lk = key.toLowerCase();
  if (lk === 'data' || lk === 'base64data' || lk === 'signature' || lk === 'thought_signature') {
    return /^[A-Za-z0-9+/=_-]+$/.test(val.slice(0, 120));
  }
  return false;
}

export function sanitizeForTrace(value: unknown, parentKey = '', depth = 0): unknown {
  if (depth > 14) return '[max depth]';
  if (value === null || value === undefined) return value;

  if (typeof value === 'string') {
    if (SENSITIVE_FIELD_KEYS.has(parentKey.toLowerCase())) {
      return '[REDACTED]';
    }
    if (SECRET_VALUE_REGEX.test(value.trim())) {
      return '[REDACTED]';
    }
    if (value.startsWith('data:') && value.includes(';base64,')) {
      return summarizeBase64DataUrl(value);
    }
    if (looksLikeLargeBase64Blob(parentKey, value)) {
      const approxKb = Math.max(1, Math.round((value.length * 3) / 4 / 1024));
      return `[${parentKey} omitted · ~${approxKb} KB]`;
    }
    return value;
  }

  if (Array.isArray(value)) {
    return value.map((item) => sanitizeForTrace(item, parentKey, depth + 1));
  }

  if (typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (SENSITIVE_FIELD_KEYS.has(k.toLowerCase())) {
        out[k] = '[REDACTED]';
      } else {
        out[k] = sanitizeForTrace(v, k, depth + 1);
      }
    }
    return out;
  }

  return value;
}

/**
 * Strips bulky per-round wire request/response bodies before persisting
 * sessions into browser localStorage (5 MB quota) while keeping system prompt,
 * loaded skills, thinking summary, and per-round summary metadata intact.
 */
export function compactTraceForStorage<
  T extends {
    rounds: Array<{
      exchange: {
        requestBody?: unknown;
        responsePayload?: unknown;
      };
    }>;
    compactedFromStorage?: boolean;
  }
>(trace: T): T {
  return {
    ...trace,
    compactedFromStorage: true,
    rounds: trace.rounds.map((r) => ({
      ...r,
      exchange: {
        ...r.exchange,
        requestBody: undefined,
        responsePayload: undefined
      }
    }))
  };
}
