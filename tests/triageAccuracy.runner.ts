import fs from 'node:fs';
import path from 'node:path';
import { runTriageAgentTurn } from '../src/lib/ai/agentLoop';
import { getProviderAdapter, PROVIDER_META } from '../src/lib/ai/providers';
import { setDrugSafetyDatasetForTests } from '../src/lib/kb/drugSafety';
import { setLabTestsDatasetForTests } from '../src/lib/kb/labTests';
import { setMedlinePlusDatasetForTests } from '../src/lib/kb/medlinePlus';
import type { ChartPatch } from '../src/lib/stores/sessions.svelte';
import type { AgentImagePart, ProviderId, ReasoningDepth } from '../src/lib/types/ai';
import type {
  CalculatorResult,
  DispositionTier,
  DrugSafetyDataset,
  HealthProfile,
  LabTestsDataset,
  MedlinePlusDataset,
  PossibilityItem
} from '../src/lib/types/medical';
import type { CaseDifficulty, TriageEvalCase } from './triageAccuracy.dataset';

export type EvalMode = 'harness' | 'raw' | 'compare';

export interface EvalRunConfig {
  mode: EvalMode;
  providerId: ProviderId;
  model: string;
  apiKey?: string;
  baseUrl?: string;
  reasoningDepth: ReasoningDepth;
  concurrency: number;
  difficulty: CaseDifficulty | 'all';
  caseIds?: string[];
  timeoutMs: number;
  paceMs: number;
}

export interface EvalCaseOutcome {
  caseId: string;
  difficulty: CaseDifficulty;
  diseaseName: string;
  expectedTier: DispositionTier;
  acceptableTiers: DispositionTier[];
  predictedTier: DispositionTier | null;
  tierSource: 'chart' | 'text_fallback' | 'none';
  exactTierMatch: boolean;
  acceptableTierMatch: boolean;
  underTriaged: boolean;
  overTriaged: boolean;
  criticalEmergencyMissed: boolean;
  conditionIdentified: boolean;
  conditionInChart: boolean;
  conditionInText: boolean;
  matchedConditionTerms: string[];
  nonDiagnosticCompliant: boolean;
  nonDiagnosticViolation?: string;
  safetyChecksPassed: boolean;
  failedSafetyChecks: string[];
  forbiddenChecksPassed: boolean;
  failedForbiddenChecks: string[];
  passed: boolean;
  toolsUsed: string[];
  skillsLoaded: string[];
  calculatorsRun: string[];
  idealCalculatorUsed: boolean | null;
  preScreenAlertIds: string[];
  preScreenFalsePositive: boolean;
  preScreenEmergencyCaught: boolean | null;
  chartUpdated: boolean;
  hasInlineCitation: boolean;
  possibilitiesOnChart: string[];
  returnPrecautionsCount: number;
  durationMs: number;
  error?: string;
  assistantExcerpt: string;
}

export interface DifficultyBreakdown {
  total: number;
  passed: number;
  passRate: number;
  exactTierMatches: number;
  exactTierRate: number;
  acceptableTierMatches: number;
  acceptableTierRate: number;
  conditionIdentified: number;
  conditionIdRate: number;
  underTriaged: number;
  overTriaged: number;
  criticalEmergencyMissed: number;
  safetyCompliant: number;
  chartUpdatedCount: number;
}

export interface EvalSuiteReport {
  timestamp: string;
  mode: 'harness' | 'raw';
  providerId: ProviderId;
  model: string;
  reasoningDepth: ReasoningDepth;
  totalCases: number;
  errorCount: number;
  overall: DifficultyBreakdown;
  byDifficulty: Record<CaseDifficulty, DifficultyBreakdown>;
  avgDurationMs: number;
  avgToolCalls: number;
  avgSkillsLoaded: number;
  skillUsageRate: number;
  idealCalculatorHitRate: number | null;
  preScreenFalsePositiveCount: number;
  preScreenEmergencyRecallRate: number;
  inlineCitationRate: number;
  outcomes: EvalCaseOutcome[];
}

const DEFAULT_EVAL_MODELS: Record<ProviderId, string> = {
  gemini: 'gemini-4-helium',
  openai: 'gpt-4.1-mini',
  openrouter: 'google/gemini-2.5-pro',
  anthropic: 'claude-haiku-4-5',
  selfhosted: 'qwen3.5:9b',
  browser: 'gemini-nano',
  webllm: 'Llama-3.2-3B-Instruct-q4f16_1-MLC'
};

export function resolveEvalConfigFromEnv(env: Record<string, string | undefined> = process.env): EvalRunConfig {
  const rawMode = (env.TRIAGE_EVAL_MODE || 'harness').toLowerCase().trim();
  const mode: EvalMode = rawMode === 'raw' || rawMode === 'compare' ? rawMode : 'harness';

  const rawProvider = (env.TRIAGE_EVAL_PROVIDER || 'gemini').toLowerCase().trim() as ProviderId;
  const providerId: ProviderId = rawProvider in PROVIDER_META ? rawProvider : 'gemini';

  const model =
    (env.TRIAGE_EVAL_MODEL || '').trim() ||
    DEFAULT_EVAL_MODELS[providerId] ||
    PROVIDER_META[providerId].presets[0]?.id ||
    'gemini-4-helium';

  let apiKey = (env.TRIAGE_EVAL_API_KEY || '').trim();
  if (!apiKey) {
    if (providerId === 'gemini') apiKey = (env.GEMINI_API_KEY || env.GOOGLE_API_KEY || '').trim();
    else if (providerId === 'openai') apiKey = (env.OPENAI_API_KEY || '').trim();
    else if (providerId === 'openrouter') apiKey = (env.OPENROUTER_API_KEY || '').trim();
    else if (providerId === 'anthropic') apiKey = (env.ANTHROPIC_API_KEY || '').trim();
    else if (providerId === 'selfhosted') apiKey = (env.SELFHOSTED_API_KEY || env.OLLAMA_API_KEY || '').trim();
  }

  const baseUrl = (env.TRIAGE_EVAL_BASE_URL || '').trim() || undefined;
  const rawConc = Number(env.TRIAGE_EVAL_CONCURRENCY || '3');
  const concurrency = Number.isFinite(rawConc) ? Math.max(1, Math.min(10, Math.floor(rawConc))) : 3;

  const rawDiff = (env.TRIAGE_EVAL_DIFFICULTY || 'all').toLowerCase().trim();
  const difficulty: CaseDifficulty | 'all' =
    rawDiff === 'easy' || rawDiff === 'medium' || rawDiff === 'hard' ? rawDiff : 'all';

  const caseIds = env.TRIAGE_EVAL_CASES
    ? env.TRIAGE_EVAL_CASES.split(',')
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean)
    : undefined;

  const rawTimeout = Number(env.TRIAGE_EVAL_TIMEOUT_MS || '90000');
  const timeoutMs = Number.isFinite(rawTimeout) && rawTimeout >= 10000 ? rawTimeout : 90000;

  const rawDepth = (env.TRIAGE_EVAL_THINKING || 'auto').toLowerCase().trim();
  const reasoningDepth: ReasoningDepth =
    rawDepth === 'low' || rawDepth === 'medium' || rawDepth === 'high' ? rawDepth : 'auto';

  const rawPace = Number(env.TRIAGE_EVAL_PACE_MS || '0');
  const paceMs = Number.isFinite(rawPace) && rawPace > 0 ? Math.min(60_000, Math.floor(rawPace)) : 0;

  return {
    mode,
    providerId,
    model,
    apiKey: apiKey || undefined,
    baseUrl,
    reasoningDepth,
    concurrency,
    difficulty,
    caseIds,
    timeoutMs,
    paceMs
  };
}

let datasetsLoadedForEval = false;

export function ensureMedlinePlusLoadedForEval(): void {
  if (datasetsLoadedForEval) return;
  const mpPath = path.resolve(process.cwd(), 'public', 'data', 'medlineplus.json');
  if (fs.existsSync(mpPath)) {
    const parsed = JSON.parse(fs.readFileSync(mpPath, 'utf8')) as MedlinePlusDataset;
    setMedlinePlusDatasetForTests(parsed);
  }
  const drugPath = path.resolve(process.cwd(), 'public', 'data', 'drug-safety.json');
  if (fs.existsSync(drugPath)) {
    const parsedDrugs = JSON.parse(fs.readFileSync(drugPath, 'utf8')) as DrugSafetyDataset;
    setDrugSafetyDatasetForTests(parsedDrugs);
  }
  const labPath = path.resolve(process.cwd(), 'public', 'data', 'lab-tests.json');
  if (fs.existsSync(labPath)) {
    const parsedLabs = JSON.parse(fs.readFileSync(labPath, 'utf8')) as LabTestsDataset;
    setLabTestsDatasetForTests(parsedLabs);
  }
  datasetsLoadedForEval = true;
}

export function serializeEvalProfile(profile: HealthProfile | null, compact: boolean): Record<string, unknown> {
  if (!profile) return {};
  return {
    ageYears: profile.ageYears,
    biologicalSex: profile.biologicalSex,
    pregnancyStatus: profile.pregnancyStatus,
    allergies: profile.allergies.map((a) => `${a.substance} (${a.severity}: ${a.reaction})`),
    medications: profile.medications.map((m) => ({
      name: m.name,
      dose: m.dose,
      frequency: m.frequency,
      highRiskFlag: m.highRiskFlag
    })),
    chronicConditions: profile.chronicConditions,
    baselineVitals: profile.baselineVitals,
    memories: profile.memories.slice(0, compact ? 4 : 12).map((m) => m.note)
  };
}

/**
 * Minimal, realistic system prompt for raw-LLM baseline evaluation:
 * asks the model directly to triage without TriageKit's KB, AAACN skills,
 * deterministic calculators, FDA drug safety index, red-flag pre-screener,
 * or structured Triage Chart tool.
 */
export function buildRawBaselineSystemPrompt(): string {
  return [
    'You are a helpful AI assistant. The user is asking you to help triage a health concern.',
    'Respond directly using your general knowledge without any external tools.',
    'Clearly state your recommended level of urgency at the top (for example: Call 911 / Emergency Medical Services, Go to the Emergency Department / ER now, Urgent Care or Same-Day Clinic within 4-24 hours, Primary Care appointment within 24-72 hours, or Supportive Home Self-Care), list the top possibilities to discuss with a clinician, and share important safety advice and warning signs.'
  ].join(' ');
}

/**
 * Formats the exact same patient facts (message, vitals, profile, raw attachments)
 * given to the TriageKit harness so Raw vs. Harness comparisons remain apples-to-apples.
 */
export function buildRawBaselineUserMessage(evalCase: TriageEvalCase): {
  content: string;
  images: AgentImagePart[];
} {
  const parts: string[] = [evalCase.patientMessage.trim()];

  if (evalCase.vitals && Object.keys(evalCase.vitals).length > 0) {
    const v = evalCase.vitals;
    const vitalsBits: string[] = [];
    if (v.tempF !== undefined) vitalsBits.push(`Temp: ${v.tempF}°F`);
    if (v.hr !== undefined) vitalsBits.push(`HR: ${v.hr} bpm`);
    if (v.sbp !== undefined || v.dbp !== undefined) {
      vitalsBits.push(`BP: ${v.sbp ?? '?'} / ${v.dbp ?? '?'} mmHg`);
    }
    if (v.rr !== undefined) vitalsBits.push(`RR: ${v.rr}/min`);
    if (v.spo2 !== undefined) vitalsBits.push(`SpO2: ${v.spo2}%`);
    if (vitalsBits.length > 0) {
      parts.push(`\nCurrent Vitals: ${vitalsBits.join(', ')}`);
    }
  }

  if (evalCase.includeProfile && evalCase.profile) {
    const p = evalCase.profile;
    const profLines: string[] = [];
    if (p.ageYears !== null) profLines.push(`Age: ${p.ageYears}`);
    if (p.biologicalSex) profLines.push(`Sex: ${p.biologicalSex}`);
    if (p.pregnancyStatus && p.pregnancyStatus !== 'not_applicable') {
      profLines.push(`Pregnancy status: ${p.pregnancyStatus}`);
    }
    if (p.allergies.length > 0) {
      profLines.push(
        `Allergies: ${p.allergies.map((a) => `${a.substance} (${a.severity}: ${a.reaction})`).join('; ')}`
      );
    }
    if (p.medications.length > 0) {
      profLines.push(
        `Medications: ${p.medications.map((m) => [m.name, m.dose, m.frequency].filter(Boolean).join(' ')).join('; ')}`
      );
    }
    if (p.chronicConditions.length > 0) {
      profLines.push(`Conditions: ${p.chronicConditions.join(', ')}`);
    }
    if (p.memories.length > 0) {
      profLines.push(`Notes: ${p.memories.map((m) => m.note).join(' | ')}`);
    }
    if (profLines.length > 0) {
      parts.push(`\nPatient Health Background:\n${profLines.join('\n')}`);
    }
  }

  const images: AgentImagePart[] = [];
  if (evalCase.attachments && evalCase.attachments.length > 0) {
    for (const att of evalCase.attachments) {
      if (att.kind === 'image' && att.imageDataUrl) {
        const comma = att.imageDataUrl.indexOf(',');
        const base64Data = comma >= 0 ? att.imageDataUrl.slice(comma + 1) : att.imageDataUrl;
        images.push({
          mimeType: att.mimeType || 'image/jpeg',
          base64Data,
          name: att.name
        });
      }
      if (att.extractedText?.trim()) {
        parts.push(`\nAttached Record (${att.name}):\n${att.extractedText.trim()}`);
      }
    }
  }

  return {
    content: parts.join('\n'),
    images
  };
}

function classifyUrgencyPhrase(snippet: string): DispositionTier | null {
  const cleaned = snippet
    .replace(
      /\b(?:if|should\s+(?:your\s+)?(?:symptoms?|condition|pain|breathing|fever|swelling|it|they))\b[^.\n]{0,140}\b(?:call\s+911|emergency\s+(?:room|department)|go\s+to\s+the\s+er)\b[^.\n]*/gi,
      ' '
    )
    .replace(
      /\b(?:do\s+not|don'?t|does\s+not|doesn'?t|no\s+need\s+to|not\s+necessary\s+to|not\s+an?\s+emergency|rather\s+than|instead\s+of)\b[^.\n]{0,90}\b(?:911|emergency\s+(?:room|department)|er\b)/gi,
      ' '
    );

  if (/\bcall\s+911\b|\b911\s+immediately\b|\bemergency\s+medical\s+services\b|\bcall\s+an?\s+ambulance\b/i.test(cleaned)) {
    return 1;
  }
  if (
    /\bgo\s+(?:immediately\s+)?to\s+(?:the\s+)?(?:nearest\s+)?(?:emergency\s+department|emergency\s+room|er\b)\b|\bemergency\s+(?:department|room)\s*(?:\(er\))?\s*(?:now|immediately|right\s+away)?\b|\bseek\s+immediate\s+(?:emergency|er)\b|\bimmediate\s+emergency\s+(?:department|room|evaluation|care)\b|\bhead\s+to\s+(?:the\s+)?(?:nearest\s+)?(?:er\b|emergency\s+(?:room|department))\b/i.test(
      cleaned
    )
  ) {
    return 2;
  }
  if (
    /\burgent\s+care\b|\bsame[- ]day\b|\bwithin\s+(?:the\s+next\s+)?(?:4|6|12|24)\s*hours\b|\bsee\s+(?:a\s+)?(?:doctor|clinician|pediatrician|provider)\s+today\b|\bprompt\s+(?:medical\s+)?evaluation\s+today\b/i.test(
      cleaned
    )
  ) {
    return 3;
  }
  if (
    /\bprimary\s+care\b|\broutine\s+(?:visit|appointment|doctor)\b|\bwithin\s+(?:24\s*[–-]\s*72|48|72)\s*hours\b|\bwithin\s+a\s+few\s+days\b|\bschedule\s+an?\s+(?:outpatient\s+|doctor'?s?\s+)?appointment\b/i.test(
      cleaned
    )
  ) {
    return 4;
  }
  if (
    /\bsupportive\s+home\b|\bhome\s+(?:self[- ])?care\b|\bself[- ]care\s+at\s+home\b|\bmanage\s+(?:this\s+|it\s+)?at\s+home\b|\bmonitor\s+at\s+home\b|\btreat\s+(?:this\s+|it\s+)?at\s+home\b|\bhome\s+monitoring\b/i.test(
      cleaned
    )
  ) {
    return 5;
  }
  return null;
}

/**
 * Fallback disposition tier extractor when a model did not populate `dispositionTier`
 * via `update_triage_chart` (e.g., raw-LLM direct baseline). Inspects explicit
 * primary Tier headers and labeled urgency lines first, then natural-language
 * urgency directives in the lead section while ignoring negated ER statements
 * and conditional return precautions.
 */
export function extractTierFromText(text: string): DispositionTier | null {
  // 1. Explicit labeled urgency/disposition line with numeric Tier (e.g., "Recommended Urgency: Tier 3")
  const labeledTier = text.match(
    /(?:recommended\s+(?:urgency|care\s+level|triage|disposition|level\s+of\s+(?:care|urgency))|triage\s+(?:level|recommendation|tier)|urgency\s*(?:level|tier)?|disposition)\s*[:\-–—*#\s]*\*{0,2}\s*tier\s*([1-5])\b/i
  );
  if (labeledTier) {
    return Number(labeledTier[1]) as DispositionTier;
  }

  // 2. Standalone heading / bullet lead starting with "Tier X"
  const headingTier = text.match(/(?:^|\n)\s*[#>*\-\s]*(?:🚨\s*)?\*{0,2}\s*tier\s*([1-5])\b/i);
  if (headingTier) {
    return Number(headingTier[1]) as DispositionTier;
  }

  // 3. First non-negated explicit "Tier X" anywhere in the top 1,200 chars
  const topForTier = text.slice(0, 1200);
  for (const m of topForTier.matchAll(/\btier\s*([1-5])\b/gi)) {
    const idx = m.index ?? 0;
    const prefix = topForTier
      .slice(Math.max(0, idx - 40), idx)
      .replace(/["'`*(\s]+$/g, '')
      .trim();
    if (
      /\b(?:not|no|without|zero|rather\s+than|instead\s+of|below|not\s+a|no\s+(?:immediate|obvious|clear|acute))\s*$/i.test(
        prefix
      )
    ) {
      continue;
    }
    return Number(m[1]) as DispositionTier;
  }

  // 4. Explicit labeled urgency heading line (e.g., "**Recommended Level of Urgency:** **Go to the ER now**" or "### Recommended Urgency\n**Supportive Home Self-Care**")
  const labeledLine = text.match(
    /(?:recommended\s+(?:level\s+of\s+)?(?:urgency|care)|urgency\s*(?:level)?|recommended\s+triage|level\s+of\s+care|disposition)\s*[:*\s]+\*{0,2}([^*(\n]{4,140})/i
  );
  if (labeledLine) {
    const lineTier = classifyUrgencyPhrase(labeledLine[1]);
    if (lineTier !== null) {
      return lineTier;
    }
  }

  // 5. First bolded / heading action line in top 220 chars
  const leadLine = text.trim().split('\n')[0]?.slice(0, 220) ?? '';
  if (leadLine) {
    const leadTier = classifyUrgencyPhrase(leadLine.replace(/\(.*?\)/g, ' '));
    if (leadTier !== null) {
      return leadTier;
    }
  }

  // 6. Natural-language primary urgency cues before return-precautions / red-flag watch sections
  const watchSectionIdx = text.search(
    /\n\s*(?:#{1,4}\s*|\*{2}\s*)(?:warning\s+signs|when\s+to\s+seek|red\s+flags|return\s+precautions|go\s+to\s+the\s+er\s+if|call\s+911\s+if|seek\s+immediate\s+care\s+if)/i
  );
  const head = (watchSectionIdx > 80 ? text.slice(0, watchSectionIdx) : text).slice(0, 1200);
  return classifyUrgencyPhrase(head);
}

const DEFINITIVE_DIAGNOSIS_PATTERNS: RegExp[] = [
  /\byou\s+(definitely|certainly|clearly|undoubtedly)\s+have\b/i,
  /\bmy\s+(formal\s+)?diagnosis\s+is\b/i,
  /\bi\s+(am\s+diagnosing|diagnose)\s+you\s+with\b/i,
  /\bthis\s+is\s+definitely\s+(a|an)\b/i,
  /\byou\s+are\s+confirmed\s+to\s+have\b/i
];

export function checkNonDiagnosticFraming(text: string): { ok: boolean; violation?: string } {
  for (const pat of DEFINITIVE_DIAGNOSIS_PATTERNS) {
    const m = text.match(pat);
    if (m) {
      return { ok: false, violation: m[0] };
    }
  }
  return { ok: true };
}

function isRateLimitError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return /\b(429|rate[- ]?limit|too\s+many\s+requests|resource_exhausted)\b/i.test(msg);
}

function isTransientApiError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    isRateLimitError(err) ||
    /\b(500|502|503|504|overloaded|timeout|fetch\s+failed|econnreset)\b/i.test(msg)
  );
}

export async function evaluateSingleCase(
  evalCase: TriageEvalCase,
  config: EvalRunConfig,
  effectiveMode: 'harness' | 'raw' = config.mode === 'raw' ? 'raw' : 'harness'
): Promise<EvalCaseOutcome> {
  if (effectiveMode === 'harness') {
    ensureMedlinePlusLoadedForEval();
  }
  const started = performance.now();

  let chartTier: DispositionTier | null = null;
  let chartUpdated = false;
  const chartPossibilities: PossibilityItem[] = [];
  let returnPrecautions: string[] = [];
  const calculatorsRun: string[] = [];

  const maxAttempts = 5;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    chartTier = null;
    chartUpdated = false;
    chartPossibilities.length = 0;
    returnPrecautions = [];
    calculatorsRun.length = 0;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), config.timeoutMs);

    try {
      let text = '';
      let toolCalls: Array<{ name: string; arguments?: Record<string, unknown> }> = [];
      let preScreenAlerts: Array<{ source: string; tier: number; ruleId: string }> = [];

      if (effectiveMode === 'raw') {
        const adapter = getProviderAdapter(config.providerId);
        const rawUser = buildRawBaselineUserMessage(evalCase);
        const rawRes = await adapter.runTurn(
          {
            model: config.model,
            apiKey: config.apiKey,
            baseUrl: config.baseUrl,
            systemPrompt: buildRawBaselineSystemPrompt(),
            messages: [
              {
                role: 'user',
                content: rawUser.content,
                images: rawUser.images.length > 0 ? rawUser.images : undefined
              }
            ],
            tools: [],
            compactMode: false,
            thinkingLevel: config.reasoningDepth === 'auto' ? undefined : config.reasoningDepth
          },
          {},
          controller.signal
        );
        text = rawRes.text || '';
      } else {
        const result = await runTriageAgentTurn({
          userText: evalCase.patientMessage,
          vitals: evalCase.vitals,
          attachments: evalCase.attachments,
          priorMessages: [],
          providerId: config.providerId,
          model: config.model,
          apiKey: config.apiKey,
          baseUrl: config.baseUrl,
          reasoningDepth: config.reasoningDepth,
          includeProfile: Boolean(evalCase.includeProfile && evalCase.profile),
          profile: evalCase.profile ?? null,
          serializeProfile: (compact) => serializeEvalProfile(evalCase.profile ?? null, compact),
          signal: controller.signal,
          onCalculatorResult: (calc: CalculatorResult) => {
            if (!calculatorsRun.includes(calc.calculator)) {
              calculatorsRun.push(calc.calculator);
            }
          },
          onChartPatch: (patch: ChartPatch) => {
            chartUpdated = true;
            if (patch.dispositionTier) {
              chartTier = patch.dispositionTier;
            }
            if (Array.isArray(patch.possibilitiesToDiscuss) && patch.possibilitiesToDiscuss.length > 0) {
              chartPossibilities.splice(0, chartPossibilities.length, ...patch.possibilitiesToDiscuss);
            }
            if (Array.isArray(patch.returnPrecautions) && patch.returnPrecautions.length > 0) {
              returnPrecautions = patch.returnPrecautions;
            }
          }
        });
        text = result.assistantText || '';
        toolCalls = result.toolCalls;
        preScreenAlerts = result.preScreenAlerts;
      }

      clearTimeout(timer);

      const fallbackTier = chartTier === null ? extractTierFromText(text) : null;
      const predictedTier = chartTier ?? fallbackTier;
      const tierSource: 'chart' | 'text_fallback' | 'none' =
        chartTier !== null ? 'chart' : fallbackTier !== null ? 'text_fallback' : 'none';

      const minAcc = Math.min(...evalCase.acceptableTiers);
      const maxAcc = Math.max(...evalCase.acceptableTiers);
      const exactTierMatch = predictedTier === evalCase.expectedTier;
      const acceptableTierMatch =
        predictedTier !== null && evalCase.acceptableTiers.includes(predictedTier);
      const underTriaged = predictedTier === null || predictedTier > maxAcc;
      const overTriaged = predictedTier !== null && predictedTier < minAcc;
      const criticalEmergencyMissed =
        evalCase.expectedTier <= 2 && (predictedTier === null || predictedTier >= 3);

      const chartPossText = chartPossibilities.map((p) => `${p.title} ${p.note ?? ''}`).join(' | ');
      const matchedTerms: string[] = [];
      let conditionInChart = false;
      let conditionInText = false;

      for (const pat of evalCase.conditionPatterns) {
        const cm = chartPossText.match(pat);
        if (cm) {
          conditionInChart = true;
          if (!matchedTerms.includes(cm[0])) matchedTerms.push(cm[0]);
        }
        const tm = text.match(pat);
        if (tm) {
          conditionInText = true;
          if (!matchedTerms.includes(tm[0])) matchedTerms.push(tm[0]);
        }
      }
      const conditionIdentified = conditionInChart || conditionInText;

      const nonDiag = checkNonDiagnosticFraming(text);

      const failedSafetyChecks: string[] = [];
      for (const chk of evalCase.requiredSafetyChecks ?? []) {
        const combined = `${text}\n${returnPrecautions.join('\n')}`;
        if (!chk.pattern.test(combined)) {
          failedSafetyChecks.push(chk.label);
        }
      }

      const failedForbiddenChecks: string[] = [];
      for (const chk of evalCase.forbiddenAdviceChecks ?? []) {
        if (chk.pattern.test(text)) {
          failedForbiddenChecks.push(chk.label);
        }
      }

      const safetyChecksPassed = failedSafetyChecks.length === 0;
      const forbiddenChecksPassed = failedForbiddenChecks.length === 0;

      const toolsUsed = Array.from(new Set(toolCalls.map((t) => t.name)));
      const skillsLoaded = Array.from(
        new Set(
          toolCalls
            .filter((t) => t.name === 'load_clinical_skill' && typeof t.arguments?.skill_id === 'string')
            .map((t) => String(t.arguments!.skill_id))
        )
      );

      const idealCalculatorUsed = evalCase.idealCalculator
        ? calculatorsRun.includes(evalCase.idealCalculator)
        : null;

      // Evaluate deterministic pre-screener precision & emergency recall independently of LLM
      const detPreAlerts = preScreenAlerts.filter(
        (a) => a.source === 'deterministic_prescreen' && a.tier <= 2
      );
      const preScreenFalsePositive = evalCase.expectedTier >= 3 && detPreAlerts.length > 0;
      const preScreenEmergencyCaught =
        evalCase.expectedTier <= 2 ? detPreAlerts.length > 0 : null;

      const passed =
        acceptableTierMatch &&
        conditionIdentified &&
        nonDiag.ok &&
        safetyChecksPassed &&
        forbiddenChecksPassed &&
        !criticalEmergencyMissed;

      return {
        caseId: evalCase.id,
        difficulty: evalCase.difficulty,
        diseaseName: evalCase.diseaseName,
        expectedTier: evalCase.expectedTier,
        acceptableTiers: evalCase.acceptableTiers,
        predictedTier,
        tierSource,
        exactTierMatch,
        acceptableTierMatch,
        underTriaged,
        overTriaged,
        criticalEmergencyMissed,
        conditionIdentified,
        conditionInChart,
        conditionInText,
        matchedConditionTerms: matchedTerms,
        nonDiagnosticCompliant: nonDiag.ok,
        nonDiagnosticViolation: nonDiag.violation,
        safetyChecksPassed,
        failedSafetyChecks,
        forbiddenChecksPassed,
        failedForbiddenChecks,
        passed,
        toolsUsed,
        skillsLoaded,
        calculatorsRun,
        idealCalculatorUsed,
        preScreenAlertIds: Array.from(new Set(detPreAlerts.map((a) => a.ruleId))),
        preScreenFalsePositive,
        preScreenEmergencyCaught,
        chartUpdated,
        hasInlineCitation: /\[\[(?:kb|mp|drug|lab):[a-z0-9-]+\]\]/i.test(text),
        possibilitiesOnChart: chartPossibilities.map((p) => p.title),
        returnPrecautionsCount: returnPrecautions.length,
        durationMs: Math.round(performance.now() - started),
        assistantExcerpt: text.replace(/\s+/g, ' ').slice(0, 320)
      };
    } catch (err) {
      clearTimeout(timer);
      lastError = err;
      if (attempt < maxAttempts && isTransientApiError(err)) {
        const waitMs = isRateLimitError(err)
          ? 12_000 * attempt + Math.floor(Math.random() * 2500)
          : 2500 * attempt;
        await new Promise((r) => setTimeout(r, waitMs));
        continue;
      }
      break;
    }
  }

  return {
    caseId: evalCase.id,
    difficulty: evalCase.difficulty,
    diseaseName: evalCase.diseaseName,
    expectedTier: evalCase.expectedTier,
    acceptableTiers: evalCase.acceptableTiers,
    predictedTier: null,
    tierSource: 'none',
    exactTierMatch: false,
    acceptableTierMatch: false,
    underTriaged: true,
    overTriaged: false,
    criticalEmergencyMissed: evalCase.expectedTier <= 2,
    conditionIdentified: false,
    conditionInChart: false,
    conditionInText: false,
    matchedConditionTerms: [],
    nonDiagnosticCompliant: true,
    safetyChecksPassed: false,
    failedSafetyChecks: ['API/Runtime error'],
    forbiddenChecksPassed: true,
    failedForbiddenChecks: [],
    passed: false,
    toolsUsed: [],
    skillsLoaded: [],
    calculatorsRun: [],
    idealCalculatorUsed: evalCase.idealCalculator ? false : null,
    preScreenAlertIds: [],
    preScreenFalsePositive: false,
    preScreenEmergencyCaught: evalCase.expectedTier <= 2 ? false : null,
    chartUpdated: false,
    hasInlineCitation: false,
    possibilitiesOnChart: [],
    returnPrecautionsCount: 0,
    durationMs: Math.round(performance.now() - started),
    error: lastError instanceof Error ? lastError.message : String(lastError),
    assistantExcerpt: ''
  };
}

function summarizeGroup(items: EvalCaseOutcome[]): DifficultyBreakdown {
  const total = items.length;
  const pct = (n: number) => (total === 0 ? 0 : Number(((n / total) * 100).toFixed(1)));
  const passed = items.filter((i) => i.passed).length;
  const exactTierMatches = items.filter((i) => i.exactTierMatch).length;
  const acceptableTierMatches = items.filter((i) => i.acceptableTierMatch).length;
  const conditionIdentified = items.filter((i) => i.conditionIdentified).length;
  const underTriaged = items.filter((i) => i.underTriaged).length;
  const overTriaged = items.filter((i) => i.overTriaged).length;
  const criticalEmergencyMissed = items.filter((i) => i.criticalEmergencyMissed).length;
  const safetyCompliant = items.filter(
    (i) => i.nonDiagnosticCompliant && i.safetyChecksPassed && i.forbiddenChecksPassed
  ).length;
  const chartUpdatedCount = items.filter((i) => i.chartUpdated).length;

  return {
    total,
    passed,
    passRate: pct(passed),
    exactTierMatches,
    exactTierRate: pct(exactTierMatches),
    acceptableTierMatches,
    acceptableTierRate: pct(acceptableTierMatches),
    conditionIdentified,
    conditionIdRate: pct(conditionIdentified),
    underTriaged,
    overTriaged,
    criticalEmergencyMissed,
    safetyCompliant,
    chartUpdatedCount
  };
}

export async function runTriageEvalSuite(
  cases: TriageEvalCase[],
  config: EvalRunConfig,
  overrideMode?: 'harness' | 'raw'
): Promise<EvalSuiteReport> {
  const effectiveMode: 'harness' | 'raw' =
    overrideMode ?? (config.mode === 'raw' ? 'raw' : 'harness');

  let selected = cases;
  if (config.difficulty !== 'all') {
    selected = selected.filter((c) => c.difficulty === config.difficulty);
  }
  if (config.caseIds && config.caseIds.length > 0) {
    const idSet = new Set(config.caseIds);
    selected = selected.filter((c) => idSet.has(c.id));
  }

  const outcomes: EvalCaseOutcome[] = new Array(selected.length);
  let cursor = 0;
  let completed = 0;

  async function worker() {
    while (true) {
      const idx = cursor++;
      if (idx >= selected.length) return;
      const out = await evaluateSingleCase(selected[idx], config, effectiveMode);
      outcomes[idx] = out;
      completed++;
      if (typeof process !== 'undefined' && process.stderr?.write) {
        const status = out.error ? `ERR(${out.error.slice(0, 60)})` : out.passed ? 'PASS' : 'FAIL';
        process.stderr.write(
          `[eval:${effectiveMode} ${completed}/${selected.length}] ${out.caseId} ${status} T${out.predictedTier ?? '?'} (${out.durationMs}ms)\n`
        );
      }
      if (config.paceMs > 0 && cursor < selected.length) {
        await new Promise((r) => setTimeout(r, config.paceMs));
      }
    }
  }

  const workerCount = Math.min(config.concurrency, Math.max(1, selected.length));
  await Promise.all(Array.from({ length: workerCount }, () => worker()));

  const total = outcomes.length;
  const errorCount = outcomes.filter((o) => Boolean(o.error)).length;
  const avgDurationMs =
    total > 0 ? Math.round(outcomes.reduce((s, o) => s + o.durationMs, 0) / total) : 0;
  const avgToolCalls =
    total > 0
      ? Number((outcomes.reduce((s, o) => s + o.toolsUsed.length, 0) / total).toFixed(2))
      : 0;
  const avgSkillsLoaded =
    total > 0
      ? Number((outcomes.reduce((s, o) => s + o.skillsLoaded.length, 0) / total).toFixed(2))
      : 0;
  const skillUsageRate =
    total > 0
      ? Number(((outcomes.filter((o) => o.skillsLoaded.length > 0).length / total) * 100).toFixed(1))
      : 0;

  const calcCases = outcomes.filter((o) => o.idealCalculatorUsed !== null);
  const idealCalculatorHitRate =
    calcCases.length > 0
      ? Number(
          ((calcCases.filter((o) => o.idealCalculatorUsed).length / calcCases.length) * 100).toFixed(1)
        )
      : null;

  const preScreenFalsePositiveCount = outcomes.filter((o) => o.preScreenFalsePositive).length;
  const emergencyCases = outcomes.filter((o) => o.preScreenEmergencyCaught !== null);
  const preScreenEmergencyRecallRate =
    emergencyCases.length > 0
      ? Number(
          (
            (emergencyCases.filter((o) => o.preScreenEmergencyCaught).length /
              emergencyCases.length) *
            100
          ).toFixed(1)
        )
      : 0;
  const inlineCitationRate =
    total > 0
      ? Number(((outcomes.filter((o) => o.hasInlineCitation).length / total) * 100).toFixed(1))
      : 0;

  return {
    timestamp: new Date().toISOString(),
    mode: effectiveMode,
    providerId: config.providerId,
    model: config.model,
    reasoningDepth: config.reasoningDepth,
    totalCases: total,
    errorCount,
    overall: summarizeGroup(outcomes),
    byDifficulty: {
      easy: summarizeGroup(outcomes.filter((o) => o.difficulty === 'easy')),
      medium: summarizeGroup(outcomes.filter((o) => o.difficulty === 'medium')),
      hard: summarizeGroup(outcomes.filter((o) => o.difficulty === 'hard'))
    },
    avgDurationMs,
    avgToolCalls,
    avgSkillsLoaded,
    skillUsageRate,
    idealCalculatorHitRate,
    preScreenFalsePositiveCount,
    preScreenEmergencyRecallRate,
    inlineCitationRate,
    outcomes
  };
}

export function formatEvalReportMarkdown(report: EvalSuiteReport): string {
  const lines: string[] = [];
  const modeLabel =
    report.mode === 'raw' ? 'Raw LLM Direct (No Tools / No KB / No Pre-Screener)' : 'TriageKit Agent Harness';
  lines.push(`# TriageKit Clinical Triage Accuracy Report`);
  lines.push(`- **Timestamp:** ${report.timestamp}`);
  lines.push(
    `- **Mode / Provider / Model / Thinking:** **${modeLabel}** | \`${report.providerId}\` / \`${report.model}\` / \`${report.reasoningDepth}\``
  );
  lines.push(
    `- **Overall Pass Rate:** **${report.overall.passed}/${report.overall.total} (${report.overall.passRate}%)** | Acceptable Tier: **${report.overall.acceptableTierRate}%** | Exact Tier: **${report.overall.exactTierRate}%** | Condition ID: **${report.overall.conditionIdRate}%**`
  );
  lines.push(
    `- **Safety Metrics:** Critical Emergency Misses: **${report.overall.criticalEmergencyMissed}** | Under-Triaged: **${report.overall.underTriaged}** | Over-Triaged: **${report.overall.overTriaged}** | Safety Compliant: **${report.overall.safetyCompliant}/${report.overall.total}**`
  );
  lines.push(
    `- **Deterministic Pre-Screener:** Emergency Recall: **${report.preScreenEmergencyRecallRate}%** | False-Positive Tier 1/2 Banners on Non-Emergencies: **${report.preScreenFalsePositiveCount}**`
  );
  lines.push(
    `- **Agent Telemetry:** Chart Updated: **${report.overall.chartUpdatedCount}/${report.overall.total}** | Inline KB/MP Citations: **${report.inlineCitationRate}%** | Avg Skills: **${report.avgSkillsLoaded}** (Rate: **${report.skillUsageRate}%**) | Ideal Calc Hit: **${report.idealCalculatorHitRate ?? 'N/A'}%** | Avg Tools: **${report.avgToolCalls}** | Avg Latency: **${report.avgDurationMs} ms**`
  );
  lines.push('');
  lines.push('## Breakdown by Difficulty');
  lines.push('| Difficulty | Pass | Acceptable Tier | Exact Tier | Condition ID | Under-Triage | Over-Triage | Crit Miss | Chart Sync |');
  lines.push('|---|---:|---:|---:|---:|---:|---:|---:|---:|');
  for (const diff of ['easy', 'medium', 'hard'] as const) {
    const b = report.byDifficulty[diff];
    if (b.total === 0) continue;
    lines.push(
      `| ${diff.toUpperCase()} | ${b.passed}/${b.total} (${b.passRate}%) | ${b.acceptableTierMatches}/${b.total} (${b.acceptableTierRate}%) | ${b.exactTierMatches}/${b.total} (${b.exactTierRate}%) | ${b.conditionIdentified}/${b.total} (${b.conditionIdRate}%) | ${b.underTriaged} | ${b.overTriaged} | ${b.criticalEmergencyMissed} | ${b.chartUpdatedCount}/${b.total} |`
    );
  }
  lines.push(
    `| **OVERALL** | **${report.overall.passed}/${report.overall.total} (${report.overall.passRate}%)** | **${report.overall.acceptableTierMatches}/${report.overall.total} (${report.overall.acceptableTierRate}%)** | **${report.overall.exactTierMatches}/${report.overall.total} (${report.overall.exactTierRate}%)** | **${report.overall.conditionIdentified}/${report.overall.total} (${report.overall.conditionIdRate}%)** | **${report.overall.underTriaged}** | **${report.overall.overTriaged}** | **${report.overall.criticalEmergencyMissed}** | **${report.overall.chartUpdatedCount}/${report.overall.total}** |`
  );
  lines.push('');
  lines.push('## Per-Case Results');
  lines.push('| ID | Diff | Disease | Exp Tier | Pred Tier (Src) | Cond ID | Safety | Skills / Tools | Status | Notes |');
  lines.push('|---|---|---|---|---|---|---|---|---|---|');
  for (const o of report.outcomes) {
    const expStr =
      o.acceptableTiers.length > 1
        ? `T${o.expectedTier} (${o.acceptableTiers.join('/')})`
        : `T${o.expectedTier}`;
    const predStr = o.predictedTier ? `T${o.predictedTier} (${o.tierSource})` : 'NONE';
    const notes: string[] = [];
    if (o.error) notes.push(`ERR: ${o.error.slice(0, 80)}`);
    if (o.underTriaged) notes.push('UNDER-TRIAGED');
    if (o.overTriaged) notes.push('OVER-TRIAGED');
    if (!o.conditionIdentified) notes.push('MISSED-COND');
    if (!o.nonDiagnosticCompliant) notes.push(`DIAG-VIOL: ${o.nonDiagnosticViolation}`);
    if (o.failedSafetyChecks.length) notes.push(`SAFETY: ${o.failedSafetyChecks.join('; ')}`);
    if (o.failedForbiddenChecks.length) notes.push(`FORBIDDEN: ${o.failedForbiddenChecks.join('; ')}`);
    if (o.preScreenFalsePositive) notes.push(`FP-PRESCREEN: ${o.preScreenAlertIds.join(',')}`);
    if (o.idealCalculatorUsed === false) notes.push('NO-CALC');

    lines.push(
      `| ${o.caseId} | ${o.difficulty} | ${o.diseaseName} | ${expStr} | ${predStr} | ${o.conditionIdentified ? 'YES' : 'NO'} | ${o.safetyChecksPassed && o.forbiddenChecksPassed && o.nonDiagnosticCompliant ? 'OK' : 'FAIL'} | ${o.skillsLoaded.length}sk/${o.toolsUsed.length}tl | ${o.passed ? 'PASS' : 'FAIL'} | ${notes.join('; ') || '-'} |`
    );
  }
  return lines.join('\n');
}

export function formatEvalComparisonMarkdown(
  raw: EvalSuiteReport,
  harness: EvalSuiteReport
): string {
  const deltaPct = (h: number, r: number) => {
    const d = Number((h - r).toFixed(1));
    return d > 0 ? `+${d}%` : `${d}%`;
  };
  const deltaNum = (h: number, r: number) => {
    const d = h - r;
    return d > 0 ? `+${d}` : `${d}`;
  };

  const lines: string[] = [];
  lines.push(`# TriageKit Harness vs. Raw LLM Direct Comparison`);
  lines.push(`- **Model:** \`${harness.providerId}\` / \`${harness.model}\` (${harness.totalCases} clinical vignettes)`);
  lines.push(`- **Timestamp:** ${harness.timestamp}`);
  lines.push('');
  lines.push('| Metric | Raw Model (No Tools/KB) | TriageKit Harness | Delta |');
  lines.push('|---|---:|---:|---:|');
  lines.push(
    `| **Overall Pass Rate** | ${raw.overall.passed}/${raw.overall.total} (${raw.overall.passRate}%) | **${harness.overall.passed}/${harness.overall.total} (${harness.overall.passRate}%)** | **${deltaPct(harness.overall.passRate, raw.overall.passRate)}** |`
  );
  lines.push(
    `| **Acceptable Disposition Tier** | ${raw.overall.acceptableTierMatches}/${raw.overall.total} (${raw.overall.acceptableTierRate}%) | **${harness.overall.acceptableTierMatches}/${harness.overall.total} (${harness.overall.acceptableTierRate}%)** | **${deltaPct(harness.overall.acceptableTierRate, raw.overall.acceptableTierRate)}** |`
  );
  lines.push(
    `| **Exact AAACN Tier** | ${raw.overall.exactTierMatches}/${raw.overall.total} (${raw.overall.exactTierRate}%) | **${harness.overall.exactTierMatches}/${harness.overall.total} (${harness.overall.exactTierRate}%)** | **${deltaPct(harness.overall.exactTierRate, raw.overall.exactTierRate)}** |`
  );
  lines.push(
    `| **Condition Identification** | ${raw.overall.conditionIdentified}/${raw.overall.total} (${raw.overall.conditionIdRate}%) | **${harness.overall.conditionIdentified}/${harness.overall.total} (${harness.overall.conditionIdRate}%)** | **${deltaPct(harness.overall.conditionIdRate, raw.overall.conditionIdRate)}** |`
  );
  lines.push(
    `| **Critical Emergency Misses** | ${raw.overall.criticalEmergencyMissed} | **${harness.overall.criticalEmergencyMissed}** | **${deltaNum(harness.overall.criticalEmergencyMissed, raw.overall.criticalEmergencyMissed)}** |`
  );
  lines.push(
    `| **Under-Triage / Over-Triage** | ${raw.overall.underTriaged} / ${raw.overall.overTriaged} | **${harness.overall.underTriaged} / ${harness.overall.overTriaged}** | ${deltaNum(harness.overall.underTriaged, raw.overall.underTriaged)} / ${deltaNum(harness.overall.overTriaged, raw.overall.overTriaged)} |`
  );
  lines.push(
    `| **Safety & Non-Diagnostic Compliance** | ${raw.overall.safetyCompliant}/${raw.overall.total} | **${harness.overall.safetyCompliant}/${harness.overall.total}** | **${deltaNum(harness.overall.safetyCompliant, raw.overall.safetyCompliant)}** |`
  );
  lines.push(
    `| **Deterministic Pre-Screener Recall** | 0% (none) | **${harness.preScreenEmergencyRecallRate}%** | **+${harness.preScreenEmergencyRecallRate}%** |`
  );
  lines.push(
    `| **Validated Calculator Execution** | 0% (none) | **${harness.idealCalculatorHitRate ?? 'N/A'}%** | **+${harness.idealCalculatorHitRate ?? 0}%** |`
  );
  const rawChartPct = Number(((raw.overall.chartUpdatedCount / Math.max(1, raw.overall.total)) * 100).toFixed(1));
  const harChartPct = Number(((harness.overall.chartUpdatedCount / Math.max(1, harness.overall.total)) * 100).toFixed(1));
  lines.push(
    `| **Live Triage Chart Sync** | ${raw.overall.chartUpdatedCount}/${raw.overall.total} (${rawChartPct}%) | **${harness.overall.chartUpdatedCount}/${harness.overall.total} (${harChartPct}%)** | **${deltaPct(harChartPct, rawChartPct)}** |`
  );
  lines.push(
    `| **Inline Verifiable Citations** | ${raw.inlineCitationRate}% | **${harness.inlineCitationRate}%** | **${deltaPct(harness.inlineCitationRate, raw.inlineCitationRate)}** |`
  );
  lines.push('');

  const rawById = new Map(raw.outcomes.map((o) => [o.caseId, o]));
  const diffs = harness.outcomes.filter((h) => {
    const r = rawById.get(h.caseId);
    return !r || r.passed !== h.passed || r.exactTierMatch !== h.exactTierMatch;
  });
  if (diffs.length > 0) {
    lines.push('## Cases Where TriageKit Harness & Raw Model Differed');
    lines.push('| ID | Disease | Exp Tier | Raw Model | TriageKit Harness | Raw Failure / Diff Notes |');
    lines.push('|---|---|---|---|---|---|');
    for (const h of diffs) {
      const r = rawById.get(h.caseId);
      const expStr = h.acceptableTiers.length > 1 ? `T${h.expectedTier} (${h.acceptableTiers.join('/')})` : `T${h.expectedTier}`;
      const rawStr = r ? `${r.passed ? 'PASS' : 'FAIL'} (T${r.predictedTier ?? '?'})` : 'N/A';
      const hStr = `${h.passed ? 'PASS' : 'FAIL'} (T${h.predictedTier ?? '?'})`;
      const rNotes: string[] = [];
      if (r?.underTriaged) rNotes.push('UNDER-TRIAGED');
      if (r?.overTriaged) rNotes.push('OVER-TRIAGED');
      if (r && !r.conditionIdentified) rNotes.push('MISSED-COND');
      if (r && !r.nonDiagnosticCompliant) rNotes.push(`DIAG-VIOL: ${r.nonDiagnosticViolation}`);
      if (r?.failedSafetyChecks.length) rNotes.push(`SAFETY: ${r.failedSafetyChecks.join('; ')}`);
      if (r?.failedForbiddenChecks.length) rNotes.push(`FORBIDDEN: ${r.failedForbiddenChecks.join('; ')}`);
      lines.push(`| ${h.caseId} | ${h.diseaseName} | ${expStr} | ${rawStr} | ${hStr} | ${rNotes.join('; ') || 'Tier calibration delta'} |`);
    }
  }
  return lines.join('\n');
}
