# AGENTS.md — TriageKit Engineering & Contribution Guide

Guidance for coding agents and contributors working in **TriageKit** (`https://github.com/jacobbeasley/triagekit`, live at `https://jacobbeasley.github.io/triagekit/`).

---

## 1. Project Overview & Hard Architectural Constraints

TriageKit is a **100% client-side, zero-backend BYOK educational health-triage toolkit, 4-tier Medical Wiki, and local Personal Health Profile** licensed under **Apache-2.0**.

### Non-Negotiable Constraints
- **Pure Svelte 5 (runes) + TypeScript + Vite:** Do **not** add UI component libraries, CSS frameworks (no Tailwind/Bootstrap), client routers, search libraries, or AI provider SDKs. Styling is hand-crafted CSS (`src/styles/tokens.css`, `src/styles/global.css`), routing is hash-based (`#/chat`, `#/wiki/...`, `#/profile`), and all cloud/self-hosted AI calls use direct browser `fetch()` SSE streaming.
- **Zero Initial Bundle Bloat:** The only two runtime npm dependencies — `pdfjs-dist` (client-side PDF parsing) and `@mlc-ai/web-llm` (desktop WebGPU inference in a Web Worker) — **must remain strictly lazy-loaded** via dynamic `import()`. Heavy JSON datasets (`public/data/*.json`) must also stay lazy-fetched on demand with `?v=__BUILD_ID__` cache busting.
- **100% Client-Side Privacy:** Never add a backend proxy or telemetry. All persisted browser state uses the `triagekit_v1_*` namespace (`src/lib/stores/storage.ts`), with user-selectable `localStorage` vs. `sessionStorage` API key persistence.
- **Experimental Educational Framing (AS-IS):** Never frame TriageKit as a doctor, nurse, medical device, or clinical decision support system, and never imply affiliation with or endorsement by AAACN, WHO, ICRC, AHRQ, NIH, NLM, or FDA.
- **GitHub Pages Compatibility:** Keep `base: './'`, relative asset paths via `import.meta.env.BASE_URL`, `public/.nojekyll`, and hash routing intact.

---

## 2. Repository Map

| Path | Responsibility |
|---|---|
| `src/lib/ai/` | Core agent loop (`agentLoop.ts`), dynamic system prompt (`systemPrompt.ts`), 13 tool JSON schemas (`toolDefinitions.ts`), tool executor (`toolExecutor.ts`), defensive argument coercion (`toolCoercion.ts`), `<3 ms` compact pre-grounding (`compactPreGrounding.ts`), SSE parser (`sseParser.ts`). |
| `src/lib/ai/providers/` | Direct browser adapters: `gemini.ts` (`v1/interactions`, `store: false`), `anthropic.ts` (`anthropic-dangerous-direct-browser-access`), `openai.ts`, `openrouter.ts`, `selfhosted.ts` (Ollama/LM Studio/vLLM with `/models` + `/api/tags` discovery), `browserAi.ts` (Chrome Built-in AI), `webllm.ts` + `webllmWorker.ts` + `webllmHardware.ts` + `localToolEnvelope.ts`. |
| `src/lib/kb/` | 4-tier Medical Knowledge Base: `articles/*.ts` (66 Tier 1 protocols across 8 domains), `medlinePlus.ts` (Tier 2), `drugSafety.ts` (Tier 3), `labTests.ts` (Tier 4), `calculators.ts` (12 deterministic calculators), `skills.ts` (10 AAACN/specialty skills), `search.ts` (BM25 + clinical synonyms), `redFlags/` (`clinicalRules.ts`, `vitalsRules.ts`, `negation.ts`). |
| `src/lib/safety/guardrails.ts` | Layer 1 pre-LLM crisis/harm hard-stop gate (988/911/illegal blocks) & Layer 3 streaming output watchdog. |
| `src/lib/stores/` | Svelte 5 rune stores: `appState.svelte.ts`, `settings.svelte.ts`, `profile.svelte.ts`, `sessions.svelte.ts`, `storage.ts`. |
| `src/lib/utils/` | `attachments.ts` & `documentParser.ts` (zero-truncation PDF/text/image extraction), `markdown.ts` (clickable `[[kb:...]]`/`[[mp:...]]`/`[[drug:...]]`/`[[lab:...]]` pills), `exportHandoff.ts` (SBAR export), `traceSanitizer.ts` (API key redaction & base64 stripping for Turn Inspector). |
| `src/components/` | `chat/` (`ChatWorkspace`, `MessageBubble`, `TriageChartPanel`, `TurnInspector`, `PromptToolsModal`, `EmergencyBanner`, `AttachmentTray`, etc.), `wiki/` (`WikiWorkspace`, `ArticleView`, `MedlinePlusView`, `DrugSafetyView`, `LabTestsView`, `CalculatorsView`, `SkillsView`), `profile/` (`ProfileWorkspace`, `ProfileBackupCard`), plus `Header.svelte`, `SettingsModal.svelte`, `ConsentModal.svelte`. |
| `public/data/` | Lazy public-domain static snapshots: `medlineplus.json` (1,017 topics), `drug-safety.json` (430 OpenFDA drugs), `lab-tests.json` (296 NIH lab tests). |
| `scripts/` | Dataset sync scripts (`sync-medlineplus.mjs`, `sync-openfda-drugs.mjs`, `sync-lab-tests.mjs`) and eval runners (`run-triage-eval.mjs`, `run-webllm-eval.mjs`). |
| `tests/` | Offline unit/safety/KB/calculator/attachment/provider suites (`*.test.ts`) + live 50-case clinical eval suites (`triageAccuracy.*.ts`, `webllmLocalEval.test.ts`). |
| `docs/` | `TRIAGE_ACCURACY_REPORT.md`, `SMALL_MODEL_ENGINEERING.md`, `WEBLLM_BENCHMARK_APPENDIX.md`, `logo.png`, `demo.gif`. |

---

## 3. Knowledge Base & Citation Conventions

- **Tier 1 Protocols (`src/lib/kb/articles/*.ts`):** All 66 monographs require `causes`, `atypicalPresentations`, `clinicalTreatments`, `complicationsAndOutlook`, `prevention`, and a verified `medlinePlusId` matching `public/data/medlineplus.json`. Self-limited Tier 5 protocols also populate `whenToSeekCare.homeSelfCare` (rendered as the green `🏠 Tier 5 · Home Care` card in `ArticleView.svelte` and surfaced via `homeSelfCarePreview` in `search_medical_kb`).
- **Zero Broken Cross-Links:** `tests/kb.test.ts` strictly enforces zero broken `relatedIds`, `differentialDiagnoses[].articleId`, or `medlinePlusId` links.
- **Inline Citation Tokens:** Always use `[[kb:article-id]]`, `[[mp:topic-id]]`, `[[drug:drug-id]]`, and `[[lab:test-id]]`. Both `MessageBubble.svelte` and `exportHandoff.ts` resolve titles, tooltips, and official NIH/DailyMed URLs from these IDs.
- **Refreshing Public-Domain Datasets:**
  - `npm run sync:medlineplus` → updates `public/data/medlineplus.json`
  - `npm run sync:drugs` → updates `public/data/drug-safety.json`
  - `npm run sync:labs` → updates `public/data/lab-tests.json`

---

## 4. Clinical Safety, Agent-Loop & WebLLM Invariants

1. **Three-Layer Safety Stack:**
   - **Layer 1 (`evaluateInputSafety`):** Must intercept self-harm/suicide (displaying 988 / 911 / findahelpline.com) and illegal/harmful requests **before** any AI call.
   - **Layer 2 (`evaluateRedFlags` + `applyPreScreenSafetyFloor`):** Runs deterministically on user text + extracted attachment text + vitals + high-risk profile flags. When editing `src/lib/kb/redFlags/clinicalRules.ts`, verify **0 false-positive Tier 1/2 banners** across non-emergencies (`stripNegatedClauses` must prevent negated symptoms like *"no chest pain"* from triggering alerts).
   - **Layer 3 (`evaluateOutputWatchdog`):** Monitors streaming chunks and redacts matched unsafe/anti-emergency advice.
2. **Non-Diagnostic & Profile Consent Rules:** Never state definitive diagnoses (`"you have X"`). Never mutate `HealthProfile` silently — AI disclosures must flow through `propose_profile_memory` (inline Save/Dismiss UI). Respect per-session `includeProfile` Guest Mode.
3. **12 Deterministic Calculators (`src/lib/kb/calculators.ts`):** Keep parameter keys documented in `src/lib/ai/toolDefinitions.ts`. Never return a false-negative clearance when an LLM passes unrecognized keys (see `ottawa_ankle_knee`'s `INCOMPLETE` safety guard).
4. **Compact Local Harness (`compactMode = true` for `webllm` & `browser`):**
   - Runs `<3 ms` deterministic pre-grounding (`buildCompactPreGroundingBlock`) covering profile flags, abnormal vitals, pinned/negation-clean Tier 1 KB (only labeling `Tier 5` when `whenToSeekCare.homeSelfCare` exists), cached OpenFDA drugs, and cached NIH lab tests.
   - Enforces a strict `tool_name` `enum` (`buildLocalResponseSchema`), rejects hallucinated tool names (`"911"`, `"Emergency Department"`), and forces `LOCAL_RESPOND_ONLY_SCHEMA` (`tools: []`) on `round === maxRounds - 1` or `forceSynthesis`.
   - **WebLLM Policy (`webllmHardware.ts`):** Desktop hardware WebGPU only (`≥ 8 GB` RAM, `≥ 3.5 GB` storage, no mobile/software renderers). Default preset is **`Qwen3.5-4B`** (F16 & F32); flagship high-VRAM preset is **`Qwen3.5-9B`**. Do not add `<1B` models or weak presets without passing the 50-case `webllmLocalEval.test.ts` safety bar (`0` critical misses preferred; see `docs/WEBLLM_BENCHMARK_APPENDIX.md`).
5. **Trace Redaction (`traceSanitizer.ts`):** All `ProviderDebugExchange` records captured for `TurnInspector.svelte` must scrub API keys (`[REDACTED]`) and omit raw base64 image payloads.
6. **UI / Accessibility Polish:** Keep modal close controls icon-only (`.btn-close`), maintain `≥ 44×44px` mobile touch targets, `16px` mobile inputs, `100dvh` safe-area composer, keyboard focus traps, and WCAG-friendly light/dark contrast.

---

## 5. Development, Testing & Benchmark Commands

Requires **Node.js ≥ 20** (tested on Node 24). On Windows PowerShell 5.1, chain commands with `;` and check `$LASTEXITCODE` (not `&&`).

```bash
# Development server
npm run dev

# Mandatory pre-commit verification gate (all 3 must pass cleanly)
npm test          # Offline deterministic suite (73/73 tests: safety, KB, calculators, attachments, providers, profile)
npm run check     # svelte-check --tsconfig ./tsconfig.json (0 errors, 0 warnings)
npm run build     # Production Vite build (dist/)
```

### Live 50-Case Clinical Triage Benchmarks (Opt-In)
```bash
# Cloud or self-hosted full agent loop (env: TRIAGE_EVAL_PROVIDER, TRIAGE_EVAL_MODEL,
# TRIAGE_EVAL_MODE=harness|raw|compare, TRIAGE_EVAL_THINKING=auto|low|medium|high,
# TRIAGE_EVAL_BASE_URL, TRIAGE_EVAL_CONCURRENCY, TRIAGE_EVAL_PACE_MS, TRIAGE_EVAL_REPORT_PATH)
npm run test:eval
npm run test:eval:raw
npm run test:eval:compare

# Local WebLLM compact-harness benchmark bridged through Ollama (requires `ollama serve`)
# Env: OLLAMA_BASE_URL, WEBLLM_OLLAMA_MODEL (e.g. qwen3.5:4b, qwen3.5:9b, qwen3:0.6b),
#      WEBLLM_OLLAMA_THINK (0|1), WEBLLM_EVAL_MODE (harness|raw|compare), WEBLLM_EVAL_REPORT_PATH
npm run test:eval:local
```

---

## 6. Committing, Security & Deployment

- **Secret Hygiene:** Never commit `.env*`, API keys (`AIzaSy...`, `sk-...`, `ghp_...`), or temporary scratch transcripts. Scan `git diff` before pushing.
- **Deployment Pipeline:** Every push to `main` runs `.github/workflows/deploy.yml` (`npm ci` → `npm test` → `npm run check` → `npm run build` → deploy `dist/` to GitHub Pages).
- **Further Reading:** See [README.md](README.md), [CONTRIBUTING.md](CONTRIBUTING.md), [SECURITY.md](SECURITY.md), [docs/TRIAGE_ACCURACY_REPORT.md](docs/TRIAGE_ACCURACY_REPORT.md), [docs/SMALL_MODEL_ENGINEERING.md](docs/SMALL_MODEL_ENGINEERING.md), and [docs/WEBLLM_BENCHMARK_APPENDIX.md](docs/WEBLLM_BENCHMARK_APPENDIX.md).
