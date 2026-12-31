import { getArticleById } from '../kb';
import { runClinicalCalculator } from '../kb/calculators';
import { lookupMedicationSafety } from '../kb/drugSafety';
import { getMedlinePlusTopicById, MEDLINEPLUS_ATTRIBUTION, searchMedlinePlus } from '../kb/medlinePlus';
import { evaluateRedFlags, extractProfileRiskFlags } from '../kb/redFlags';
import { analyzeSymptomDifferential, searchMedicalKB } from '../kb/search';
import { getSkillById } from '../kb/skills';
import { createId } from '../stores/storage';
import type { ChartPatch } from '../stores/sessions.svelte';
import type {
  CalculatorId,
  CalculatorResult,
  DispositionTier,
  HealthProfile,
  HighRiskMedFlag,
  MedicalCategory,
  MemoryCategory,
  MemoryProposal,
  RedFlagAlert,
  VitalSigns
} from '../types/medical';

export interface ToolExecutionContext {
  compactMode: boolean;
  includeProfile: boolean;
  profile: HealthProfile | null;
  serializeProfile: (compact: boolean) => Record<string, unknown>;
  /** Already-triggered deterministic pre-screener alerts for this turn (preserved as a safety floor). */
  existingPreScreenAlerts?: RedFlagAlert[];
  /** Raw user + attachment clinical text used as fallback if a model passes empty/malformed symptoms to check_red_flags. */
  fallbackUserText?: string;
  onRedFlagAlerts?: (alerts: RedFlagAlert[]) => void;
  onCalculatorResult?: (result: CalculatorResult) => void;
  onChartPatch?: (patch: ChartPatch) => void;
  onCitation?: (kind: 'kb' | 'mp' | 'drug', id: string) => void;
  onMemoryProposal?: (proposal: MemoryProposal) => void;
}

function coerceStringArray(val: unknown): string[] {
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

function coerceOptionalNumber(val: unknown): number | null {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string' && val.trim()) {
    const cleaned = val.trim().replace(/[^\d.+-]/g, '');
    if (!cleaned) return null;
    const parsed = Number(cleaned);
    if (Number.isFinite(parsed)) return parsed;
  }
  return null;
}

function coerceOptionalBoolean(val: unknown): boolean | undefined {
  if (typeof val === 'boolean') return val;
  if (typeof val === 'string') {
    const low = val.trim().toLowerCase();
    if (low === 'true' || low === 'yes' || low === '1') return true;
    if (low === 'false' || low === 'no' || low === '0') return false;
  }
  return undefined;
}

function coerceVitals(raw: unknown): VitalSigns {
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

function coerceCalculatorParams(raw: unknown): Record<string, unknown> {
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

export async function executeClinicalTool(
  name: string,
  args: Record<string, unknown>,
  ctx: ToolExecutionContext
): Promise<unknown> {
  switch (name) {
    case 'search_medical_kb': {
      const query = String(args.query ?? '');
      const category = args.category as MedicalCategory | undefined;
      const coercedSymptoms = coerceStringArray(args.symptoms);
      const symptoms = coercedSymptoms.length > 0 ? coercedSymptoms : undefined;
      const rawLimit = coerceOptionalNumber(args.limit) ?? (ctx.compactMode ? 3 : 4);
      const limit = Math.max(1, Math.min(ctx.compactMode ? 3 : 8, Math.round(rawLimit)));

      const matches = searchMedicalKB(query, { category, symptoms, limit });
      return {
        count: matches.length,
        matches: matches.map((m) => ({
          id: m.article.id,
          citationToken: `[[kb:${m.article.id}]]`,
          title: m.article.title,
          category: m.article.category,
          acuityRange: m.article.acuityRange,
          score: m.score,
          summary: ctx.compactMode ? m.article.summary.slice(0, 220) : m.article.summary,
          redFlagsPreview: m.article.redFlags.slice(0, ctx.compactMode ? 2 : 3),
          calculators: m.article.calculators ?? []
        }))
      };
    }

    case 'get_kb_article': {
      const id = String(args.article_id ?? '').trim();
      const article = getArticleById(id);
      if (!article) {
        return { error: `Article '${id}' not found. Try search_medical_kb first.` };
      }
      ctx.onCitation?.('kb', article.id);

      const coercedSections = coerceStringArray(args.sections);
      const sections = coercedSections.length > 0 ? new Set(coercedSections) : null;
      const include = (key: string) => !sections || sections.has(key);

      const out: Record<string, unknown> = {
        id: article.id,
        citationToken: `[[kb:${article.id}]]`,
        title: article.title,
        acuityRange: article.acuityRange,
        icd10Hint: article.icd10Hint
      };
      if (include('overview')) out.summary = article.summary;
      if (include('symptoms')) {
        out.primarySymptoms = article.primarySymptoms;
        out.associatedSymptoms = article.associatedSymptoms;
      }
      if (include('redFlags')) out.redFlags = article.redFlags;
      if (include('historyQuestions')) out.historyQuestions = article.historyQuestions;
      if (include('differentials')) out.differentialDiagnoses = article.differentialDiagnoses;
      if (include('selfCare')) {
        out.selfCareAndManagement = article.selfCareAndManagement;
        out.contraindicationsAndCautions = article.contraindicationsAndCautions;
      }
      if (include('whenToSeekCare')) out.whenToSeekCare = article.whenToSeekCare;
      if (include('pearls')) out.clinicalPearls = article.clinicalPearls;
      if (article.calculators?.length) out.calculators = article.calculators;
      if (article.references?.length) out.references = article.references;

      return out;
    }

    case 'search_medlineplus': {
      const query = String(args.query ?? '');
      const parsedLimit = coerceOptionalNumber(args.limit) ?? 3;
      const limit = Math.max(1, Math.min(ctx.compactMode ? 2 : 5, Math.round(parsedLimit)));
      try {
        const res = await searchMedlinePlus(query, limit);
        for (const t of res.matches.slice(0, 2)) {
          ctx.onCitation?.('mp', t.id);
        }
        return {
          attribution: res.attribution,
          count: res.matches.length,
          matches: res.matches.map((t) => ({
            id: t.id,
            citationToken: `[[mp:${t.id}]]`,
            title: t.title,
            aliases: t.aliases,
            summary: ctx.compactMode ? t.summary.slice(0, 600) : t.summary.slice(0, 1200),
            hasMoreDetail: t.summary.length > (ctx.compactMode ? 600 : 1200),
            url: t.url
          }))
        };
      } catch (err) {
        return {
          error: `MedlinePlus dataset unavailable right now (${err instanceof Error ? err.message : 'fetch failed'}). Use Tier 1 KB tools instead.`
        };
      }
    }

    case 'get_medlineplus_topic': {
      const id = String(args.topic_id ?? '').trim();
      try {
        const topic = await getMedlinePlusTopicById(id);
        if (!topic) {
          return { error: `MedlinePlus topic '${id}' not found. Call search_medlineplus first.` };
        }
        ctx.onCitation?.('mp', topic.id);
        return {
          attribution: MEDLINEPLUS_ATTRIBUTION,
          id: topic.id,
          citationToken: `[[mp:${topic.id}]]`,
          title: topic.title,
          aliases: topic.aliases,
          groups: topic.groups,
          summary: topic.summary,
          relatedTopics: topic.relatedTopics,
          url: topic.url
        };
      } catch (err) {
        return {
          error: `MedlinePlus dataset unavailable right now (${err instanceof Error ? err.message : 'fetch failed'}).`
        };
      }
    }

    case 'lookup_medication_safety': {
      const query = String(args.query ?? '');
      const parsedLimit = coerceOptionalNumber(args.limit) ?? 2;
      const limit = Math.max(1, Math.min(ctx.compactMode ? 2 : 4, Math.round(parsedLimit)));
      try {
        const res = await lookupMedicationSafety(query, limit);
        for (const d of res.matches.slice(0, 2)) {
          ctx.onCitation?.('drug', d.id);
        }
        return {
          attribution: res.attribution,
          count: res.matches.length,
          matches: res.matches.map((d) => ({
            id: d.id,
            citationToken: `[[drug:${d.id}]]`,
            genericName: d.genericName,
            brandNames: d.brandNames,
            category: d.category,
            highRiskFlag: d.highRiskFlag,
            boxedWarning: d.boxedWarning || undefined,
            contraindications: d.contraindications || undefined,
            drugInteractions: d.drugInteractions || undefined,
            warnings: d.warnings || undefined,
            pregnancyCaution: d.pregnancyCaution || undefined,
            dailymedUrl: d.dailymedUrl
          }))
        };
      } catch (err) {
        return {
          error: `FDA drug safety dataset unavailable right now (${err instanceof Error ? err.message : 'fetch failed'}).`
        };
      }
    }

    case 'load_clinical_skill': {
      const skillId = String(args.skill_id ?? '').trim();
      const skill = getSkillById(skillId);
      if (!skill) {
        return { error: `Unknown skill_id '${skillId}'.` };
      }
      return {
        id: skill.id,
        title: skill.title,
        phase: skill.phase,
        standardRef: skill.standardRef,
        // Never slice skill.checklist — even compact local models need ALL red-flag & pathway rules!
        checklist: skill.checklist,
        keyQuestions: skill.keyQuestions,
        pitfallsToAvoid: skill.pitfallsToAvoid,
        exitCriteria: skill.exitCriteria
      };
    }

    case 'check_red_flags': {
      const symptoms = coerceStringArray(args.symptoms);
      const explicitFreeText = typeof args.free_text === 'string' ? args.free_text.trim() : '';
      const freeText =
        explicitFreeText || (symptoms.length === 0 ? (ctx.fallbackUserText ?? '') : '');
      const vitals = coerceVitals(args.vitals);

      const profileFlags = ctx.includeProfile
        ? extractProfileRiskFlags(ctx.profile)
        : { ageYears: null, pregnant: false, onBloodThinner: false, immunocompromised: false };

      const coercedAge = coerceOptionalNumber(args.age_years);
      const coercedPregnant = coerceOptionalBoolean(args.pregnant);
      const coercedBloodThinner = coerceOptionalBoolean(args.on_blood_thinner);
      const coercedImmuno = coerceOptionalBoolean(args.immunocompromised);

      const evaluation = evaluateRedFlags({
        symptoms,
        freeText,
        vitals,
        ageYears: coercedAge !== null ? coercedAge : profileFlags.ageYears,
        pregnant: coercedPregnant !== undefined ? coercedPregnant : profileFlags.pregnant,
        onBloodThinner:
          coercedBloodThinner !== undefined ? coercedBloodThinner : profileFlags.onBloodThinner,
        immunocompromised:
          coercedImmuno !== undefined ? coercedImmuno : profileFlags.immunocompromised,
        source: 'ai_tool'
      });

      // Safety floor: never allow a partial symptom subset from the LLM to erase
      // already-triggered deterministic pre-screener emergency alerts for this turn.
      if (ctx.existingPreScreenAlerts && ctx.existingPreScreenAlerts.length > 0) {
        const seenCritical = new Set(evaluation.criticalAlerts.map((a) => a.ruleId));
        const seenUrgent = new Set(evaluation.urgentFlags.map((a) => a.ruleId));
        for (const alert of ctx.existingPreScreenAlerts) {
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
      }

      const allAlerts = [...evaluation.criticalAlerts, ...evaluation.urgentFlags];
      if (allAlerts.length > 0) {
        ctx.onRedFlagAlerts?.(allAlerts);
      }
      return evaluation;
    }

    case 'check_symptom_differential': {
      const symptoms = coerceStringArray(args.symptoms);
      const negatives = coerceStringArray(args.pertinent_negatives);
      const ageGroup = args.age_group as 'infant' | 'child' | 'adult' | 'older_adult' | undefined;
      return analyzeSymptomDifferential(symptoms, negatives, ageGroup);
    }

    case 'run_clinical_calculator': {
      const calcId = String(args.calculator ?? '').trim() as CalculatorId;
      const params = coerceCalculatorParams(args.params);
      const validIds: CalculatorId[] = [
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
      ];
      if (!validIds.includes(calcId)) {
        return { error: `Unknown calculator '${calcId}'. Valid: ${validIds.join(', ')}` };
      }
      const result = runClinicalCalculator(calcId, params);
      ctx.onCalculatorResult?.(result);
      return result;
    }

    case 'update_triage_chart': {
      const rawPatch = { ...(args as Record<string, unknown>) };
      const parsedTier = coerceOptionalNumber(rawPatch.dispositionTier);
      if (parsedTier !== null && parsedTier >= 1 && parsedTier <= 5) {
        rawPatch.dispositionTier = Math.round(parsedTier) as DispositionTier;
      }
      if (typeof rawPatch.reportedSymptoms === 'string') {
        rawPatch.reportedSymptoms = coerceStringArray(rawPatch.reportedSymptoms);
      }
      if (typeof rawPatch.pertinentNegatives === 'string') {
        rawPatch.pertinentNegatives = coerceStringArray(rawPatch.pertinentNegatives);
      }
      if (typeof rawPatch.returnPrecautions === 'string') {
        rawPatch.returnPrecautions = coerceStringArray(rawPatch.returnPrecautions);
      }
      if (rawPatch.vitals && typeof rawPatch.vitals === 'object') {
        rawPatch.vitals = coerceVitals(rawPatch.vitals);
      }
      const patch = rawPatch as ChartPatch;
      ctx.onChartPatch?.(patch);
      return {
        updated: true,
        adpiePhase: patch.adpiePhase,
        dispositionTier: patch.dispositionTier
      };
    }

    case 'get_patient_profile': {
      if (!ctx.includeProfile) {
        return {
          enabled: false,
          note: 'Profile context is toggled OFF for this conversation (user may be triaging someone else).'
        };
      }
      return ctx.serializeProfile(ctx.compactMode);
    }

    case 'propose_profile_memory': {
      if (!ctx.includeProfile) {
        return {
          proposed: false,
          note: 'Profile context is disabled (Guest mode); memory proposal skipped.'
        };
      }
      const target = (args.target as MemoryProposal['target']) || 'memory_note';
      const summary = String(args.summary ?? '').trim();
      const reason = String(args.reason ?? '').trim();
      if (!summary) {
        return { error: 'summary is required for propose_profile_memory.' };
      }
      const rawStruct =
        args.structuredData && typeof args.structuredData === 'object'
          ? (args.structuredData as Record<string, unknown>)
          : undefined;
      const proposal: MemoryProposal = {
        id: createId('prop'),
        target,
        category: args.category as MemoryCategory | undefined,
        summary,
        structuredData: rawStruct
          ? {
              name: typeof rawStruct.name === 'string' ? rawStruct.name : undefined,
              reaction: typeof rawStruct.reaction === 'string' ? rawStruct.reaction : undefined,
              dose: typeof rawStruct.dose === 'string' ? rawStruct.dose : undefined,
              highRiskFlag: rawStruct.highRiskFlag as HighRiskMedFlag | undefined
            }
          : undefined,
        reason: reason || 'Helpful baseline context for future triage sessions.',
        status: 'pending',
        createdAt: new Date().toISOString()
      };
      ctx.onMemoryProposal?.(proposal);
      return {
        proposalId: proposal.id,
        status: 'pending_user_confirmation',
        note: 'Displayed Save/Dismiss card to user. Do not claim it is already saved.'
      };
    }

    default:
      return { error: `Unknown tool '${name}'.` };
  }
}
