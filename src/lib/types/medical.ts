export type MedicalCategory =
  | 'emergency'
  | 'cardiopulmonary'
  | 'gastro_renal'
  | 'neuro_heent'
  | 'msk_derm'
  | 'pediatric_ob'
  | 'tox_specialty'
  | 'systemic_care';

export type DispositionTier = 1 | 2 | 3 | 4 | 5;

export type AdpiePhase = 'assess' | 'determine' | 'plan' | 'implement' | 'evaluate';

export interface DifferentialLink {
  articleId: string;
  label: string;
  distinguishingClue: string;
  mustNotMiss?: boolean;
}

export interface WhenToSeekCare {
  emergency911: string[];
  emergencyDeptNow: string[];
  urgentSameDay: string[];
  routinePrimaryCare: string[];
  /** Explicit criteria when Tier 5 supportive home care & monitoring is appropriate (red flags & visit triggers absent). */
  homeSelfCare?: string[];
}

export interface MedicalArticle {
  id: string;
  title: string;
  category: MedicalCategory;
  acuityRange: string;
  defaultMaxTier: DispositionTier;
  icd10Hint: string;
  aliases: string[];
  summary: string;
  primarySymptoms: string[];
  associatedSymptoms: string[];
  redFlags: string[];
  historyQuestions: string[];
  differentialDiagnoses: DifferentialLink[];
  riskFactors: string[];
  diagnosticWorkup: string[];
  /** Pathophysiology, underlying etiologies, and common triggers (NIH/CDC-grounded). */
  causes?: string[];
  /** Key atypical presentations by age, sex, pregnancy, diabetes, or immunocompromise. */
  atypicalPresentations?: string[];
  /** Evidence-based medical treatments clinicians commonly discuss/offer (educational, non-prescriptive). */
  clinicalTreatments?: string[];
  /** Potential complications if untreated and expected recovery timeline/outlook. */
  complicationsAndOutlook?: string[];
  /** Evidence-based prevention, vaccinations, and recurrence risk reduction. */
  prevention?: string[];
  /** Exact matching Tier 2 NIH MedlinePlus topic ID (e.g. "mp-heart-attack") for direct cross-linking. */
  medlinePlusId?: string;
  selfCareAndManagement: string[];
  contraindicationsAndCautions: string[];
  whenToSeekCare: WhenToSeekCare;
  clinicalPearls: string[];
  calculators?: CalculatorId[];
  references: string[];
  relatedIds: string[];
}

export interface MedlinePlusResource {
  title: string;
  url: string;
  organization?: string;
  category: string;
}

export interface MedlinePlusTopic {
  id: string;
  title: string;
  aliases: string[];
  groups: string[];
  summary: string;
  url: string;
  relatedTopics: string[];
  meshHeadings?: string[];
  primaryInstitute?: string;
  resources?: MedlinePlusResource[];
}

export interface MedlinePlusDataset {
  source: string;
  attribution: string;
  dateGenerated: string;
  count: number;
  topics: MedlinePlusTopic[];
}

export interface LabTestEntry {
  id: string;
  title: string;
  aliases: string[];
  whatIsIt: string;
  usedFor: string;
  whyNeeded: string;
  whatResultsMean: string;
  preparation?: string;
  extraNotes?: string;
  relatedTopics?: string[];
  url: string;
}

export interface LabTestsDataset {
  source: string;
  attribution: string;
  dateGenerated: string;
  count: number;
  tests: LabTestEntry[];
}

export interface DrugSafetyEntry {
  id: string;
  genericName: string;
  fullGenericName: string;
  brandNames: string[];
  aliases: string[];
  category: string;
  pharmClass: string[];
  highRiskFlag: HighRiskMedFlag;
  boxedWarning: string;
  contraindications: string;
  drugInteractions: string;
  warnings: string;
  pregnancyCaution: string;
  adverseReactions: string;
  indications: string;
  dailymedUrl: string;
}

export interface DrugSafetyDataset {
  source: string;
  attribution: string;
  dateGenerated: string;
  count: number;
  drugs: DrugSafetyEntry[];
}

export type SkillId =
  | 'red-flag-abcde-screen'
  | 'old-carts-assessment'
  | 'sample-and-high-risk'
  | 'differential-narrowing'
  | 'top-down-disposition'
  | 'teach-back-safety-netting'
  | 'sbar-clinical-handoff'
  | 'symptom-pathways'
  | 'pediatric-and-ob-triage'
  | 'medication-and-toxidrome-screen';

export interface ClinicalSkill {
  id: SkillId;
  title: string;
  phase: AdpiePhase;
  standardRef: string;
  whenToLoad: string;
  summary: string;
  checklist: string[];
  keyQuestions: string[];
  pitfallsToAvoid: string[];
  exitCriteria: string;
}

export type CalculatorId =
  | 'centor'
  | 'crb65'
  | 'wells_dvt'
  | 'wells_pe'
  | 'perc'
  | 'qsofa'
  | 'befast'
  | 'vitals_check'
  | 'dehydration'
  | 'alvarado'
  | 'ottawa_ankle_knee'
  | 'peds_vitals_fever';

export interface CalculatorResult {
  calculator: CalculatorId;
  name: string;
  score: number | string;
  maxScore?: number;
  riskLevel: 'low' | 'moderate' | 'high' | 'critical';
  interpretation: string;
  recommendedAction: string;
  breakdown: string[];
  disclaimer: string;
  timestamp: string;
}

export interface VitalSigns {
  tempF?: number;
  hr?: number;
  sbp?: number;
  dbp?: number;
  rr?: number;
  spo2?: number;
}

export interface RedFlagAlert {
  ruleId: string;
  title: string;
  tier: 1 | 2 | 3;
  reason: string;
  immediateAction: string;
  kbArticleId?: string;
  source: 'deterministic_prescreen' | 'ai_tool';
}

export interface OldCartsData {
  onset?: string;
  location?: string;
  duration?: string;
  characteristics?: string;
  aggravating?: string;
  relieving?: string;
  treatmentsTried?: string;
  severity?: string;
}

export interface SampleData {
  allergies?: string;
  medications?: string;
  pastHistory?: string;
  lastIntakeOrPregnancy?: string;
  events?: string;
}

export interface PossibilityItem {
  title: string;
  likelihood: 'must_not_miss' | 'high' | 'moderate' | 'lower';
  articleId?: string;
  note?: string;
}

export interface SbarNotes {
  situation?: string;
  background?: string;
  assessment?: string;
  recommendation?: string;
}

export interface TriageChart {
  adpiePhase: AdpiePhase;
  chiefComplaint: string;
  dispositionTier: DispositionTier | null;
  dispositionSummary: string;
  oldCarts: OldCartsData;
  sample: SampleData;
  vitals: VitalSigns;
  reportedSymptoms: string[];
  pertinentNegatives: string[];
  redFlagsDetected: RedFlagAlert[];
  possibilitiesToDiscuss: PossibilityItem[];
  calculatorResults: CalculatorResult[];
  returnPrecautions: string[];
  sbarNotes: SbarNotes;
  citedKbIds: string[];
  citedMedlineIds: string[];
  citedDrugIds?: string[];
  citedLabIds?: string[];
  updatedAt: string;
}

export interface AllergyEntry {
  id: string;
  substance: string;
  category: 'medication' | 'food' | 'environmental' | 'other';
  reaction: string;
  severity: 'mild' | 'moderate' | 'severe';
}

export type HighRiskMedFlag =
  | 'anticoagulant'
  | 'immunosuppressant'
  | 'insulin_sulfonylurea'
  | 'antiplatelet'
  | 'none';

export interface MedicationEntry {
  id: string;
  name: string;
  dose: string;
  frequency: string;
  purpose: string;
  highRiskFlag: HighRiskMedFlag;
}

export type MemoryCategory =
  | 'symptom_pattern'
  | 'medication_tolerance'
  | 'past_episode'
  | 'care_preference'
  | 'lifestyle_context';

export interface HealthMemory {
  id: string;
  category: MemoryCategory;
  note: string;
  createdAt: string;
  pinned: boolean;
  source: 'user' | 'ai_confirmed';
}

export interface HealthProfile {
  schemaVersion: number;
  displayName: string;
  ageYears: number | null;
  biologicalSex: '' | 'female' | 'male' | 'intersex' | 'prefer_not_to_say';
  pregnancyStatus: '' | 'not_applicable' | 'not_pregnant' | 'pregnant' | 'postpartum';
  heightInches: number | null;
  weightLbs: number | null;
  allergies: AllergyEntry[];
  medications: MedicationEntry[];
  chronicConditions: string[];
  pastSurgeries: string[];
  baselineVitals: {
    bp?: string;
    restingHr?: number | null;
  };
  emergencyContact: string;
  memories: HealthMemory[];
  updatedAt: string;
}

export interface MemoryProposal {
  id: string;
  target: 'allergy' | 'medication' | 'condition' | 'memory_note';
  category?: MemoryCategory;
  summary: string;
  structuredData?: {
    name?: string;
    reaction?: string;
    dose?: string;
    highRiskFlag?: HighRiskMedFlag;
  };
  reason: string;
  status: 'pending' | 'accepted' | 'dismissed';
  createdAt: string;
}
