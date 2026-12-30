import type { ParsedClinicalExtract } from '../types/ai';
import type { VitalSigns } from '../types/medical';

interface LabPattern {
  name: string;
  regex: RegExp;
  unit?: string;
}

const LAB_PATTERNS: LabPattern[] = [
  { name: 'Glucose', regex: /\b(?:blood\s+)?glucose\b[\s:=]+(\d{2,4}(?:\.\d+)?)\s*(mg\/dL|mmol\/L)?(?:\s*\(?(high|low|critical|H|L|HH|LL)\)?)?/i, unit: 'mg/dL' },
  { name: 'HbA1c', regex: /\b(?:hb\s*)?a1c\b[\s:=]+(\d{1,2}(?:\.\d+)?)\s*%?(?:\s*\(?(high|low|H|L)\)?)?/i, unit: '%' },
  { name: 'WBC', regex: /\b(?:wbc|white\s+blood\s+cell(?:s)?)\b[\s:=]+(\d{1,3}(?:\.\d+)?)\s*(K\/uL|10\^3\/uL|\/uL)?(?:\s*\(?(high|low|critical|H|L)\)?)?/i },
  { name: 'Hemoglobin', regex: /\b(?:hgb|hemoglobin)\b[\s:=]+(\d{1,2}(?:\.\d+)?)\s*(g\/dL)?(?:\s*\(?(high|low|critical|H|L)\)?)?/i, unit: 'g/dL' },
  { name: 'Platelets', regex: /\b(?:plt|platelets?)\b[\s:=]+(\d{2,4})\s*(K\/uL|\/uL)?(?:\s*\(?(high|low|critical|H|L)\)?)?/i },
  { name: 'Potassium', regex: /\b(?:potassium|k\+?)\b[\s:=]+(\d(?:\.\d+)?)\s*(mEq\/L|mmol\/L)?(?:\s*\(?(high|low|critical|H|L)\)?)?/i, unit: 'mEq/L' },
  { name: 'Sodium', regex: /\b(?:sodium|na\+?)\b[\s:=]+(\d{3}(?:\.\d+)?)\s*(mEq\/L|mmol\/L)?(?:\s*\(?(high|low|critical|H|L)\)?)?/i, unit: 'mEq/L' },
  { name: 'Creatinine', regex: /\bcreatinine\b[\s:=]+(\d{1,2}(?:\.\d+)?)\s*(mg\/dL)?(?:\s*\(?(high|low|critical|H|L)\)?)?/i, unit: 'mg/dL' },
  { name: 'eGFR', regex: /\be?gfr\b[\s:=]+[><]?(\d{1,3})\b(?:\s*\(?(low|L)\)?)?/i, unit: 'mL/min' },
  { name: 'TSH', regex: /\btsh\b[\s:=]+(\d{1,2}(?:\.\d+)?)\s*(mIU\/L|uIU\/mL)?(?:\s*\(?(high|low|H|L)\)?)?/i },
  { name: 'Troponin', regex: /\b(?:hs-?)?troponin(?:\s+[IT])?\b[\s:=]+([<>]?\d+(?:\.\d+)?)\s*(ng\/L|ng\/mL)?(?:\s*\(?(high|critical|H|HH)\)?)?/i },
  { name: 'D-Dimer', regex: /\bd-?dimer\b[\s:=]+([<>]?\d+(?:\.\d+)?)\s*(ng\/mL|ug\/mL|mg\/L)?(?:\s*\(?(high|H|positive)\)?)?/i },
  { name: 'CRP', regex: /\b(?:hs-?)?crp\b[\s:=]+(\d+(?:\.\d+)?)\s*(mg\/L|mg\/dL)?(?:\s*\(?(high|H)\)?)?/i },
  { name: 'Lactate', regex: /\blactate\b[\s:=]+(\d+(?:\.\d+)?)\s*(mmol\/L)?(?:\s*\(?(high|critical|H)\)?)?/i, unit: 'mmol/L' },
  { name: 'INR', regex: /\binr\b[\s:=]+(\d(?:\.\d+)?)(?:\s*\(?(high|critical|H)\)?)?/i }
];

function normalizeFlag(raw?: string): 'high' | 'low' | 'critical' | undefined {
  if (!raw) return undefined;
  const r = raw.toLowerCase();
  if (r === 'critical' || r === 'hh' || r === 'll') return 'critical';
  if (r === 'high' || r === 'h' || r === 'positive') return 'high';
  if (r === 'low' || r === 'l') return 'low';
  return undefined;
}

/**
 * Deterministically parses vitals, common lab values/flags, allergies, and medications
 * from pasted clinical notes, MyChart dumps, or extracted PDF text — 100% client-side.
 */
export function parseClinicalDocumentText(rawText: string): ParsedClinicalExtract {
  const text = rawText.replace(/\r\n/g, '\n');
  const detectedVitals: VitalSigns = {};
  const labFindings: ParsedClinicalExtract['labFindings'] = [];
  const mentionedMedications: string[] = [];
  const mentionedAllergies: string[] = [];

  // 1. Vital signs extraction
  const tempFMatch = text.match(/\b(?:temp(?:erature)?|t)\s*[:=]?\s*(9[4-9](?:\.\d)?|10[0-7](?:\.\d)?)\s*°?\s*f\b/i);
  if (tempFMatch) {
    detectedVitals.tempF = Number(tempFMatch[1]);
  } else {
    const tempCMatch = text.match(/\b(?:temp(?:erature)?|t)\s*[:=]?\s*(3[5-9](?:\.\d)?|4[0-2](?:\.\d)?)\s*°?\s*c\b/i);
    if (tempCMatch) {
      detectedVitals.tempF = Number(((Number(tempCMatch[1]) * 9) / 5 + 32).toFixed(1));
    }
  }

  const bpMatch = text.match(/\b(?:bp|blood\s+pressure)\s*[:=]?\s*(\d{2,3})\s*\/\s*(\d{2,3})\b/i);
  if (bpMatch) {
    const sbp = Number(bpMatch[1]);
    const dbp = Number(bpMatch[2]);
    if (sbp >= 50 && sbp <= 260 && dbp >= 30 && dbp <= 160) {
      detectedVitals.sbp = sbp;
      detectedVitals.dbp = dbp;
    }
  }

  const hrMatch = text.match(/\b(?:hr|heart\s+rate|pulse)\s*[:=]?\s*(\d{2,3})\s*(?:bpm|\/min)?\b/i);
  if (hrMatch) {
    const hr = Number(hrMatch[1]);
    if (hr >= 25 && hr <= 240) detectedVitals.hr = hr;
  }

  const rrMatch = text.match(/\b(?:rr|resp(?:iratory)?\s+rate)\s*[:=]?\s*(\d{1,2})\s*(?:\/min|breaths)?\b/i);
  if (rrMatch) {
    const rr = Number(rrMatch[1]);
    if (rr >= 6 && rr <= 70) detectedVitals.rr = rr;
  }

  const spo2Match = text.match(/\b(?:spo2|o2\s*sat|oxygen\s+sat(?:uration)?)\s*[:=]?\s*(\d{2,3})\s*%?/i);
  if (spo2Match) {
    const spo2 = Number(spo2Match[1]);
    if (spo2 >= 50 && spo2 <= 100) detectedVitals.spo2 = spo2;
  }

  // 2. Common lab values — capture all occurrences & sort CRITICAL -> HIGH/LOW -> normal
  for (const lab of LAB_PATTERNS) {
    const m = text.match(lab.regex);
    if (m) {
      const value = m[1];
      const maybeUnit = m[2] && !/^(high|low|critical|h|l|hh|ll|positive)$/i.test(m[2]) ? m[2] : lab.unit;
      const rawFlag =
        m[3] ||
        (m[2] && /^(high|low|critical|h|l|hh|ll|positive)$/i.test(m[2]) ? m[2] : undefined);
      labFindings.push({
        name: lab.name,
        value,
        unit: maybeUnit,
        flag: normalizeFlag(rawFlag)
      });
    }
  }

  const flagRank = (f?: string) => (f === 'critical' ? 0 : f === 'high' || f === 'low' ? 1 : 2);
  labFindings.sort((a, b) => flagRank(a.flag) - flagRank(b.flag));

  // 3. Explicit Allergy / Medication header lines (common in After-Visit Summaries / MyChart)
  // Keep ALL detected allergies and medications so polypharmacy patients never lose critical items.
  const lines = text.split('\n');
  for (const rawLine of lines) {
    const line = rawLine.trim();
    const algMatch = line.match(/^(?:drug\s+|known\s+)?allerg(?:y|ies)\s*:\s*(.+)$/i);
    if (algMatch && !/^(none|nkda|no known)/i.test(algMatch[1].trim())) {
      const items = algMatch[1]
        .split(/[;,]/)
        .map((s) => s.trim())
        .filter((s) => s.length >= 2 && s.length <= 80);
      for (const it of items) {
        if (!mentionedAllergies.includes(it)) {
          mentionedAllergies.push(it);
        }
      }
    }

    const medMatch = line.match(/^(?:current\s+|discharge\s+|home\s+|active\s+)?medications?\s*:\s*(.+)$/i);
    if (medMatch && !/^(none|n\/a)/i.test(medMatch[1].trim())) {
      const items = medMatch[1]
        .split(/[;,]/)
        .map((s) => s.trim())
        .filter((s) => s.length >= 2 && s.length <= 100);
      for (const it of items) {
        if (!mentionedMedications.includes(it)) {
          mentionedMedications.push(it);
        }
      }
    }
  }

  const summaryLines: string[] = [];
  const vitalEntries = [
    detectedVitals.tempF !== undefined ? `Temp ${detectedVitals.tempF}°F` : null,
    detectedVitals.hr !== undefined ? `HR ${detectedVitals.hr} bpm` : null,
    detectedVitals.sbp !== undefined ? `BP ${detectedVitals.sbp}/${detectedVitals.dbp ?? '?'}` : null,
    detectedVitals.rr !== undefined ? `RR ${detectedVitals.rr}/min` : null,
    detectedVitals.spo2 !== undefined ? `SpO2 ${detectedVitals.spo2}%` : null
  ].filter(Boolean);

  if (vitalEntries.length > 0) {
    summaryLines.push(`Vitals detected: ${vitalEntries.join(' · ')}`);
  }
  if (labFindings.length > 0) {
    summaryLines.push(
      `Labs detected (${labFindings.length}): ${labFindings
        .map((l) => `${l.name} ${l.value}${l.unit ? ` ${l.unit}` : ''}${l.flag ? ` [${l.flag.toUpperCase()}]` : ''}`)
        .join(', ')}`
    );
  }
  if (mentionedAllergies.length > 0) {
    summaryLines.push(`Allergies listed (${mentionedAllergies.length}): ${mentionedAllergies.join(', ')}`);
  }
  if (mentionedMedications.length > 0) {
    summaryLines.push(`Medications listed (${mentionedMedications.length}): ${mentionedMedications.join(', ')}`);
  }

  return {
    detectedVitals,
    labFindings,
    mentionedMedications,
    mentionedAllergies,
    summaryLines
  };
}
