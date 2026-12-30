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
  onRedFlagAlerts?: (alerts: RedFlagAlert[]) => void;
  onCalculatorResult?: (result: CalculatorResult) => void;
  onChartPatch?: (patch: ChartPatch) => void;
  onCitation?: (kind: 'kb' | 'mp' | 'drug', id: string) => void;
  onMemoryProposal?: (proposal: MemoryProposal) => void;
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
      const symptoms = Array.isArray(args.symptoms)
        ? args.symptoms.map((s) => String(s))
        : undefined;
      const rawLimit = typeof args.limit === 'number' ? args.limit : ctx.compactMode ? 3 : 4;
      const limit = Math.max(1, Math.min(ctx.compactMode ? 3 : 8, rawLimit));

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

      const sections = Array.isArray(args.sections)
        ? new Set(args.sections.map((s) => String(s)))
        : null;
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
      const limit = Math.max(
        1,
        Math.min(ctx.compactMode ? 2 : 5, typeof args.limit === 'number' ? args.limit : 3)
      );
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
      const limit = Math.max(
        1,
        Math.min(ctx.compactMode ? 2 : 4, typeof args.limit === 'number' ? args.limit : 2)
      );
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
      const symptoms = Array.isArray(args.symptoms) ? args.symptoms.map(String) : [];
      const freeText = typeof args.free_text === 'string' ? args.free_text : '';
      const vitals = (args.vitals && typeof args.vitals === 'object' ? args.vitals : {}) as VitalSigns;

      const profileFlags = ctx.includeProfile
        ? extractProfileRiskFlags(ctx.profile)
        : { ageYears: null, pregnant: false, onBloodThinner: false, immunocompromised: false };

      const evaluation = evaluateRedFlags({
        symptoms,
        freeText,
        vitals,
        ageYears: typeof args.age_years === 'number' ? args.age_years : profileFlags.ageYears,
        pregnant: typeof args.pregnant === 'boolean' ? args.pregnant : profileFlags.pregnant,
        onBloodThinner:
          typeof args.on_blood_thinner === 'boolean'
            ? args.on_blood_thinner
            : profileFlags.onBloodThinner,
        immunocompromised:
          typeof args.immunocompromised === 'boolean'
            ? args.immunocompromised
            : profileFlags.immunocompromised,
        source: 'ai_tool'
      });

      const allAlerts = [...evaluation.criticalAlerts, ...evaluation.urgentFlags];
      if (allAlerts.length > 0) {
        ctx.onRedFlagAlerts?.(allAlerts);
      }
      return evaluation;
    }

    case 'check_symptom_differential': {
      const symptoms = Array.isArray(args.symptoms) ? args.symptoms.map(String) : [];
      const negatives = Array.isArray(args.pertinent_negatives)
        ? args.pertinent_negatives.map(String)
        : [];
      const ageGroup = args.age_group as 'infant' | 'child' | 'adult' | 'older_adult' | undefined;
      return analyzeSymptomDifferential(symptoms, negatives, ageGroup);
    }

    case 'run_clinical_calculator': {
      const calcId = String(args.calculator ?? '') as CalculatorId;
      const params =
        args.params && typeof args.params === 'object'
          ? (args.params as Record<string, unknown>)
          : {};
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
      const patch = args as ChartPatch;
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
