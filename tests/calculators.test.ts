import { describe, expect, it } from 'vitest';
import { runClinicalCalculator } from '../src/lib/kb/calculators';

describe('All 9 Deterministic Clinical Calculators', () => {
  it('Modified Centor (McIsaac) applies exact symptom and age boundaries', () => {
    const childHigh = runClinicalCalculator('centor', {
      fever_over_38c: true,
      absence_of_cough: true,
      anterior_cervical_adenopathy: true,
      tonsillar_swelling_or_exudate: true,
      age_years: 10
    });
    expect(childHigh.score).toBe(5);
    expect(childHigh.riskLevel).toBe('high');

    const olderLow = runClinicalCalculator('centor', {
      fever_over_38c: true,
      absence_of_cough: false,
      anterior_cervical_adenopathy: false,
      tonsillar_swelling_or_exudate: false,
      age_years: 52
    });
    expect(olderLow.score).toBe(0);
    expect(olderLow.riskLevel).toBe('low');
  });

  it('CRB-65 stratifies pneumonia severity accurately', () => {
    expect(runClinicalCalculator('crb65', { age_years: 35, rr: 18, sbp: 120, dbp: 76 }).score).toBe(0);
    const high = runClinicalCalculator('crb65', {
      confusion: true,
      rr: 32,
      sbp: 84,
      age_years: 74
    });
    expect(high.score).toBe(4);
    expect(high.riskLevel).toBe('critical');
  });

  it('Wells DVT includes -2 alternative diagnosis deduction', () => {
    const likely = runClinicalCalculator('wells_dvt', {
      deep_vein_tenderness: true,
      calf_swelling_gt_3cm: true,
      pitting_edema: true
    });
    expect(likely.score).toBe(3);
    expect(likely.riskLevel).toBe('high');

    const unlikely = runClinicalCalculator('wells_dvt', {
      deep_vein_tenderness: true,
      alternative_diagnosis_likely: true
    });
    expect(unlikely.score).toBe(-1);
    expect(unlikely.riskLevel).toBe('low');
  });

  it('Wells PE handles fractional 1.5-point criteria accurately', () => {
    const res = runClinicalCalculator('wells_pe', {
      dvt_signs: true,
      hr: 112,
      immobilization_or_surgery: true
    });
    expect(res.score).toBe(6);
    expect(res.riskLevel).toBe('high');
  });

  it('PERC requires 0/8 positive criteria to rule out PE', () => {
    const neg = runClinicalCalculator('perc', { age_years: 30, hr: 78, spo2: 99 });
    expect(neg.riskLevel).toBe('low');
    expect(neg.score).toBe('0 / 8 positive');

    const pos = runClinicalCalculator('perc', { age_years: 52, hr: 80, spo2: 99 });
    expect(pos.riskLevel).toBe('high');
    expect(pos.score).toBe('1 / 8 positive');
  });

  it('qSOFA flags >= 2 as critical sepsis risk', () => {
    const crit = runClinicalCalculator('qsofa', { rr: 24, sbp: 96, altered_mentation: false });
    expect(crit.score).toBe(2);
    expect(crit.riskLevel).toBe('critical');
  });

  it('BE-FAST triggers critical stroke alert on any single positive sign', () => {
    expect(runClinicalCalculator('befast', {}).riskLevel).toBe('low');
    const pos = runClinicalCalculator('befast', { face: true, speech: true });
    expect(pos.riskLevel).toBe('critical');
    expect(pos.score).toBe('2 / 5 signs');
  });

  it('Vitals Checker uses age-adjusted ranges and flags infant < 3mo fever & critical SpO2', () => {
    const normalAdult = runClinicalCalculator('vitals_check', {
      age_years: 32,
      tempF: 98.6,
      hr: 72,
      sbp: 118,
      dbp: 74,
      rr: 16,
      spo2: 99
    });
    expect(normalAdult.riskLevel).toBe('low');

    const febrileInfant = runClinicalCalculator('vitals_check', {
      age_years: 0.15,
      tempF: 100.8,
      hr: 140
    });
    expect(febrileInfant.riskLevel).toBe('critical');
  });

  it('Dehydration estimator grades mild, moderate, and severe accurately', () => {
    expect(runClinicalCalculator('dehydration', { dry_mouth: true }).riskLevel).toBe('low');
    expect(
      runClinicalCalculator('dehydration', {
        dry_mouth: true,
        dizziness_standing: true
      }).riskLevel
    ).toBe('high');
    expect(
      runClinicalCalculator('dehydration', { lethargy_or_confusion: true }).riskLevel
    ).toBe('critical');
  });

  it('Alvarado score stratifies appendicitis probability accurately', () => {
    const high = runClinicalCalculator('alvarado', {
      migration_to_rlq: true,
      anorexia: true,
      nausea_or_vomiting: true,
      rlq_tenderness: true,
      elevated_temp_over_37_3c: true,
      wbc_k_ul: 14.5
    });
    expect(high.score).toBe(8);
    expect(high.riskLevel).toBe('critical');

    const low = runClinicalCalculator('alvarado', { nausea_or_vomiting: true });
    expect(low.score).toBe(1);
    expect(low.riskLevel).toBe('low');
  });

  it('Ottawa Ankle & Knee Rules separate negative sprains from X-ray positive injuries', () => {
    const neg = runClinicalCalculator('ottawa_ankle_knee', { joint: 'ankle' });
    expect(neg.score).toBe('NEGATIVE (0)');
    expect(neg.riskLevel).toBe('low');

    const pos = runClinicalCalculator('ottawa_ankle_knee', {
      joint: 'ankle',
      malleolar_bone_tenderness: true,
      unable_to_bear_weight_4_steps: true
    });
    expect(pos.score).toBe('POSITIVE (2)');
    expect(pos.riskLevel).toBe('moderate');

    const kneePos = runClinicalCalculator('ottawa_ankle_knee', {
      joint: 'knee',
      age_years: 60,
      unable_to_flex_knee_90: true
    });
    expect(kneePos.score).toBe('POSITIVE (2)');

    // Resilient natural aliases catch Ottawa-positive ankles even if an LLM varies parameter names
    const aliasPos = runClinicalCalculator('ottawa_ankle_knee', {
      joint: 'ankle',
      lateral_malleolus_tenderness: true,
      inability_to_bear_weight: true
    });
    expect(aliasPos.score).toBe('POSITIVE (2)');

    // Unrecognized parameter keys NEVER return a false-negative clearance
    const unknownKeys = runClinicalCalculator('ottawa_ankle_knee', {
      joint: 'ankle',
      foo_bar_flag: true
    });
    expect(unknownKeys.score).toBe('INCOMPLETE');
    expect(unknownKeys.riskLevel).toBe('moderate');
  });

  it('Pediatric Vitals & Fever Classifier enforces infant < 3mo fever and stridor/retractions', () => {
    const infant = runClinicalCalculator('peds_vitals_fever', {
      age_months: 1.5,
      tempF: 100.6,
      hr: 150,
      rr: 44
    });
    expect(infant.riskLevel).toBe('critical');

    const croupDistress = runClinicalCalculator('peds_vitals_fever', {
      age_months: 24,
      tempF: 100.2,
      retractions_or_stridor_at_rest: true
    });
    expect(croupDistress.riskLevel).toBe('critical');

    const mildToddlerFever = runClinicalCalculator('peds_vitals_fever', {
      age_months: 24,
      tempF: 100.5,
      hr: 112,
      rr: 24,
      spo2: 99
    });
    expect(mildToddlerFever.riskLevel).toBe('moderate');
    expect(mildToddlerFever.recommendedAction).toContain('Tier 5');

    const healthyToddler = runClinicalCalculator('peds_vitals_fever', {
      age_months: 24,
      tempF: 98.8,
      hr: 110,
      rr: 24,
      spo2: 99
    });
    expect(healthyToddler.riskLevel).toBe('low');
  });
});
