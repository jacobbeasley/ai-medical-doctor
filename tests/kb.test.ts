import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ARTICLE_MAP, getArticleById, MEDICAL_ARTICLES } from '../src/lib/kb';
import {
  getCachedDrugById,
  searchDrugSafetyInMemory,
  setDrugSafetyDatasetForTests
} from '../src/lib/kb/drugSafety';
import {
  getCachedLabTestById,
  searchLabTestsInMemory,
  setLabTestsDatasetForTests
} from '../src/lib/kb/labTests';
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
import type { DrugSafetyDataset, LabTestsDataset, MedlinePlusDataset } from '../src/lib/types/medical';

describe('Tier 1 Medical Knowledge Base Integrity', () => {
  it('contains at least 66 structured clinical triage monographs with unique IDs', () => {
    expect(MEDICAL_ARTICLES.length).toBeGreaterThanOrEqual(66);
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
      expect(art.causes?.length ?? 0).toBeGreaterThanOrEqual(2);
      expect(art.atypicalPresentations?.length ?? 0).toBeGreaterThanOrEqual(2);
      expect(art.clinicalTreatments?.length ?? 0).toBeGreaterThanOrEqual(2);
      expect(art.complicationsAndOutlook?.length ?? 0).toBeGreaterThanOrEqual(2);
      expect(art.prevention?.length ?? 0).toBeGreaterThanOrEqual(2);
      expect(art.medlinePlusId).toMatch(/^mp-[a-z0-9-]+$/);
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

  it('defines all 10 AAACN & specialty nursing triage skills with checklists and exit criteria', () => {
    expect(CLINICAL_SKILLS).toHaveLength(10);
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

    // get_kb_article exposes riskFactors, diagnosticWorkup, Tier B educational sections, medlinePlusTopicId, and references
    const toolRes = (await executeClinicalTool(
      'get_kb_article',
      { article_id: 'acute-coronary-syndrome' },
      {
        compactMode: false,
        includeProfile: false,
        profile: null,
        serializeProfile: () => ({})
      }
    )) as {
      references?: string[];
      riskFactors?: string[];
      diagnosticWorkup?: string[];
      causes?: string[];
      atypicalPresentations?: string[];
      clinicalTreatments?: string[];
      complicationsAndOutlook?: string[];
      prevention?: string[];
      medlinePlusTopicId?: string;
    };
    expect(toolRes.references?.length).toBeGreaterThan(0);
    expect(toolRes.riskFactors?.length).toBeGreaterThan(0);
    expect(toolRes.diagnosticWorkup?.length).toBeGreaterThan(0);
    expect(toolRes.causes?.length).toBeGreaterThan(0);
    expect(toolRes.atypicalPresentations?.length).toBeGreaterThan(0);
    expect(toolRes.clinicalTreatments?.length).toBeGreaterThan(0);
    expect(toolRes.complicationsAndOutlook?.length).toBeGreaterThan(0);
    expect(toolRes.prevention?.length).toBeGreaterThan(0);
    expect(toolRes.medlinePlusTopicId).toBe('mp-heart-attack');

    // Tier 5 self-limited protocols expose explicit whenToSeekCare.homeSelfCare via get_kb_article
    for (const tier5Id of ['upper-respiratory-infection', 'pediatric-croup-stridor', 'allergic-rhinitis']) {
      const t5Res = (await executeClinicalTool(
        'get_kb_article',
        { article_id: tier5Id, sections: ['whenToSeekCare'] },
        { compactMode: false, includeProfile: false, profile: null, serializeProfile: () => ({}) }
      )) as { whenToSeekCare?: { homeSelfCare?: string[] } };
      expect(t5Res.whenToSeekCare?.homeSelfCare?.length).toBeGreaterThan(0);
    }

    // Verify ZERO broken Tier 1 -> Tier 2 medlinePlusId cross-links
    const mpIdSet = new Set(dataset.topics.map((t) => t.id));
    const brokenMpLinks = MEDICAL_ARTICLES.filter(
      (a) => a.medlinePlusId && !mpIdSet.has(a.medlinePlusId)
    ).map((a) => `${a.id}->${a.medlinePlusId}`);
    expect(brokenMpLinks).toEqual([]);

    // Verify MedlinePlus preserves MeSH headings, structured headings, and curated NIH resources
    const heartTopic = dataset.topics.find((t) => t.id === 'mp-heart-attack');
    expect(heartTopic?.meshHeadings?.length).toBeGreaterThan(0);
    expect(heartTopic?.resources?.length).toBeGreaterThan(0);
    expect(heartTopic?.summary).toContain('## ');

    // SBAR Markdown export includes Sources & Clinical References Consulted
    const session = createNewSession(false, 'Eval Citation Session');
    session.chart.citedKbIds = ['acute-coronary-syndrome'];
    session.chart.citedMedlineIds = [gca.id];
    const sbar = generateSbarMarkdown(session, null);
    expect(sbar).toContain('## Sources & Clinical References Consulted');
    expect(sbar).toContain('AHA/ACC');
    expect(sbar).toContain(gca.url);
  });

  it('preserves full untruncated MedlinePlus summaries via get_medlineplus_topic and loads Tier 3 OpenFDA drug safety', async () => {
    const mpPath = path.resolve(process.cwd(), 'public/data/medlineplus.json');
    const mpDataset = JSON.parse(fs.readFileSync(mpPath, 'utf8')) as MedlinePlusDataset;
    setMedlinePlusDatasetForTests(mpDataset);
    const maxLen = Math.max(...mpDataset.topics.map((t) => t.summary.length));
    expect(maxLen).toBeGreaterThan(2200);

    const longTopic = mpDataset.topics.find((t) => t.summary.length > 2200)!;
    const fullTopicRes = (await executeClinicalTool(
      'get_medlineplus_topic',
      { topic_id: longTopic.id },
      { compactMode: false, includeProfile: false, profile: null, serializeProfile: () => ({}) }
    )) as { summary?: string; url?: string };
    expect(fullTopicRes.summary).toBe(longTopic.summary);
    expect(fullTopicRes.url).toBe(longTopic.url);

    // Compact mode must NEVER slice skill.checklist
    const skillRes = (await executeClinicalTool(
      'load_clinical_skill',
      { skill_id: 'symptom-pathways' },
      { compactMode: true, includeProfile: false, profile: null, serializeProfile: () => ({}) }
    )) as { checklist?: string[] };
    expect(skillRes.checklist?.length).toBeGreaterThanOrEqual(9);

    // Tier 3 Public-Domain OpenFDA Drug Safety Index (expanded 400+ drugs)
    const drugPath = path.resolve(process.cwd(), 'public/data/drug-safety.json');
    expect(fs.existsSync(drugPath)).toBe(true);
    const drugDataset = JSON.parse(fs.readFileSync(drugPath, 'utf8')) as DrugSafetyDataset;
    setDrugSafetyDatasetForTests(drugDataset);
    expect(drugDataset.count).toBeGreaterThanOrEqual(350);

    const eliquis = searchDrugSafetyInMemory(drugDataset, 'Eliquis', 3)[0];
    expect(eliquis).toBeDefined();
    expect(eliquis.genericName.toLowerCase()).toContain('apixaban');
    expect(eliquis.boxedWarning.length).toBeGreaterThan(40);
    expect(getCachedDrugById(eliquis.id)?.dailymedUrl).toMatch(/^https:\/\/dailymed\.nlm\.nih\.gov\//);

    const drugHtml = renderClinicalMarkdown(`Check [[drug:${eliquis.id}]] warnings.`);
    expect(drugHtml).toContain(`FDA: ${eliquis.genericName}`);

    // Tier 4 Public-Domain NIH MedlinePlus Lab Tests Index
    const labPath = path.resolve(process.cwd(), 'public/data/lab-tests.json');
    expect(fs.existsSync(labPath)).toBe(true);
    const labDataset = JSON.parse(fs.readFileSync(labPath, 'utf8')) as LabTestsDataset;
    setLabTestsDatasetForTests(labDataset);
    expect(labDataset.count).toBeGreaterThanOrEqual(200);

    const kTest = searchLabTestsInMemory(labDataset, 'K+', 3)[0];
    expect(kTest).toBeDefined();
    expect(kTest.title.toLowerCase()).toContain('potassium');
    expect(kTest.whatResultsMean.length).toBeGreaterThan(100);
    expect(getCachedLabTestById(kTest.id)?.url).toMatch(/^https:\/\/medlineplus\.gov\/lab-tests\//);

    const labToolRes = (await executeClinicalTool(
      'lookup_lab_test',
      { query: 'troponin' },
      { compactMode: false, includeProfile: false, profile: null, serializeProfile: () => ({}) }
    )) as { count?: number; matches?: Array<{ id: string; title: string; whatResultsMean: string }> };
    expect(labToolRes.count).toBeGreaterThan(0);
    expect(labToolRes.matches?.[0].title.toLowerCase()).toContain('troponin');

    const labHtml = renderClinicalMarkdown(`Discuss [[lab:${kTest.id}]] with your clinician.`);
    expect(labHtml).toContain(`Lab: ${kTest.title}`);

    const session = createNewSession(false, 'Drug & Lab Citation Test');
    session.chart.citedDrugIds = [eliquis.id];
    session.chart.citedLabIds = [kTest.id];
    const sbar = generateSbarMarkdown(session, null);
    expect(sbar).toContain(eliquis.dailymedUrl);
    expect(sbar).toContain(kTest.url);
  });
});
