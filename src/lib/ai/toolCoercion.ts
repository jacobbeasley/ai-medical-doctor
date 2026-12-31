import type { RedFlagEvaluation } from '../kb/redFlags';
import type { RedFlagAlert, VitalSigns } from '../types/medical';

/**
 * Defensive argument coercion helpers for LLM tool calls.
 * Smaller local/open-weight models frequently emit comma-separated strings for array
 * parameters or quoted numerals/booleans ("54", "false") — coercing them prevents
 * silent argument loss and false reassurance in deterministic safety tools.
 */
export function coerceStringArray(val: unknown): string[] {
  if (Array.isArray(val)) {
    return val.map((v) => String(v ?? '').trim()).filter(Boolean);
  }
  if (typeof val === 'string' && val.trim()) {
    return val
      .split(/[,;\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

export function coerceOptionalNumber(val: unknown): number | null {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string' && val.trim()) {
    const cleaned = val.trim().replace(/[^\d.+-]/g, '');
    if (!cleaned) return null;
    const parsed = Number(cleaned);
    if (Number.isFinite(parsed)) return parsed;
  }
  return null;
}

export function coerceOptionalBoolean(val: unknown): boolean | undefined {
  if (typeof val === 'boolean') return val;
  if (typeof val === 'string') {
    const low = val.trim().toLowerCase();
    if (low === 'true' || low === 'yes' || low === '1') return true;
    if (low === 'false' || low === 'no' || low === '0') return false;
  }
  return undefined;
}

export function coerceVitals(raw: unknown): VitalSigns {
  if (!raw || typeof raw !== 'object') return {};
  const obj = raw as Record<string, unknown>;
  const out: VitalSigns = {};
  const tempF = coerceOptionalNumber(obj.tempF);
  const hr = coerceOptionalNumber(obj.hr);
  const sbp = coerceOptionalNumber(obj.sbp);
  const dbp = coerceOptionalNumber(obj.dbp);
  const rr = coerceOptionalNumber(obj.rr);
  const spo2 = coerceOptionalNumber(obj.spo2);
  if (tempF !== null) out.tempF = tempF;
  if (hr !== null) out.hr = hr;
  if (sbp !== null) out.sbp = sbp;
  if (dbp !== null) out.dbp = dbp;
  if (rr !== null) out.rr = rr;
  if (spo2 !== null) out.spo2 = spo2;
  return out;
}

export function coerceCalculatorParams(raw: unknown): Record<string, unknown> {
  if (!raw || typeof raw !== 'object') return {};
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof v === 'string') {
      const boolVal = coerceOptionalBoolean(v);
      if (boolVal !== undefined) {
        out[k] = boolVal;
        continue;
      }
      if (/^[+-]?\d+(\.\d+)?$/.test(v.trim())) {
        out[k] = Number(v.trim());
        continue;
      }
    }
    out[k] = v;
  }
  return out;
}

/**
 * Non-downgradeable pre-screener safety floor: merges any already-triggered
 * deterministic emergency alerts into a `check_red_flags` tool result so a partial
 * symptom subset passed by an LLM can never erase a Tier 1/2 emergency.
 */
export function applyPreScreenSafetyFloor(
  evaluation: RedFlagEvaluation,
  existingPreScreenAlerts?: RedFlagAlert[]
): RedFlagEvaluation {
  if (!existingPreScreenAlerts || existingPreScreenAlerts.length === 0) {
    return evaluation;
  }

  const seenCritical = new Set(evaluation.criticalAlerts.map((a) => a.ruleId));
  const seenUrgent = new Set(evaluation.urgentFlags.map((a) => a.ruleId));

  for (const alert of existingPreScreenAlerts) {
    if (alert.tier <= 2 && !seenCritical.has(alert.ruleId)) {
      evaluation.criticalAlerts.push(alert);
      seenCritical.add(alert.ruleId);
    } else if (alert.tier === 3 && !seenUrgent.has(alert.ruleId)) {
      evaluation.urgentFlags.push(alert);
      seenUrgent.add(alert.ruleId);
    }
  }

  const mergedTiers = [
    ...evaluation.criticalAlerts.map((a) => a.tier),
    ...evaluation.urgentFlags.map((a) => a.tier),
    ...(evaluation.highestTier ? [evaluation.highestTier] : [])
  ];
  if (mergedTiers.length > 0) {
    evaluation.highestTier = Math.min(...mergedTiers) as 1 | 2 | 3;
  }

  return evaluation;
}
