import type { MedicalArticle, MedicalCategory } from '../types/medical';
import { MEDICAL_ARTICLES } from './index';

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with',
  'by', 'from', 'is', 'am', 'are', 'was', 'were', 'be', 'been', 'have', 'has', 'had',
  'do', 'does', 'did', 'my', 'me', 'i', 'im', 'ive', 'it', 'its', 'this', 'that',
  'very', 'really', 'feel', 'feeling', 'getting', 'having', 'like', 'some', 'about'
]);

const CLINICAL_SYNONYMS: Record<string, string[]> = {
  'heart attack': ['acute', 'coronary', 'syndrome', 'myocardial', 'infarction', 'chest', 'pressure'],
  'chest pain': ['acute', 'coronary', 'syndrome', 'pulmonary', 'embolism', 'angina', 'gerd'],
  'stomach flu': ['gastroenteritis', 'norovirus', 'vomiting', 'diarrhea'],
  'food poisoning': ['gastroenteritis', 'vomiting', 'diarrhea', 'nausea'],
  'pink eye': ['conjunctivitis', 'red', 'eye', 'discharge'],
  'strep': ['pharyngitis', 'streptococcal', 'sore', 'throat', 'tonsillitis', 'centor'],
  'sore throat': ['pharyngitis', 'strep', 'tonsillitis', 'uri'],
  'blood clot': ['dvt', 'deep', 'vein', 'thrombosis', 'pulmonary', 'embolism'],
  'clot in leg': ['deep', 'vein', 'thrombosis', 'dvt', 'calf', 'swelling'],
  'lung clot': ['pulmonary', 'embolism', 'pe', 'pleuritic', 'dyspnea'],
  'short of breath': ['dyspnea', 'shortness', 'breath', 'asthma', 'pneumonia', 'embolism'],
  'cant breathe': ['shortness', 'breath', 'anaphylaxis', 'asthma', 'embolism'],
  'dizzy': ['vertigo', 'bppv', 'dizziness', 'lightheadedness', 'dehydration', 'stroke'],
  'room spinning': ['vertigo', 'bppv', 'vestibular'],
  'shingles': ['herpes', 'zoster', 'dermatome', 'blisters'],
  'hives': ['urticaria', 'welts', 'angioedema', 'anaphylaxis'],
  'poison ivy': ['contact', 'dermatitis', 'itchy', 'rash'],
  'uti': ['urinary', 'tract', 'infection', 'burning', 'urination', 'pyelonephritis'],
  'pee burns': ['burning', 'urination', 'uti', 'bladder', 'infection'],
  'twisted ankle': ['ankle', 'sprain', 'ottawa', 'fracture'],
  'rolled ankle': ['ankle', 'sprain', 'ottawa'],
  'back pain': ['low', 'back', 'lumbar', 'sciatica', 'cauda', 'equina'],
  'low blood sugar': ['hypoglycemia', 'diabetic', 'emergencies', 'glucose'],
  'high blood sugar': ['dka', 'diabetic', 'ketoacidosis', 'hyperglycemia'],
  'high bp': ['hypertensive', 'crisis', 'hypertension', 'blood', 'pressure'],
  'racing heart': ['palpitations', 'afib', 'arrhythmia', 'tachycardia'],
  'throat closing': ['anaphylaxis', 'angioedema', 'airway', 'epipen'],
  'earache': ['otitis', 'media', 'externa', 'ear', 'infection'],
  'swimmers ear': ['otitis', 'externa', 'ear', 'canal'],
  'tylenol': ['acetaminophen', 'otc', 'analgesics', 'safety'],
  'advil': ['ibuprofen', 'nsaid', 'otc', 'analgesics', 'safety'],
  'motrin': ['ibuprofen', 'nsaid', 'otc', 'analgesics', 'safety'],
  'aleve': ['naproxen', 'nsaid', 'otc', 'analgesics', 'safety'],
  'heartburn': ['gerd', 'acid', 'reflux', 'peptic', 'ulcer'],
  'gallbladder': ['cholecystitis', 'biliary', 'colic', 'gallstones'],
  'appendix': ['appendicitis', 'right', 'lower', 'quadrant'],
  'barking cough': ['croup', 'stridor', 'pediatric', 'laryngotracheobronchitis'],
  'croup': ['croup', 'stridor', 'barking', 'pediatric'],
  'rsv': ['rsv', 'bronchiolitis', 'infant', 'wheezing'],
  'kawasaki': ['kawasaki', 'strawberry', 'tongue', 'misc', 'pediatric'],
  'preeclampsia': ['preeclampsia', 'postpartum', 'pregnancy', 'hypertension', 'hellp'],
  'testicle pain': ['testicular', 'torsion', 'scrotal', 'epididymitis'],
  'ripping chest': ['aortic', 'dissection', 'thoracic', 'tearing'],
  'temporal arteritis': ['giant', 'cell', 'arteritis', 'gca', 'polymyalgia', 'pmr'],
  'polymyalgia': ['polymyalgia', 'rheumatica', 'pmr', 'giant', 'cell', 'arteritis'],
  'guillain barre': ['guillain', 'barre', 'gbs', 'ascending', 'weakness'],
  'bells palsy': ['bells', 'palsy', 'facial', 'paralysis', 'stroke'],
  'broken blood vessel eye': ['subconjunctival', 'hemorrhage', 'eye', 'glaucoma'],
  'glaucoma': ['angle', 'closure', 'glaucoma', 'eye', 'halos'],
  'carbon monoxide': ['carbon', 'monoxide', 'co', 'poisoning', 'heater'],
  'serotonin syndrome': ['serotonin', 'syndrome', 'toxicity', 'clonus', 'nms'],
  'stevens johnson': ['stevens', 'johnson', 'sjs', 'ten', 'blistering', 'drug'],
  'heat stroke': ['heat', 'stroke', 'exhaustion', 'hypothermia'],
  'bullseye rash': ['lyme', 'erythema', 'migrans', 'tick'],
  'tick bite': ['lyme', 'erythema', 'migrans', 'tick'],
  'gout': ['gout', 'podagra', 'septic', 'arthritis', 'hot', 'joint'],
  'septic arthritis': ['septic', 'arthritis', 'gout', 'hot', 'swollen', 'joint'],
  'pancreatitis': ['pancreatitis', 'epigastric', 'back', 'lipase'],
  'thyroid storm': ['thyroid', 'storm', 'adrenal', 'crisis', 'hyperkalemia'],
  'high potassium': ['hyperkalemia', 'potassium', 'electrolyte', 'adrenal']
};

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/[\s-]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
}

function expandQueryTokens(rawQuery: string): string[] {
  const lowered = rawQuery.toLowerCase();
  const base = tokenize(lowered);
  const expanded = new Set<string>(base);

  for (const [phrase, syns] of Object.entries(CLINICAL_SYNONYMS)) {
    if (lowered.includes(phrase)) {
      for (const s of syns) expanded.add(s);
    }
  }
  return Array.from(expanded);
}

interface IndexedDoc {
  article: MedicalArticle;
  titleTokens: Set<string>;
  aliasTokens: Set<string>;
  symptomTokens: Set<string>;
  allTokenFreq: Map<string, number>;
  docLen: number;
}

const INDEXED_DOCS: IndexedDoc[] = MEDICAL_ARTICLES.map((article) => {
  const titleTokens = new Set(tokenize(article.title));
  const aliasTokens = new Set(tokenize(article.aliases.join(' ')));
  const symptomTokens = new Set(
    tokenize([...article.primarySymptoms, ...article.associatedSymptoms].join(' '))
  );
  const fullText = [
    article.title,
    article.title,
    ...article.aliases,
    ...article.primarySymptoms,
    ...article.associatedSymptoms,
    article.summary,
    ...article.redFlags,
    ...article.clinicalPearls
  ].join(' ');
  const tokens = tokenize(fullText);
  const freq = new Map<string, number>();
  for (const t of tokens) {
    freq.set(t, (freq.get(t) ?? 0) + 1);
  }
  return {
    article,
    titleTokens,
    aliasTokens,
    symptomTokens,
    allTokenFreq: freq,
    docLen: tokens.length || 1
  };
});

const AVG_DOC_LEN =
  INDEXED_DOCS.reduce((sum, d) => sum + d.docLen, 0) / Math.max(INDEXED_DOCS.length, 1);

const DOC_FREQ = new Map<string, number>();
for (const doc of INDEXED_DOCS) {
  for (const tok of doc.allTokenFreq.keys()) {
    DOC_FREQ.set(tok, (DOC_FREQ.get(tok) ?? 0) + 1);
  }
}

export interface KBSearchMatch {
  article: MedicalArticle;
  score: number;
}

export function searchMedicalKB(
  query: string,
  options?: {
    category?: MedicalCategory;
    symptoms?: string[];
    limit?: number;
  }
): KBSearchMatch[] {
  const limit = options?.limit ?? 8;
  const combinedQuery = [query, ...(options?.symptoms ?? [])].join(' ').trim();
  const lowered = combinedQuery.toLowerCase();

  let candidates = INDEXED_DOCS;
  if (options?.category) {
    candidates = candidates.filter((d) => d.article.category === options.category);
  }

  if (!combinedQuery) {
    return candidates.slice(0, limit).map((d) => ({ article: d.article, score: 1 }));
  }

  const queryTokens = expandQueryTokens(combinedQuery);
  const N = INDEXED_DOCS.length;
  const k1 = 1.5;
  const b = 0.75;

  const results: KBSearchMatch[] = [];

  for (const doc of candidates) {
    let score = 0;

    // Exact phrase boosts in title & aliases
    const titleLow = doc.article.title.toLowerCase();
    if (lowered && titleLow.includes(lowered)) score += 16;
    for (const alias of doc.article.aliases) {
      const al = alias.toLowerCase();
      if (lowered.includes(al) || al.includes(lowered)) {
        score += 14;
      }
    }

    // BM25 + field boosts
    for (const tok of queryTokens) {
      const tf = doc.allTokenFreq.get(tok) ?? 0;
      if (tf > 0) {
        const df = DOC_FREQ.get(tok) ?? 0;
        const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
        const bm25 = idf * ((tf * (k1 + 1)) / (tf + k1 * (1 - b + (b * doc.docLen) / AVG_DOC_LEN)));
        score += bm25;
      }

      if (doc.titleTokens.has(tok)) score += 4.5;
      if (doc.aliasTokens.has(tok)) score += 4.0;
      if (doc.symptomTokens.has(tok)) score += 2.5;

      // Substring prefix boost for partial search typing in Wiki
      if (tok.length >= 3) {
        for (const t of doc.titleTokens) {
          if (t.startsWith(tok) && t !== tok) {
            score += 2.0;
            break;
          }
        }
        for (const a of doc.aliasTokens) {
          if (a.startsWith(tok) && a !== tok) {
            score += 1.5;
            break;
          }
        }
      }
    }

    if (score > 0.25) {
      results.push({ article: doc.article, score: Number(score.toFixed(2)) });
    }
  }

  results.sort((a, b) => b.score - a.score || a.article.defaultMaxTier - b.article.defaultMaxTier);
  return results.slice(0, limit);
}

export interface DifferentialAnalysis {
  mustNotMiss: Array<{
    articleId: string;
    title: string;
    matchedSymptoms: string[];
    acuityRange: string;
    keyRedFlag: string;
  }>;
  likelyPatterns: Array<{
    articleId: string;
    title: string;
    matchedSymptoms: string[];
    acuityRange: string;
    summary: string;
  }>;
  suggestedNextQuestions: string[];
}

const GENERIC_SYMPTOM_TOKENS = new Set([
  'pain', 'ache', 'mild', 'severe', 'acute', 'sudden', 'new', 'high', 'low',
  'area', 'side', 'sided', 'one', 'two', 'worse', 'better', 'chronic'
]);

export function analyzeSymptomDifferential(
  symptoms: string[],
  pertinentNegatives: string[] = [],
  ageGroup?: 'infant' | 'child' | 'adult' | 'older_adult'
): DifferentialAnalysis {
  const rawSymptomsLow = symptoms.map((s) => s.toLowerCase().trim()).filter(Boolean);
  const posTokens = new Set(tokenize(symptoms.join(' ')));
  const negTokens = new Set(tokenize(pertinentNegatives.join(' ')));

  const scored: Array<{
    article: MedicalArticle;
    score: number;
    matchedSymptoms: string[];
  }> = [];

  const matchSymptomPhrase = (phrase: string): { matched: boolean; weight: number } => {
    const low = phrase.toLowerCase();
    for (const userSym of rawSymptomsLow) {
      if (userSym === low || userSym.includes(low) || low.includes(userSym)) {
        return { matched: true, weight: 10 };
      }
    }
    const stoks = tokenize(phrase);
    const negOverlap = stoks.filter((t) => negTokens.has(t));
    if (negOverlap.length > 0) return { matched: false, weight: -2 };

    const specificOverlap = stoks.filter((t) => posTokens.has(t) && !GENERIC_SYMPTOM_TOKENS.has(t));
    const allOverlap = stoks.filter((t) => posTokens.has(t));
    if (specificOverlap.length > 0 && allOverlap.length / Math.max(stoks.length, 1) >= 0.5) {
      return { matched: true, weight: 3 + specificOverlap.length * 2 };
    }
    return { matched: false, weight: 0 };
  };

  for (const article of MEDICAL_ARTICLES) {
    if (article.id === 'otc-analgesics-safety') continue;

    const matched: string[] = [];
    let score = 0;

    for (const sym of article.primarySymptoms) {
      const m = matchSymptomPhrase(sym);
      if (m.matched) {
        matched.push(sym);
        score += m.weight + 2;
      } else {
        score += m.weight;
      }
    }

    for (const sym of article.associatedSymptoms) {
      const m = matchSymptomPhrase(sym);
      if (m.matched) {
        if (!matched.includes(sym)) matched.push(sym);
        score += m.weight;
      } else {
        score += m.weight * 0.5;
      }
    }

    // Exact alias match bonus
    for (const alias of article.aliases) {
      const al = alias.toLowerCase();
      if (rawSymptomsLow.some((u) => u.includes(al) || al.includes(u))) {
        score += 6;
      }
    }

    if (ageGroup === 'infant' && article.id === 'fever-evaluation' && posTokens.has('fever')) {
      score += 5;
    }
    if (ageGroup === 'older_adult' && (article.id === 'sepsis' || article.id === 'acute-coronary-syndrome' || article.id === 'stroke-tia') && score > 0) {
      score += 2;
    }

    if (score >= 4 && matched.length > 0) {
      scored.push({ article, score, matchedSymptoms: matched.slice(0, 5) });
    }
  }

  scored.sort((a, b) => b.score - a.score);

  const mustNotMiss = scored
    .filter((s) => s.article.defaultMaxTier <= 2 || s.article.category === 'emergency')
    .slice(0, 3)
    .map((s) => ({
      articleId: s.article.id,
      title: s.article.title,
      matchedSymptoms: s.matchedSymptoms,
      acuityRange: s.article.acuityRange,
      keyRedFlag: s.article.redFlags[0] ?? ''
    }));

  const mustIds = new Set(mustNotMiss.map((m) => m.articleId));
  const likelyPatterns = scored
    .filter((s) => !mustIds.has(s.article.id))
    .slice(0, 4)
    .map((s) => ({
      articleId: s.article.id,
      title: s.article.title,
      matchedSymptoms: s.matchedSymptoms,
      acuityRange: s.article.acuityRange,
      summary: s.article.summary
    }));

  const questions: string[] = [];
  for (const item of [...mustNotMiss.slice(0, 2), ...likelyPatterns.slice(0, 2)]) {
    const art = MEDICAL_ARTICLES.find((a) => a.id === item.articleId);
    if (art) {
      for (const q of art.historyQuestions.slice(0, 2)) {
        if (!questions.includes(q) && questions.length < 5) {
          questions.push(q);
        }
      }
    }
  }

  return {
    mustNotMiss,
    likelyPatterns,
    suggestedNextQuestions: questions
  };
}
