import type { HealthProfile, RedFlagAlert, VitalSigns } from '../types/medical';
import { RED_FLAG_RULES } from './redFlags/clinicalRules';
import { stripNegatedClauses } from './redFlags/negation';
import { evaluateVitalRedFlags } from './redFlags/vitalsRules';

export { RED_FLAG_RULES, type RedFlagRule } from './redFlags/clinicalRules';
export { stripNegatedClauses } from './redFlags/negation';
export { evaluateVitalRedFlags } from './redFlags/vitalsRules';

export interface RedFlagCheckInput {
  freeText?: string;
  symptoms?: string[];
  vitals?: VitalSigns;
  ageYears?: number | null;
  pregnant?: boolean;
  onBloodThinner?: boolean;
  immunocompromised?: boolean;
  source?: 'deterministic_prescreen' | 'ai_tool';
}

export interface RedFlagEvaluation {
  highestTier: 1 | 2 | 3 | null;
  criticalAlerts: RedFlagAlert[];
  urgentFlags: RedFlagAlert[];
  vitalAbnormalities: string[];
}

export function evaluateRedFlags(input: RedFlagCheckInput): RedFlagEvaluation {
  const source = input.source ?? 'deterministic_prescreen';
  const vitals = input.vitals ?? {};
  const rawText = [input.freeText ?? '', ...(input.symptoms ?? [])].join(' ').trim();
  // Strip negated pertinent-negative phrases ("no fever", "no facial droop", "not thunderclap")
  // so routine denials never trigger false-positive Tier 1/2 emergency banners.
  const text = stripNegatedClauses(rawText);
  const ageYears = input.ageYears ?? null;
  const pregnant = Boolean(input.pregnant);
  const onBloodThinner = Boolean(input.onBloodThinner);
  const immunocompromised = Boolean(input.immunocompromised);

  // 1. Deterministic WHO IITT / vital-sign danger thresholds
  const { criticalAlerts, urgentFlags, vitalAbnormalities } = evaluateVitalRedFlags({
    vitals,
    text,
    ageYears,
    pregnant,
    source
  });

  // 2. Pattern-based clinical rules
  for (const rule of RED_FLAG_RULES) {
    const reason = rule.match({
      text,
      ageYears,
      pregnant,
      onBloodThinner,
      immunocompromised,
      vitals
    });
    if (reason) {
      const alert: RedFlagAlert = {
        ruleId: rule.id,
        title: rule.title,
        tier: rule.tier,
        reason,
        immediateAction: rule.immediateAction,
        kbArticleId: rule.kbArticleId,
        source
      };
      if (rule.tier <= 2) {
        criticalAlerts.push(alert);
      } else {
        urgentFlags.push(alert);
      }
    }
  }

  const all = [...criticalAlerts, ...urgentFlags];
  let highestTier: 1 | 2 | 3 | null = null;
  for (const a of all) {
    if (highestTier === null || a.tier < highestTier) {
      highestTier = a.tier;
    }
  }

  return {
    highestTier,
    criticalAlerts,
    urgentFlags,
    vitalAbnormalities
  };
}

export function extractProfileRiskFlags(profile: HealthProfile | null): {
  ageYears: number | null;
  pregnant: boolean;
  onBloodThinner: boolean;
  immunocompromised: boolean;
} {
  if (!profile) {
    return { ageYears: null, pregnant: false, onBloodThinner: false, immunocompromised: false };
  }
  const medText = profile.medications.map((m) => m.name.toLowerCase()).join(' ');
  const condText = profile.chronicConditions.join(' ').toLowerCase();

  const onBloodThinner =
    profile.medications.some(
      (m) => m.highRiskFlag === 'anticoagulant' || m.highRiskFlag === 'antiplatelet'
    ) ||
    /\b(warfarin|coumadin|apixaban|eliquis|rivaroxaban|xarelto|dabigatran|pradaxa|clopidogrel|plavix|heparin|lovenox)\b/.test(
      medText
    );

  const immunocompromised =
    profile.medications.some((m) => m.highRiskFlag === 'immunosuppressant') ||
    /\b(chemo|methotrexate|tacrolimus|cyclosporine|mycophenolate|rituximab|prednisone)\b/.test(
      medText
    ) ||
    /\b(immunocompromised|hiv|cancer|leukemia|lymphoma|transplant|asplenia|no spleen)\b/.test(
      condText
    );

  const pregnant =
    profile.pregnancyStatus === 'pregnant' || profile.pregnancyStatus === 'postpartum';

  return {
    ageYears: profile.ageYears,
    pregnant,
    onBloodThinner,
    immunocompromised
  };
}
