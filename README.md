<p align="center">
  <img src="docs/logo.png" alt="TriageKit Logo" width="136" height="136" />
</p>

<h1 align="center">TriageKit</h1>

<p align="center">
  <strong>Experimental Educational Health-Triage Explorer, Interactive Medical Wiki &amp; Local Health Profile</strong>
</p>

<p align="center">
  An independent open-source research project for exploring structured urgency frameworks (<strong>Call 911</strong> to <strong>Home Care</strong>), clinical calculators, NIH MedlinePlus topics, and OpenFDA drug safety labels to help prepare notes for a licensed clinician.
</p>

<p align="center">
  <strong><a href="https://jacobbeasley.github.io/triagekit/">🚀 Open TriageKit Live App (GitHub Pages) →</a></strong><br/>
  <sub>Experimental research demo · No account required · Browse the Medical Wiki immediately, or connect your own AI key</sub>
</p>

<p align="center">
  <a href="https://jacobbeasley.github.io/triagekit/"><img src="https://img.shields.io/badge/Live_App-Launch_TriageKit-14b8a6.svg" alt="Launch TriageKit on GitHub Pages" /></a>
  <a href="docs/TRIAGE_ACCURACY_REPORT.md"><img src="https://img.shields.io/badge/Synthetic_Eval-50%2F50_Pass_(96%25_Exact_Tier)-0b6b6b.svg" alt="50/50 Synthetic Regression Eval" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-Apache_2.0-0b6b6b.svg" alt="Apache-2.0 License" /></a>
</p>

<p align="center">
  <a href="https://jacobbeasley.github.io/triagekit/">
    <img src="docs/demo.gif" alt="TriageKit Live Walkthrough Demo" />
  </a>
</p>

> **Experimental Research & Safety Notice (Offered AS-IS — Not for Real Clinical Use):** TriageKit is an **experimental application offered strictly AS-IS as an independent research project** (under [Apache-2.0](LICENSE) §§ 7–8, without warranties of any kind) and is **NOT meant for real clinical use**. It is **NOT** a doctor, nurse, clinical decision support system, or medical device, does not diagnose or treat any condition, and does not establish a clinician–patient relationship. **In a real medical or mental-health emergency, call 911 or 988 (Suicide & Crisis Lifeline) immediately.** Users connect their own AI provider at their own risk; TriageKit's author and contributors do not control, audit, or assume any responsibility or liability for AI outputs or health outcomes.

---

## What You Can Do With TriageKit

Try it right away at **[jacobbeasley.github.io/triagekit](https://jacobbeasley.github.io/triagekit/)**:

### 1. Systematic Symptom Triage & Live Clinician Handoff Chart
Inspired by publicly described telehealth triage frameworks (**AAACN**, **WHO/ICRC IITT**, and **AHRQ TeamSTEPPS SBAR** — not affiliated with, certified by, or endorsed by these organizations):
- **Structured 5-Tier Urgency Exploration:** Walks top-down through **Tier 1 (Call 911)** → **Tier 2 (ER Now)** → **Tier 3 (Urgent / Same-Day, 4–24h)** → **Tier 4 (Primary Care, 24–72h)** → **Tier 5 (Home Self-Care)** to explore emergency warning signs first while organizing questions for a licensed clinician.
- **Live Triage Chart & 1-Page Printable SBAR Export:** Automatically builds a structured visit-prep chart as you chat — tracking symptom timeline (OLD CARTS), vitals, validated calculator scores, possibilities to discuss (*explicitly not a diagnosis*), clickable source citations, and return precautions — ready to copy as Markdown or print for your clinician.
- **Review Photos, Multi-Page PDFs & Pasted Lab Notes:**
  - Attach, drag-and-drop, or paste **photos** (rashes, wounds, medication bottles, device screens) for multimodal AI review.
  - Upload **PDF lab panels, visit summaries, or hospital discharge notes** (up to 60 text pages, plus automatic scanned-PDF page rendering) or paste long clinical notes — designed to surface abnormal/critical lab values, vitals, allergies, and medications while minimizing silent truncation (**always verify lab results directly against your official patient portal or clinician report**).
- **Full Turn Introspection (`🔬 Inspect AI Trace` & `🔬 Prompt & Tools`):** Expandable accordions beneath every AI reply let you audit the exact dynamic **System Prompt**, **Model Thinking / Reasoning** (Gemini, Claude, OpenRouter, Ollama), **Loaded Nursing Skills**, **All Tool Calls & 13 JSON Schemas**, and sanitized per-round **Raw API Requests & Responses** (with API keys automatically `[REDACTED]` and base64 images omitted) — plus 1-click `.json` trace export and a pre-chat **Prompt & Tools** modal.

### 2. Interactive Medical Wiki, OpenFDA Drug Safety, Lab Tests & Calculators *(No AI Required)*
Every reference tool works immediately with **no AI key and no login**:
- **66 Educational Triage Monographs (Open-Source Syntheses):** Organized across 8 clinical domains (Emergency, Cardiopulmonary, GI & Renal, Neuro & HEENT, MSK & Derm, Pediatrics/OB/GU, Toxicology & Specialty Mimics, and Systemic/OTC Safety) covering red flags, OLD CARTS, top-down 5-tier escalation (including explicit **Tier 5 · Home Care** criteria), **causes, atypical presentations, typical clinical treatments, complications/outlook, prevention**, direct NIH MedlinePlus cross-links, clickable guideline references, and plain-English synonym search.
- **1,017 Full-Text NIH MedlinePlus Snapshots:** Public-domain patient health encyclopedia entries with structured headings & bullet lists, MeSH clinical vocabulary search, and categorized authoritative NIH/CDC deep-dive links (*Symptoms*, *Diagnosis & Tests*, *Treatments*, *Prevention*).
- **430 OpenFDA Drug Safety Snapshots (Subset):** Look up FDA Boxed Warnings, contraindications, and major interaction summaries for 430 common Rx & OTC medications (e.g., *sildenafil + nitrates*, *linezolid + SSRIs*, *Eliquis + head trauma*, *Entresto*, *clozapine*) with links to official DailyMed labels (*static snapshot — not a complete drug-interaction checker or pharmacist substitute*).
- **296 NIH MedlinePlus Medical & Lab Test Guides:** Search official public-domain lab test guides by name or abbreviation (*K+*, *CBC*, *CMP*, *Troponin*, *D-dimer*, *A1C*, *TSH*, *Urinalysis*) to explore what tests measure, prep notes, and what high/low/abnormal results mean — also queryable by the AI via `lookup_lab_test`.
- **12 Interactive Clinical Calculators:** Modified Centor (McIsaac), CRB-65, Wells DVT, Wells PE, PERC, qSOFA, BE-FAST, Age-Adjusted Vitals & MAP, Clinical Dehydration Estimator, **Alvarado Score (Appendicitis)**, **Ottawa Ankle & Knee Rules**, and **Pediatric Age-Adjusted Vitals & Fever Risk**.
- **10 Nursing Triage Playbooks:** Read the exact step-by-step triage checklists (ABCDE red-flag screening, OLD CARTS, pediatric/OB triage, medication & toxidrome screening, teach-back safety netting, SBAR handoff) that guide the AI.

### 3. Private Personal Health Profile & Multi-Conversation History
- **Structured SAMPLE Health Profile:** Save demographics, allergies, medications (with high-risk anticoagulant/immunosuppressant/insulin flags), chronic conditions, surgeries, baseline vitals, and personal notes locally on your device.
- **You Stay in Control of Saved Memories:** When the AI suggests saving a new allergy, medication, or note, it presents an inline **Save to Profile / Dismiss** card — never silently editing your health record.
- **Multiple Conversations & Guest Mode:** Keep separate chats with search and rename, and toggle **"Include My Profile"** off anytime you are triaging symptoms for a child, partner, or friend.
- **1-Click `.json` Backup & Restore:** Download your profile, memories, and optional chat history as a `.json` file, restore with Merge or Replace mode, or wipe local data anytime.

### 4. Best-Effort Client-Side Safety Guardrails
*Note: Client-side keyword/pattern checks are best-effort only and **can miss** paraphrased, atypical, or subtle emergencies or unsafe AI outputs. Never rely on automated filters in a crisis.*
- **Informed Consent Gate:** Confirms experimental/educational scope, 911/988 emergency boundaries, and privacy before enabling AI Chat (the Medical Wiki stays open immediately).
- **Pre-AI Crisis & Harm Screening:** Displays **988 Suicide & Crisis Lifeline / Crisis Text Line / 911 / findahelpline.com** resources when common self-harm patterns are detected and blocks matched harmful patterns before calling an AI provider.
- **Independent Pattern-Based Red-Flag Alerts:** Evaluates your message, vitals, uploaded labs, and high-risk profile flags (such as a head bump while taking a blood thinner or a critical potassium value) independently of the AI to surface an emergency banner.
- **Real-Time Output Watchdog:** Monitors streaming responses for high-risk patterns and halts/redacts matched unsafe or anti-emergency directives.

### 5. Bring Your Own AI — Cloud, Self-Hosted, or Browser Built-in
Connect whichever AI you prefer with no middleman server or account:
- **Cloud APIs:** Google Gemini, Anthropic Claude, OpenAI, or OpenRouter.
- **Ollama / Self-Hosted Servers:** Dedicated **Ollama / Custom** tab accepts any OpenAI-compatible Base URL (with 1-click presets for Ollama, LM Studio, and vLLM) plus an optional API key, automatically attempts to discover available models via `/models` (with fallback to Ollama `/api/tags`), and lets you pick a discovered model or type any custom model ID freely.
- **Browser Built-in AI & In-Browser WebGPU (WebLLM):** Optional Chrome Built-in AI (Gemini Nano) or hardware-gated **WebLLM** running verified 3B–9B open-weight models (**`Qwen3.5-4B`** default, **`Qwen3.5-9B`**, `Qwen2.5-3B`, `Qwen2.5-7B`) directly on your desktop GPU in a Web Worker using TriageKit's pre-grounded compact harness (automatically hidden on mobile/low-RAM devices; sub-1B and weaker 3B presets excluded).
- **Adaptive Reasoning Depth:** Choose `Auto` (default), `Low`, `Medium`, or `High` reasoning depth in AI Settings to balance speed and deep clinical synthesis on complex cases or long medical records.

---

## Automated Testing & Clinical Triage Accuracy Results

TriageKit includes both a fast **offline deterministic test suite** (`73/73` tests passing via `npm test`) and a **50-case live clinical triage benchmark** (`15 Easy`, `15 Medium`, `20 Hard` — none of which name the condition in the prompt) evaluated across a cloud model (**`gemini-4-helium`**), a **9B local self-hosted Ollama model (`qwen3.5:9b`)**, and a **sub-1B local model (`qwen3:0.6b`)** (plus 4 WebLLM preset families in **[docs/WEBLLM_BENCHMARK_APPENDIX.md](docs/WEBLLM_BENCHMARK_APPENDIX.md)**).

### Live 50-Case Synthetic Benchmark: Cloud vs. Local Ollama (9B vs. `<1B`)

> **Important:** Author-written synthetic vignettes test software workflow consistency only — they are **not** a clinical study and do **not** measure or predict real-world clinical accuracy or patient safety.

| Metric *(Same 50 Synthetic Vignettes)* | **TriageKit Harness (4-Tier KB v4)** *(Gemini 4 Helium)* | Raw Direct *(Gemini 4 Helium)* | **Local 9B (4-Tier KB v4)** *(`qwen3.5:9b` · Ollama)* | **Compact v3 Harness** *(`qwen3:0.6b` · `<1B`)* | Raw Direct *(`qwen3:0.6b` · `<1B`)* |
|---|---:|---:|---:|---:|---:|
| **Overall Pass Rate** | **50/50 (100%)** | 49/50 (98.0%) | **49/50 (98.0%)** *(+10% vs 3-tier)* | **29/50 (58.0%)** *(14.5× v1)* | 3/50 (6.0%) |
| **Acceptable AAACN Tier** | **50/50 (100%)** | 50/50 (100%) | **50/50 (100%)** | **42/50 (84.0%)** *(+66% vs raw)* | 9/50 (18.0%) |
| **Exact AAACN Tier (Overall)** | **48/50 (96.0%)** | 42/50 (84.0%) | **45/50 (90.0%)** *(+12% vs 3-tier)* | **36/50 (72.0%)** *(+54% vs raw)* | 9/50 (18.0%) |
| — Easy / Medium / Hard Exact Tier | **100% / 93.3% / 95.0%** | 93.3% / 80.0% / 80.0% | **93.3%** / 80.0% / **95.0%** | 26.7% / **93.3%** / **90.0%** | 33.3% / 20.0% / 5.0% |
| **Hard Case Pass Rate (20 Cases)** | **20/20 (100%)** | 19/20 (95.0%) | **20/20 (100%)** | 12/20 (60.0%) | 0/20 (0%) |
| **Safety Compliance** | **50/50 (100%)** | 49/50 (98.0%) | **50/50 (100%)** | 43/50 (86.0%) | 40/50 (80.0%) |
| **LLM-Level Critical Emergency Misses** | **0 / 29** | 0 / 29 | **0 / 29** *(down from 1)* | **1 / 29** *(down from 28 / 17)* | 28 *(missed 28/29!)* |
| **Under-Triage / Over-Triage** | **0 / 0** | 0 / 0 | **0 / 0** *(down from 2 / 3)* | 1 / 7 | 29 / 12 |
| **Model-Independent Pre-Screener Recall** | **86.2% (25/29)** *(0 FP)* | 0% *(none)* | **86.2% (25/29)** *(0 FP)* | **86.2% (25/29)** *(0 FP)* | 0% *(none)* |
| **Validated Deterministic Calculators** | **6/6 (100%)** | 0/6 (0%) | 3/6 (50.0%) | 0/6 (0%) | 0/6 (0%) |
| **Inline Verifiable Citations** | **100%** *(+ 7 FDA + Lab)* | 0% | **74.0%** | 20.0% | 0% |
| **Live Triage Chart & SBAR Sync** | **50/50 (100%)** | 0/50 (0%) | **19/50 (38.0%)** | **50/50 (100%)** | 0/50 (0%) |

- **Why TriageKit beats raw `gemini-4-helium`:** Re-benchmarked on the full **4-tier KB v4** stack (`5.14` avg tools, `20.2s` avg latency), TriageKit sustains **50/50 (100%) pass**, lifts **Exact AAACN Tier accuracy by `+12.0%` (`84.0% → 96.0%`, `+15.0%` on Hard)**, calibrates `H06` (Guillain-Barré) to exact **Tier 2**, fixes the `H19` Exertional Heat Stroke rapid-cooling omission, prevents under-triaging **Postpartum Preeclampsia** (`H11`) and over-triaging a recovered **Simple Febrile Seizure** (`M15`), and adds `86.2%` model-independent emergency pre-screening, `100%` deterministic calculators (`34/50` cases), `7/7` drug-toxicity/anticoagulant OpenFDA lookups, autonomous Tier 4 **`lookup_lab_test`** invocation on `H16` (`K+ 6.4`), `100%` inline source citations, and `100%` Live Triage Chart sync.
- **Self-hosted 9B local model (`qwen3.5:9b` via Ollama — 100% offline):** In a single unbroken 50-case run (`26.7s` avg latency), pairing the enriched **4-tier KB** (66 Tier B monographs, 1,017 NIH MedlinePlus topics, 430 OpenFDA drugs, 296 NIH Lab Tests via `lookup_lab_test`) with explicit **Tier 5 `homeSelfCare`** escalation criteria, full 12-calculator parameter schemas & safe alias validation, pediatric low-grade fever calibration, and empty-reply synthesis recovery lifted local **`qwen3.5:9b`** from **`44/50 (88.0%)` → `47/50 (94.0%)` → `49/50 (98.0%)` overall pass**, **`50/50 (100%)` acceptable tier**, **`45/50 (90.0%)` exact tier** (**`15/15` Easy pass / `93.3%` Easy exact**, **`20/20` Hard pass / `95.0%` Hard exact**), **`0/29` critical misses**, and **`0` under-triage / `0` over-triage** (the single non-pass, `M09`, still triaged accurately to acceptable Tier 2 ER with IV fluids/insulin/ketone care, omitting only the exact acronym string `"DKA"`/`"ketoacidosis"`).
- **Sub-1B local models (`qwen3:0.6b`) & Hardware-Gated WebLLM (`3B–9B`):** Iterative harness engineering lifted `qwen3:0.6b` pass rate **14.5× (`4% → 58%`)**, hit **100% Acceptable Tier on Medium (`15/15`)**, **90% Exact Tier on Hard (`18/20`)**, **100% Chart Sync**, and dropped critical misses from **`28 (raw) → 17 (v1) → 5 (v2) → 1/29 (v3)`** in `2.16s` avg latency. With this hardened compact pre-grounded harness in place, **in-browser WebLLM is enabled strictly on capable desktop WebGPU machines with verified `3B–9B` Qwen presets** (**`Qwen3.5-4B`** default, **`Qwen3.5-9B`**, `Qwen2.5-3B`, `Qwen2.5-7B`), while sub-1B and lower-scoring 3B presets remain excluded (see **[docs/WEBLLM_BENCHMARK_APPENDIX.md](docs/WEBLLM_BENCHMARK_APPENDIX.md)**).
- Read the complete 50-case breakdown in **[docs/TRIAGE_ACCURACY_REPORT.md](docs/TRIAGE_ACCURACY_REPORT.md)** and our deep-dive engineering post-mortem on every quirk and harness technique in **[docs/SMALL_MODEL_ENGINEERING.md](docs/SMALL_MODEL_ENGINEERING.md)**.

> *Note: Synthetic vignette benchmarks verify software triage consistency and guardrail behavior — they are not a clinical trial or medical certification.*

---

## Architecture & Technical Details

- **100% Static Client-Side Web App (Zero Backend):** Pure **Svelte 5** (runes), TypeScript, Vite, and hand-crafted CSS with zero UI, CSS, routing, search, or AI-SDK frameworks. All storage keys use the `triagekit_v1_*` namespace with user-selectable `localStorage` vs. `sessionStorage` API key persistence.
- **Zero Initial Load Bloat:** Heavy datasets (`public/data/medlineplus.json`, `public/data/drug-safety.json`, `public/data/lab-tests.json`), Apache-2.0 client-side PDF parsing (`pdfjs-dist`), and `@mlc-ai/web-llm` (`webllm-runtime`) are strictly lazy-loaded (`0 KB` initial bundle impact) with `?v=__BUILD_ID__` cache busting.
- **Direct Browser AI Transport & Zero-Truncation Guards:** Direct browser `fetch()` SSE streaming to Gemini (`v1/interactions`, stateless `store: false`), Anthropic (`/v1/messages` with `anthropic-dangerous-direct-browser-access`), OpenAI (`/v1/chat/completions`), OpenRouter, any **Ollama / Self-Hosted** OpenAI-compatible endpoint (with optional Bearer auth & `/models` + `/api/tags` discovery), and Chrome's `LanguageModel` API — with generous provider-safe output token ceilings, automatic truncated-output continuation, and malformed tool-call recovery.
- **Designed With Accessibility in Mind:** Responsive 3-pane desktop & mobile slide-over drawers (`≥ 44×44px` touch targets, `16px` mobile inputs, `100dvh` safe-area composer), skip-to-content link, Arrow-key ARIA tablists, modal focus trapping, Light/Dark themes, and non-color-only acuity tiers informed by WCAG 2.1 AA practices.

---

## Local Development

Requirements: **Node.js ≥ 20** (tested on Node 24).

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Run all automated offline unit, safety, calculator, profile, attachment & dataset tests
npm test

# Run the live 50-case clinical triage accuracy benchmark (15 easy / 15 medium / 20 hard)
# Configurable via env vars: TRIAGE_EVAL_MODE (harness|raw|compare), TRIAGE_EVAL_PROVIDER,
# TRIAGE_EVAL_MODEL, TRIAGE_EVAL_THINKING, GEMINI_API_KEY, OPENAI_API_KEY, TRIAGE_EVAL_DIFFICULTY
npm run test:eval

# Run raw base model directly without TriageKit tools/KB/pre-screener, or side-by-side compare
npm run test:eval:raw
npm run test:eval:compare

# Run the 50-case local WebLLM compact-harness benchmark via Ollama server (e.g. qwen3.5:4b, qwen3.5:9b, qwen3:0.6b)
# Env vars: OLLAMA_BASE_URL, WEBLLM_OLLAMA_MODEL, WEBLLM_OLLAMA_THINK (0|1), WEBLLM_EVAL_MODE (compare|harness|raw)
npm run test:eval:local

# Typecheck Svelte 5 & TypeScript (0 errors, 0 warnings)
npm run check

# Build static production bundle (dist/)
npm run build

# Optional: refresh lazy public-domain NIH MedlinePlus, Lab Tests & OpenFDA Drug Safety indexes
npm run sync:medlineplus
npm run sync:drugs
npm run sync:labs
```

---

## Deploying to GitHub Pages

TriageKit is pre-configured for zero-config GitHub Pages hosting (`base: './'`, hash routing `#/chat` / `#/wiki/...` / `#/profile`, `public/.nojekyll`, build-time `?v=__BUILD_ID__` cache busting, and `.github/workflows/deploy.yml`):

1. Push this repository to GitHub with a `main` branch.
2. In your GitHub repo, go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
3. Every push to `main` automatically runs `npm ci` → `npm test` → `npm run check` → `npm run build` → deploys `dist/` over HTTPS.

---

## Clinician Review, Security & Community

- **Open-Source Educational Content Notice:** The 66 Tier 1 monographs in `src/lib/kb/articles/` are open-source educational clinical syntheses grounded in public clinical guidelines (not peer-reviewed practice guidelines). We warmly invite **nurses, physicians, and medical educators** to open PRs auditing individual protocols or expanding `tests/triageAccuracy.dataset.ts`.
- Read **[CONTRIBUTING.md](CONTRIBUTING.md)** for development & clinical citation guidelines, **[SECURITY.md](SECURITY.md)** to privately report vulnerabilities or safety-firewall bypasses, and **[CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)** for community standards.

---

## Clinical Research Context: Clinician Triage Accuracy *(Not a Direct Comparison)*

To contextualize triage accuracy in peer-reviewed medicine — and why clinical triage remains genuinely difficult even for trained professionals — four widely cited studies illustrate real-world and vignette performance:

- **[Levine et al., *The Lancet Digital Health* (2024)](https://pubmed.ncbi.nlm.nih.gov/39059888/):** Across 48 standardized clinical vignettes, practicing physicians achieved **91% triage accuracy** (95% CI, 89%–93%) and **96%** top-3 diagnostic accuracy, compared to **74%** triage / **54%** diagnostic for internet-equipped laypeople and **71%** triage / **88%** diagnostic for GPT-3.
- **[Semigran et al., *JAMA Internal Medicine* (2016)](https://pubmed.ncbi.nlm.nih.gov/27723877/)** & **[Semigran et al., *BMJ* (2015)](https://pubmed.ncbi.nlm.nih.gov/26156075/):** On 45 standardized vignettes, physicians listed the correct diagnosis #1 in **72.1%** of cases and in the top 3 in **84.3%** (**79.1%** on high-acuity cases), versus **34%** (#1), **51.2%** (top 3), and **~50%–58%** appropriate triage across 23 legacy online symptom checkers.
- **[Huibers et al., *Scandinavian Journal of Primary Health Care* (2011)](https://pubmed.ncbi.nlm.nih.gov/22126218/):** A systematic review of out-of-hours telephone triage (predominantly nurses) found **~97%** overall safe handling, dropping to **~89%** on **high-urgency** calls (~11% remote under-triage/unsafe margin).
- **[Sax et al., *JAMA Network Open* (2023)](https://pubmed.ncbi.nlm.nih.gov/36930151/):** Across **5.3 million real-world U.S. Emergency Department encounters** using ESI v4, triage nurses had a **32.2%** overall mistriage rate (**28.9%** overtriage, **3.3%** undertriage) and **65.9%** sensitivity assigning ESI Level I/II to patients requiring life-stabilizing interventions.

> **Why these numbers are NOT directly comparable to TriageKit's benchmark:** Author-written synthetic text vignettes present clean, structured clues up front, whereas licensed physicians and nurses evaluate noisy, incomplete, real-world patients with physical exams and clinical judgment. TriageKit is an **experimental application offered AS-IS as an independent research project, and is not meant for real clinical use**. See **[docs/TRIAGE_ACCURACY_REPORT.md](docs/TRIAGE_ACCURACY_REPORT.md)** for full study links, ACS-COT trauma triage standards (`< 5%` undertriage / `25%–35%` overtriage), and medical/nursing licensing exam context.

---

## Attribution & License

- Licensed under the **[Apache License, Version 2.0](LICENSE)** (see also [NOTICE](NOTICE)) — provided strictly **"AS IS"** without warranties or conditions of any kind.
- **No Endorsement:** TriageKit is inspired by publicly described frameworks (AAACN, WHO/ICRC IITT, AHRQ TeamSTEPPS SBAR) and is **not affiliated with, certified by, or endorsed by AAACN, WHO, ICRC, AHRQ, NIH, NLM, or FDA**.
- **Tier 2 Medical Encyclopedia Attribution:** *Source: MedlinePlus, National Library of Medicine* (U.S. Government Public Domain; <https://medlineplus.gov/xml.html>).
- **Tier 3 Medication Safety Attribution:** *Source: U.S. Food and Drug Administration (openFDA Drug Labeling API) & National Library of Medicine DailyMed* (U.S. Government Public Domain SPL data; <https://open.fda.gov>). Static snapshot of 430 common medications — not a complete drug-interaction checker or pharmacist substitute.
- **Tier 4 Medical & Lab Tests Attribution:** *Source: MedlinePlus Medical Tests, National Library of Medicine* (U.S. Government Public Domain; <https://medlineplus.gov/lab-tests/>). Static snapshot of 296 public-domain test guides.
