import { getArticleById } from '../kb';
import { getCachedDrugById } from '../kb/drugSafety';
import { getCachedLabTestById } from '../kb/labTests';
import { getCachedMedlineTopicById } from '../kb/medlinePlus';
import type { ChatSession } from '../types/ai';
import type { DispositionTier, HealthProfile } from '../types/medical';

export const TIER_META: Record<
  DispositionTier,
  { label: string; shortLabel: string; timeframe: string; icon: string; cssClass: string }
> = {
  1: {
    label: 'Tier 1 — Call 911 / EMS Immediately',
    shortLabel: 'Tier 1 · 911',
    timeframe: 'Immediate (Do Not Self-Drive)',
    icon: '🚨',
    cssClass: 'tier-1'
  },
  2: {
    label: 'Tier 2 — Emergency Department Now',
    shortLabel: 'Tier 2 · ER Now',
    timeframe: 'Immediately',
    icon: '⚠️',
    cssClass: 'tier-2'
  },
  3: {
    label: 'Tier 3 — Urgent Care / Same-Day Evaluation',
    shortLabel: 'Tier 3 · Urgent',
    timeframe: 'Within 4–24 hours',
    icon: '⏱️',
    cssClass: 'tier-3'
  },
  4: {
    label: 'Tier 4 — Primary Care / Routine Visit',
    shortLabel: 'Tier 4 · Primary Care',
    timeframe: 'Within 24–72 hours',
    icon: '🩺',
    cssClass: 'tier-4'
  },
  5: {
    label: 'Tier 5 — Supportive Home Care & Monitoring',
    shortLabel: 'Tier 5 · Home Care',
    timeframe: 'Monitor with return precautions',
    icon: '🏠',
    cssClass: 'tier-5'
  }
};

export function generateSbarMarkdown(session: ChatSession, profile: HealthProfile | null): string {
  const c = session.chart;
  const tierInfo = c.dispositionTier ? TIER_META[c.dispositionTier] : null;
  const lines: string[] = [];

  lines.push('# Patient-Reported Symptom Summary (SBAR Handoff)');
  lines.push(
    '> **NOTICE:** Prepared by the patient using **TriageKit** with a user-connected AI model. This summary is **unverified by a licensed clinician** and is **NOT a medical diagnosis or prescription**.'
  );
  lines.push(`- **Prepared:** ${new Date().toLocaleString()}`);
  lines.push(`- **Session:** ${session.title}`);
  if (tierInfo) {
    lines.push(`- **Provisional Urgency Tier (Verify with Clinician):** ${tierInfo.label} (${tierInfo.timeframe})`);
  }
  lines.push('');

  lines.push('## S — Situation');
  lines.push(
    c.sbarNotes.situation ||
      (c.chiefComplaint
        ? `Chief concern: ${c.chiefComplaint}.`
        : 'Patient-reported symptom evaluation in progress.')
  );
  if (c.reportedSymptoms.length > 0) {
    lines.push(`- **Reported symptoms:** ${c.reportedSymptoms.join(', ')}`);
  }
  if (c.pertinentNegatives.length > 0) {
    lines.push(`- **Pertinent negatives:** ${c.pertinentNegatives.join(', ')}`);
  }
  lines.push('');

  const oc = c.oldCarts;
  const ocEntries = [
    ['Onset', oc.onset],
    ['Location', oc.location],
    ['Duration', oc.duration],
    ['Characteristics', oc.characteristics],
    ['Aggravating', oc.aggravating],
    ['Relieving', oc.relieving],
    ['Treatments Tried', oc.treatmentsTried],
    ['Severity', oc.severity]
  ].filter(([, v]) => Boolean(v));
  if (ocEntries.length > 0) {
    lines.push('### OLD CARTS Symptom Details');
    for (const [k, v] of ocEntries) {
      lines.push(`- **${k}:** ${v}`);
    }
    lines.push('');
  }

  lines.push('## B — Background (SAMPLE)');
  if (c.sbarNotes.background) {
    lines.push(c.sbarNotes.background);
  }
  if (session.includeProfile && profile) {
    const demo = [
      profile.ageYears !== null ? `Age ${profile.ageYears}` : null,
      profile.biologicalSex ? `Sex: ${profile.biologicalSex}` : null,
      profile.pregnancyStatus && profile.pregnancyStatus !== 'not_applicable'
        ? `Pregnancy: ${profile.pregnancyStatus}`
        : null
    ].filter(Boolean);
    if (demo.length) lines.push(`- **Profile Demographics:** ${demo.join(' · ')}`);
    if (profile.allergies.length) {
      lines.push(
        `- **Allergies:** ${profile.allergies.map((a) => `${a.substance} (${a.reaction || a.severity})`).join('; ')}`
      );
    }
    if (profile.medications.length) {
      lines.push(
        `- **Medications:** ${profile.medications.map((m) => `${m.name}${m.dose ? ` ${m.dose}` : ''}${m.highRiskFlag !== 'none' ? ` [${m.highRiskFlag}]` : ''}`).join('; ')}`
      );
    }
    if (profile.chronicConditions.length) {
      lines.push(`- **Chronic Conditions:** ${profile.chronicConditions.join(', ')}`);
    }
  }
  if (c.sample.allergies) lines.push(`- **Session Allergies:** ${c.sample.allergies}`);
  if (c.sample.medications) lines.push(`- **Session Medications:** ${c.sample.medications}`);
  if (c.sample.pastHistory) lines.push(`- **Past History:** ${c.sample.pastHistory}`);
  if (c.sample.lastIntakeOrPregnancy) {
    lines.push(`- **Intake / Pregnancy:** ${c.sample.lastIntakeOrPregnancy}`);
  }
  lines.push('');

  lines.push('## A — Objective Patterns, Vitals & Scores (Not a Diagnosis)');
  if (c.sbarNotes.assessment) {
    lines.push(c.sbarNotes.assessment);
  }
  const vitalsParts = [
    c.vitals.tempF !== undefined ? `Temp ${c.vitals.tempF}°F` : null,
    c.vitals.hr !== undefined ? `HR ${c.vitals.hr} bpm` : null,
    c.vitals.sbp !== undefined ? `BP ${c.vitals.sbp}/${c.vitals.dbp ?? '?'} mmHg` : null,
    c.vitals.rr !== undefined ? `RR ${c.vitals.rr}/min` : null,
    c.vitals.spo2 !== undefined ? `SpO2 ${c.vitals.spo2}%` : null
  ].filter(Boolean);
  if (vitalsParts.length) {
    lines.push(`- **Self-Reported Vitals:** ${vitalsParts.join(' · ')}`);
  }
  if (c.redFlagsDetected.length) {
    lines.push(
      `- **Red Flags Flagged:** ${c.redFlagsDetected.map((r) => `[Tier ${r.tier}] ${r.title}`).join('; ')}`
    );
  }
  if (c.calculatorResults.length) {
    for (const calc of c.calculatorResults) {
      lines.push(`- **${calc.name}:** ${calc.score} — ${calc.interpretation}`);
    }
  }
  if (c.possibilitiesToDiscuss.length) {
    lines.push(
      `- **Topics to Discuss with Clinician (Not a Diagnosis):** ${c.possibilitiesToDiscuss.map((p) => `${p.title} (${p.likelihood})`).join('; ')}`
    );
  }
  lines.push('');

  lines.push('## R — Recommendation & Return Precautions');
  if (c.dispositionSummary) lines.push(`- **Next Step:** ${c.dispositionSummary}`);
  if (c.sbarNotes.recommendation) lines.push(c.sbarNotes.recommendation);
  if (c.returnPrecautions.length) {
    lines.push('- **Return / Escalate Immediately If:**');
    for (const rp of c.returnPrecautions) {
      lines.push(`  - ${rp}`);
    }
  }

  if (
    c.citedKbIds.length > 0 ||
    c.citedMedlineIds.length > 0 ||
    (c.citedDrugIds?.length ?? 0) > 0 ||
    (c.citedLabIds?.length ?? 0) > 0
  ) {
    lines.push('');
    lines.push('## Sources & Clinical References Consulted');
    for (const kbId of c.citedKbIds) {
      const art = getArticleById(kbId);
      if (art) {
        const refs = art.references.length ? ` — Guidelines: ${art.references.join('; ')}` : '';
        lines.push(`- **${art.title}** (\`kb:${art.id}\`)${refs}`);
      }
    }
    for (const mpId of c.citedMedlineIds) {
      const mp = getCachedMedlineTopicById(mpId);
      if (mp) {
        lines.push(`- **NIH MedlinePlus: ${mp.title}** (${mp.url})`);
      } else {
        lines.push(`- **NIH MedlinePlus:** \`${mpId}\``);
      }
    }
    for (const drId of c.citedDrugIds ?? []) {
      const dr = getCachedDrugById(drId);
      if (dr) {
        lines.push(`- **FDA Drug Safety (DailyMed): ${dr.genericName}** (${dr.dailymedUrl})`);
      } else {
        lines.push(`- **FDA Drug Safety:** \`${drId}\``);
      }
    }
    for (const labId of c.citedLabIds ?? []) {
      const lab = getCachedLabTestById(labId);
      if (lab) {
        lines.push(`- **NIH MedlinePlus Lab Test: ${lab.title}** (${lab.url})`);
      } else {
        lines.push(`- **NIH MedlinePlus Lab Test:** \`${labId}\``);
      }
    }
  }

  return lines.join('\n');
}

export function downloadJsonFile(filename: string, payload: unknown): void {
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8'
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
