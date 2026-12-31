import { getArticleById } from '../kb';
import { getCachedDrugSafety } from '../kb/drugSafety';
import { stripNegatedClauses } from '../kb/redFlags/negation';
import { searchMedicalKB } from '../kb/search';
import type { HealthProfile, MedicalArticle, RedFlagAlert } from '../types/medical';

export interface CompactPreGroundingResult {
  block: string;
  matchedArticleIds: string[];
  matchedDrugIds: string[];
}

function formatCompactProfileSummary(
  includeProfile: boolean,
  profile: HealthProfile | null
): string | null {
  if (!includeProfile || !profile) return null;
  const profBits: string[] = [];
  if (profile.ageYears !== null) profBits.push(`Age ${profile.ageYears}`);
  if (profile.biologicalSex) profBits.push(profile.biologicalSex);
  if (profile.pregnancyStatus && profile.pregnancyStatus !== 'not_applicable') {
    profBits.push(`Pregnancy: ${profile.pregnancyStatus}`);
  }
  if (profile.allergies.length > 0) {
    profBits.push(
      `Allergies: ${profile.allergies.map((a) => `${a.substance} (${a.reaction})`).join(', ')}`
    );
  }
  if (profile.medications.length > 0) {
    profBits.push(
      `Medications: ${profile.medications
        .map((m) =>
          m.highRiskFlag !== 'none' ? `${m.name} [HIGH-RISK: ${m.highRiskFlag}]` : m.name
        )
        .join(', ')}`
    );
  }
  if (profile.chronicConditions.length > 0) {
    profBits.push(`Conditions: ${profile.chronicConditions.join(', ')}`);
  }
  return profBits.length > 0 ? `[PATIENT PROFILE SUMMARY]: ${profBits.join(' | ')}` : null;
}

function selectCompactKbArticles(
  positiveText: string,
  fallbackText: string,
  preScreenAlerts: RedFlagAlert[]
): MedicalArticle[] {
  // 1. Pin articles directly linked from triggered pre-screener alerts FIRST so
  //    an emergency monograph (e.g., DVT, preeclampsia, head injury) is never shadowed.
  const pinnedArticles = preScreenAlerts
    .map((a) => (a.kbArticleId ? getArticleById(a.kbArticleId) : undefined))
    .filter((a): a is MedicalArticle => Boolean(a));

  const seenIds = new Set<string>();
  const topArticles: MedicalArticle[] = [];
  for (const art of pinnedArticles) {
    if (!seenIds.has(art.id)) {
      seenIds.add(art.id);
      topArticles.push(art);
    }
  }

  // 2. Supplement via negation-stripped Tier 1 KB search so denied symptoms
  //    ("NO chest pain", "no slurred speech", "no flank pain") never pollute matches.
  const kbMatches = searchMedicalKB(positiveText || fallbackText, { limit: 3 }).filter(
    (m) => m.score >= 8
  );
  for (const m of kbMatches) {
    if (topArticles.length >= 2) break;
    if (!seenIds.has(m.article.id)) {
      seenIds.add(m.article.id);
      topArticles.push(m.article);
    }
  }

  return topArticles;
}

function formatGroundedKbSection(
  topArticles: MedicalArticle[],
  preScreenAlerts: RedFlagAlert[]
): string | null {
  if (topArticles.length === 0) return null;
  const primary = topArticles[0];
  const kbLines: string[] = [
    `Primary Match: ${primary.title} [[kb:${primary.id}]] (Acuity: ${primary.acuityRange})`
  ];
  if (topArticles[1]) {
    kbLines.push(
      `Secondary Match: ${topArticles[1].title} [[kb:${topArticles[1].id}]] (Acuity: ${topArticles[1].acuityRange})`
    );
  }

  const wtsc = primary.whenToSeekCare;
  const hasTriggeredEmergency = preScreenAlerts.some((a) => a.tier <= 2);

  if (hasTriggeredEmergency) {
    // Emergency pre-screener fired: highlight urgent/emergency disposition criteria prominently
    if (wtsc.emergency911.length > 0) {
      kbLines.push(`- Tier 1 (Call 911): ${wtsc.emergency911.slice(0, 2).join('; ')}`);
    }
    if (wtsc.emergencyDeptNow.length > 0) {
      kbLines.push(`- Tier 2 (ER Now): ${wtsc.emergencyDeptNow.slice(0, 2).join('; ')}`);
    }
    if (primary.redFlags.length > 0) {
      kbLines.push(`- Red Flags: ${primary.redFlags.slice(0, 4).join('; ')}`);
    }
  } else {
    // No emergency pre-screen fired: lead with non-emergent care guidance so small models
    // do not panic-escalate mild self-limited illnesses to Tier 1/2
    if (primary.selfCareAndManagement.length > 0) {
      kbLines.push(
        `- Tier 5 (Supportive Home Care): ${primary.selfCareAndManagement.slice(0, 2).join('; ')}`
      );
    }
    if (wtsc.routinePrimaryCare.length > 0) {
      kbLines.push(`- Tier 4 (Primary Care 24-72h): ${wtsc.routinePrimaryCare.slice(0, 2).join('; ')}`);
    }
    if (wtsc.urgentSameDay.length > 0) {
      kbLines.push(`- Tier 3 (Urgent Care 4-24h): ${wtsc.urgentSameDay.slice(0, 2).join('; ')}`);
    }
    const conditionalEscalations = [
      ...wtsc.emergency911.slice(0, 1),
      ...wtsc.emergencyDeptNow.slice(0, 1)
    ];
    if (conditionalEscalations.length > 0) {
      kbLines.push(
        `- Return Precautions (ONLY escalate to ER/911 if these warning signs are present or develop): ${conditionalEscalations.join('; ')}`
      );
    }
  }

  if (primary.contraindicationsAndCautions.length > 0) {
    kbLines.push(`- Key Cautions: ${primary.contraindicationsAndCautions.slice(0, 3).join('; ')}`);
  }
  if (primary.calculators && primary.calculators.length > 0) {
    kbLines.push(`- Relevant Calculator(s): ${primary.calculators.join(', ')}`);
  }

  return `[GROUNDED LOCAL KB REFERENCE]:\n${kbLines.join('\n')}`;
}

function formatCachedDrugSafetySection(
  positiveText: string,
  fallbackText: string,
  includeProfile: boolean,
  profile: HealthProfile | null
): { section: string | null; matchedDrugIds: string[] } {
  const drugDataset = getCachedDrugSafety();
  if (!drugDataset) return { section: null, matchedDrugIds: [] };

  const searchCorpus = [
    positiveText || fallbackText,
    ...(includeProfile && profile ? profile.medications.map((m) => m.name) : [])
  ]
    .join(' ')
    .toLowerCase();

  const matchedDrugIds: string[] = [];
  const drugHits: string[] = [];

  for (const d of drugDataset.drugs) {
    if (drugHits.length >= 2) break;
    const names = [d.genericName, ...d.brandNames]
      .map((n) => n.toLowerCase().trim())
      .filter((n) => n.length >= 4);
    const matched = names.some((n) => {
      const idx = searchCorpus.indexOf(n);
      if (idx === -1) return false;
      const before = idx > 0 ? searchCorpus[idx - 1] : ' ';
      const after = idx + n.length < searchCorpus.length ? searchCorpus[idx + n.length] : ' ';
      return !/[a-z0-9]/.test(before) && !/[a-z0-9]/.test(after);
    });
    if (matched) {
      matchedDrugIds.push(d.id);
      const cue = [
        d.highRiskFlag !== 'none' ? `Flag=${d.highRiskFlag}` : '',
        d.boxedWarning ? `Boxed Warning: ${d.boxedWarning.slice(0, 180)}` : '',
        d.drugInteractions ? `Interactions: ${d.drugInteractions.slice(0, 180)}` : ''
      ]
        .filter(Boolean)
        .join(' | ');
      if (cue) {
        drugHits.push(`- ${d.genericName} [[drug:${d.id}]]: ${cue}`);
      }
    }
  }

  return {
    section: drugHits.length > 0 ? `[FDA DRUG SAFETY]:\n${drugHits.join('\n')}` : null,
    matchedDrugIds
  };
}

/**
 * Deterministic (<3 ms) code-first clinical pre-grounding for compact/local models
 * (Chrome Built-in AI and WebLLM). Supplies profile risk flags, pinned/negation-clean
 * Tier 1 KB monographs, and cached FDA drug cues directly inside the user context.
 */
export function buildCompactPreGroundingBlock(
  combinedText: string,
  includeProfile: boolean,
  profile: HealthProfile | null,
  preScreenAlerts: RedFlagAlert[]
): CompactPreGroundingResult {
  const parts: string[] = [];

  const profileSection = formatCompactProfileSummary(includeProfile, profile);
  if (profileSection) parts.push(profileSection);

  const positiveText = stripNegatedClauses(combinedText);
  const topArticles = selectCompactKbArticles(positiveText, combinedText, preScreenAlerts);
  const kbSection = formatGroundedKbSection(topArticles, preScreenAlerts);
  if (kbSection) parts.push(kbSection);

  const drugRes = formatCachedDrugSafetySection(
    positiveText,
    combinedText,
    includeProfile,
    profile
  );
  if (drugRes.section) parts.push(drugRes.section);

  return {
    block: parts.length > 0 ? `\n\n${parts.join('\n\n')}` : '',
    matchedArticleIds: topArticles.map((a) => a.id),
    matchedDrugIds: drugRes.matchedDrugIds
  };
}
