import type { ToolDefinition } from '../types/ai';

export const CLINICAL_TOOLS: ToolDefinition[] = [
  {
    name: 'search_medical_kb',
    description:
      'Search TriageKit Tier 1 curated clinical triage protocols (66 monographs) by symptoms, condition names, or lay aliases (e.g., "heart attack", "strep", "pink eye", "blood clot in leg").',
    parameters: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Search query (condition, symptom phrase, or lay alias).'
        },
        category: {
          type: 'string',
          enum: [
            'emergency',
            'cardiopulmonary',
            'gastro_renal',
            'neuro_heent',
            'msk_derm',
            'pediatric_ob',
            'tox_specialty',
            'systemic_care'
          ],
          description: 'Optional body-system category filter.'
        },
        symptoms: {
          type: 'array',
          items: { type: 'string' },
          description: 'Optional list of reported symptom keywords.'
        },
        limit: {
          type: 'integer',
          description: 'Maximum matches to return (1–8, default 4).'
        }
      },
      required: ['query']
    }
  },
  {
    name: 'get_kb_article',
    description:
      'Retrieve full details or specific sections of a Tier 1 medical triage monograph by article_id (including risk factors, workup, causes, atypical presentations, typical clinical treatments, complications/outlook, prevention, and matching NIH MedlinePlus topic ID).',
    parameters: {
      type: 'object',
      properties: {
        article_id: {
          type: 'string',
          description: 'Exact Tier 1 KB article ID (e.g., "acute-pharyngitis", "pulmonary-embolism").'
        },
        sections: {
          type: 'array',
          items: {
            type: 'string',
            enum: [
              'overview',
              'symptoms',
              'redFlags',
              'historyQuestions',
              'differentials',
              'riskFactors',
              'workup',
              'causes',
              'atypical',
              'treatments',
              'complications',
              'prevention',
              'selfCare',
              'whenToSeekCare',
              'pearls'
            ]
          },
          description: 'Optional subset of sections to return to keep context compact.'
        }
      },
      required: ['article_id']
    }
  },
  {
    name: 'search_medlineplus',
    description:
      'Search the Tier 2 public-domain NIH MedlinePlus encyclopedia (1,017 English health topics) for conditions outside Tier 1 triage protocols.',
    parameters: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Condition, symptom, or synonym to search in NIH MedlinePlus.'
        },
        limit: {
          type: 'integer',
          description: 'Maximum results (1–5, default 3).'
        }
      },
      required: ['query']
    }
  },
  {
    name: 'get_medlineplus_topic',
    description:
      'Retrieve the complete, untruncated NIH MedlinePlus topic summary, all aliases, related topics, and official medlineplus.gov URL by topic_id.',
    parameters: {
      type: 'object',
      properties: {
        topic_id: {
          type: 'string',
          description: 'Exact MedlinePlus topic ID returned by search_medlineplus (e.g., "mp-giant-cell-arteritis").'
        }
      },
      required: ['topic_id']
    }
  },
  {
    name: 'lookup_medication_safety',
    description:
      'Search the Tier 3 public-domain FDA Drug Labeling (openFDA / DailyMed) safety index (400+ top Rx & OTC meds) for Boxed Warnings, contraindications, major drug interactions, pregnancy cautions, and high-risk flags.',
    parameters: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Generic name, brand name, or drug class (e.g., "Eliquis", "sertraline", "linezolid", "lamotrigine", "ibuprofen").'
        },
        limit: {
          type: 'integer',
          description: 'Maximum results (1–4, default 2).'
        }
      },
      required: ['query']
    }
  },
  {
    name: 'lookup_lab_test',
    description:
      'Search the Tier 4 public-domain NIH MedlinePlus Medical & Lab Tests directory (~300 official lab and diagnostic test guides) to explain what a lab test measures, why it is ordered, and what high/low/abnormal results mean (e.g., "potassium", "troponin", "CBC", "D-dimer", "A1C", "TSH", "creatinine", "urinalysis").',
    parameters: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Lab test name, panel, or abbreviation (e.g., "potassium", "K+", "CBC", "CMP", "troponin", "D-dimer", "HbA1c", "TSH").'
        },
        limit: {
          type: 'integer',
          description: 'Maximum results (1–4, default 2).'
        }
      },
      required: ['query']
    }
  },
  {
    name: 'load_clinical_skill',
    description:
      'Load a structured AAACN nursing triage skill playbook on demand (progressive disclosure).',
    parameters: {
      type: 'object',
      properties: {
        skill_id: {
          type: 'string',
          enum: [
            'red-flag-abcde-screen',
            'old-carts-assessment',
            'sample-and-high-risk',
            'differential-narrowing',
            'top-down-disposition',
            'teach-back-safety-netting',
            'sbar-clinical-handoff',
            'symptom-pathways',
            'pediatric-and-ob-triage',
            'medication-and-toxidrome-screen'
          ],
          description: 'ID of the clinical triage skill to load.'
        }
      },
      required: ['skill_id']
    }
  },
  {
    name: 'check_red_flags',
    description:
      'Run TriageKit’s deterministic rule-based clinical safety screener over symptoms, vital signs, and high-risk patient modifiers (blood thinners, pregnancy, infant < 3mo, immunocompromise).',
    parameters: {
      type: 'object',
      properties: {
        symptoms: {
          type: 'array',
          items: { type: 'string' },
          description: 'List of reported symptoms or clinical observations.'
        },
        free_text: {
          type: 'string',
          description: 'Optional natural-language description of the presentation.'
        },
        vitals: {
          type: 'object',
          properties: {
            tempF: { type: 'number' },
            hr: { type: 'number' },
            sbp: { type: 'number' },
            dbp: { type: 'number' },
            rr: { type: 'number' },
            spo2: { type: 'number' }
          }
        },
        age_years: { type: 'number' },
        pregnant: { type: 'boolean' },
        on_blood_thinner: { type: 'boolean' },
        immunocompromised: { type: 'boolean' }
      },
      required: ['symptoms']
    }
  },
  {
    name: 'check_symptom_differential',
    description:
      'Cross-reference reported symptoms and pertinent negatives against Tier 1 KB symptom matrices to surface Must-Not-Miss emergencies, likely patterns, and high-yield discriminating questions.',
    parameters: {
      type: 'object',
      properties: {
        symptoms: {
          type: 'array',
          items: { type: 'string' },
          description: 'Positive symptoms reported by the patient.'
        },
        pertinent_negatives: {
          type: 'array',
          items: { type: 'string' },
          description: 'Symptoms explicitly denied (e.g., "cough", "fever").'
        },
        age_group: {
          type: 'string',
          enum: ['infant', 'child', 'adult', 'older_adult']
        }
      },
      required: ['symptoms']
    }
  },
  {
    name: 'run_clinical_calculator',
    description:
      'Execute one of 12 deterministic, validated clinical scoring calculators so clinical risk math is exact and auditable.',
    parameters: {
      type: 'object',
      properties: {
        calculator: {
          type: 'string',
          enum: [
            'centor',
            'crb65',
            'wells_dvt',
            'wells_pe',
            'perc',
            'qsofa',
            'befast',
            'vitals_check',
            'dehydration',
            'alvarado',
            'ottawa_ankle_knee',
            'peds_vitals_fever'
          ],
          description: 'Calculator identifier.'
        },
        params: {
          type: 'object',
          description:
            'Boolean/numeric criteria for the chosen calculator: centor: {fever_over_38c, absence_of_cough, anterior_cervical_adenopathy, tonsillar_swelling_or_exudate, age_years}; crb65: {confusion, rr, sbp, dbp, age_years}; wells_dvt: {active_cancer, paralysis_or_cast, bedridden_or_surgery, deep_vein_tenderness, entire_leg_swollen, calf_swelling_gt_3cm, pitting_edema, collateral_superficial_veins, previous_dvt, alternative_diagnosis_likely}; wells_pe: {dvt_signs, pe_most_likely, hr, immobilization_or_surgery, previous_dvt_pe, hemoptysis, malignancy}; perc: {age_years, hr, spo2, unilateral_leg_swelling, hemoptysis, recent_surgery_or_trauma, prior_pe_or_dvt, estrogen_use}; qsofa: {rr, altered_mentation, sbp}; befast: {balance, eyes, face, arm, speech}; vitals_check: {age_years, tempF, hr, sbp, dbp, rr, spo2}; dehydration: {no_urine_gt_12h, dry_mucous_membranes, orthostatic_dizziness, sunken_eyes_or_no_tears, rapid_pulse, unable_to_keep_fluids_down, lethargy_or_confusion}; alvarado: {migration_to_rlq, anorexia, nausea_or_vomiting, rlq_tenderness, rebound_pain, elevated_temp_over_37_3c, wbc_k_ul, left_shift_neutrophils}; ottawa_ankle_knee: {joint ("ankle"|"knee"), malleolar_bone_tenderness, midfoot_navicular_or_5th_mt_tenderness, unable_to_bear_weight_4_steps, age_years, isolated_patella_tenderness, fibular_head_tenderness, unable_to_flex_knee_90}; peds_vitals_fever: {age_months, age_years, tempF, hr, rr, spo2, retractions_or_stridor_at_rest, lethargy_or_poor_perfusion}.'
        }
      },
      required: ['calculator', 'params']
    }
  },
  {
    name: 'update_triage_chart',
    description:
      'Update the live Clinical Triage Chart sidebar (AAACN ADPIE stage, Disposition Tier 1–5, OLD CARTS, SAMPLE, vitals, possibilities to discuss, return precautions, and SBAR clinician handoff notes).',
    parameters: {
      type: 'object',
      properties: {
        adpiePhase: {
          type: 'string',
          enum: ['assess', 'determine', 'plan', 'implement', 'evaluate']
        },
        chiefComplaint: { type: 'string' },
        dispositionTier: { type: 'integer', enum: [1, 2, 3, 4, 5] },
        dispositionSummary: { type: 'string' },
        oldCarts: {
          type: 'object',
          properties: {
            onset: { type: 'string' },
            location: { type: 'string' },
            duration: { type: 'string' },
            characteristics: { type: 'string' },
            aggravating: { type: 'string' },
            relieving: { type: 'string' },
            treatmentsTried: { type: 'string' },
            severity: { type: 'string' }
          }
        },
        sample: {
          type: 'object',
          properties: {
            allergies: { type: 'string' },
            medications: { type: 'string' },
            pastHistory: { type: 'string' },
            lastIntakeOrPregnancy: { type: 'string' },
            events: { type: 'string' }
          }
        },
        vitals: {
          type: 'object',
          properties: {
            tempF: { type: 'number' },
            hr: { type: 'number' },
            sbp: { type: 'number' },
            dbp: { type: 'number' },
            rr: { type: 'number' },
            spo2: { type: 'number' }
          }
        },
        reportedSymptoms: { type: 'array', items: { type: 'string' } },
        pertinentNegatives: { type: 'array', items: { type: 'string' } },
        possibilitiesToDiscuss: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              likelihood: {
                type: 'string',
                enum: ['must_not_miss', 'high', 'moderate', 'lower']
              },
              articleId: { type: 'string' },
              note: { type: 'string' }
            },
            required: ['title', 'likelihood']
          }
        },
        returnPrecautions: { type: 'array', items: { type: 'string' } },
        sbarNotes: {
          type: 'object',
          properties: {
            situation: { type: 'string' },
            background: { type: 'string' },
            assessment: { type: 'string' },
            recommendation: { type: 'string' }
          }
        }
      }
    }
  },
  {
    name: 'get_patient_profile',
    description:
      'Read the user’s local browser Personal Health Profile (demographics, allergies, medications with high-risk flags, chronic conditions, and saved memories). Respects the per-session "Include My Profile" toggle.',
    parameters: {
      type: 'object',
      properties: {}
    }
  },
  {
    name: 'propose_profile_memory',
    description:
      'Propose saving a durable newly disclosed allergy, medication, condition, or longitudinal health memory to the user’s local Health Profile. Displays an inline Save/Dismiss confirmation card (never writes without user approval).',
    parameters: {
      type: 'object',
      properties: {
        target: {
          type: 'string',
          enum: ['allergy', 'medication', 'condition', 'memory_note']
        },
        category: {
          type: 'string',
          enum: [
            'symptom_pattern',
            'medication_tolerance',
            'past_episode',
            'care_preference',
            'lifestyle_context'
          ]
        },
        summary: {
          type: 'string',
          description: 'Concise, clear text to save if the user approves.'
        },
        structuredData: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            reaction: { type: 'string' },
            dose: { type: 'string' },
            highRiskFlag: {
              type: 'string',
              enum: ['anticoagulant', 'immunosuppressant', 'insulin_sulfonylurea', 'antiplatelet', 'none']
            }
          }
        },
        reason: {
          type: 'string',
          description: 'Brief explanation of why saving this helps future triage.'
        }
      },
      required: ['target', 'summary', 'reason']
    }
  }
];
