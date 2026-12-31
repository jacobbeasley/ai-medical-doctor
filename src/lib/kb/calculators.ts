import type { CalculatorId, CalculatorResult } from '../types/medical';

const CALC_DISCLAIMER =
  'Educational clinical decision-support score only — does not diagnose disease or replace in-person clinician evaluation.';

export interface CalculatorMeta {
  id: CalculatorId;
  name: string;
  shortName: string;
  category: string;
  purpose: string;
  relatedArticleId: string;
}

export const CALCULATOR_LIST: CalculatorMeta[] = [
  {
    id: 'centor',
    name: 'Modified Centor (McIsaac) Score',
    shortName: 'Centor (Strep)',
    category: 'HEENT / Infectious',
    purpose: 'Estimates probability of Group A Strep pharyngitis to guide rapid strep testing.',
    relatedArticleId: 'acute-pharyngitis'
  },
  {
    id: 'crb65',
    name: 'CRB-65 Pneumonia Severity Score',
    shortName: 'CRB-65 (Pneumonia)',
    category: 'Respiratory',
    purpose: 'Outpatient severity screen for suspected community-acquired pneumonia (no lab values needed).',
    relatedArticleId: 'community-acquired-pneumonia'
  },
  {
    id: 'wells_dvt',
    name: 'Wells Criteria for DVT',
    shortName: 'Wells DVT',
    category: 'Vascular',
    purpose: 'Stratifies clinical likelihood of lower-extremity deep vein thrombosis.',
    relatedArticleId: 'deep-vein-thrombosis'
  },
  {
    id: 'wells_pe',
    name: 'Wells Criteria for Pulmonary Embolism',
    shortName: 'Wells PE',
    category: 'Cardiopulmonary',
    purpose: 'Stratifies clinical probability of acute pulmonary embolism.',
    relatedArticleId: 'pulmonary-embolism'
  },
  {
    id: 'perc',
    name: 'PERC Rule for Pulmonary Embolism',
    shortName: 'PERC Rule',
    category: 'Cardiopulmonary',
    purpose: 'Helps clinicians rule out PE ONLY when pre-test probability is already low (all 8 criteria must be negative).',
    relatedArticleId: 'pulmonary-embolism'
  },
  {
    id: 'qsofa',
    name: 'qSOFA (Quick SOFA) Sepsis Screen',
    shortName: 'qSOFA (Sepsis)',
    category: 'Emergency / Systemic',
    purpose: 'Bedside screen identifying high mortality risk in patients with suspected infection.',
    relatedArticleId: 'sepsis'
  },
  {
    id: 'befast',
    name: 'BE-FAST Acute Stroke Screen',
    shortName: 'BE-FAST (Stroke)',
    category: 'Neurological Emergency',
    purpose: 'Rapid checklist for acute stroke warning signs requiring immediate 911 activation.',
    relatedArticleId: 'stroke-tia'
  },
  {
    id: 'vitals_check',
    name: 'Age-Adjusted Vital Signs & MAP Checker',
    shortName: 'Vitals & MAP',
    category: 'General Assessment',
    purpose: 'Evaluates Temperature, Heart Rate, Blood Pressure (plus MAP), Respiratory Rate, and SpO2 against age-adjusted ranges.',
    relatedArticleId: 'fever-evaluation'
  },
  {
    id: 'dehydration',
    name: 'Clinical Dehydration Severity Estimator',
    shortName: 'Dehydration Score',
    category: 'GI & Fluid Balance',
    purpose: 'Grades dehydration severity (mild, moderate, severe) to distinguish oral rehydration vs. urgent IV fluids.',
    relatedArticleId: 'dehydration-rehydration'
  },
  {
    id: 'alvarado',
    name: 'Alvarado Appendicitis Score',
    shortName: 'Alvarado (Appendicitis)',
    category: 'Gastrointestinal / Surgical',
    purpose: 'Stratifies clinical probability of acute appendicitis from symptoms, exam clues, and optional WBC labs.',
    relatedArticleId: 'acute-appendicitis'
  },
  {
    id: 'ottawa_ankle_knee',
    name: 'Ottawa Ankle & Knee Rules',
    shortName: 'Ottawa Ankle/Knee',
    category: 'Musculoskeletal',
    purpose: 'Validated clinical decision rule determining whether an X-ray is needed after acute ankle or knee injury.',
    relatedArticleId: 'ankle-joint-sprains'
  },
  {
    id: 'peds_vitals_fever',
    name: 'Pediatric Age-Stratified Vitals & Fever Classifier',
    shortName: 'Pediatric Vitals & Fever',
    category: 'Pediatrics',
    purpose: 'Evaluates infant and child temperature, heart rate, respiratory rate, and SpO2 across exact pediatric age bands.',
    relatedArticleId: 'fever-evaluation'
  }
];

function bool(val: unknown): boolean {
  return val === true || val === 'true' || val === 1;
}

function num(val: unknown): number | undefined {
  if (typeof val === 'number' && !Number.isNaN(val)) return val;
  if (typeof val === 'string' && val.trim() !== '') {
    const parsed = Number(val);
    if (!Number.isNaN(parsed)) return parsed;
  }
  return undefined;
}

export function runClinicalCalculator(
  calculator: CalculatorId,
  params: Record<string, unknown>
): CalculatorResult {
  const timestamp = new Date().toISOString();

  switch (calculator) {
    case 'centor': {
      let score = 0;
      const breakdown: string[] = [];
      if (bool(params.fever_over_38c ?? params.fever)) {
        score += 1;
        breakdown.push('+1 Temperature > 38°C (100.4°F)');
      }
      if (bool(params.absence_of_cough ?? params.no_cough)) {
        score += 1;
        breakdown.push('+1 Absence of cough');
      }
      if (bool(params.anterior_cervical_adenopathy ?? params.swollen_tender_nodes)) {
        score += 1;
        breakdown.push('+1 Tender, swollen anterior cervical lymph nodes');
      }
      if (bool(params.tonsillar_swelling_or_exudate ?? params.tonsillar_exudates)) {
        score += 1;
        breakdown.push('+1 Tonsillar swelling or exudates');
      }
      const age = num(params.age_years ?? params.age);
      if (age !== undefined) {
        if (age >= 3 && age <= 14) {
          score += 1;
          breakdown.push(`+1 Age ${age} (3–14 years)`);
        } else if (age >= 45) {
          score -= 1;
          breakdown.push(`-1 Age ${age} (>= 45 years)`);
        } else {
          breakdown.push(`0 Age ${age} (15–44 years)`);
        }
      }

      let riskLevel: CalculatorResult['riskLevel'] = 'low';
      let interpretation = '';
      let recommendedAction = '';
      if (score <= 1) {
        riskLevel = 'low';
        interpretation = `Score ${score}/5: Low Strep A likelihood (~1–10%).`;
        recommendedAction =
          'Rapid strep testing and antibiotics are generally not needed if airway red flags are absent; supportive home care is typical (Tier 4–5).';
      } else if (score <= 3) {
        riskLevel = 'moderate';
        interpretation = `Score ${score}/5: Moderate-to-elevated Strep A likelihood (~11–35%).`;
        recommendedAction =
          'Prompt same-day clinician evaluation for a rapid antigen strep test is recommended before any antibiotic decision (Tier 3).';
      } else {
        riskLevel = 'high';
        interpretation = `Score ${score}/5: High Strep A likelihood (~51–53%).`;
        recommendedAction =
          'Same-day clinician evaluation and rapid strep testing strongly advised (Tier 3); check for airway/peritonsillar abscess red flags immediately.';
      }

      return {
        calculator,
        name: 'Modified Centor (McIsaac) Score',
        score,
        maxScore: 5,
        riskLevel,
        interpretation,
        recommendedAction,
        breakdown: breakdown.length ? breakdown : ['No positive criteria selected (0 pts)'],
        disclaimer: CALC_DISCLAIMER,
        timestamp
      };
    }

    case 'crb65': {
      let score = 0;
      const breakdown: string[] = [];
      if (bool(params.confusion)) {
        score += 1;
        breakdown.push('+1 New confusion / disorientation');
      }
      const rr = num(params.respiratory_rate ?? params.rr);
      if (bool(params.rr_ge_30) || (rr !== undefined && rr >= 30)) {
        score += 1;
        breakdown.push(`+1 Respiratory rate >= 30/min${rr !== undefined ? ` (${rr}/min)` : ''}`);
      }
      const sbp = num(params.sbp);
      const dbp = num(params.dbp);
      if (
        bool(params.low_bp) ||
        (sbp !== undefined && sbp < 90) ||
        (dbp !== undefined && dbp <= 60)
      ) {
        score += 1;
        breakdown.push('+1 Blood pressure < 90 systolic or <= 60 diastolic');
      }
      const age = num(params.age_years ?? params.age);
      if (bool(params.age_ge_65) || (age !== undefined && age >= 65)) {
        score += 1;
        breakdown.push(`+1 Age >= 65${age !== undefined ? ` (${age} yrs)` : ''}`);
      }

      let riskLevel: CalculatorResult['riskLevel'] = 'low';
      let interpretation = '';
      let recommendedAction = '';
      if (score === 0) {
        riskLevel = 'low';
        interpretation = 'CRB-65 = 0/4: Low mortality risk (~0.9%) if SpO2 and exam are reassuring.';
        recommendedAction = 'Outpatient same-day clinician evaluation (Tier 3) is typically appropriate if oxygen and breathing are comfortable.';
      } else if (score === 1 || score === 2) {
        riskLevel = score === 1 ? 'moderate' : 'high';
        interpretation = `CRB-65 = ${score}/4: Intermediate risk (~5–12% mortality in clinical cohorts).`;
        recommendedAction =
          score === 1
            ? 'Prompt same-day clinician or Emergency Department assessment recommended (Tier 2–3), especially if oxygen is low.'
            : 'Emergency Department evaluation strongly recommended for hospital assessment (Tier 2).';
      } else {
        riskLevel = 'critical';
        interpretation = `CRB-65 = ${score}/4: High severity pneumonia risk (~20–30%+ mortality).`;
        recommendedAction = 'Immediate Emergency Department / Call 911 escalation (Tier 1–2).';
      }

      return {
        calculator,
        name: 'CRB-65 Pneumonia Severity Score',
        score,
        maxScore: 4,
        riskLevel,
        interpretation,
        recommendedAction,
        breakdown: breakdown.length ? breakdown : ['0 criteria present'],
        disclaimer: CALC_DISCLAIMER,
        timestamp
      };
    }

    case 'wells_dvt': {
      let score = 0;
      const breakdown: string[] = [];
      const add = (cond: unknown, pts: number, label: string) => {
        if (bool(cond)) {
          score += pts;
          breakdown.push(`${pts > 0 ? '+' : ''}${pts} ${label}`);
        }
      };
      add(params.active_cancer, 1, 'Active cancer (treatment within 6 months or palliative)');
      add(params.paralysis_or_cast, 1, 'Paralysis, paresis, or recent leg cast/immobilization');
      add(params.bedridden_or_surgery, 1, 'Bedridden > 3 days or major surgery within 12 weeks');
      add(params.deep_vein_tenderness, 1, 'Localized tenderness along deep venous system');
      add(params.entire_leg_swollen, 1, 'Entire leg swollen');
      add(params.calf_swelling_gt_3cm, 1, 'Calf swelling > 3 cm larger than opposite leg');
      add(params.pitting_edema, 1, 'Pitting edema confined to symptomatic leg');
      add(params.collateral_superficial_veins, 1, 'Collateral non-varicose superficial veins');
      add(params.previous_dvt, 1, 'Previously documented DVT');
      add(params.alternative_diagnosis_likely, -2, 'Alternative diagnosis at least as likely as DVT');

      const riskLevel: CalculatorResult['riskLevel'] =
        score >= 3 ? 'high' : score >= 1 ? 'moderate' : 'low';
      const interpretation =
        score >= 2
          ? `Wells DVT = ${score}: DVT Likely (high clinical probability).`
          : `Wells DVT = ${score}: DVT Unlikely (lower clinical probability, though does not rule out DVT alone).`;
      const recommendedAction =
        score >= 2
          ? 'Prompt Emergency Department / same-day venous duplex ultrasound evaluation needed (Tier 2). Call 911 immediately if shortness of breath or chest pain develops.'
          : 'Same-day clinician evaluation for D-dimer / exam if unilateral leg symptoms persist (Tier 3); escalate immediately for any PE red flags.';

      return {
        calculator,
        name: 'Wells Criteria for DVT',
        score,
        maxScore: 9,
        riskLevel,
        interpretation,
        recommendedAction,
        breakdown: breakdown.length ? breakdown : ['0 criteria selected'],
        disclaimer: CALC_DISCLAIMER,
        timestamp
      };
    }

    case 'wells_pe': {
      let score = 0;
      const breakdown: string[] = [];
      const add = (cond: unknown, pts: number, label: string) => {
        if (bool(cond)) {
          score += pts;
          breakdown.push(`+${pts} ${label}`);
        }
      };
      add(params.dvt_signs, 3, 'Clinical signs and symptoms of DVT');
      add(params.pe_most_likely, 3, 'PE is #1 diagnosis or equally likely');
      const hr = num(params.hr);
      add(bool(params.hr_gt_100) || (hr !== undefined && hr > 100), 1.5, 'Heart rate > 100 bpm');
      add(params.immobilization_or_surgery, 1.5, 'Immobilization >= 3 days or surgery in past 4 weeks');
      add(params.previous_dvt_pe, 1.5, 'Previous objectively diagnosed DVT or PE');
      add(params.hemoptysis, 1, 'Coughing up blood (hemoptysis)');
      add(params.malignancy, 1, 'Active malignancy (treated within 6 months)');

      const riskLevel: CalculatorResult['riskLevel'] =
        score > 6 ? 'critical' : score > 4 ? 'high' : score >= 2 ? 'moderate' : 'low';
      const interpretation =
        score > 4
          ? `Wells PE = ${score}: PE Likely — high probability requiring urgent imaging (CTPA).`
          : `Wells PE = ${score}: PE Unlikely (<= 4), though clinical evaluation / D-dimer or PERC still required if PE suspected.`;
      const recommendedAction =
        score > 4
          ? 'Immediate Emergency Department evaluation (Call 911 if short of breath, chest pain, or dizzy) — Tier 1–2.'
          : 'Same-day ED evaluation if unexplained dyspnea or pleuritic chest pain is present (Tier 2).';

      return {
        calculator,
        name: 'Wells Criteria for Pulmonary Embolism',
        score,
        maxScore: 12.5,
        riskLevel,
        interpretation,
        recommendedAction,
        breakdown: breakdown.length ? breakdown : ['0 criteria selected'],
        disclaimer: CALC_DISCLAIMER,
        timestamp
      };
    }

    case 'perc': {
      const failed: string[] = [];
      const age = num(params.age_years ?? params.age);
      if (bool(params.age_ge_50) || (age !== undefined && age >= 50)) failed.push('Age >= 50');
      const hr = num(params.hr);
      if (bool(params.hr_ge_100) || (hr !== undefined && hr >= 100)) failed.push('Heart rate >= 100 bpm');
      const spo2 = num(params.spo2);
      if (bool(params.spo2_lt_95) || (spo2 !== undefined && spo2 < 95)) failed.push('SpO2 < 95% on room air');
      if (bool(params.unilateral_leg_swelling)) failed.push('Unilateral leg swelling');
      if (bool(params.hemoptysis)) failed.push('Hemoptysis (coughing blood)');
      if (bool(params.recent_surgery_or_trauma)) failed.push('Surgery or trauma requiring hospitalization in past 4 weeks');
      if (bool(params.prior_pe_or_dvt)) failed.push('Prior PE or DVT');
      if (bool(params.estrogen_use)) failed.push('Estrogen / hormone use');

      const positive = failed.length > 0;
      return {
        calculator,
        name: 'PERC Rule for Pulmonary Embolism',
        score: `${failed.length} / 8 positive`,
        maxScore: 8,
        riskLevel: positive ? 'high' : 'low',
        interpretation: positive
          ? `PERC Positive (${failed.length} criteria met): Cannot rule out PE clinically.`
          : 'PERC Negative (0/8 criteria): In genuinely low pre-test probability patients, PE probability is < 2%.',
        recommendedAction: positive
          ? 'Emergency Department assessment (D-dimer or CTPA per clinician) is advised — Tier 2 (Call 911 if distressed).'
          : 'Discuss with a clinician; PERC never overrides high clinical suspicion or severe symptoms.',
        breakdown: positive ? failed.map((f) => `Positive: ${f}`) : ['All 8 PERC criteria negative (0/8)'],
        disclaimer: CALC_DISCLAIMER,
        timestamp
      };
    }

    case 'qsofa': {
      let score = 0;
      const breakdown: string[] = [];
      const rr = num(params.respiratory_rate ?? params.rr);
      if (bool(params.rr_ge_22) || (rr !== undefined && rr >= 22)) {
        score += 1;
        breakdown.push(`+1 Respiratory rate >= 22/min${rr !== undefined ? ` (${rr}/min)` : ''}`);
      }
      if (bool(params.altered_mentation ?? params.confusion)) {
        score += 1;
        breakdown.push('+1 Altered mental status / confusion');
      }
      const sbp = num(params.sbp);
      if (bool(params.sbp_le_100) || (sbp !== undefined && sbp <= 100)) {
        score += 1;
        breakdown.push(`+1 Systolic BP <= 100 mmHg${sbp !== undefined ? ` (${sbp} mmHg)` : ''}`);
      }

      const riskLevel: CalculatorResult['riskLevel'] =
        score >= 2 ? 'critical' : score === 1 ? 'moderate' : 'low';
      return {
        calculator,
        name: 'qSOFA (Quick SOFA) Sepsis Screen',
        score,
        maxScore: 3,
        riskLevel,
        interpretation:
          score >= 2
            ? `qSOFA = ${score}/3: HIGH RISK for sepsis-related organ dysfunction.`
            : `qSOFA = ${score}/3: Below high-risk threshold (note: qSOFA 0–1 does NOT exclude early sepsis if clinical red flags exist).`,
        recommendedAction:
          score >= 2
            ? 'Immediate Emergency Department / Call 911 evaluation for suspected sepsis (Tier 1–2).'
            : 'Continue full clinical screening; escalate immediately if confusion, rigors, immunocompromise, or worsening symptoms occur.',
        breakdown: breakdown.length ? breakdown : ['0/3 qSOFA criteria met'],
        disclaimer: CALC_DISCLAIMER,
        timestamp
      };
    }

    case 'befast': {
      const positives: string[] = [];
      if (bool(params.balance)) positives.push('B — Sudden loss of balance, coordination, or walking');
      if (bool(params.eyes)) positives.push('E — Sudden vision loss or double vision');
      if (bool(params.face)) positives.push('F — Facial droop or uneven smile');
      if (bool(params.arm)) positives.push('A — Arm/leg weakness, numbness, or drift');
      if (bool(params.speech)) positives.push('S — Slurred, garbled, or confused speech');

      const positive = positives.length > 0;
      return {
        calculator,
        name: 'BE-FAST Acute Stroke Screen',
        score: `${positives.length} / 5 signs`,
        maxScore: 5,
        riskLevel: positive ? 'critical' : 'low',
        interpretation: positive
          ? `BE-FAST POSITIVE (${positives.length} warning sign${positives.length > 1 ? 's' : ''}): Suspected acute stroke emergency.`
          : 'BE-FAST Negative (0/5 signs reported): Still evaluate any severe headache, seizure, or atypical neurologic symptom.',
        recommendedAction: positive
          ? 'T — TIME TO CALL 911 IMMEDIATELY! Note exact time last known well; do NOT drive self or give food/water/aspirin.'
          : 'No classic BE-FAST signs reported; continue systematic triage and re-screen if any sudden neuro symptom starts.',
        breakdown: positive ? positives : ['All 5 BE-FAST signs negative'],
        disclaimer: CALC_DISCLAIMER,
        timestamp
      };
    }

    case 'vitals_check': {
      const age = num(params.age_years ?? params.age) ?? 30;
      const tempF = num(params.tempF ?? params.temp_f);
      const hr = num(params.hr);
      const sbp = num(params.sbp);
      const dbp = num(params.dbp);
      const rr = num(params.rr);
      const spo2 = num(params.spo2);

      const breakdown: string[] = [];
      let severity: 'low' | 'moderate' | 'high' | 'critical' = 'low';
      const bump = (lvl: 'moderate' | 'high' | 'critical') => {
        const rank = { low: 0, moderate: 1, high: 2, critical: 3 };
        if (rank[lvl] > rank[severity]) severity = lvl;
      };

      // Age-adjusted HR & RR normal ranges
      const hrRange: [number, number] =
        age < 1 ? [100, 160] : age < 5 ? [80, 130] : age < 12 ? [70, 115] : [60, 100];
      const rrRange: [number, number] =
        age < 1 ? [30, 55] : age < 5 ? [22, 34] : age < 12 ? [18, 25] : [12, 20];

      if (tempF !== undefined) {
        if (tempF >= 104.5 || tempF <= 95.5) {
          breakdown.push(`Temp ${tempF}°F — CRITICAL (hyperpyrexia or hypothermia)`);
          bump('critical');
        } else if (tempF >= 100.4) {
          breakdown.push(
            age < 0.25
              ? `Temp ${tempF}°F — CRITICAL FEVER in infant < 3 months (immediate ER)`
              : `Temp ${tempF}°F — Febrile (>= 100.4°F)`
          );
          bump(age < 0.25 ? 'critical' : 'moderate');
        } else {
          breakdown.push(`Temp ${tempF}°F — Normal range (97.0–100.3°F)`);
        }
      }

      if (hr !== undefined) {
        if (hr < hrRange[0] - 15 || hr > hrRange[1] + 40) {
          breakdown.push(`HR ${hr} bpm — CRITICAL outside age range (${hrRange[0]}–${hrRange[1]} bpm)`);
          bump('critical');
        } else if (hr < hrRange[0] || hr > hrRange[1]) {
          breakdown.push(`HR ${hr} bpm — Out of typical resting range (${hrRange[0]}–${hrRange[1]} bpm)`);
          bump('moderate');
        } else {
          breakdown.push(`HR ${hr} bpm — Normal for age (${hrRange[0]}–${hrRange[1]} bpm)`);
        }
      }

      if (sbp !== undefined && dbp !== undefined) {
        const map = Math.round((sbp + 2 * dbp) / 3);
        if (sbp <= 90 || map < 65) {
          breakdown.push(`BP ${sbp}/${dbp} mmHg (MAP ${map}) — CRITICAL hypotension`);
          bump('critical');
        } else if (sbp >= 180 || dbp >= 120) {
          breakdown.push(`BP ${sbp}/${dbp} mmHg (MAP ${map}) — SEVERE hypertension (>= 180/120)`);
          bump('high');
        } else if (sbp >= 140 || dbp >= 90) {
          breakdown.push(`BP ${sbp}/${dbp} mmHg (MAP ${map}) — Elevated / Stage 2 range`);
          bump('moderate');
        } else {
          breakdown.push(`BP ${sbp}/${dbp} mmHg (MAP ${map}) — Acceptable range`);
        }
      } else if (sbp !== undefined) {
        if (sbp <= 90) {
          breakdown.push(`SBP ${sbp} mmHg — CRITICAL hypotension`);
          bump('critical');
        } else if (sbp >= 180) {
          breakdown.push(`SBP ${sbp} mmHg — SEVERE hypertension`);
          bump('high');
        } else {
          breakdown.push(`SBP ${sbp} mmHg — Recorded`);
        }
      }

      if (rr !== undefined) {
        if (rr > rrRange[1] + 8 || rr < Math.max(8, rrRange[0] - 4)) {
          breakdown.push(`RR ${rr}/min — CRITICAL outside age range (${rrRange[0]}–${rrRange[1]}/min)`);
          bump('critical');
        } else if (rr > rrRange[1] || rr < rrRange[0]) {
          breakdown.push(`RR ${rr}/min — Abnormal for age (${rrRange[0]}–${rrRange[1]}/min)`);
          bump('moderate');
        } else {
          breakdown.push(`RR ${rr}/min — Normal for age (${rrRange[0]}–${rrRange[1]}/min)`);
        }
      }

      if (spo2 !== undefined) {
        if (spo2 < 90) {
          breakdown.push(`SpO2 ${spo2}% — CRITICAL hypoxemia (< 90%)`);
          bump('critical');
        } else if (spo2 < 92) {
          breakdown.push(`SpO2 ${spo2}% — HIGH-RISK low oxygen (< 92%)`);
          bump('high');
        } else if (spo2 < 95) {
          breakdown.push(`SpO2 ${spo2}% — Borderline low (92–94%)`);
          bump('moderate');
        } else {
          breakdown.push(`SpO2 ${spo2}% — Normal (>= 95%)`);
        }
      }

      const labelMap = {
        low: 'Within Expected Ranges',
        moderate: 'Mild–Moderate Abnormality',
        high: 'High-Risk Vital Finding',
        critical: 'Critical Vital Warning'
      };

      const actionMap = {
        low: 'Provided vitals fall within typical age-adjusted ranges; always interpret alongside symptoms.',
        moderate: 'Monitor closely and evaluate symptoms with a clinician if persistent or worsening (Tier 3–4).',
        high: 'Prompt Emergency Department / same-day medical evaluation recommended (Tier 2).',
        critical: 'Immediate Emergency Department / Call 911 escalation advised (Tier 1–2).'
      };

      return {
        calculator,
        name: 'Age-Adjusted Vital Signs & MAP Checker',
        score: labelMap[severity],
        riskLevel: severity,
        interpretation: `Evaluated for age ${age} yrs: ${labelMap[severity]}.`,
        recommendedAction: actionMap[severity],
        breakdown: breakdown.length ? breakdown : ['No vital signs provided'],
        disclaimer: CALC_DISCLAIMER,
        timestamp
      };
    }

    case 'dehydration': {
      let score = 0;
      const breakdown: string[] = [];
      const add = (cond: unknown, pts: number, label: string) => {
        if (bool(cond)) {
          score += pts;
          breakdown.push(`+${pts} ${label}`);
        }
      };
      add(params.dry_mouth, 1, 'Dry mouth / sticky tongue');
      add(params.dark_or_decreased_urine, 1, 'Dark concentrated urine or decreased wet diapers');
      add(params.dizziness_standing, 2, 'Dizziness / lightheadedness when standing');
      add(params.sunken_eyes_or_no_tears, 2, 'Sunken eyes or crying with few/no tears');
      add(params.no_urine_over_8_12h, 3, 'No urination for > 8–12 hours (or > 6–8h in young child)');
      add(params.unable_to_keep_fluids_down, 3, 'Unable to keep small sips of liquid down');
      add(params.lethargy_or_confusion, 4, 'Confusion, extreme drowsiness, or limpness');

      let riskLevel: CalculatorResult['riskLevel'] = 'low';
      let interpretation = '';
      let recommendedAction = '';
      if (score >= 6 || bool(params.lethargy_or_confusion)) {
        riskLevel = 'critical';
        interpretation = `Score ${score}/16: Severe Dehydration Risk.`;
        recommendedAction = 'Emergency Department evaluation immediately (Call 911 if confused/unresponsive) for IV fluids (Tier 1–2).';
      } else if (score >= 3) {
        riskLevel = 'high';
        interpretation = `Score ${score}/16: Moderate Dehydration Risk.`;
        recommendedAction = 'Begin tiny frequent sips of Oral Rehydration Solution (ORS); seek Urgent Care / ED today if not rapidly tolerating fluids (Tier 2–3).';
      } else {
        riskLevel = 'low';
        interpretation = `Score ${score}/16: Mild / Minimal Dehydration.`;
        recommendedAction = 'Oral Rehydration Solution (small frequent sips) at home with close urine-output monitoring (Tier 4–5).';
      }

      return {
        calculator,
        name: 'Clinical Dehydration Severity Estimator',
        score,
        maxScore: 16,
        riskLevel,
        interpretation,
        recommendedAction,
        breakdown: breakdown.length ? breakdown : ['0 dehydration signs reported'],
        disclaimer: CALC_DISCLAIMER,
        timestamp
      };
    }

    case 'alvarado': {
      let score = 0;
      const breakdown: string[] = [];
      const add = (cond: unknown, pts: number, label: string) => {
        if (bool(cond)) {
          score += pts;
          breakdown.push(`+${pts} ${label}`);
        }
      };
      add(params.migration_to_rlq, 1, 'Pain migrated to right lower quadrant (RLQ)');
      add(params.anorexia, 1, 'Anorexia (loss of appetite)');
      add(params.nausea_or_vomiting, 1, 'Nausea or vomiting');
      add(params.rlq_tenderness, 2, 'Right lower quadrant tenderness / pain on cough or bump');
      add(params.rebound_pain, 1, 'Rebound tenderness / sharp pain releasing pressure');
      add(params.elevated_temp_over_37_3c, 1, 'Elevated temperature (>= 99.1°F / 37.3°C)');
      const wbc = num(params.wbc_k_ul);
      if (bool(params.leukocytosis) || (wbc !== undefined && wbc > 10)) {
        score += 2;
        breakdown.push(`+2 Leukocytosis (WBC > 10 K/uL${wbc !== undefined ? `: ${wbc}` : ''})`);
      }
      add(params.left_shift_neutrophils, 1, 'Left shift (neutrophils > 75%)');

      let riskLevel: CalculatorResult['riskLevel'] = 'low';
      let interpretation = '';
      let recommendedAction = '';
      if (score >= 7) {
        riskLevel = 'critical';
        interpretation = `Alvarado Score ${score}/10: High probability of acute appendicitis.`;
        recommendedAction = 'Go immediately to the Emergency Department (Tier 2) for urgent imaging and surgical evaluation; avoid eating or drinking.';
      } else if (score >= 5) {
        riskLevel = 'high';
        interpretation = `Alvarado Score ${score}/10: Intermediate / Compatible with appendicitis (note: labs add up to 3 points if not yet drawn).`;
        recommendedAction = 'Prompt Emergency Department evaluation (Tier 2) is strongly advised for physical exam, labs, and ultrasound/CT.';
      } else {
        riskLevel = 'low';
        interpretation = `Alvarado Score ${score}/10: Lower probability, though early appendicitis can score low before labs.`;
        recommendedAction = 'Monitor closely and seek prompt ED evaluation if RLQ pain localizes/worsens, fever rises, or vomiting develops (Tier 3–4).';
      }

      return {
        calculator,
        name: 'Alvarado Appendicitis Score',
        score,
        maxScore: 10,
        riskLevel,
        interpretation,
        recommendedAction,
        breakdown: breakdown.length ? breakdown : ['0 Alvarado criteria selected'],
        disclaimer: CALC_DISCLAIMER,
        timestamp
      };
    }

    case 'ottawa_ankle_knee': {
      const joint = String(params.joint ?? 'ankle').toLowerCase() === 'knee' ? 'knee' : 'ankle';
      const positive: string[] = [];
      const hasAnyKey = (keys: string[]) => keys.some((k) => params[k] !== undefined);
      const anyTrue = (keys: string[]) => keys.some((k) => bool(params[k]));
      const anyExplicitFalse = (keys: string[]) =>
        keys.some((k) => params[k] === false || String(params[k] ?? '').toLowerCase() === 'false' || String(params[k] ?? '').toLowerCase() === 'no');

      const malleolarKeys = [
        'malleolar_bone_tenderness',
        'malleolus_tenderness',
        'lateral_malleolus_tenderness',
        'medial_malleolus_tenderness',
        'posterior_malleolus_tenderness',
        'posterior_edge_tenderness',
        'ankle_bone_tenderness',
        'bone_tenderness_malleolus',
        'bony_tenderness'
      ];
      const midfootKeys = [
        'midfoot_navicular_or_5th_mt_tenderness',
        'midfoot_tenderness',
        'navicular_tenderness',
        'fifth_metatarsal_tenderness',
        'base_5th_metatarsal_tenderness',
        '5th_metatarsal_tenderness',
        'midfoot_bone_tenderness'
      ];
      const unableWeightKeys = [
        'unable_to_bear_weight_4_steps',
        'unable_to_bear_weight',
        'inability_to_bear_weight',
        'inability_to_bear_weight_4_steps',
        'cannot_bear_weight',
        'cannot_walk_4_steps',
        'weight_bearing_inability',
        'no_weight_bearing'
      ];
      const ableWeightKeys = [
        'able_to_bear_weight',
        'able_to_bear_weight_4_steps',
        'can_bear_weight',
        'can_walk_4_steps',
        'weight_bearing'
      ];

      let recognizedKeys = 0;
      if (joint === 'ankle') {
        if (hasAnyKey(malleolarKeys)) recognizedKeys++;
        if (hasAnyKey(midfootKeys)) recognizedKeys++;
        if (hasAnyKey(unableWeightKeys) || hasAnyKey(ableWeightKeys)) recognizedKeys++;

        if (anyTrue(malleolarKeys)) {
          positive.push('Bone tenderness along posterior edge/tip of lateral or medial malleolus');
        }
        if (anyTrue(midfootKeys)) {
          positive.push('Bone tenderness at base of 5th metatarsal or navicular bone');
        }
        if (anyTrue(unableWeightKeys) || anyExplicitFalse(ableWeightKeys)) {
          positive.push('Unable to bear weight for 4 steps both immediately and now');
        }
      } else {
        const kneeKeys = [
          'age_years',
          'age',
          'isolated_patella_tenderness',
          'patella_tenderness',
          'fibular_head_tenderness',
          'unable_to_flex_knee_90',
          ...unableWeightKeys,
          ...ableWeightKeys
        ];
        if (hasAnyKey(kneeKeys)) recognizedKeys++;

        const age = num(params.age_years ?? params.age);
        if (age !== undefined && age >= 55) positive.push(`Age >= 55 years (${age} yrs)`);
        if (anyTrue(['isolated_patella_tenderness', 'patella_tenderness'])) {
          positive.push('Isolated tenderness of patella (kneecap)');
        }
        if (bool(params.fibular_head_tenderness)) positive.push('Tenderness at head of fibula');
        if (bool(params.unable_to_flex_knee_90)) positive.push('Unable to bend knee to 90 degrees');
        if (anyTrue(unableWeightKeys) || anyExplicitFalse(ableWeightKeys)) {
          positive.push('Unable to bear weight for 4 steps');
        }
      }

      const providedNonJointKeys = Object.keys(params).filter((k) => k !== 'joint');
      if (recognizedKeys === 0 && providedNonJointKeys.length > 0) {
        return {
          calculator,
          name: `Ottawa ${joint === 'knee' ? 'Knee' : 'Ankle'} Rules`,
          score: 'INCOMPLETE',
          riskLevel: 'moderate',
          interpretation: `Unrecognized parameter keys (${providedNonJointKeys.join(', ')}) — cannot declare Ottawa ${joint} negative.`,
          recommendedAction:
            joint === 'ankle'
              ? 'Re-run with exact keys: { joint: "ankle", malleolar_bone_tenderness, midfoot_navicular_or_5th_mt_tenderness, unable_to_bear_weight_4_steps }. If ANY bony tenderness or inability to walk 4 steps is present, recommend Urgent Care / X-ray (Tier 3).'
              : 'Re-run with exact keys: { joint: "knee", age_years, isolated_patella_tenderness, fibular_head_tenderness, unable_to_flex_knee_90, unable_to_bear_weight_4_steps }.',
          breakdown: ['No recognized Ottawa criterion fields were matched — do NOT assume fracture is ruled out.'],
          disclaimer: CALC_DISCLAIMER,
          timestamp
        };
      }

      const isPos = positive.length > 0;
      return {
        calculator,
        name: `Ottawa ${joint === 'knee' ? 'Knee' : 'Ankle'} Rules`,
        score: isPos ? `POSITIVE (${positive.length})` : 'NEGATIVE (0)',
        riskLevel: isPos ? 'moderate' : 'low',
        interpretation: isPos
          ? `Ottawa ${joint} criteria POSITIVE — clinically significant fracture cannot be ruled out without imaging.`
          : `Ottawa ${joint} criteria NEGATIVE — near-100% sensitivity for excluding clinically significant fracture.`,
        recommendedAction: isPos
          ? 'Prompt Urgent Care / X-ray evaluation today (Tier 3; go to ED if obvious deformity, numb/cold foot, or open wound).'
          : 'Supportive home care (RICE, gentle protected movement, OTC safety check — Tier 5); get checked if unable to improve in 5–7 days.',
        breakdown: isPos ? positive : [`All Ottawa ${joint} fracture criteria negative`],
        disclaimer: CALC_DISCLAIMER,
        timestamp
      };
    }

    case 'peds_vitals_fever': {
      const ageMonths = num(params.age_months) ?? (num(params.age_years ?? params.age) !== undefined ? num(params.age_years ?? params.age)! * 12 : 24);
      const tempF = num(params.tempF ?? params.temp_f ?? params.temperature);
      const hr = num(params.hr ?? params.heart_rate);
      const rr = num(params.rr ?? params.respiratory_rate);
      const spo2 = num(params.spo2 ?? params.oxygen_saturation);
      const retractionsOrStridor =
        bool(params.retractions_or_stridor_at_rest) ||
        bool(params.stridor_at_rest) ||
        bool(params.retractions);
      const lethargyOrPoorPerfusion =
        bool(params.lethargy_or_poor_perfusion) ||
        bool(params.lethargy) ||
        bool(params.poor_perfusion);

      // Pediatric age-stratified HR & RR normal ceilings (PALS / APLS)
      let bandLabel = 'Child (3–12 yrs)';
      let hrMax = 120;
      let rrMax = 28;
      if (ageMonths < 1) {
        bandLabel = 'Neonate (< 28 days)';
        hrMax = 180;
        rrMax = 60;
      } else if (ageMonths < 3) {
        bandLabel = 'Young Infant (1–3 months)';
        hrMax = 175;
        rrMax = 55;
      } else if (ageMonths < 12) {
        bandLabel = 'Infant (3–12 months)';
        hrMax = 160;
        rrMax = 50;
      } else if (ageMonths < 36) {
        bandLabel = 'Toddler (1–3 years)';
        hrMax = 140;
        rrMax = 40;
      }

      let severity: CalculatorResult['riskLevel'] = 'low';
      const rank = { low: 0, moderate: 1, high: 2, critical: 3 };
      const bump = (lvl: CalculatorResult['riskLevel']) => {
        if (rank[lvl] > rank[severity]) severity = lvl;
      };
      const breakdown: string[] = [`Age Band: ${bandLabel} (${ageMonths.toFixed(1)} mo)`];

      if (tempF !== undefined) {
        if (ageMonths < 3 && (tempF >= 100.4 || tempF <= 96.8)) {
          breakdown.push(`Temp ${tempF}°F in infant < 3 months — IMMEDIATE ED SEPSIS WORKUP!`);
          bump('critical');
        } else if (tempF >= 104) {
          breakdown.push(`Temp ${tempF}°F — High fever (>= 104°F)`);
          bump('high');
        } else if (tempF >= 100.4) {
          breakdown.push(`Temp ${tempF}°F — Febrile (>= 100.4°F)`);
          bump('moderate');
        } else {
          breakdown.push(`Temp ${tempF}°F — Afebrile`);
        }
      }
      if (hr !== undefined) {
        if (hr > hrMax + 20) {
          breakdown.push(`HR ${hr} bpm — Marked pediatric tachycardia (band ceiling ${hrMax})`);
          bump('high');
        } else if (hr > hrMax) {
          breakdown.push(`HR ${hr} bpm — Mildly elevated for age (band ceiling ${hrMax})`);
          bump('moderate');
        } else {
          breakdown.push(`HR ${hr} bpm — Within expected band (<= ${hrMax})`);
        }
      }
      if (rr !== undefined) {
        if (rr > rrMax + 10) {
          breakdown.push(`RR ${rr}/min — Severe tachypnea for age (band ceiling ${rrMax})`);
          bump('critical');
        } else if (rr > rrMax) {
          breakdown.push(`RR ${rr}/min — Elevated breathing rate for age (band ceiling ${rrMax})`);
          bump('high');
        } else {
          breakdown.push(`RR ${rr}/min — Within expected band (<= ${rrMax})`);
        }
      }
      if (spo2 !== undefined) {
        if (spo2 < 90) {
          breakdown.push(`SpO2 ${spo2}% — CRITICAL hypoxemia (< 90%)`);
          bump('critical');
        } else if (spo2 < 92) {
          breakdown.push(`SpO2 ${spo2}% — Low pediatric SpO2 (< 92%)`);
          bump('high');
        } else {
          breakdown.push(`SpO2 ${spo2}% — Normal`);
        }
      }
      if (retractionsOrStridor) {
        breakdown.push('Stridor at rest or chest-wall retractions present — AIRWAY/BREATHING RED FLAG');
        bump('critical');
      }
      if (lethargyOrPoorPerfusion) {
        breakdown.push('Lethargy, limpness, or mottled perfusion present — CRITICAL RED FLAG');
        bump('critical');
      }

      const actions = {
        low: 'Measured pediatric vitals fall within expected age limits; supportive home monitoring (Tier 5) is appropriate if the child is alert, comfortable, hydrated, and all red flags are absent.',
        moderate:
          'Mild fever or mildly elevated heart rate in a child >= 3 months with normal oxygen, normal breathing rate, and NO airway/perfusion red flags: supportive home comfort & hydration monitoring (Tier 5) is appropriate if playful and drinking well; contact Primary Care / Urgent Care (Tier 3–4) if fever persists > 3 days or symptoms worsen.',
        high: 'Prompt Emergency Department / urgent pediatric evaluation today (Tier 2).',
        critical: 'Immediate Pediatric Emergency Department or Call 911 right now (Tier 1–2).'
      };

      return {
        calculator,
        name: 'Pediatric Age-Stratified Vitals & Fever Classifier',
        score: severity.toUpperCase(),
        riskLevel: severity,
        interpretation: `${bandLabel}: ${severity.toUpperCase()} pediatric risk level.`,
        recommendedAction: actions[severity],
        breakdown,
        disclaimer: CALC_DISCLAIMER,
        timestamp
      };
    }
  }
}
