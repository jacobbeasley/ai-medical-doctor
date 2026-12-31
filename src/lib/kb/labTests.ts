import type { LabTestEntry, LabTestsDataset } from '../types/medical';

let cachedDataset: LabTestsDataset | null = null;
let cachedLabMap: Map<string, LabTestEntry> = new Map();
let loadPromise: Promise<LabTestsDataset> | null = null;

export const LAB_TESTS_ATTRIBUTION =
  'Source: MedlinePlus Medical Tests, National Library of Medicine (U.S. Government Public Domain). NLM/NIH does not endorse TriageKit.';

function indexCachedLabs(dataset: LabTestsDataset | null): void {
  cachedLabMap = new Map();
  if (!dataset) return;
  for (const t of dataset.tests) {
    cachedLabMap.set(t.id, t);
  }
}

export function getLabTestsAssetUrl(): string {
  const base =
    typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL
      ? import.meta.env.BASE_URL
      : './';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const buildId = typeof __BUILD_ID__ !== 'undefined' ? __BUILD_ID__ : 'dev';
  return `${normalizedBase}data/lab-tests.json?v=${encodeURIComponent(buildId)}`;
}

export function setLabTestsDatasetForTests(dataset: LabTestsDataset | null): void {
  cachedDataset = dataset;
  indexCachedLabs(dataset);
  loadPromise = null;
}

export async function loadLabTests(): Promise<LabTestsDataset> {
  if (cachedDataset) return cachedDataset;
  if (loadPromise) return loadPromise;

  loadPromise = (async () => {
    const url = getLabTestsAssetUrl();
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Unable to load NIH Lab Tests index (${res.status})`);
    }
    const json = (await res.json()) as LabTestsDataset;
    if (!json || !Array.isArray(json.tests)) {
      throw new Error('Malformed lab-tests.json payload');
    }
    cachedDataset = json;
    indexCachedLabs(json);
    return json;
  })();

  try {
    return await loadPromise;
  } catch (err) {
    loadPromise = null;
    throw err;
  }
}

export function getCachedLabTests(): LabTestsDataset | null {
  return cachedDataset;
}

export function getCachedLabTestById(id: string): LabTestEntry | undefined {
  return cachedLabMap.get(id);
}

export async function getLabTestById(id: string): Promise<LabTestEntry | undefined> {
  const data = await loadLabTests();
  return data.tests.find((t) => t.id === id);
}

const LAB_QUERY_SYNONYMS: Record<string, string[]> = {
  'k+': ['potassium'],
  'na+': ['sodium'],
  'cr': ['creatinine'],
  'egfr': ['glomerular filtration rate', 'gfr', 'kidney'],
  'bun': ['blood urea nitrogen'],
  'hgb': ['hemoglobin'],
  'hb': ['hemoglobin'],
  'hct': ['hematocrit'],
  'wbc': ['white blood count', 'complete blood count'],
  'rbc': ['red blood cell', 'complete blood count'],
  'plt': ['platelet'],
  'cbc': ['complete blood count'],
  'cmp': ['comprehensive metabolic panel'],
  'bmp': ['basic metabolic panel'],
  'lft': ['liver function tests'],
  'alt': ['alt blood test'],
  'ast': ['ast test'],
  'alp': ['alkaline phosphatase'],
  'a1c': ['hemoglobin a1c'],
  'hba1c': ['hemoglobin a1c'],
  'tsh': ['tsh thyroid-stimulating hormone'],
  'ua': ['urinalysis'],
  'crp': ['c-reactive protein'],
  'esr': ['erythrocyte sedimentation rate'],
  'inr': ['prothrombin time', 'pt/inr'],
  'ptt': ['partial thromboplastin time'],
  'bnp': ['natriuretic peptide'],
  'ddimer': ['d-dimer'],
  'd-dimer': ['d-dimer'],
  'trop': ['troponin'],
  'abg': ['blood oxygen level', 'arterial blood gas']
};

export function searchLabTestsInMemory(
  dataset: LabTestsDataset,
  query: string,
  limit = 12
): LabTestEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return dataset.tests.slice(0, limit);

  const rawTokens = q.split(/[\s,;/]+/).filter((t) => t.length >= 1);
  const expandedQueries = new Set<string>([q]);
  const expandedTokens = new Set<string>();
  for (const tok of rawTokens) {
    if (tok.length >= 2 || LAB_QUERY_SYNONYMS[tok]) {
      expandedTokens.add(tok);
    }
    const syns = LAB_QUERY_SYNONYMS[tok];
    if (syns) {
      for (const s of syns) {
        expandedQueries.add(s);
        for (const st of s.split(/\s+/)) {
          if (st.length >= 2) expandedTokens.add(st);
        }
      }
    }
  }

  const scored: Array<{ test: LabTestEntry; score: number }> = [];

  for (const test of dataset.tests) {
    const titleLow = test.title.toLowerCase();
    const aliasLow = test.aliases.join(' ').toLowerCase();
    const bodyLow = `${test.whatIsIt} ${test.usedFor} ${test.whatResultsMean}`.toLowerCase();

    let score = 0;
    for (const eq of expandedQueries) {
      if (titleLow === eq || test.aliases.some((a) => a.toLowerCase() === eq)) score += 120;
      else if (titleLow.startsWith(eq)) score += 75;
      else if (titleLow.includes(eq)) score += 50;
      else if (aliasLow.includes(eq)) score += 45;
    }

    if (bodyLow.includes(q)) score += 10;

    for (const tok of expandedTokens) {
      if (titleLow.includes(tok)) score += 18;
      if (aliasLow.includes(tok)) score += 14;
      if (bodyLow.includes(tok)) score += 3;
    }

    if (score > 0) {
      scored.push({ test, score });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.test.title.localeCompare(b.test.title));
  return scored.slice(0, limit).map((s) => s.test);
}

export async function lookupLabTest(
  query: string,
  limit = 4
): Promise<{ attribution: string; totalAvailable: number; matches: LabTestEntry[] }> {
  const dataset = await loadLabTests();
  return {
    attribution: dataset.attribution || LAB_TESTS_ATTRIBUTION,
    totalAvailable: dataset.count,
    matches: searchLabTestsInMemory(dataset, query, limit)
  };
}
