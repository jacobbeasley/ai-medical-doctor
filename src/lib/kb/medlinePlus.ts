import type { MedlinePlusDataset, MedlinePlusTopic } from '../types/medical';

let cachedDataset: MedlinePlusDataset | null = null;
let cachedTopicMap: Map<string, MedlinePlusTopic> = new Map();
let loadPromise: Promise<MedlinePlusDataset> | null = null;

function indexCachedTopics(dataset: MedlinePlusDataset | null): void {
  cachedTopicMap = new Map();
  if (!dataset) return;
  for (const t of dataset.topics) {
    cachedTopicMap.set(t.id, t);
  }
}

export const MEDLINEPLUS_ATTRIBUTION =
  'Source: MedlinePlus, National Library of Medicine (U.S. Government Public Domain). NLM/NIH does not endorse TriageKit.';

export function getMedlinePlusAssetUrl(): string {
  const base =
    typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL
      ? import.meta.env.BASE_URL
      : './';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const buildId = typeof __BUILD_ID__ !== 'undefined' ? __BUILD_ID__ : 'dev';
  return `${normalizedBase}data/medlineplus.json?v=${encodeURIComponent(buildId)}`;
}

export function setMedlinePlusDatasetForTests(dataset: MedlinePlusDataset | null): void {
  cachedDataset = dataset;
  indexCachedTopics(dataset);
  loadPromise = null;
}

export async function loadMedlinePlus(): Promise<MedlinePlusDataset> {
  if (cachedDataset) return cachedDataset;
  if (loadPromise) return loadPromise;

  loadPromise = (async () => {
    const url = getMedlinePlusAssetUrl();
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Unable to load MedlinePlus index (${res.status})`);
    }
    const json = (await res.json()) as MedlinePlusDataset;
    if (!json || !Array.isArray(json.topics)) {
      throw new Error('Malformed MedlinePlus JSON payload');
    }
    cachedDataset = json;
    indexCachedTopics(json);
    return json;
  })();

  try {
    return await loadPromise;
  } catch (err) {
    loadPromise = null;
    throw err;
  }
}

export function getCachedMedlinePlus(): MedlinePlusDataset | null {
  return cachedDataset;
}

export function getCachedMedlineTopicById(id: string): MedlinePlusTopic | undefined {
  return cachedTopicMap.get(id);
}

export async function getMedlinePlusTopicById(id: string): Promise<MedlinePlusTopic | undefined> {
  const data = await loadMedlinePlus();
  return data.topics.find((t) => t.id === id);
}

export function searchMedlinePlusInMemory(
  dataset: MedlinePlusDataset,
  query: string,
  limit = 12
): MedlinePlusTopic[] {
  const q = query.trim().toLowerCase();
  if (!q) return dataset.topics.slice(0, limit);

  const tokens = q.split(/\s+/).filter((t) => t.length >= 2);
  const scored: Array<{ topic: MedlinePlusTopic; score: number }> = [];

  for (const topic of dataset.topics) {
    const titleLow = topic.title.toLowerCase();
    const aliasLow = topic.aliases.join(' ').toLowerCase();
    const meshLow = (topic.meshHeadings ?? []).join(' ').toLowerCase();
    const groupLow = topic.groups.join(' ').toLowerCase();
    const summaryLow = topic.summary.toLowerCase();

    let score = 0;
    if (titleLow === q) score += 100;
    else if (titleLow.startsWith(q)) score += 60;
    else if (titleLow.includes(q)) score += 40;

    if (aliasLow.includes(q)) score += 35;
    if (meshLow.includes(q)) score += 30;
    if (groupLow.includes(q)) score += 15;
    if (summaryLow.includes(q)) score += 10;

    for (const tok of tokens) {
      if (titleLow.includes(tok)) score += 14;
      if (aliasLow.includes(tok)) score += 12;
      if (meshLow.includes(tok)) score += 10;
      if (groupLow.includes(tok)) score += 5;
      if (summaryLow.includes(tok)) score += 3;
    }

    if (score > 0) {
      scored.push({ topic, score });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.topic.title.localeCompare(b.topic.title));
  return scored.slice(0, limit).map((s) => s.topic);
}

export async function searchMedlinePlus(
  query: string,
  limit = 8
): Promise<{ attribution: string; totalAvailable: number; matches: MedlinePlusTopic[] }> {
  const dataset = await loadMedlinePlus();
  return {
    attribution: dataset.attribution || MEDLINEPLUS_ATTRIBUTION,
    totalAvailable: dataset.count,
    matches: searchMedlinePlusInMemory(dataset, query, limit)
  };
}
