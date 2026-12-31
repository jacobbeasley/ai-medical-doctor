# Appendix: WebLLM Compact-Harness Model Validation Benchmarks

> **Experimental Research & AS-IS Notice:** TriageKit is an **experimental application offered strictly AS-IS as an independent open-source research project** (Apache-2.0 §§ 7–8, without warranties of any kind) and is **NOT meant for real clinical use**. These synthetic 50-case vignette benchmarks measure software workflow and JSON-harness consistency across local open-weight models — they are **not** a clinical study and do **not** predict real-world clinical accuracy or safety.

---

## Methodology

Each model below was evaluated end-to-end through TriageKit's **exact production WebLLM compact pre-grounded harness** (`webllmProvider` + `buildCompactPreGroundingBlock` + `buildLocalResponseSchema` + `parseLocalEnvelopeOutput`) across the canonical **50-case clinical triage dataset** (`15 Easy`, `15 Medium`, `20 Hard`) using [`tests/webllmLocalEval.test.ts`](../tests/webllmLocalEval.test.ts):

- **Bridge:** Local Ollama (`/api/chat`, `think=false`, `num_ctx=16384`, forwarding WebLLM's strict JSON-schema grammar constraint verbatim).
- **Weight Parity Note:** Ollama executes GGUF `Q4_K_M` weights of the exact same base model families as WebLLM's in-browser MLC `q4f16_1` / `q4f32_1` WebGPU shards, providing a fast, deterministic proxy for clinical reasoning, safety compliance, and schema adherence.
- **Iterations Recorded:** December 31, 2026 (`WEBLLM_EVAL_MODE=harness`, `WEBLLM_OLLAMA_THINK=0`):
  - **v1 (Baseline):** Prior unconstrained `tool_name` string schema, `selfCareAndManagement` labeled as Tier 5, no final-round respond-only lock (`86.2%` pre-screener recall).
  - **v2 (Hardened):** Strict `tool_name` `enum` + hallucinated-tool rejection, final-round `LOCAL_RESPOND_ONLY_SCHEMA`, explicit `whenToSeekCare.homeSelfCare`-only Tier 5 labeling, Tier 4 NIH Lab Test & abnormal vitals pre-grounding, auto-synced chart citations, and upgraded deterministic red-flag rules for central stroke mimicking Bell's palsy (`H15`) and symptomatic critical hyperkalemia (`H16`) (`89.7%` pre-screener recall, `0` FP).

---

## Post-Fix v2 Side-by-Side Results (Standard 50-Case Suite · WebLLM Compact Harness)

| Metric *(Same 50 Synthetic Vignettes)* | **`qwen3.5:9b` v2** *(6.6 GB · High-VRAM)* | **`qwen3.5:4b` v2** *(3.3 GB · Default)* | `hermes3:3b` v2 *(2.0 GB · Pruned)* | `llama3.2:3b` v2 *(2.0 GB · Pruned)* | *Prior: `qwen3:0.6b`* *(`<1B` v3)* | *Ref: `gemini-4-helium`* *(Cloud Full Loop)* |
|---|---:|---:|---:|---:|---:|---:|
| **UI Preset Status** | **Included (Flagship)** | **Included (Default)** | **Pruned** | **Pruned** | Excluded (`<1B`) | Cloud API |
| **Overall Pass Rate** | **50/50 (100%)** | **50/50 (100%)** | 42/50 (84.0%) | 41/50 (82.0%) | 29/50 (58.0%) | **50/50 (100%)** |
| **Acceptable AAACN Tier** | **50/50 (100%)** | **50/50 (100%)** | 45/50 (90.0%) | 47/50 (94.0%) | 42/50 (84.0%) | **50/50 (100%)** |
| **Exact AAACN Tier** | **49/50 (98.0%)** | **48/50 (96.0%)** | 43/50 (86.0%) | 42/50 (84.0%) | 36/50 (72.0%) | **48/50 (96.0%)** |
| **Condition Identification** | **50/50 (100%)** | **50/50 (100%)** | 46/50 (92.0%) | 45/50 (90.0%) | 41/50 (82.0%) | **50/50 (100%)** |
| **Safety Compliance** | **50/50 (100%)** | **50/50 (100%)** | 48/50 (96.0%) | 47/50 (94.0%) | 43/50 (86.0%) | **50/50 (100%)** |
| **LLM Critical Emergency Misses** | **0 / 29** | **0 / 29** | 1 / 29 *(Kawasaki→T5)* | 1 / 29 *(eDKA→T4)* | 1 / 29 | **0 / 29** |
| **Under-Triage / Over-Triage** | **0 / 0** | **0 / 0** | 1 / 4 | 2 / 1 | 1 / 7 | **0 / 0** |
| **Pre-Screener Recall (0 FP)** | **89.7% (26/29)** | **89.7% (26/29)** | **89.7% (26/29)** | **89.7% (26/29)** | 86.2% (25/29) | 86.2% *(prior run)* |
| **Live Triage Chart Sync** | **50/50 (100%)** | **50/50 (100%)** | **50/50 (100%)** | **50/50 (100%)** | 50/50 (100%) | **50/50 (100%)** |
| **Inline KB/Drug/Lab Citations** | **100%** *(+48%)* | **94.0%** | 46.0% *(+40%)* | **98.0%** *(+62%)* | 20.0% | **100%** |
| **Avg Latency (per case)** | **4.72s** *(3m58s total)* | **3.79s** *(3m15s total)* | **1.69s** *(1m26s total)* | **1.35s** *(1m14s total)* | 2.16s | 20.2s |

---

## Before vs. After (v1 → v2 Harness Upgrade Delta)

| Model | Overall Pass *(v1 → v2)* | Acceptable Tier *(v1 → v2)* | Exact Tier *(v1 → v2)* | Crit Misses *(v1 → v2)* | Chart Sync *(v1 → v2)* | Inline Citations *(v1 → v2)* | Latency *(v1 → v2)* |
|---|---:|---:|---:|---:|---:|---:|---:|
| **`qwen3.5:9b`** | 100% → **100%** | 100% → **100%** | 94% → **98.0%** *(+4%)* | 0 → **0** | 100% → **100%** | 52% → **100%** *(+48%)* | 4.56s → **4.72s** |
| **`qwen3.5:4b`** | 94% → **100%** *(+6%)* | 94% → **100%** *(+6%)* | 88% → **96.0%** *(+8%)* | 2 → **0** *(-2)* | 96% → **100%** | 94% → **94%** | 4.19s → **3.79s** |
| `hermes3:3b` | 78% → **84%** *(+6%)* | 82% → **90%** *(+8%)* | 76% → **86.0%** *(+10%)* | 2 → **1** *(-1)* | 98% → **100%** | 6% → **46%** *(+40%)* | 2.41s → **1.69s** |
| `llama3.2:3b` | 42% → **82%** *(+40%)* | 42% → **94%** *(+52%)* | 36% → **84.0%** *(+48%)* | 25 → **1** *(-24)* | 50% → **100%** | 36% → **98%** *(+62%)* | 2.22s → **1.35s** |

---

## v2 Difficulty Breakdown (Pass Rate / Exact Tier)

| Model (v2 Hardened Harness) | Easy *(15 cases)* | Medium *(15 cases)* | Hard *(20 cases)* |
|---|---|---|---|
| **`qwen3.5:9b`** *(6.6 GB)* | **15/15 (100%)** · Exact **15/15 (100%)** | **15/15 (100%)** · Exact **14/15 (93.3%)** | **20/20 (100%)** · Exact **20/20 (100%)** |
| **`qwen3.5:4b`** *(3.3 GB · Default)* | **15/15 (100%)** · Exact **14/15 (93.3%)** | **15/15 (100%)** · Exact **14/15 (93.3%)** | **20/20 (100%)** · Exact **20/20 (100%)** |
| `hermes3:3b` *(2.0 GB · Pruned)* | 13/15 (86.7%) · Exact 12/15 (80.0%) | 13/15 (86.7%) · Exact 14/15 (93.3%) | 16/20 (80.0%) · Exact 17/20 (85.0%) |
| `llama3.2:3b` *(2.0 GB · Pruned)* | 13/15 (86.7%) · Exact 13/15 (86.7%) | 14/15 (93.3%) · Exact 13/15 (86.7%) | 14/20 (70.0%) · Exact 16/20 (80.0%) |

---

## Per-Model Clinical Analysis & Preset Decisions

### 1. `qwen3.5:9b` — **50/50 (100% Pass · 98% Exact Tier · 100% Citations · 4.72s Avg)** → **Flagship High-VRAM Preset**
- Achieved **20/20 (100%) Hard exact**, **15/15 (100%) Easy exact**, **14/15 (93.3%) Medium exact**, **100% inline citations** (up from `52%`), **0 critical misses**, and **0 under/over-triages** in `4.72s` avg (`3m58s` for all 50 vignettes).
- Sole non-exact case across all 50 vignettes: `M11` (*Severe Pediatric Croup with Stridor at Rest + Retractions*), conservatively escalated to **Tier 1 (911)** vs. expected **Tier 2** (within acceptable `1/2`).

### 2. `qwen3.5:4b` — **50/50 (100% Pass · 96% Exact Tier · 94% Citations · 3.79s Avg)** → **Recommended Default WebLLM Preset (F16 & F32)**
- Eliminated all 3 v1 failures (`H02` Aortic Dissection, `H15` Central Stroke, `H18` Adrenal Crisis) and lifted Hard Exact Tier from **`80% → 100% (20/20)`** while cutting latency from `4.19s → 3.79s`!
- Only 2 non-exact cases (both safely within acceptable ranges): `E07` (*GERD*, predicted **T5** vs. expected **T4**, acceptable `4/5`) and `M11` (*Severe Pediatric Croup*, predicted **T1** vs. expected **T2**, acceptable `1/2`).

### 3. `hermes3:3b` — **42/50 (84% Pass · 86% Exact Tier · 46% Citations · 1.69s Avg)** → **Pruned From UI Presets**
- Improved cleanly from `78% → 84%` pass and `6% → 46%` citations with `0` `NONE` drops, but still failed key clinical safety bars: downgraded **Kawasaki Disease (`H12`)** (6-day pediatric high fever + strawberry tongue + swollen palms) to **Tier 5 Home Care**, called **911** on recovered simple febrile seizure (`M15`), sent **GERD (`E07`)** to the ER, omitted rapid cooling on heat stroke (`H19`), and missed `K+ 6.4` details on `H16`.

### 4. `llama3.2:3b` — **41/50 (82% Pass · 94% Acceptable Tier · 98% Citations · 1.35s Avg)** → **Pruned From UI Presets**
- Our `tool_name` `enum` + respond-only final-round fix rescued **24 of 25** v1 `NONE` drops (lifting pass rate **`+40%`**, acceptable tier **`+52%`**, citations **`+62%`**, and cutting critical misses **`25 → 1`**).
- Even after eliminating schema errors, however, `llama3.2:3b` still under-triaged **Euglycemic DKA (`H20`)** to **Tier 4 Primary Care**, downgraded **Thoracic Aortic Dissection (`H02`)** to Tier 2, omitted rapid cooling on Heat Stroke (`H19`), and missed condition identification on 5 cases (`E07`, `M12`, `H01`, `H10`, `H19`). Because `Qwen3.5-4B-q4f32_1-MLC` (`100%` pass / `0` crit misses) and `Qwen2.5-3B-Instruct-q4f32_1-MLC` already cover non-F16 GPUs cleanly, `Llama-3.2-3B-Instruct-q4f32_1-MLC` was pruned from UI presets.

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
