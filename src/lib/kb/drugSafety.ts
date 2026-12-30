import type { DrugSafetyDataset, DrugSafetyEntry } from '../types/medical';

let cachedDataset: DrugSafetyDataset | null = null;
let cachedDrugMap: Map<string, DrugSafetyEntry> = new Map();
let loadPromise: Promise<DrugSafetyDataset> | null = null;

export const DRUG_SAFETY_ATTRIBUTION =
  'Source: U.S. Food and Drug Administration (openFDA / DailyMed SPL — U.S. Government Public Domain). Educational reference only; verify with a pharmacist or clinician.';

function indexCachedDrugs(dataset: DrugSafetyDataset | null): void {
  cachedDrugMap = new Map();
  if (!dataset) return;
  for (const d of dataset.drugs) {
    cachedDrugMap.set(d.id, d);
  }
}

export function getDrugSafetyAssetUrl(): string {
  const base =
    typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL
      ? import.meta.env.BASE_URL
      : './';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const buildId = typeof __BUILD_ID__ !== 'undefined' ? __BUILD_ID__ : 'dev';
  return `${normalizedBase}data/drug-safety.json?v=${encodeURIComponent(buildId)}`;
}

export function setDrugSafetyDatasetForTests(dataset: DrugSafetyDataset | null): void {
  cachedDataset = dataset;
  indexCachedDrugs(dataset);
  loadPromise = null;
}

export async function loadDrugSafety(): Promise<DrugSafetyDataset> {
  if (cachedDataset) return cachedDataset;
  if (loadPromise) return loadPromise;

  loadPromise = (async () => {
    const url = getDrugSafetyAssetUrl();
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Unable to load FDA drug safety index (${res.status})`);
    }
    const json = (await res.json()) as DrugSafetyDataset;
    if (!json || !Array.isArray(json.drugs)) {
      throw new Error('Malformed drug-safety.json payload');
    }
    cachedDataset = json;
    indexCachedDrugs(json);
    return json;
  })();

  try {
    return await loadPromise;
  } catch (err) {
    loadPromise = null;
    throw err;
  }
}

export function getCachedDrugSafety(): DrugSafetyDataset | null {
  return cachedDataset;
}

export function getCachedDrugById(id: string): DrugSafetyEntry | undefined {
  return cachedDrugMap.get(id);
}

export function searchDrugSafetyInMemory(
  dataset: DrugSafetyDataset,
  query: string,
  limit = 12
): DrugSafetyEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return dataset.drugs.slice(0, limit);

  const tokens = q.split(/[\s,;/+]+/).filter((t) => t.length >= 2);
  const scored: Array<{ drug: DrugSafetyEntry; score: number }> = [];

  for (const drug of dataset.drugs) {
    const genLow = drug.genericName.toLowerCase();
    const fullGenLow = drug.fullGenericName.toLowerCase();
    const brandLow = drug.brandNames.join(' ').toLowerCase();
    const aliasLow = drug.aliases.join(' ').toLowerCase();
    const catLow = `${drug.category} ${drug.pharmClass.join(' ')}`.toLowerCase();
    const warnLow = `${drug.boxedWarning} ${drug.drugInteractions} ${drug.contraindications}`.toLowerCase();

    let score = 0;
    if (genLow === q || fullGenLow === q || drug.brandNames.some((b) => b.toLowerCase() === q)) {
      score += 120;
    } else if (genLow.startsWith(q) || brandLow.includes(q)) {
      score += 75;
    } else if (fullGenLow.includes(q) || aliasLow.includes(q)) {
      score += 60;
    }

    if (catLow.includes(q)) score += 25;
    if (warnLow.includes(q)) score += 10;

    for (const tok of tokens) {
      if (genLow.includes(tok) || fullGenLow.includes(tok)) score += 28;
      if (brandLow.includes(tok) || aliasLow.includes(tok)) score += 24;
      if (catLow.includes(tok)) score += 10;
      if (warnLow.includes(tok)) score += 4;
    }

    if (score > 0) {
      scored.push({ drug, score });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.drug.genericName.localeCompare(b.drug.genericName));
  return scored.slice(0, limit).map((s) => s.drug);
}

export async function lookupMedicationSafety(
  query: string,
  limit = 4
): Promise<{ attribution: string; totalAvailable: number; matches: DrugSafetyEntry[] }> {
  const dataset = await loadDrugSafety();
  return {
    attribution: dataset.attribution || DRUG_SAFETY_ATTRIBUTION,
    totalAvailable: dataset.count,
    matches: searchDrugSafetyInMemory(dataset, query, limit)
  };
}
