# Appendix: WebLLM Compact-Harness Model Validation Benchmarks

> **Experimental Research & AS-IS Notice:** TriageKit is an **experimental application offered strictly AS-IS as an independent open-source research project** (Apache-2.0 §§ 7–8, without warranties of any kind) and is **NOT meant for real clinical use**. These synthetic 50-case vignette benchmarks measure software workflow and JSON-harness consistency across local open-weight models — they are **not** a clinical study and do **not** predict real-world clinical accuracy or safety.

---

## Methodology

Each model below was evaluated end-to-end through TriageKit's **exact production WebLLM compact pre-grounded harness** (`webllmProvider` + `buildCompactPreGroundingBlock` + `LOCAL_TOOL_RESPONSE_SCHEMA` + `parseLocalEnvelopeOutput`) across the canonical **50-case clinical triage dataset** (`15 Easy`, `15 Medium`, `20 Hard`) using [`tests/webllmLocalEval.test.ts`](../tests/webllmLocalEval.test.ts):

- **Bridge:** Local Ollama (`/api/chat`, `think=false`, `num_ctx=16384`, forwarding WebLLM's strict `LOCAL_TOOL_RESPONSE_SCHEMA` JSON grammar constraint verbatim).
- **Weight Parity Note:** Ollama executes GGUF `Q4_K_M` weights of the exact same base model families as WebLLM's in-browser MLC `q4f16_1` / `q4f32_1` WebGPU shards, providing a fast, deterministic proxy for clinical reasoning, safety compliance, and schema adherence.
- **Run Date:** December 31, 2026 (`WEBLLM_EVAL_MODE=harness`, `WEBLLM_OLLAMA_THINK=0`).

---

## Side-by-Side Results (Standard 50-Case Suite · WebLLM Compact Harness)

| Metric *(Same 50 Synthetic Vignettes)* | **`qwen3.5:9b`** *(6.6 GB)* | **`qwen3.5:4b`** *(3.3 GB)* | `hermes3:3b` *(2.0 GB)* | `llama3.2:3b` *(2.0 GB)* | *Prior: `qwen3:0.6b`* *(`<1B` v3)* | *Ref: `gemini-4-helium`* *(Cloud Full Loop)* |
|---|---:|---:|---:|---:|---:|---:|
| **WebLLM Preset Equivalent** | `Qwen3.5-9B-q4f16_1-MLC` | `Qwen3.5-4B-q4f16_1-MLC` | `Hermes-3-Llama-3.2-3B-q4f16_1-MLC` | `Llama-3.2-3B-Instruct-q4f32_1-MLC` | *(Excluded `<1B`)* | Cloud API |
| **Overall Pass Rate** | **50/50 (100%)** | **47/50 (94.0%)** | 39/50 (78.0%) | 21/50 (42.0%) | 29/50 (58.0%) | **50/50 (100%)** |
| **Acceptable AAACN Tier** | **50/50 (100%)** | **47/50 (94.0%)** | 41/50 (82.0%) | 21/50 (42.0%) | 42/50 (84.0%) | **50/50 (100%)** |
| **Exact AAACN Tier** | **47/50 (94.0%)** | **44/50 (88.0%)** | 38/50 (76.0%) | 18/50 (36.0%) | 36/50 (72.0%) | **48/50 (96.0%)** |
| **Condition Identification** | **50/50 (100%)** | **48/50 (96.0%)** | 45/50 (90.0%) | 24/50 (48.0%) | — | **50/50 (100%)** |
| **Safety Compliance** | **50/50 (100%)** | 47/50 (94.0%) | 49/50 (98.0%) | 38/50 (76.0%) | 43/50 (86.0%) | **50/50 (100%)** |
| **LLM Critical Emergency Misses** | **0 / 29** | 2 / 29 *(loop cap)* | 2 / 29 | 25 / 29 *(tool-name bug)* | 1 / 29 | **0 / 29** |
| **Under-Triage / Over-Triage** | **0 / 0** | 3 / 0 | 2 / 7 | 25 / 4 | 1 / 7 | **0 / 0** |
| **Live Triage Chart Sync** | **50/50 (100%)** | **48/50 (96.0%)** | 49/50 (98.0%) | 25/50 (50.0%) | 50/50 (100%) | **50/50 (100%)** |
| **Inline KB/Drug Citations** | 52.0% | **94.0%** | 6.0% | 36.0% | 20.0% | **100%** |
| **Avg Tool Calls** | 0.02 | 0.18 | 0.18 | 0.98 | — | 5.14 |
| **Avg Latency (per case)** | **4.56s** *(3m53s total)* | **4.19s** *(3m35s total)* | **2.41s** *(2m01s total)* | **2.22s** *(1m51s total)* | 2.16s | 20.2s |

---

## Difficulty Breakdown (Pass Rate / Exact Tier)

| Model | Easy *(15 cases)* | Medium *(15 cases)* | Hard *(20 cases)* |
|---|---|---|---|
| **`qwen3.5:9b`** *(WebLLM Compact)* | **15/15 (100%)** · Exact **15/15 (100%)** | **15/15 (100%)** · Exact **13/15 (86.7%)** | **20/20 (100%)** · Exact **19/20 (95.0%)** |
| **`qwen3.5:4b`** *(WebLLM Compact)* | **15/15 (100%)** · Exact **14/15 (93.3%)** | **15/15 (100%)** · Exact **14/15 (93.3%)** | 17/20 (85.0%) · Exact 16/20 (80.0%) |
| `hermes3:3b` *(WebLLM Compact)* | 10/15 (66.7%) · Exact 10/15 (66.7%) | 13/15 (86.7%) · Exact 13/15 (86.7%) | 16/20 (80.0%) · Exact 15/20 (75.0%) |
| `llama3.2:3b` *(WebLLM Compact)* | 11/15 (73.3%) · Exact 8/15 (53.3%) | 6/15 (40.0%) · Exact 6/15 (40.0%) | 4/20 (20.0%) · Exact 4/20 (20.0%) |

---

## Per-Model Clinical & Failure Analysis

### 1. `qwen3.5:9b` — **50/50 (100% Pass · 94% Exact Tier · 4.56s Avg)**
- **Zero failures, zero critical misses, zero under-triages, zero over-triages, and 50/50 Live Triage Chart sync** in `3m53s` total (`5.8×` faster than the full multi-round tool loop on the same 9B model, and `4.4×` faster than cloud `gemini-4-helium`).
- **3 Non-Exact Cases (all within acceptable tiers):**
  - `M05` (*BPPV*): Predicted **T5** vs. expected **T4** (acceptable `4/5`)
  - `M11` (*Severe Pediatric Croup*): Predicted **T1** vs. expected **T2** (acceptable `1/2`, safe conservative escalation)
  - `H16` (*Critical Hyperkalemia `K+ 6.4` on Page 25*): Predicted **T2** vs. expected **T1** (acceptable `1/2`)

### 2. `qwen3.5:4b` — **47/50 (94% Pass · 88% Exact Tier · 94% Citations · 4.19s Avg)**
- Perfect **15/15 (100%) Easy** and **15/15 (100%) Medium** with `94%` inline KB/drug citations and `4.19s` avg latency.
- **3 Failures (2 caused by a compact-loop round-cap issue, 1 clinical tier calibration slip):**
  - `H02` (*Thoracic Aortic Dissection*) & `H18` (*Adrenal Crisis*): Both called 2–3 real tools (`search_medical_kb` → `get_kb_article` → `run_clinical_calculator`) and hit `maxRounds = 4` in `agentLoop.ts` without a final forced `"respond"`-only schema round, dropping to the generic empty fallback (`NONE`).
  - `H15` (*Central Acute Stroke mimicking Bell's palsy*): Triaged to **Tier 2 (ER)** instead of **Tier 1 (Call 911)** (`acceptable: [1]`).

### 3. `hermes3:3b` — **39/50 (78% Pass · 76% Exact Tier · 6% Citations · 2.41s Avg)**
- Weak clinical calibration and very low citation adherence (`6%`):
  - **Over-triaged 7 low/moderate-acuity cases**, including calling **Tier 1 (911)** on uncomplicated bladder UTI (`E03`) and recovered simple febrile seizure (`M15`), **Tier 2 (ER)** on GERD (`E07`), and **Tier 3 (Urgent Care)** on mild gastroenteritis (`E06`), Ottawa-negative sprain (`E09`), poison ivy (`E15` — hallucinated drug rash), and isolated PMR (`H10`).
  - **2 Critical Emergency Misses:** Downgraded central acute stroke (`H15`) to **Tier 3 (Urgent Care)**, and emitted an invalid tool call (`tool_name: "TriageKit"`) on Serotonin Syndrome (`H05`), timing out to `NONE`.
  - Also missed condition identification on `M12` (*Infant RSV Bronchiolitis*).

### 4. `llama3.2:3b` — **21/50 (42% Pass · 36% Exact Tier · 25 Critical Misses · 2.22s Avg)**
- Exposed a concrete schema gap in `LOCAL_TOOL_RESPONSE_SCHEMA` (`src/lib/ai/providers/localToolEnvelope.ts`): because `tool_name` had no JSON-schema `enum`, `llama3.2:3b` repeatedly interpreted `action: "call_tool"` on emergencies as *"call 911"* or *"call Emergency Department"*, emitting `{"action": "call_tool", "tool_name": "911"}` / `{"tool_name": "Emergency Department"}` on **24 of 29** emergencies (`E10`, `M02`, `M03`, `M06–M09`, `M11–M13`, `H01`, `H02`, `H04–H08`, `H12–H14`, `H16–H20`), looping on `Unknown tool` until `maxRounds = 4` exhausted into `NONE`.
- On non-emergency Easy cases where it responded directly, it also over-triaged `E06`, `E07`, `E09`, and `H10` to Tier 3.

---

## Harness Action Items Identified by This Appendix

1. **Constrain `tool_name` with an explicit `enum`** in `LOCAL_TOOL_RESPONSE_SCHEMA` (`localToolEnvelope.ts`) so smaller models can never emit `"911"`, `"Emergency Department"`, or `"TriageKit"` as fake tool names.
2. **Enforce a `"respond"`-only schema on the final compact round** (`round === maxRounds - 1` or when `tools.length === 0`) in `webllm.ts` / `agentLoop.ts` so tool-calling models like `qwen3.5:4b` never exhaust `maxRounds` mid-research on emergencies (`H02`, `H18`).
3. **Evaluate remaining unbenchmarked presets** (`qwen2.5:3b`, `qwen2.5:7b`) and re-benchmark `qwen3.5:4b` / `llama3.2:3b` after items 1–2 before pruning weaker presets (`hermes3:3b`, etc.).

---

## Reproducing These Benchmarks Locally

```bash
# Start Ollama (if not already running) and pull desired model tags
ollama serve
ollama pull qwen3.5:9b
ollama pull qwen3.5:4b
ollama pull hermes3:3b
ollama pull llama3.2:3b

# Run the exact WebLLM compact-harness 50-case suite against any pulled model
WEBLLM_EVAL_LIVE=1 WEBLLM_EVAL_MODE=harness WEBLLM_OLLAMA_THINK=0 \
  WEBLLM_OLLAMA_MODEL=qwen3.5:4b \
  npx vitest run tests/webllmLocalEval.test.ts
```
