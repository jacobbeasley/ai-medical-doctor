#!/usr/bin/env node
/**
 * Reproducible build-time script to fetch U.S. Government Public-Domain NIH MedlinePlus
 * Medical & Lab Test guides (https://medlineplus.gov/lab-tests/) and compile a compact
 * lazy-loaded JSON index at public/data/lab-tests.json.
 *
 * Source: MedlinePlus, National Library of Medicine (U.S. Government Public Domain).
 * Usage: node scripts/sync-lab-tests.mjs
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_PATH = path.resolve(__dirname, '../public/data/lab-tests.json');
const INDEX_URL = 'https://medlineplus.gov/lab-tests/';

function decodeEntities(str) {
  return str
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&#8217;/g, '’')
    .replace(/&#8211;/g, '–')
    .replace(/&#8212;/g, '—')
    .replace(/&nbsp;/g, ' ')
    .replace(/\u00a0/g, ' ')
    .replace(/&amp;/g, '&');
}

function cleanSpacing(str) {
  return str
    .replace(/[ \t]+/g, ' ')
    .replace(/ ([.,;:!?])/g, '$1')
    .replace(/\(\s+/g, '(')
    .replace(/\s+\)/g, ')')
    .trim();
}

function htmlToStructured(html) {
  return decodeEntities(html)
    .replace(/<h[3-6][^>]*>([\s\S]*?)<\/h[3-6]>/gi, (_, inner) => `\n## ${cleanSpacing(inner.replace(/<[^>]+>/g, ' '))}\n`)
    .replace(/<\/(p|li|div|tr)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<li[^>]*>/gi, '• ')
    .replace(/<[^>]+>/g, ' ')
    .split('\n')
    .map((line) => cleanSpacing(line))
    .filter(Boolean)
    .join('\n');
}

function parseLabTestPage(html, url) {
  const slug = url.replace(/\/+$/, '').split('/').pop() || '';
  if (!slug) return null;

  const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const title = h1Match ? cleanSpacing(decodeEntities(h1Match[1].replace(/<[^>]+>/g, ' '))) : slug;

  const bodyMatch = html.match(/<div[^>]*id="mplus-content"[^>]*>([\s\S]*?)<\/article>/i);
  const block = bodyMatch ? bodyMatch[1] : html;

  const alsoMatch = block.match(/Other names?:\s*([\s\S]*?)<\/(?:p|div)>/i);
  const aliases = alsoMatch
    ? cleanSpacing(decodeEntities(alsoMatch[1].replace(/<[^>]+>/g, ' ')))
        .split(/[,;]/)
        .map((s) => s.trim())
        .filter((s) => s.length > 0 && s.toLowerCase() !== title.toLowerCase())
    : [];

  let whatIsIt = '';
  let usedFor = '';
  let whyNeeded = '';
  let whatResultsMean = '';
  let preparation = '';
  let extraNotes = '';
  const relatedTopics = [];

  for (const sec of block.matchAll(/<section[^>]*>([\s\S]*?)<\/section>/gi)) {
    const inner = sec[1];
    const h2 = inner.match(/<h2[^>]*>([\s\S]*?)<\/h2>/i)?.[1]?.replace(/<[^>]+>/g, '').trim() || '';
    const h2Low = decodeEntities(h2).toLowerCase();
    const contentHtml = inner.replace(/<h2[^>]*>[\s\S]*?<\/h2>/i, '');

    if (h2Low.startsWith('what is ') && !h2Low.includes('used for')) {
      whatIsIt = htmlToStructured(contentHtml);
    } else if (h2Low.includes('used for')) {
      usedFor = htmlToStructured(contentHtml);
    } else if (h2Low.includes('why do i need') || h2Low.includes('why is')) {
      whyNeeded = htmlToStructured(contentHtml);
    } else if (h2Low.includes('what do the results mean') || h2Low.includes('results mean')) {
      whatResultsMean = htmlToStructured(contentHtml);
    } else if (h2Low.includes('prepare')) {
      preparation = htmlToStructured(contentHtml);
    } else if (h2Low.includes('anything else')) {
      extraNotes = htmlToStructured(contentHtml);
    } else if (h2Low.includes('related health topics')) {
      for (const a of contentHtml.matchAll(/<a[^>]*>([\s\S]*?)<\/a>/gi)) {
        const t = cleanSpacing(decodeEntities(a[1].replace(/<[^>]+>/g, ' ')));
        if (t && !relatedTopics.includes(t)) relatedTopics.push(t);
      }
    }
  }

  if (!whatIsIt && !whatResultsMean) return null;

  const entry = {
    id: `lab-${slug}`,
    title,
    aliases,
    whatIsIt,
    usedFor,
    whyNeeded,
    whatResultsMean,
    url
  };
  if (preparation) entry.preparation = preparation;
  if (extraNotes) entry.extraNotes = extraNotes;
  if (relatedTopics.length > 0) entry.relatedTopics = relatedTopics;
  return entry;
}

async function fetchWithRetry(url) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': 'TriageKit-MedlinePlus-LabSync/1.0 (Apache-2.0)' }
      });
      if (res.status === 429 || res.status >= 500) {
        await new Promise((r) => setTimeout(r, 1200 * attempt));
        continue;
      }
      if (!res.ok) return null;
      return await res.text();
    } catch {
      await new Promise((r) => setTimeout(r, 800 * attempt));
    }
  }
  return null;
}

async function main() {
  console.log(`Fetching MedlinePlus Lab Tests directory from ${INDEX_URL} ...`);
  const indexHtml = await fetchWithRetry(INDEX_URL);
  if (!indexHtml) throw new Error('Failed to fetch MedlinePlus Lab Tests directory.');

  const urls = [
    ...new Set(
      [...indexHtml.matchAll(/href="(https:\/\/medlineplus\.gov\/lab-tests\/[a-z0-9-]+\/)"/gi)].map(
        (m) => m[1]
      )
    )
  ].sort();

  console.log(`Discovered ${urls.length} public-domain NIH MedlinePlus Lab Test pages. Syncing politely...`);

  const tests = [];
  let cursor = 0;
  let failed = 0;

  // Polite pacing (~55-65 req/min across 3 workers, safely under NLM's 85 req/min guideline)
  async function worker() {
    while (true) {
      const idx = cursor++;
      if (idx >= urls.length) return;
      const url = urls[idx];
      const html = await fetchWithRetry(url);
      if (html) {
        const parsed = parseLabTestPage(html, url);
        if (parsed) tests.push(parsed);
        else failed++;
      } else {
        failed++;
      }
      if ((idx + 1) % 50 === 0 || idx === urls.length - 1) {
        console.log(`  Progress: ${Math.min(idx + 1, urls.length)}/${urls.length} (${tests.length} parsed)`);
      }
      await new Promise((r) => setTimeout(r, 2700));
    }
  }

  await Promise.all(Array.from({ length: 3 }, () => worker()));
  tests.sort((a, b) => a.title.localeCompare(b.title));

  if (tests.length < 150) {
    throw new Error(`Parsed only ${tests.length} lab tests — unexpected HTML structure.`);
  }

  const dataset = {
    source: INDEX_URL,
    attribution:
      'Source: MedlinePlus Medical Tests, National Library of Medicine (U.S. Government Public Domain). NLM/NIH does not endorse TriageKit.',
    dateGenerated: new Date().toISOString().slice(0, 10),
    count: tests.length,
    tests
  };

  await fs.mkdir(path.dirname(OUT_PATH), { recursive: true });
  await fs.writeFile(OUT_PATH, JSON.stringify(dataset), 'utf8');
  const stats = await fs.stat(OUT_PATH);
  console.log(
    `Success! Wrote ${dataset.count} NIH MedlinePlus Lab Tests (${(stats.size / 1024).toFixed(1)} KB, ${failed} skipped) to ${OUT_PATH}`
  );
}

main().catch((err) => {
  console.error('Lab tests sync failed:', err.message);
  process.exitCode = 1;
});
