import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ARTICLE_MAP, getArticleById, MEDICAL_ARTICLES } from '../src/lib/kb';
import {
  getCachedMedlineTopicById,
  getMedlinePlusAssetUrl,
  searchMedlinePlusInMemory,
  setMedlinePlusDatasetForTests
} from '../src/lib/kb/medlinePlus';
import { executeClinicalTool } from '../src/lib/ai/toolExecutor';
import { createNewSession } from '../src/lib/stores/sessions.svelte';
import { generateSbarMarkdown } from '../src/lib/utils/exportHandoff';
import { renderClinicalMarkdown } from '../src/lib/utils/markdown';
import { analyzeSymptomDifferential, searchMedicalKB } from '../src/lib/kb/search';
import { CLINICAL_SKILLS } from '../src/lib/kb/skills';
import type { MedlinePlusDataset } from '../src/lib/types/medical';

describe('Tier 1 Medical Knowledge Base Integrity', () => {
  it('contains at least 44 structured clinical triage monographs with unique IDs', () => {
    expect(MEDICAL_ARTICLES.length).toBeGreaterThanOrEqual(44);
    expect(ARTICLE_MAP.size).toBe(MEDICAL_ARTICLES.length);
  });

  it('validates every article has required clinical triage fields', () => {
    for (const art of MEDICAL_ARTICLES) {
      expect(art.id).toMatch(/^[a-z0-9-]+$/);
      expect(art.title.length).toBeGreaterThan(3);
      expect(art.summary.length).toBeGreaterThan(40);
      expect(art.primarySymptoms.length).toBeGreaterThan(0);
      expect(art.redFlags.length).toBeGreaterThan(0);
      expect(art.historyQuestions.length).toBeGreaterThan(0);
      expect(art.selfCareAndManagement.length).toBeGreaterThan(0);
      expect(art.whenToSeekCare.emergency911.length).toBeGreaterThan(0);
      expect(art.whenToSeekCare.emergencyDeptNow.length).toBeGreaterThan(0);
      expect(art.references.length).toBeGreaterThan(0);
    }
  });

  it('has ZERO broken wiki cross-links across relatedIds and differentialDiagnoses', () => {
    const broken: string[] = [];
    for (const art of MEDICAL_ARTICLES) {
      for (const relId of art.relatedIds) {
        if (!getArticleById(relId)) {
          broken.push(`${art.id} -> relatedIds:${relId}`);
        }
      }
      for (const diff of art.differentialDiagnoses) {
        if (!getArticleById(diff.articleId)) {
          broken.push(`${art.id} -> differentialDiagnoses:${diff.articleId}`);
        }
      }
    }
    expect(broken).toEqual([]);
  });

  it('defines all 8 AAACN nursing triage skills with checklists and exit criteria', () => {
    expect(CLINICAL_SKILLS).toHaveLength(8);
    for (const skill of CLINICAL_SKILLS) {
      expect(skill.checklist.length).toBeGreaterThanOrEqual(4);
      expect(skill.exitCriteria.length).toBeGreaterThan(10);
    }
  });
});

describe('Hybrid BM25 + Clinical Synonym Search & Differential Matrix', () => {
  it('maps lay synonyms accurately to top clinical protocols', () => {
    expect(searchMedicalKB('heart attack')[0]?.article.id).toBe('acute-coronary-syndrome');
    expect(searchMedicalKB('pink eye')[0]?.article.id).toBe('conjunctivitis-red-eye');
    expect(searchMedicalKB('stomach flu')[0]?.article.id).toBe('acute-gastroenteritis');
    expect(searchMedicalKB('blood clot in leg')[0]?.article.id).toBe('deep-vein-thrombosis');
    expect(searchMedicalKB('shingles')[0]?.article.id).toBe('herpes-zoster-shingles');
    expect(searchMedicalKB('strep throat')[0]?.article.id).toBe('acute-pharyngitis');
    expect(searchMedicalKB('twisted ankle')[0]?.article.id).toBe('ankle-joint-sprains');
  });

  it('surfaces must-not-miss emergencies and suggested questions from symptom clusters', () => {
    const diff = analyzeSymptomDifferential(
      ['shortness of breath', 'pleuritic chest pain', 'one-sided leg swelling'],
      ['fever']
    );
    expect(diff.mustNotMiss.some((m) => m.articleId === 'pulmonary-embolism')).toBe(true);
    expect(diff.suggestedNextQuestions.length).toBeGreaterThan(0);
  });
});

describe('Tier 2 Public-Domain NIH MedlinePlus Snapshot', () => {
  it('generates a cache-busted relative BASE_URL asset path for GitHub Pages', () => {
    const url = getMedlinePlusAssetUrl();
    expect(url).toContain('data/medlineplus.json?v=');
  });

  it('loads and searches the real synced public/data/medlineplus.json dataset', () => {
    const filePath = path.resolve(process.cwd(), 'public/data/medlineplus.json');
    expect(fs.existsSync(filePath)).toBe(true);
    const dataset = JSON.parse(fs.readFileSync(filePath, 'utf8')) as MedlinePlusDataset;

    expect(dataset.count).toBeGreaterThan(500);
    expect(dataset.attribution).toContain('MedlinePlus');
    expect(dataset.attribution).toContain('National Library of Medicine');

    const goutHits = searchMedlinePlusInMemory(dataset, 'gout', 5);
    expect(goutHits.length).toBeGreaterThan(0);
    expect(goutHits[0].title.toLowerCase()).toContain('gout');
    expect(goutHits[0].url).toMatch(/^https:\/\/medlineplus\.gov\//);
  });

  it('resolves exact NIH MedlinePlus titles, guideline references, and SBAR source citations', async () => {
    const filePath = path.resolve(process.cwd(), 'public/data/medlineplus.json');
    const dataset = JSON.parse(fs.readFileSync(filePath, 'utf8')) as MedlinePlusDataset;
    setMedlinePlusDatasetForTests(dataset);

    const gca = searchMedlinePlusInMemory(dataset, 'giant cell arteritis', 1)[0];
    expect(gca).toBeDefined();
    expect(getCachedMedlineTopicById(gca.id)?.title).toBe(gca.title);

    // Inline markdown resolves exact NIH title & Tier 1 guideline reference tooltips
    const html = renderClinicalMarkdown(
      `Consult [[kb:acute-coronary-syndrome]] and [[mp:${gca.id}]].`
    );
    expect(html).toContain('Acute Coronary Syndrome');
    expect(html).toContain('AHA/ACC');
    expect(html).toContain(`NIH: ${gca.title}`);
    expect(html).toContain(gca.url);

    // get_kb_article includes underlying guideline references
    const toolRes = (await executeClinicalTool(
      'get_kb_article',
      { article_id: 'acute-coronary-syndrome', sections: ['redFlags'] },
      {
        compactMode: false,
        includeProfile: false,
        profile: null,
        serializeProfile: () => ({})
      }
    )) as { references?: string[] };
    expect(toolRes.references?.length).toBeGreaterThan(0);

    // SBAR Markdown export includes Sources & Clinical References Consulted
    const session = createNewSession(false, 'Eval Citation Session');
    session.chart.citedKbIds = ['acute-coronary-syndrome'];
    session.chart.citedMedlineIds = [gca.id];
    const sbar = generateSbarMarkdown(session, null);
    expect(sbar).toContain('## Sources & Clinical References Consulted');
    expect(sbar).toContain('AHA/ACC');
    expect(sbar).toContain(gca.url);
  });
});
