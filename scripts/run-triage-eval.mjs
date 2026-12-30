#!/usr/bin/env node
/**
 * Cross-platform runner for the 50-case clinical triage accuracy benchmark.
 *
 * Environment variables:
 *   TRIAGE_EVAL_MODE          harness (default) | raw | compare
 *   TRIAGE_EVAL_PROVIDER      gemini (default) | openai | openrouter | anthropic
 *   TRIAGE_EVAL_MODEL         gemini-4-helium (default for gemini) or any model ID
 *   TRIAGE_EVAL_THINKING      auto (default) | low | medium | high
 *   TRIAGE_EVAL_API_KEY       Optional override (otherwise uses GEMINI_API_KEY / OPENAI_API_KEY / etc.)
 *   TRIAGE_EVAL_BASE_URL      Optional custom base URL for OpenAI-compatible servers
 *   TRIAGE_EVAL_DIFFICULTY    all (default) | easy | medium | hard
 *   TRIAGE_EVAL_CASES         Optional comma-separated case IDs (e.g., E01,M10,H02)
 *   TRIAGE_EVAL_CONCURRENCY   Parallel workers (default 3, max 10)
 *   TRIAGE_EVAL_PACE_MS       Optional delay in ms between cases per worker
 *   TRIAGE_EVAL_REPORT_PATH   Optional path to save .md + .json evaluation report
 *   TRIAGE_EVAL_MIN_PASS_RATE Optional numeric pass-rate threshold (0-100) for CI gating
 *   TRIAGE_EVAL_ZERO_CRIT_MISS Set to 1 to fail if any Tier 1/2 emergency is under-triaged
 */
import { spawnSync } from 'node:child_process';
import path from 'node:path';

const modeArg = process.argv.find((a) => a.startsWith('--mode='));
const cliMode = modeArg ? modeArg.split('=')[1] : undefined;

const env = {
  ...process.env,
  TRIAGE_EVAL_LIVE: '1',
  ...(cliMode && !process.env.TRIAGE_EVAL_MODE ? { TRIAGE_EVAL_MODE: cliMode } : {})
};

const vitestBin = path.resolve(process.cwd(), 'node_modules', 'vitest', 'vitest.mjs');
const res = spawnSync(process.execPath, [vitestBin, 'run', 'tests/triageAccuracy.eval.test.ts'], {
  stdio: 'inherit',
  env
});

process.exit(res.status ?? 1);
