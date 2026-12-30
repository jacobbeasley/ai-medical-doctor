#!/usr/bin/env node
/**
 * Reproducible build-time script to fetch NIH MedlinePlus public-domain Health Topics XML
 * and compile a compact, browser-friendly JSON index at public/data/medlineplus.json.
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

function decodeXmlEntities(str) {
  return str
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&');
}

function stripHtmlToPlainText(html) {
  const decoded = decodeXmlEntities(html);
  const full = decoded
    .replace(/<\/(p|li|h[1-6]|div|br)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<li[^>]*>/gi, '• ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .join('\n');

  if (full.length <= 1500) return full;
  const sliced = full.slice(0, 1500);
  const lastStop = Math.max(sliced.lastIndexOf('. '), sliced.lastIndexOf('.\n'));
  return lastStop > 400 ? sliced.slice(0, lastStop + 1).trim() : `${sliced.trim()}…`;
}

function slugify(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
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
    const aliasRegex = /<also-called>([\s\S]*?)<\/also-called>/g;
    let a;
    while ((a = aliasRegex.exec(body)) !== null) {
      const val = decodeXmlEntities(a[1]).trim();
      if (val && !aliases.includes(val)) aliases.push(val);
    }

    const groups = [];
    const groupRegex = /<group\b[^>]*>([\s\S]*?)<\/group>/g;
    let g;
    while ((g = groupRegex.exec(body)) !== null) {
      const val = decodeXmlEntities(g[1]).trim();
      if (val && !groups.includes(val)) groups.push(val);
    }

    const relatedTopics = [];
    const relRegex = /<related-topic\b[^>]*>([\s\S]*?)<\/related-topic>/g;
    let r;
    while ((r = relRegex.exec(body)) !== null) {
      const val = decodeXmlEntities(r[1]).trim();
      if (val && !relatedTopics.includes(val) && relatedTopics.length < 8) {
        relatedTopics.push(val);
      }
    }

    const summaryMatch = body.match(/<full-summary>([\s\S]*?)<\/full-summary>/);
    const metaDescMatch = attrs.match(/meta-desc="([^"]+)"/);
    const summary = summaryMatch
      ? stripHtmlToPlainText(summaryMatch[1])
      : metaDescMatch
        ? decodeXmlEntities(metaDescMatch[1]).trim()
        : '';

    if (!summary) continue;

    topics.push({
      id,
      title,
      aliases: aliases.slice(0, 8),
      groups: groups.slice(0, 5),
      summary,
      url,
      relatedTopics
    });
  }

  topics.sort((x, y) => x.title.localeCompare(y.title));

  return {
    source: 'https://medlineplus.gov/xml.html',
    attribution: 'Source: MedlinePlus, National Library of Medicine (U.S. Government Public Domain). NLM/NIH does not endorse TriageKit.',
    dateGenerated,
    count: topics.length,
    topics
  };
}

async function findLatestXmlUrl() {
  const indexResp = await fetch('https://medlineplus.gov/xml.html', {
    headers: { 'User-Agent': 'TriageKit-MedlinePlus-Sync/1.0 (Apache-2.0)' }
  });
  if (!indexResp.ok) {
    throw new Error(`Failed to fetch medlineplus.gov/xml.html (${indexResp.status})`);
  }
  const html = await indexResp.text();
  // Look for mplus_topics_YYYY-MM-DD.xml (prefer direct .xml, fallback .zip)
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
    headers: { 'User-Agent': 'TriageKit-MedlinePlus-Sync/1.0 (Apache-2.0)' }
  });
  if (!resp.ok) {
    throw new Error(`Failed to download ${url} (${resp.status})`);
  }

  let xmlText;
  if (isZip) {
    const buf = Buffer.from(await resp.arrayBuffer());
    // Minimal single-file ZIP extraction for standard deflate entry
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
  console.log(
    `Success! Wrote ${dataset.count} public-domain English MedlinePlus topics (${(stats.size / 1024).toFixed(1)} KB) to ${OUT_PATH}`
  );
}

main().catch((err) => {
  console.error('MedlinePlus sync failed:', err.message);
  process.exitCode = 1;
});
