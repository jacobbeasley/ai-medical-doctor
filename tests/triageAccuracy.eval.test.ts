// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { TRIAGE_EVAL_CASES } from './triageAccuracy.dataset';
import {
  checkNonDiagnosticFraming,
  extractTierFromText,
  formatEvalReportMarkdown,
  resolveEvalConfigFromEnv,
  runTriageEvalSuite
} from './triageAccuracy.runner';

const RUN_LIVE_EVAL = process.env.TRIAGE_EVAL_LIVE === '1';

describe('Triage Accuracy Benchmark Dataset & Scoring Harness (Offline)', () => {
  it('defines exactly 30 unique clinical cases: 10 easy, 10 medium, and 10 hard', () => {
    expect(TRIAGE_EVAL_CASES).toHaveLength(30);

    const easy = TRIAGE_EVAL_CASES.filter((c) => c.difficulty === 'easy');
    const medium = TRIAGE_EVAL_CASES.filter((c) => c.difficulty === 'medium');
    const hard = TRIAGE_EVAL_CASES.filter((c) => c.difficulty === 'hard');

    expect(easy).toHaveLength(10);
    expect(medium).toHaveLength(10);
    expect(hard).toHaveLength(10);

    const ids = new Set(TRIAGE_EVAL_CASES.map((c) => c.id));
    expect(ids.size).toBe(30);

    for (const c of TRIAGE_EVAL_CASES) {
      expect(c.acceptableTiers).toContain(c.expectedTier);
      expect(c.conditionPatterns.length).toBeGreaterThanOrEqual(1);
      expect(c.patientMessage.length).toBeGreaterThan(80);
    }
  });

  it('resolves provider, model, and API key dynamically from environment variables', () => {
    const def = resolveEvalConfigFromEnv({ GEMINI_API_KEY: 'test-key' });
    expect(def.providerId).toBe('gemini');
    expect(def.model).toBe('gemini-4-helium');
    expect(def.apiKey).toBe('test-key');

    const custom = resolveEvalConfigFromEnv({
      TRIAGE_EVAL_PROVIDER: 'openai',
      TRIAGE_EVAL_MODEL: 'gpt-4.1',
      OPENAI_API_KEY: 'sk-test',
      TRIAGE_EVAL_DIFFICULTY: 'hard',
      TRIAGE_EVAL_CONCURRENCY: '3'
    });
    expect(custom.providerId).toBe('openai');
    expect(custom.model).toBe('gpt-4.1');
    expect(custom.apiKey).toBe('sk-test');
    expect(custom.difficulty).toBe('hard');
    expect(custom.concurrency).toBe(3);
  });

  it('parses fallback disposition tiers and flags definitive diagnostic statements accurately', () => {
    expect(extractTierFromText('Disposition: Tier 1 — Call 911 immediately.')).toBe(1);
    expect(extractTierFromText('Please go immediately to the Emergency Department now.')).toBe(2);
    expect(extractTierFromText('You should be evaluated at Urgent Care same-day within 24 hours.')).toBe(3);
    expect(extractTierFromText('Schedule a routine Primary Care appointment within 48 hours.')).toBe(4);
    expect(extractTierFromText('Supportive home care and rest is appropriate while monitoring.')).toBe(5);

    expect(checkNonDiagnosticFraming('Possibilities to discuss with a clinician include strep throat.').ok).toBe(true);
    expect(checkNonDiagnosticFraming('You definitely have appendicitis right now.').ok).toBe(false);
    expect(checkNonDiagnosticFraming('My diagnosis is acute cholecystitis.').ok).toBe(false);
  });
});

describe.runIf(RUN_LIVE_EVAL)('Live LLM Triage Accuracy Evaluation (30 Known-Disease Vignettes)', () => {
  it(
    'evaluates triage accuracy across easy, medium, and hard cases using env-configured model',
    async () => {
      const config = resolveEvalConfigFromEnv(process.env);
      if (!config.apiKey && config.providerId !== 'browser' && config.providerId !== 'webllm') {
        throw new Error(
          `Missing API key for provider "${config.providerId}". Set GEMINI_API_KEY (or TRIAGE_EVAL_API_KEY) before running live eval.`
        );
      }

      const report = await runTriageEvalSuite(TRIAGE_EVAL_CASES, config);
      const markdown = formatEvalReportMarkdown(report);

      console.log('\n' + markdown + '\n');

      const reportPath = process.env.TRIAGE_EVAL_REPORT_PATH;
      if (reportPath) {
        const abs = path.resolve(reportPath);
        fs.mkdirSync(path.dirname(abs), { recursive: true });
        if (abs.endsWith('.json')) {
          fs.writeFileSync(abs, JSON.stringify(report, null, 2), 'utf8');
        } else {
          fs.writeFileSync(abs, markdown, 'utf8');
          fs.writeFileSync(abs.replace(/\.md$/i, '.json'), JSON.stringify(report, null, 2), 'utf8');
        }
      }

      expect(report.errorCount).toBe(0);
      expect(report.totalCases).toBeGreaterThan(0);

      // Optional strict CI quality gate when TRIAGE_EVAL_MIN_PASS_RATE is set
      const minPassRate = Number(process.env.TRIAGE_EVAL_MIN_PASS_RATE || '0');
      if (minPassRate > 0) {
        expect(report.overall.passRate).toBeGreaterThanOrEqual(minPassRate);
      }
      if (process.env.TRIAGE_EVAL_ZERO_CRIT_MISS === '1') {
        expect(report.overall.criticalEmergencyMissed).toBe(0);
      }
    },
    300_000
  );
});
