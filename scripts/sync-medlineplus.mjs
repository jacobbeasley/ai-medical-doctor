#!/usr/bin/env node
/**
 * Reproducible build-time script to fetch NIH MedlinePlus public-domain Health Topics XML
 * and compile a structured, browser-friendly JSON index at public/data/medlineplus.json.
 *
 * Preserves full untruncated NIH summaries with markdown headings (## ...), bullets (• ...),
 * MeSH headings, see-references, primary NIH institute, and curated categorized resource links.
 *
 * Source: MedlinePlus, National Library of Medicine (U.S. Government Public Domain).
 * Usage: node scripts/sync-medlineplus.mjs
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_PATH = path.resolve(__dirname, '../public/data/medlineplus.json');

const CURATED_CATEGORIES = new Set([
  'Start Here',
  'Symptoms',
  'Diagnosis and Tests',
  'Prevention and Risk Factors',
  'Treatments and Therapies',
  'Living With',
  'Specifics',
  'Related Issues',
  'Genetics',
  'Children',
  'Teenagers',
  'Women',
  'Men',
  'Older Adults'
]);

function decodeXmlEntities(str) {
  return str
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\u00a0/g, ' ')
    .replace(/&amp;/g, '&');
}

function cleanTextSpacing(str) {
  return str
    .replace(/[ \t]+/g, ' ')
    .replace(/ ([.,;:!?])/g, '$1')
    .replace(/\(\s+/g, '(')
    .replace(/\s+\)/g, ')')
    .trim();
}

function stripHtmlToStructuredText(html) {
  const decoded = decodeXmlEntities(html);
  // Preserve 100% of official NIH MedlinePlus full-summary with real section headings & bullets
  const withHeadings = decoded.replace(
    /<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/gi,
    (_, inner) => `\n## ${cleanTextSpacing(inner.replace(/<[^>]+>/g, ' '))}\n`
  );
  return withHeadings
    .replace(/<\/(p|li|div|tr)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<li[^>]*>/gi, '• ')
    .replace(/<[^>]+>/g, ' ')
    .split('\n')
    .map((line) => cleanTextSpacing(line))
    .filter(Boolean)
    .join('\n');
}

function slugify(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function extractResources(body) {
  const siteRegex = /<site\b([^>]*)>([\s\S]*?)<\/site>/g;
  const candidates = [];
  const seenUrls = new Set();
  let m;

  while ((m = siteRegex.exec(body)) !== null) {
    const attrs = m[1];
    const inner = m[2];
    const titleMatch = attrs.match(/title="([^"]+)"/);
    const urlMatch = attrs.match(/url="([^"]+)"/);
    if (!titleMatch || !urlMatch) continue;

    const url = decodeXmlEntities(urlMatch[1]).trim();
    if (!url.startsWith('http') || seenUrls.has(url)) continue;

    const cats = [...inner.matchAll(/<information-category>([\s\S]*?)<\/information-category>/g)].map(
      (c) => decodeXmlEntities(c[1]).trim()
    );
    const matchedCat = cats.find((c) => CURATED_CATEGORIES.has(c));
    if (!matchedCat) continue;

    const orgMatch = inner.match(/<organization>([\s\S]*?)<\/organization>/);
    const organization = orgMatch ? decodeXmlEntities(orgMatch[1]).trim() : '';
    const isNihOrGov =
      /\.gov(?:\/|$)/i.test(url) || /<standard-description>NIH<\/standard-description>/i.test(inner);

    seenUrls.add(url);
    candidates.push({
      title: cleanTextSpacing(decodeXmlEntities(titleMatch[1])),
      url,
      organization: organization || undefined,
      category: matchedCat,
      _priority: (isNihOrGov ? 10 : 0) + (matchedCat === 'Symptoms' || matchedCat === 'Treatments and Therapies' || matchedCat === 'Prevention and Risk Factors' || matchedCat === 'Diagnosis and Tests' ? 4 : 0)
    });
  }

  // Keep up to 2 best links per category, max 10 per topic, prioritizing NIH/.gov pages
  candidates.sort((a, b) => b._priority - a._priority);
  const perCatCount = new Map();
  const selected = [];
  for (const c of candidates) {
    if (selected.length >= 10) break;
    const n = perCatCount.get(c.category) ?? 0;
    if (n >= 2) continue;
    perCatCount.set(c.category, n + 1);
    const entry = { title: c.title, url: c.url, category: c.category };
    if (c.organization) entry.organization = c.organization;
    selected.push(entry);
  }
  return selected;
}

function parseMedlinePlusXml(xml) {
  const dateMatch = xml.match(/date-generated="([^"]+)"/);
  const dateGenerated = dateMatch ? dateMatch[1] : new Date().toISOString().slice(0, 10);

  const topics = [];
  const topicRegex = /<health-topic\b([^>]*)>([\s\S]*?)<\/health-topic>/g;
  let match;

  while ((match = topicRegex.exec(xml)) !== null) {
    const attrs = match[1];
    const body = match[2];

    const langMatch = attrs.match(/language="([^"]+)"/);
    if (!langMatch || langMatch[1] !== 'English') continue;

    const titleMatch = attrs.match(/title="([^"]+)"/);
    const urlMatch = attrs.match(/url="([^"]+)"/);
    const idAttrMatch = attrs.match(/id="([^"]+)"/);
    if (!titleMatch || !urlMatch) continue;

    const title = decodeXmlEntities(titleMatch[1]).trim();
    const url = decodeXmlEntities(urlMatch[1]).trim();
    const id = `mp-${slugify(title) || idAttrMatch?.[1] || topics.length}`;

    const aliases = [];
    const addAlias = (val) => {
      const cleaned = cleanTextSpacing(val);
      if (cleaned && cleaned.toLowerCase() !== title.toLowerCase() && !aliases.some((x) => x.toLowerCase() === cleaned.toLowerCase())) {
        aliases.push(cleaned);
      }
    };
    for (const a of body.matchAll(/<also-called>([\s\S]*?)<\/also-called>/g)) {
      addAlias(decodeXmlEntities(a[1]));
    }
    for (const s of body.matchAll(/<see-reference>([\s\S]*?)<\/see-reference>/g)) {
      addAlias(decodeXmlEntities(s[1]));
    }

    const meshHeadings = [];
    for (const mh of body.matchAll(/<descriptor\b[^>]*>([\s\S]*?)<\/descriptor>/g)) {
      const val = cleanTextSpacing(decodeXmlEntities(mh[1]));
      if (val && !meshHeadings.includes(val)) meshHeadings.push(val);
    }

    const instMatch = body.match(/<primary-institute\b[^>]*>([\s\S]*?)<\/primary-institute>/);
    const primaryInstitute = instMatch ? cleanTextSpacing(decodeXmlEntities(instMatch[1])) : '';

    const groups = [];
    for (const g of body.matchAll(/<group\b[^>]*>([\s\S]*?)<\/group>/g)) {
      const val = decodeXmlEntities(g[1]).trim();
      if (val && !groups.includes(val)) groups.push(val);
    }

    const relatedTopics = [];
    for (const r of body.matchAll(/<related-topic\b[^>]*>([\s\S]*?)<\/related-topic>/g)) {
      const val = decodeXmlEntities(r[1]).trim();
      if (val && !relatedTopics.includes(val)) relatedTopics.push(val);
    }

    const summaryMatch = body.match(/<full-summary>([\s\S]*?)<\/full-summary>/);
    const metaDescMatch = attrs.match(/meta-desc="([^"]+)"/);
    const summary = summaryMatch
      ? stripHtmlToStructuredText(summaryMatch[1])
      : metaDescMatch
        ? cleanTextSpacing(decodeXmlEntities(metaDescMatch[1]))
        : '';

    if (!summary) continue;

    const resources = extractResources(body);

    const entry = {
      id,
      title,
      aliases,
      groups,
      summary,
      url,
      relatedTopics
    };
    if (meshHeadings.length > 0) entry.meshHeadings = meshHeadings;
    if (primaryInstitute) entry.primaryInstitute = primaryInstitute;
    if (resources.length > 0) entry.resources = resources;

    topics.push(entry);
  }

  topics.sort((x, y) => x.title.localeCompare(y.title));

  return {
    source: 'https://medlineplus.gov/xml.html',
    attribution:
      'Source: MedlinePlus, National Library of Medicine (U.S. Government Public Domain). NLM/NIH does not endorse TriageKit.',
    dateGenerated,
    count: topics.length,
    topics
  };
}

async function findLatestXmlUrl() {
  const indexResp = await fetch('https://medlineplus.gov/xml.html', {
    headers: { 'User-Agent': 'TriageKit-MedlinePlus-Sync/1.1 (Apache-2.0)' }
  });
  if (!indexResp.ok) {
    throw new Error(`Failed to fetch medlineplus.gov/xml.html (${indexResp.status})`);
  }
  const html = await indexResp.text();
  const xmlMatch = html.match(/https?:\/\/medlineplus\.gov\/xml\/mplus_topics_\d{4}-\d{2}-\d{2}\.xml/);
  if (xmlMatch) return { url: xmlMatch[0], isZip: false };

  const relXmlMatch = html.match(/xml\/mplus_topics_\d{4}-\d{2}-\d{2}\.xml/);
  if (relXmlMatch) return { url: `https://medlineplus.gov/${relXmlMatch[0]}`, isZip: false };

  const zipMatch = html.match(/https?:\/\/medlineplus\.gov\/xml\/mplus_topics_\d{4}-\d{2}-\d{2}\.zip/);
  if (zipMatch) return { url: zipMatch[0], isZip: true };

  throw new Error('Could not locate mplus_topics XML link on medlineplus.gov/xml.html');
}

async function main() {
  console.log('Checking latest NIH MedlinePlus public-domain XML release...');
  const { url, isZip } = await findLatestXmlUrl();
  console.log(`Downloading ${url} ...`);
  const resp = await fetch(url, {
    headers: { 'User-Agent': 'TriageKit-MedlinePlus-Sync/1.1 (Apache-2.0)' }
  });
  if (!resp.ok) {
    throw new Error(`Failed to download ${url} (${resp.status})`);
  }

  let xmlText;
  if (isZip) {
    const buf = Buffer.from(await resp.arrayBuffer());
    const sig = buf.indexOf(Buffer.from([0x50, 0x4b, 0x03, 0x04]));
    if (sig === -1) throw new Error('Invalid ZIP header');
    const compMethod = buf.readUInt16LE(sig + 8);
    const compSize = buf.readUInt32LE(sig + 18);
    const nameLen = buf.readUInt16LE(sig + 26);
    const extraLen = buf.readUInt16LE(sig + 28);
    const dataStart = sig + 30 + nameLen + extraLen;
    const raw = buf.subarray(dataStart, dataStart + compSize);
    xmlText = compMethod === 8 ? zlib.inflateRawSync(raw).toString('utf8') : raw.toString('utf8');
  } else {
    xmlText = await resp.text();
  }

  const dataset = parseMedlinePlusXml(xmlText);
  if (dataset.count < 100) {
    throw new Error(`Parsed only ${dataset.count} topics — unexpected XML structure.`);
  }

  await fs.mkdir(path.dirname(OUT_PATH), { recursive: true });
  await fs.writeFile(OUT_PATH, JSON.stringify(dataset), 'utf8');
  const stats = await fs.stat(OUT_PATH);
  const withRes = dataset.topics.filter((t) => (t.resources?.length ?? 0) > 0).length;
  const withMesh = dataset.topics.filter((t) => (t.meshHeadings?.length ?? 0) > 0).length;
  console.log(
    `Success! Wrote ${dataset.count} MedlinePlus topics (${withMesh} with MeSH, ${withRes} with curated NIH links, ${(stats.size / 1024).toFixed(1)} KB) to ${OUT_PATH}`
  );
}

main().catch((err) => {
  console.error('MedlinePlus sync failed:', err.message);
  process.exitCode = 1;
});
