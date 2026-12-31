import type { RedFlagAlert, VitalSigns } from '../../types/medical';

export interface VitalScreenContext {
  vitals: VitalSigns;
  text: string;
  ageYears: number | null;
  pregnant: boolean;
  source: 'deterministic_prescreen' | 'ai_tool';
}

export interface VitalScreenOutput {
  criticalAlerts: RedFlagAlert[];
  urgentFlags: RedFlagAlert[];
  vitalAbnormalities: string[];
}

/**
 * Deterministic WHO IITT / vital-sign danger thresholds (SpO2, BP, HR, RR, Temp).
 */
export function evaluateVitalRedFlags(ctx: VitalScreenContext): VitalScreenOutput {
  const { vitals, text, ageYears, pregnant, source } = ctx;
  const criticalAlerts: RedFlagAlert[] = [];
  const urgentFlags: RedFlagAlert[] = [];
  const vitalAbnormalities: string[] = [];

  if (vitals.spo2 !== undefined) {
    if (vitals.spo2 < 90) {
      vitalAbnormalities.push(`Critical hypoxia: SpO2 ${vitals.spo2}% (< 90%)`);
      criticalAlerts.push({
        ruleId: 'vital-spo2-critical',
        title: `Critically Low Oxygen Saturation (SpO2 ${vitals.spo2}%)`,
        tier: 1,
        reason: 'Pulse oximetry < 90% indicates severe hypoxemia requiring emergency oxygen.',
        immediateAction: 'Call 911 immediately.',
        kbArticleId: 'community-acquired-pneumonia',
        source
      });
    } else if (vitals.spo2 < 92) {
      vitalAbnormalities.push(`Low oxygen saturation: SpO2 ${vitals.spo2}% (< 92%)`);
      criticalAlerts.push({
        ruleId: 'vital-spo2-low',
        title: `Low Oxygen Saturation (SpO2 ${vitals.spo2}%)`,
        tier: 2,
        reason: 'SpO2 < 92% warrants immediate Emergency Department evaluation.',
        immediateAction: 'Go to the Emergency Department immediately (or call 911 if short of breath).',
        kbArticleId: 'community-acquired-pneumonia',
        source
      });
    }
  }

  if (vitals.sbp !== undefined) {
    if (vitals.sbp <= 90) {
      vitalAbnormalities.push(`Hypotension: SBP ${vitals.sbp} mmHg (<= 90)`);
      criticalAlerts.push({
        ruleId: 'vital-hypotension',
        title: `Dangerously Low Blood Pressure (Systolic ${vitals.sbp} mmHg)`,
        tier: 1,
        reason: 'Systolic blood pressure <= 90 mmHg signals possible shock, sepsis, or internal bleeding.',
        immediateAction:
          'Call 911 immediately if dizzy, weak, or unwell; lie flat with legs slightly elevated.',
        kbArticleId: 'sepsis',
        source
      });
    } else if (vitals.sbp >= 180 || (vitals.dbp !== undefined && vitals.dbp >= 120)) {
      const bpStr = `${vitals.sbp}/${vitals.dbp ?? '?'} mmHg`;
      vitalAbnormalities.push(`Severe hypertension: ${bpStr} (>= 180/120)`);
      const hasEndOrgan = /\b(chest|breath|headache|vision|weak|numb|slurred|confus|back\s+pain|pregnant)\b/i.test(
        text
      );
      if (hasEndOrgan || pregnant) {
        criticalAlerts.push({
          ruleId: 'vital-htn-emergency',
          title: `Hypertensive Emergency (${bpStr} with Symptoms / Pregnancy)`,
          tier: 1,
          reason: 'Severe BP >= 180/120 with possible end-organ symptoms or pregnancy.',
          immediateAction: 'Call 911 immediately.',
          kbArticleId: 'hypertensive-crisis',
          source
        });
      } else {
        urgentFlags.push({
          ruleId: 'vital-htn-severe',
          title: `Severely Elevated Blood Pressure (${bpStr})`,
          tier: 3,
          reason: 'BP >= 180/120 without emergency symptoms still needs same-day clinician review.',
          immediateAction:
            'Rest quietly 5 minutes and recheck. If still >= 180/120 without symptoms, contact a clinician today; call 911 if chest pain, dyspnea, headache, or vision/neuro signs develop.',
          kbArticleId: 'hypertensive-crisis',
          source
        });
      }
    }
  }

  if (vitals.hr !== undefined && (ageYears === null || ageYears >= 12)) {
    if (vitals.hr >= 140) {
      vitalAbnormalities.push(`Severe tachycardia: HR ${vitals.hr} bpm (>= 140)`);
      criticalAlerts.push({
        ruleId: 'vital-tachycardia',
        title: `Severely Rapid Heart Rate (${vitals.hr} bpm)`,
        tier: 2,
        reason: 'Sustained adult resting HR >= 140 bpm requires prompt emergency rhythm evaluation.',
        immediateAction: 'Go to the Emergency Department now (call 911 if dizzy, fainting, or chest pain).',
        kbArticleId: 'palpitations-afib',
        source
      });
    } else if (vitals.hr <= 45) {
      vitalAbnormalities.push(`Severe bradycardia: HR ${vitals.hr} bpm (<= 45)`);
      urgentFlags.push({
        ruleId: 'vital-bradycardia',
        title: `Very Slow Heart Rate (${vitals.hr} bpm)`,
        tier: 2,
        reason: 'HR <= 45 bpm can cause inadequate perfusion if symptomatic.',
        immediateAction: 'Seek immediate ED evaluation if dizzy, weak, or fainting (call 911 if collapsing).',
        kbArticleId: 'palpitations-afib',
        source
      });
    }
  }

  if (vitals.rr !== undefined && (ageYears === null || ageYears >= 12)) {
    if (vitals.rr >= 28) {
      vitalAbnormalities.push(`Severe tachypnea: RR ${vitals.rr}/min (>= 28)`);
      criticalAlerts.push({
        ruleId: 'vital-tachypnea',
        title: `Rapid Breathing Rate (${vitals.rr} breaths/min)`,
        tier: 2,
        reason: 'Adult respiratory rate >= 28/min signals significant respiratory distress or sepsis.',
        immediateAction: 'Go to the Emergency Department immediately or call 911 if struggling to breathe.',
        kbArticleId: 'sepsis',
        source
      });
    } else if (vitals.rr >= 22) {
      vitalAbnormalities.push(`Elevated respiratory rate: RR ${vitals.rr}/min (qSOFA threshold >= 22)`);
    }
  }

  if (vitals.tempF !== undefined) {
    if (vitals.tempF >= 104.5) {
      vitalAbnormalities.push(`Hyperpyrexia: ${vitals.tempF}°F (>= 104.5°F)`);
      criticalAlerts.push({
        ruleId: 'vital-hyperpyrexia',
        title: `Dangerously High Temperature (${vitals.tempF}°F)`,
        tier: 2,
        reason: 'Temperature >= 104.5°F warrants urgent emergency evaluation (infection or heat stroke).',
        immediateAction: 'Go to the Emergency Department immediately (call 911 if confused or seizing).',
        kbArticleId: 'fever-evaluation',
        source
      });
    } else if (vitals.tempF <= 95.5) {
      vitalAbnormalities.push(`Hypothermia: ${vitals.tempF}°F (<= 95.5°F)`);
      criticalAlerts.push({
        ruleId: 'vital-hypothermia',
        title: `Abnormally Low Body Temperature (${vitals.tempF}°F)`,
        tier: 2,
        reason: 'Temperature <= 95.5°F can signal hypothermia or severe sepsis.',
        immediateAction: 'Seek immediate Emergency Department care.',
        kbArticleId: 'sepsis',
        source
      });
    }
  }

  return { criticalAlerts, urgentFlags, vitalAbnormalities };
}
