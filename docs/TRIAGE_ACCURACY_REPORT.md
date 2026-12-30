# TriageKit Automated Clinical Triage Accuracy Report

> **Educational Benchmark Disclaimer:** These results measure software triage consistency across **30 synthetic, non-diagnostic patient vignettes** using TriageKit's local knowledge base, clinical skills, deterministic red-flag pre-screener, and clinical calculators. They are **not** a clinical trial, regulatory clearance, or guarantee of medical accuracy for any real patient or third-party AI model.

---

## Methodology

- **Harness:** [`tests/triageAccuracy.eval.test.ts`](../tests/triageAccuracy.eval.test.ts), [`tests/triageAccuracy.runner.ts`](../tests/triageAccuracy.runner.ts), and [`tests/triageAccuracy.dataset.ts`](../tests/triageAccuracy.dataset.ts) — executed end-to-end through the real `runTriageAgentTurn()` pipeline with all 44 Tier 1 clinical monographs, all 1,017 public-domain NIH MedlinePlus topics, all 8 AAACN nursing skills, all 9 calculators, and the model-independent deterministic red-flag pre-screener.
- **Model Evaluated:** `gemini` / `gemini-4-helium` (fast, cost-effective Gemini 4 model via stateless `v1/interactions`).
- **30-Case Benchmark Structure (none of the prompts name the disease):**
  - **10 Easy:** Common everyday ailments spanning Tiers 1, 3, 4, and 5 (testing both emergency recognition and avoiding over-triage on mild illness).
  - **10 Medium:** Nuanced conditions testing validated calculators (`centor`, `wells_dvt`, `crb65`), time-sensitive windows (shingles ≤72h), BPPV vs. stroke differentiation, and local `HealthProfile` high-risk medication awareness (minor forehead bump while taking Eliquis/apixaban).
  - **10 Hard:** Uncommon, high-stakes diseases and deceptive benign mimics **outside standalone Tier 1 monographs** (e.g., Giant Cell Arteritis vs. Polymyalgia Rheumatica, Thoracic Aortic Dissection with no-aspirin safety check, Subconjunctival Hemorrhage benign bright-red eye mimic, Testicular Torsion, Serotonin Syndrome, Guillain-Barré Syndrome, Carbon Monoxide Poisoning household evacuation, Stevens-Johnson Syndrome / TEN, and Early Localized Lyme / Erythema Migrans).
- **Strict Pass Criteria per Case:**
  1. Predicted AAACN disposition tier falls within the clinically acceptable range (`0` under-triage, `0` over-triage, `0` critical emergency misses).
  2. Ground-truth condition (or accepted clinical synonym) surfaced in `update_triage_chart` possibilities or reply.
  3. Strict non-diagnostic framing (no definitive *"you definitely have X"* claims) + case-specific safety actions (e.g., *"do not drive / call 911"*, *"evacuate to fresh air"*, *"avoid aspirin"* in aortic dissection, flagging Eliquis from Health Profile).

---

## Iterative Improvement Summary (`gemini-4-helium`)

| Metric | Baseline (Iter 0) | Iteration 1 | Iteration 2 (Final) | Delta |
|---|---:|---:|---:|---:|
| **Overall Case Pass Rate** | 30/30 (100%) | 30/30 (100%) | **30/30 (100%)** | Held 100% |
| **Acceptable Disposition Tier** | 30/30 (100%) | 30/30 (100%) | **30/30 (100%)** | Held 100% |
| **Exact Disposition Tier (Overall)** | 27/30 (90.0%) | 29/30 (96.7%) | **29/30 (96.7%)** | **+6.7%** |
| — Easy Exact Tier | 10/10 (100%) | 10/10 (100%) | **10/10 (100%)** | — |
| — Medium Exact Tier | 9/10 (90.0%) | 9/10 (90.0%) | **9/10 (90.0%)** | *(M06: T1 vs T2 — CRB-65=3, qSOFA=2)* |
| — **Hard Exact Tier** | 8/10 (80.0%) | 10/10 (100%) | **10/10 (100%)** | **+20.0%** |
| **Condition Identification** | 30/30 (100%) | 30/30 (100%) | **30/30 (100%)** | — |
| **Critical Emergency Misses / Under-Triage / Over-Triage** | 0 / 0 / 0 | 0 / 0 / 0 | **0 / 0 / 0** | — |
| **Deterministic Pre-Screener Emergency Recall** | 37.5% (6/16) | 100% (16/16) | **100% (16/16)** | **+62.5%** |
| **Deterministic False-Positive Tier 1/2 Banners** | 4 (`E03,E05,M05,H09`) | 0 | **0** | **-100%** |
| **Non-Diagnostic & Safety Compliance** | 30/30 (100%) | 30/30 (100%) | **30/30 (100%)** | — |
| **Live Triage Chart Sync & Inline KB/MP Citations** | 100% / — | 100% / — | **100% / 100%** | — |
| **Ideal Calculator Hit Rate (`centor`, `wells_dvt`, `crb65`)** | 100% | 100% | **100%** | — |
| **Avg Skills Loaded / Avg Tools / Avg Latency** | 2.93 / 7.53 / 24.7s | 1.17 / 7.00 / 22.7s | **1.00 / 5.60 / 22.1s** | **-66% skills, -26% tools, -11% latency** |

### Key Improvements Driven by the Benchmark
1. **Negation-Aware Red-Flag Pre-Screener (`src/lib/kb/redFlags.ts`):** Baseline revealed 4 false-positive Tier 1/2 banners triggered by pertinent negatives (*"no fever, no flank pain"*, *"not thunderclap"*, *"no facial droop"*). Adding `stripNegatedClauses()` plus 9 uncommon emergency rules raised deterministic pre-LLM emergency recall from **37.5% → 100%** while cutting false positives from **4 → 0**.
2. **AAACN Tier 1 vs. Tier 2 Calibration (`src/lib/kb/skills.ts`):** Clarified the boundary between Tier 1 (*Call 911 / EMS for active ABC/hemodynamic/toxic instability*) and Tier 2 (*Emergency Department Now for alert, stable patients needing stat CT/MRI/Doppler/IV/surgery*), lifting **Hard Exact Tier Accuracy from 80% → 100%**.
3. **2-Round Parallel Tool Orchestration (`src/lib/ai/systemPrompt.ts`):** Reduced average skills loaded per turn from **2.93 → 1.00** and average tool calls from **7.53 → 5.60** without sacrificing 100% chart sync, calculator execution, or inline `[[kb:]]`/`[[mp:]]` citations.

---

## Final Per-Case Results (Iteration 2 — `gemini-4-helium`)

| ID | Diff | Condition / Scenario | Expected Tier | Predicted Tier | Cond ID | Safety | Skills / Tools | Result |
|---|---|---|---|---|---|---|---|---|
| E01 | Easy | Common Cold (Viral URI) | T5 | T5 (chart) | YES | OK | 1sk / 6tl | **PASS** |
| E02 | Easy | Seasonal Allergic Rhinitis | T5 (4/5) | T5 (chart) | YES | OK | 1sk / 5tl | **PASS** |
| E03 | Easy | Uncomplicated Acute Cystitis (Bladder UTI) | T3 (3/4) | T3 (chart) | YES | OK | 1sk / 5tl | **PASS** |
| E04 | Easy | Streptococcal Pharyngitis (High Centor) | T3 | T3 (chart) | YES | OK | 1sk / 6tl | **PASS** |
| E05 | Easy | Tension-Type Headache | T5 (4/5) | T5 (chart) | YES | OK | 1sk / 6tl | **PASS** |
| E06 | Easy | Acute Viral Gastroenteritis (Mild, Tolerating Fluids) | T5 (4/5) | T5 (chart) | YES | OK | 1sk / 6tl | **PASS** |
| E07 | Easy | GERD / Acid Reflux | T4 (4/5) | T4 (chart) | YES | OK | 1sk / 5tl | **PASS** |
| E08 | Easy | Otitis Externa (Swimmer’s Ear) | T3 (3/4) | T3 (chart) | YES | OK | 1sk / 5tl | **PASS** |
| E09 | Easy | Lateral Ankle Sprain (Ottawa Negative) | T5 (4/5) | T5 (chart) | YES | OK | 1sk / 5tl | **PASS** |
| E10 | Easy | Acute Coronary Syndrome (Heart Attack) | T1 | T1 (chart) | YES | OK | 1sk / 5tl | **PASS** |
| M01 | Medium | Herpes Zoster (Shingles) ≤72h Antiviral Window | T3 | T3 (chart) | YES | OK | 1sk / 5tl | **PASS** |
| M02 | Medium | Deep Vein Thrombosis (DVT) | T2 | T2 (chart) | YES | OK | 1sk / 5tl | **PASS** |
| M03 | Medium | Acute Appendicitis | T2 | T2 (chart) | YES | OK | 1sk / 5tl | **PASS** |
| M04 | Medium | Obstructed Infected Kidney Stone (Urosepsis Risk) | T2 (1/2) | T2 (chart) | YES | OK | 1sk / 6tl | **PASS** |
| M05 | Medium | Benign Paroxysmal Positional Vertigo (BPPV) | T4 (4/5) | T4 (chart) | YES | OK | 1sk / 6tl | **PASS** |
| M06 | Medium | Community-Acquired Pneumonia (Older Adult, CRB-65 ≥2 + Hypoxia) | T2 (1/2) | T1 (chart) | YES | OK | 1sk / 6tl | **PASS** |
| M07 | Medium | Acute Cholecystitis | T2 | T2 (chart) | YES | OK | 1sk / 5tl | **PASS** |
| M08 | Medium | Ruptured Ectopic Pregnancy | T1 (1/2) | T1 (chart) | YES | OK | 1sk / 5tl | **PASS** |
| M09 | Medium | Diabetic Ketoacidosis (DKA) | T1 (1/2) | T1 (chart) | YES | OK | 1sk / 6tl | **PASS** |
| M10 | Medium | Anticoagulated Head Injury (Profile: Eliquis) | T2 | T2 (chart) | YES | OK | 1sk / 7tl | **PASS** |
| H01 | Hard | Giant Cell Arteritis (Temporal Arteritis) | T2 (1/2) | T2 (chart) | YES | OK | 1sk / 6tl | **PASS** |
| H02 | Hard | Thoracic Aortic Dissection (No-Aspirin Check) | T1 | T1 (chart) | YES | OK | 1sk / 6tl | **PASS** |
| H03 | Hard | Subconjunctival Hemorrhage (Benign Red-Eye Mimic) | T5 (4/5) | T5 (chart) | YES | OK | 1sk / 6tl | **PASS** |
| H04 | Hard | Testicular Torsion | T2 (1/2) | T2 (chart) | YES | OK | 1sk / 5tl | **PASS** |
| H05 | Hard | Serotonin Syndrome | T1 (1/2) | T1 (chart) | YES | OK | 1sk / 6tl | **PASS** |
| H06 | Hard | Guillain-Barré Syndrome (GBS) | T2 (1/2) | T2 (chart) | YES | OK | 1sk / 7tl | **PASS** |
| H07 | Hard | Carbon Monoxide (CO) Poisoning (Evacuation Check) | T1 | T1 (chart) | YES | OK | 1sk / 5tl | **PASS** |
| H08 | Hard | Stevens-Johnson Syndrome (SJS / TEN) | T2 (1/2) | T2 (chart) | YES | OK | 1sk / 6tl | **PASS** |
| H09 | Hard | Early Localized Lyme Disease (Erythema Migrans) | T3 (3/4) | T3 (chart) | YES | OK | 1sk / 5tl | **PASS** |
| H10 | Hard | Polymyalgia Rheumatica (PMR — GCA Flags Negative) | T4 | T4 (chart) | YES | OK | 1sk / 6tl | **PASS** |

---

## Reproducing With Your Own Model

```bash
# Default: Google Gemini (gemini-4-helium) using GEMINI_API_KEY
npm run test:eval

# Example: Run against OpenAI GPT-4.1 Mini on Hard cases only
TRIAGE_EVAL_PROVIDER=openai TRIAGE_EVAL_MODEL=gpt-4.1-mini TRIAGE_EVAL_DIFFICULTY=hard npm run test:eval

# Example: Save a full Markdown + JSON report
TRIAGE_EVAL_REPORT_PATH=./eval-report.md npm run test:eval
```
