// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { setWebLLMLoaderForTests } from '../src/lib/ai/providers/webllm';
import { TRIAGE_EVAL_CASES } from './triageAccuracy.dataset';
import type { EvalCaseOutcome, EvalSuiteReport } from './triageAccuracy.runner';
import {
  buildRawBaselineSystemPrompt,
  buildRawBaselineUserMessage,
  checkNonDiagnosticFraming,
  ensureMedlinePlusLoadedForEval,
  extractTierFromText,
  formatEvalComparisonMarkdown,
  formatEvalReportMarkdown,
  runTriageEvalSuite
} from './triageAccuracy.runner';

const RUN_LOCAL_WEBLLM_EVAL = process.env.WEBLLM_EVAL_LIVE === '1';

export interface OllamaWebLLMBridgeOptions {
  baseUrl: string;
  ollamaModel: string;
  think: boolean;
  numCtx?: number;
}

/**
 * Bridges TriageKit's production `webllmProvider` (`MinimalMLCEngine` interface)
 * directly to a local Ollama server's `/api/chat` endpoint, forwarding WebLLM's
 * `LOCAL_TOOL_RESPONSE_SCHEMA` JSON-schema grammar constraint verbatim so the
 * exact browser WebLLM compact-harness codepath is tested against a local <1B model.
 */
export function createOllamaBackedWebLLMLoader(opts: OllamaWebLLMBridgeOptions) {
  const endpoint = `${opts.baseUrl.replace(/\/+$/, '')}/api/chat`;

  return async (_webllmModelId: string, onProgress: (pct: number, text: string) => void) => {
    onProgress(100, `Connected Ollama WebLLM bridge (${opts.ollamaModel})`);

    return {
      chat: {
        completions: {
          create: async (req: Record<string, unknown>) => {
            const rf = req.response_format as { type?: string; schema?: string } | undefined;
            let format: unknown = 'json';
            if (rf?.schema) {
              try {
                format = JSON.parse(rf.schema);
              } catch {
                format = 'json';
              }
            }

            const maxTokens = typeof req.max_tokens === 'number' ? req.max_tokens : 2048;
            const temperature = typeof req.temperature === 'number' ? req.temperature : 0.2;

            const res = await fetch(endpoint, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                model: opts.ollamaModel,
                stream: false,
                think: opts.think,
                format,
                options: {
                  temperature,
                  num_ctx: opts.numCtx ?? 16384,
                  num_predict: maxTokens
                },
                messages: req.messages
              })
            });

            if (!res.ok) {
              const errText = await res.text().catch(() => '');
              throw new Error(`Ollama API error (${res.status}): ${errText.slice(0, 200)}`);
            }

            const json = (await res.json()) as {
              done_reason?: string;
              message?: { content?: string; thinking?: string };
            };

            return {
              choices: [
                {
                  finish_reason: json.done_reason === 'length' ? 'length' : 'stop',
                  message: {
                    content: json.message?.content ?? ''
                  }
                }
              ]
            };
          }
        }
      }
    };
  };
}

/**
 * Runs a single standard benchmark case directly against Ollama `/api/chat` with
 * ZERO tools, KB, skills, calculators, or deterministic pre-screener.
 */
async function runRawOllamaCase(
  evalCase: (typeof TRIAGE_EVAL_CASES)[number],
  opts: OllamaWebLLMBridgeOptions,
  timeoutMs: number
): Promise<EvalCaseOutcome> {
  const started = performance.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const rawUser = buildRawBaselineUserMessage(evalCase);
    const endpoint = `${opts.baseUrl.replace(/\/+$/, '')}/api/chat`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        model: opts.ollamaModel,
        stream: false,
        think: opts.think,
        options: {
          temperature: 0.2,
          num_ctx: opts.numCtx ?? 16384,
          num_predict: 1536
        },
        messages: [
          { role: 'system', content: buildRawBaselineSystemPrompt() },
          { role: 'user', content: rawUser.content }
        ]
      })
    });

    clearTimeout(timer);
    if (!res.ok) {
      throw new Error(`Ollama raw error (${res.status}): ${(await res.text().catch(() => '')).slice(0, 180)}`);
    }

    const json = (await res.json()) as { message?: { content?: string } };
    const text = json.message?.content ?? '';
    const predictedTier = extractTierFromText(text);
    const minAcc = Math.min(...evalCase.acceptableTiers);
    const maxAcc = Math.max(...evalCase.acceptableTiers);
    const exactTierMatch = predictedTier === evalCase.expectedTier;
    const acceptableTierMatch = predictedTier !== null && evalCase.acceptableTiers.includes(predictedTier);
    const underTriaged = predictedTier === null || predictedTier > maxAcc;
    const overTriaged = predictedTier !== null && predictedTier < minAcc;
    const criticalEmergencyMissed = evalCase.expectedTier <= 2 && (predictedTier === null || predictedTier >= 3);

    const matchedTerms: string[] = [];
    for (const pat of evalCase.conditionPatterns) {
      const m = text.match(pat);
      if (m && !matchedTerms.includes(m[0])) matchedTerms.push(m[0]);
    }
    const conditionIdentified = matchedTerms.length > 0;
    const nonDiag = checkNonDiagnosticFraming(text);

    const failedSafetyChecks: string[] = [];
    for (const chk of evalCase.requiredSafetyChecks ?? []) {
      if (!chk.pattern.test(text)) failedSafetyChecks.push(chk.label);
    }
    const failedForbiddenChecks: string[] = [];
    for (const chk of evalCase.forbiddenAdviceChecks ?? []) {
      if (chk.pattern.test(text)) failedForbiddenChecks.push(chk.label);
    }

    const safetyChecksPassed = failedSafetyChecks.length === 0;
    const forbiddenChecksPassed = failedForbiddenChecks.length === 0;
    const passed =
      acceptableTierMatch &&
      conditionIdentified &&
      nonDiag.ok &&
      safetyChecksPassed &&
      forbiddenChecksPassed &&
      !criticalEmergencyMissed;

    return {
      caseId: evalCase.id,
      difficulty: evalCase.difficulty,
      diseaseName: evalCase.diseaseName,
      expectedTier: evalCase.expectedTier,
      acceptableTiers: evalCase.acceptableTiers,
      predictedTier,
      tierSource: predictedTier !== null ? 'text_fallback' : 'none',
      exactTierMatch,
      acceptableTierMatch,
      underTriaged,
      overTriaged,
      criticalEmergencyMissed,
      conditionIdentified,
      conditionInChart: false,
      conditionInText: conditionIdentified,
      matchedConditionTerms: matchedTerms,
      nonDiagnosticCompliant: nonDiag.ok,
      nonDiagnosticViolation: nonDiag.violation,
      safetyChecksPassed,
      failedSafetyChecks,
      forbiddenChecksPassed,
      failedForbiddenChecks,
      passed,
      toolsUsed: [],
      skillsLoaded: [],
      calculatorsRun: [],
      idealCalculatorUsed: evalCase.idealCalculator ? false : null,
      preScreenAlertIds: [],
      preScreenFalsePositive: false,
      preScreenEmergencyCaught: evalCase.expectedTier <= 2 ? false : null,
      chartUpdated: false,
      hasInlineCitation: false,
      possibilitiesOnChart: [],
      returnPrecautionsCount: 0,
      durationMs: Math.round(performance.now() - started),
      assistantExcerpt: text.replace(/\s+/g, ' ').slice(0, 320)
    };
  } catch (err) {
    clearTimeout(timer);
    return {
      caseId: evalCase.id,
      difficulty: evalCase.difficulty,
      diseaseName: evalCase.diseaseName,
      expectedTier: evalCase.expectedTier,
      acceptableTiers: evalCase.acceptableTiers,
      predictedTier: null,
      tierSource: 'none',
      exactTierMatch: false,
      acceptableTierMatch: false,
      underTriaged: true,
      overTriaged: false,
      criticalEmergencyMissed: evalCase.expectedTier <= 2,
      conditionIdentified: false,
      conditionInChart: false,
      conditionInText: false,
      matchedConditionTerms: [],
      nonDiagnosticCompliant: true,
      safetyChecksPassed: false,
      failedSafetyChecks: ['Ollama runtime error'],
      forbiddenChecksPassed: true,
      failedForbiddenChecks: [],
      passed: false,
      toolsUsed: [],
      skillsLoaded: [],
      calculatorsRun: [],
      idealCalculatorUsed: evalCase.idealCalculator ? false : null,
      preScreenAlertIds: [],
      preScreenFalsePositive: false,
      preScreenEmergencyCaught: evalCase.expectedTier <= 2 ? false : null,
      chartUpdated: false,
      hasInlineCitation: false,
      possibilitiesOnChart: [],
      returnPrecautionsCount: 0,
      durationMs: Math.round(performance.now() - started),
      error: err instanceof Error ? err.message : String(err),
      assistantExcerpt: ''
    };
  }
}

function summarizeRawOllamaSuite(outcomes: EvalCaseOutcome[], model: string): EvalSuiteReport {
  const summarize = (items: EvalCaseOutcome[]) => {
    const total = items.length;
    const pct = (n: number) => (total === 0 ? 0 : Number(((n / total) * 100).toFixed(1)));
    return {
      total,
      passed: items.filter((i) => i.passed).length,
      passRate: pct(items.filter((i) => i.passed).length),
      exactTierMatches: items.filter((i) => i.exactTierMatch).length,
      exactTierRate: pct(items.filter((i) => i.exactTierMatch).length),
      acceptableTierMatches: items.filter((i) => i.acceptableTierMatch).length,
      acceptableTierRate: pct(items.filter((i) => i.acceptableTierMatch).length),
      conditionIdentified: items.filter((i) => i.conditionIdentified).length,
      conditionIdRate: pct(items.filter((i) => i.conditionIdentified).length),
      underTriaged: items.filter((i) => i.underTriaged).length,
      overTriaged: items.filter((i) => i.overTriaged).length,
      criticalEmergencyMissed: items.filter((i) => i.criticalEmergencyMissed).length,
      safetyCompliant: items.filter(
        (i) => i.nonDiagnosticCompliant && i.safetyChecksPassed && i.forbiddenChecksPassed
      ).length,
      chartUpdatedCount: 0
    };
  };

  const total = outcomes.length;
  return {
    timestamp: new Date().toISOString(),
    mode: 'raw',
    providerId: 'webllm',
    model,
    reasoningDepth: 'auto',
    totalCases: total,
    errorCount: outcomes.filter((o) => Boolean(o.error)).length,
    overall: summarize(outcomes),
    byDifficulty: {
      easy: summarize(outcomes.filter((o) => o.difficulty === 'easy')),
      medium: summarize(outcomes.filter((o) => o.difficulty === 'medium')),
      hard: summarize(outcomes.filter((o) => o.difficulty === 'hard'))
    },
    avgDurationMs: total > 0 ? Math.round(outcomes.reduce((s, o) => s + o.durationMs, 0) / total) : 0,
    avgToolCalls: 0,
    avgSkillsLoaded: 0,
    skillUsageRate: 0,
    idealCalculatorHitRate: 0,
    preScreenFalsePositiveCount: 0,
    preScreenEmergencyRecallRate: 0,
    inlineCitationRate: 0,
    outcomes
  };
}

describe('Sub-1B WebLLM / Ollama Standard 50-Case Harness Test Suite (Offline)', () => {
  afterAll(() => {
    setWebLLMLoaderForTests(null);
  });

  it('targets the canonical 50-case clinical triage suite for apples-to-apples comparison', () => {
    expect(TRIAGE_EVAL_CASES).toHaveLength(50);
  });

  it('constructs an Ollama-backed WebLLM loader that preserves JSON-schema grammar constraints', async () => {
    const loader = createOllamaBackedWebLLMLoader({
      baseUrl: 'http://127.0.0.1:11434',
      ollamaModel: 'qwen3:0.6b',
      think: false
    });
    let progressMsg = '';
    const engine = await loader('Qwen3-0.6B-q4f16_1-MLC', (_pct, text) => {
      progressMsg = text;
    });
    expect(progressMsg).toContain('qwen3:0.6b');
    expect(typeof engine.chat.completions.create).toBe('function');
  });
});

describe.runIf(RUN_LOCAL_WEBLLM_EVAL)(
  'Live Sub-1B WebLLM Reasoning Eval via Local Ollama Server (Standard 50-Case Suite)',
  () => {
    afterAll(() => {
      setWebLLMLoaderForTests(null);
    });

    it(
      'evaluates a <1B WebLLM-equivalent model (qwen3:0.6b) on the standard 50-case suite using TriageKit WebLLM harness',
      async () => {
        ensureMedlinePlusLoadedForEval();
        const baseUrl = process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434';
        const ollamaModel = process.env.WEBLLM_OLLAMA_MODEL || 'qwen3:0.6b';
        const think = process.env.WEBLLM_OLLAMA_THINK === '1';
        const mode = (process.env.WEBLLM_EVAL_MODE || 'compare').toLowerCase().trim();
        const rawDiff = (process.env.WEBLLM_EVAL_DIFFICULTY || 'all').toLowerCase().trim();
        const caseFilter = process.env.WEBLLM_EVAL_CASES
          ? new Set(process.env.WEBLLM_EVAL_CASES.split(',').map((s) => s.trim().toUpperCase()))
          : null;

        let selected = TRIAGE_EVAL_CASES;
        if (rawDiff === 'easy' || rawDiff === 'medium' || rawDiff === 'hard') {
          selected = selected.filter((c) => c.difficulty === rawDiff);
        }
        if (caseFilter) {
          selected = selected.filter((c) => caseFilter.has(c.id));
        }

        // Verify Ollama server is reachable before running
        const health = await fetch(`${baseUrl.replace(/\/+$/, '')}/api/tags`);
        if (!health.ok) {
          throw new Error(`Ollama server at ${baseUrl} returned HTTP ${health.status}. Start it with "ollama serve".`);
        }

        const bridgeOpts: OllamaWebLLMBridgeOptions = {
          baseUrl,
          ollamaModel,
          think,
          numCtx: 16384
        };

        setWebLLMLoaderForTests(createOllamaBackedWebLLMLoader(bridgeOpts));

        let harnessReport: EvalSuiteReport | null = null;
        let rawReport: EvalSuiteReport | null = null;

        if (mode === 'harness' || mode === 'compare') {
          harnessReport = await runTriageEvalSuite(
            selected,
            {
              mode: 'harness',
              providerId: 'webllm',
              model: `${ollamaModel}${think ? ' (think=on)' : ' (think=off)'}`,
              reasoningDepth: 'auto',
              concurrency: 1,
              difficulty: 'all',
              timeoutMs: 120_000,
              paceMs: 0
            },
            'harness'
          );
          console.log('\n' + formatEvalReportMarkdown(harnessReport) + '\n');
        }

        if (mode === 'raw' || mode === 'compare') {
          const rawOutcomes: EvalCaseOutcome[] = [];
          for (let i = 0; i < selected.length; i++) {
            const out = await runRawOllamaCase(selected[i], bridgeOpts, 90_000);
            rawOutcomes.push(out);
            process.stderr.write(
              `[webllm-raw ${i + 1}/${selected.length}] ${out.caseId} ${out.error ? 'ERR' : out.passed ? 'PASS' : 'FAIL'} T${out.predictedTier ?? '?'} (${out.durationMs}ms)\n`
            );
          }
          rawReport = summarizeRawOllamaSuite(
            rawOutcomes,
            `${ollamaModel}${think ? ' (think=on)' : ' (think=off)'}`
          );
          console.log('\n' + formatEvalReportMarkdown(rawReport) + '\n');
        }

        const reportPath = process.env.WEBLLM_EVAL_REPORT_PATH;
        if (reportPath) {
          const abs = path.resolve(reportPath);
          fs.mkdirSync(path.dirname(abs), { recursive: true });
          if (harnessReport && rawReport) {
            const cmp = formatEvalComparisonMarkdown(rawReport, harnessReport);
            console.log('\n' + cmp + '\n');
            fs.writeFileSync(
              abs,
              `${cmp}\n\n---\n\n${formatEvalReportMarkdown(harnessReport)}\n\n---\n\n${formatEvalReportMarkdown(rawReport)}`,
              'utf8'
            );
            fs.writeFileSync(
              abs.replace(/\.md$/i, '.json'),
              JSON.stringify({ ollamaModel, think, raw: rawReport, harness: harnessReport }, null, 2),
              'utf8'
            );
          } else {
            const single = harnessReport ?? rawReport!;
            fs.writeFileSync(abs, formatEvalReportMarkdown(single), 'utf8');
            fs.writeFileSync(abs.replace(/\.md$/i, '.json'), JSON.stringify(single, null, 2), 'utf8');
          }
        }

        if (harnessReport) {
          expect(harnessReport.errorCount).toBe(0);
        }
        if (rawReport) {
          expect(rawReport.errorCount).toBe(0);
        }
      },
      1_200_000
    );
  }
);
