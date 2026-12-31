#!/usr/bin/env node
/**
 * Cross-platform runner for evaluating a local <1B WebLLM-equivalent model
 * (default: qwen3:0.6b, 751M params — matches WebLLM Qwen3-0.6B-q4f16_1-MLC)
 * on the standard 50-case clinical triage suite via local Ollama server + TriageKit's
 * production `webllmProvider` compact JSON-envelope harness.
 *
 * Environment variables:
 *   OLLAMA_BASE_URL          http://127.0.0.1:11434 (default)
 *   WEBLLM_OLLAMA_MODEL      qwen3:0.6b (default)
 *   WEBLLM_OLLAMA_THINK      0 (default, fast JSON instruction mode) | 1 (Qwen3 thinking enabled)
 *   WEBLLM_EVAL_MODE         compare (default) | harness | raw
 *   WEBLLM_EVAL_DIFFICULTY   all (default) | easy | medium | hard
 *   WEBLLM_EVAL_CASES        Optional comma-separated case IDs (e.g., E01,M03,H14)
 *   WEBLLM_EVAL_REPORT_PATH  Optional path to save .md + .json evaluation report
 */
import { spawnSync } from 'node:child_process';
import path from 'node:path';

const env = {
  ...process.env,
  WEBLLM_EVAL_LIVE: '1'
};

const vitestBin = path.resolve(process.cwd(), 'node_modules', 'vitest', 'vitest.mjs');
const res = spawnSync(process.execPath, [vitestBin, 'run', 'tests/webllmLocalEval.test.ts'], {
  stdio: 'inherit',
  env
});

process.exit(res.status ?? 1);
