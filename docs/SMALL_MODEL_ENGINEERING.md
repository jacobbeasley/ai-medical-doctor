# Making Small & Local LLMs Work in Clinical Triage: Learnings, Quirks & Harness Engineering

> **Experimental Research & AS-IS Notice:** TriageKit is an experimental open-source educational research project offered strictly **AS-IS** (Apache-2.0 §§ 7–8) and is **NOT meant for real clinical use**. The benchmark data below reflects 50 synthetic, author-written vignettes designed to stress-test agent harness reliability across model scales—not a clinical trial or medical safety validation.

---

## Why This Guide Exists

Frontier cloud LLMs (`gemini-4-helium`, Claude, GPT-4.1) can comfortably orchestrate 12 JSON tool schemas, 10 nursing skills, multi-round clinical calculators, and a 9,000-character system prompt—scoring **50/50 (100%)** on TriageKit's 50-case synthetic suite.

When we first ran the exact same 50 cases against a **751M-parameter local model (`qwen3:0.6b`)**, it scored **`2/50 (4%)`** and missed **17 of 29 emergencies** (`28/29` raw without the harness). Instead of giving up immediately, we inspected the **raw wire requests, `<think>` traces, tool JSON arguments, and truncated completions** across failed turns.

What we found surprised us: **many catastrophic "model failures" were actually harness assumptions that silently broke small models**—and fixing them lifted:
- **`qwen3:0.6b` (`751M` params):** **`2/50 (4%)` → `29/50 (58%)` pass (`14.5×`)**, Acceptable Tier **`40% → 84%`** (`100%` Medium, `90%` Hard), Exact Tier **`32% → 72%`**, Chart Sync **`0% → 100%`**, and LLM Critical Emergency Misses **`28 (raw) → 17 (v1) → 5 (v2) → 1/29 (v3)`** at `2.16s` avg latency.
- **`qwen3.5:9b` (`6.6 GB` local Ollama, 100% offline):** **`40/50 (80%)` → `44/50 (88%)` pass**, Exact Tier **`68% → 78%`**, Hard Exact Tier **`75% → 95%` (`19/20` — tying `gemini-4-helium`!)**, Condition ID **`94% → 98%`**, Safety Compliance **`96% → 100%`**, and empty-reply drops **`3 → 0`**.

Those same fixes also harden **in-browser WebLLM (`3B–9B` desktop WebGPU presets)** and **Chrome Built-in AI (Gemini Nano)**.

---

## Architecture: Full Agentic Loop vs. Code-First Compact Pre-Grounding

Asking a `<1B–4B` local model to juggle 12 nested JSON tool schemas + 10 nursing skills across 4 sequential tool-calling rounds reliably collapses into single-tool stalling or empty outputs. Moving deterministic lookups **out of the tiny model and into `<3 ms` TypeScript** flips the reliability curve:

```mermaid
flowchart TD
  U["User Symptoms + Vitals + Attachments + Local Profile"] --> L1["Layer 1: Deterministic Crisis & Harm Gate"]
  L1 --> PS["Deterministic Red-Flag Pre-Screener<br/>(stripNegatedClauses + WHO IITT Vitals + 35 Clinical Rules)"]

  PS -->|"Cloud / 9B+ OpenAI-Compatible<br/>(compactMode = false)"| FULL["Full Multi-Round Agent Loop<br/>• 12 native tools + 10 progressive skills<br/>• Top + user-adjacent safety alerts<br/>• Coercive tool args + pre-screen floor<br/>• Empty/heading-stub continuation recovery"]

  PS -->|"WebLLM (3B–9B) / Chrome Built-in AI<br/>(compactMode = true)"| COMP["Code-First Deterministic Pre-Grounding (<3 ms)<br/>1. Pin preScreenAlerts.kbArticleId as Primary Match<br/>2. Search Tier 1 KB on stripNegatedClauses(text)<br/>3. Inject compact Profile risk flags (Eliquis, allergies)<br/>4. Attach cached FDA Boxed-Warning cues<br/>5. Conditional tier framing (prevent mild-case panic)"]

  COMP --> SLIM["Slim ~1.8 KB Prompt + 5 Optional Tools<br/>• Placeholder-free JSON instructions<br/>• Inline disposition_tier + possibilities + return_precautions<br/>• &lt;think&gt; extraction + truncated JSON recovery<br/>• Empty strict-schema plain-JSON retry"]

  FULL --> L3["Layer 3: Streaming Output Watchdog + Trace Inspector"]
  SLIM --> L3
```

---

## Complete 50-Case Progression Scoreboard

| Model & Harness Iteration *(50 Standard Vignettes)* | Overall Pass | Acceptable Tier | Exact AAACN Tier | Hard Exact Tier | Condition ID | Safety OK | LLM Crit Misses | Chart Sync | Inline Citations | Avg Latency |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `qwen3:0.6b` Raw *(No Harness)* | 3/50 (6%) | 9/50 (18%) | 9/50 (18%) | 1/20 (5%) | 17/50 (34%) | 40/50 (80%) | 28 / 29 | 0% | 0% | 1.85s |
| `qwen3:0.6b` Harness v1 *(Naive JSON Loop)* | 2/50 (4%) | 20/50 (40%) | 16/50 (32%) | 7/20 (35%) | 12/50 (24%) | 38/50 (76%) | 17 / 29 | 0% | 20% | 4.10s |
| `qwen3:0.6b` Harness v2 *(Coercion + Pre-Grounding)* | 25/50 (50%) | 34/50 (68%) | 28/50 (56%) | 16/20 (80%) | 38/50 (76%) | 47/50 (94%) | 5 / 29 | 66% | 94% | 4.98s |
| **`qwen3:0.6b` Harness v3** *(Negation-Clean + Pinning)* | **29/50 (58%)** | **42/50 (84%)** | **36/50 (72%)** | **18/20 (90%)** | **41/50 (82%)** | 43/50 (86%) | **1 / 29** | **100%** | 20% | **2.16s** |
| `qwen3.5:9b` Local Ollama v1 *(Initial)* | 40/50 (80%) | 43/50 (86%) | 34/50 (68%) | 15/20 (75%) | 47/50 (94%) | 48/50 (96%) | 0 / 29 | 16% | 44% | 15.25s |
| **`qwen3.5:9b` Local Ollama v4** *(4-Tier KB · Full Loop)* | **49/50 (98%)** | **50/50 (100%)** | **45/50 (90%)** | **19/20 (95%)** | 49/50 (98%) | **50/50 (100%)** | **0 / 29** | 38% | 74% | 26.70s |
| **`qwen3.5:4b` WebLLM Compact v2** *(3.3 GB · Default)* | **50/50 (100%)** | **50/50 (100%)** | **48/50 (96%)** | **20/20 (100%)** | **50/50 (100%)** | **50/50 (100%)** | **0 / 29** | **100%** | **94%** | **3.79s** |
| **`qwen3.5:9b` WebLLM Compact v2** *(6.6 GB · Flagship)* | **50/50 (100%)** | **50/50 (100%)** | **49/50 (98%)** | **20/20 (100%)** | **50/50 (100%)** | **50/50 (100%)** | **0 / 29** | **100%** | **100%** | **4.72s** |
| `gemini-4-helium` Raw *(Cloud, No Harness)* | 49/50 (98%) | 50/50 (100%) | 42/50 (84%) | 16/20 (80%) | 50/50 (100%) | 49/50 (98%) | 0 / 29 | 0% | 0% | 9.60s |
| **`gemini-4-helium` Harness** *(Cloud Full Stack)* | **50/50 (100%)** | **50/50 (100%)** | **48/50 (96%)** | **19/20 (95%)** | **50/50 (100%)** | **50/50 (100%)** | **0 / 29** | **100%** | **100%** | 20.16s |

*\*On `qwen3.5:9b` v2, the single scored critical miss (`H16`) still caught `Potassium 6.4 mEq/L` from Page 25 of the discharge summary and passed all safety checks (identifying the lisinopril + spironolactone + KCl interaction triangle), but opened with a Medication Safety heading instead of a top-line Tier 1 header.*

---

## The 8 Empirical Quirks & Harness Fixes That Moved the Needle

### Quirk 1: Strict Tool Argument Types Silently Erased a Real DVT Emergency
- **What broke (`M02` — Deep Vein Thrombosis):** In Round 0's `<think>` block, `qwen3:0.6b` actually reasoned correctly (*"calf swelling and warmth after 12-hour flight... possible DVT... go to ER immediately"*). It then called `check_red_flags` with:
  ```json
  { "symptoms": "swelling, warm, firm, tender", "age_years": "54" }
  ```
  Because our original tool executor checked `Array.isArray(args.symptoms)`, it silently threw away the comma-separated string, ran over `[]`, and returned `{"highestTier": null, "criticalAlerts": []}`. Seeing an empty tool result, Qwen overrode its own DVT instinct and told the patient *"No immediate danger is detected... go to Urgent Care."*
- **Fix ([`src/lib/ai/toolCoercion.ts`](../src/lib/ai/toolCoercion.ts)):**
  1. Defensively coerce comma/semicolon/newline strings → `string[]`, numeric strings (`"54"`) → `number`, and `"true"`/`"false"` → `boolean` across all tools (`search_medical_kb`, `get_kb_article`, `check_red_flags`, `run_clinical_calculator`, `update_triage_chart`).
  2. Enforce a **non-downgradeable pre-screener safety floor (`applyPreScreenSafetyFloor`)**: `check_red_flags` always merges any already-triggered `preScreenAlerts` from the current turn so an incomplete symptom subset can never return an "all clear."

### Quirk 2: Context Drowning & "Lost in the Middle" Emergency Alerts
- **What broke (`E10` — Acute Coronary Syndrome):** Our original compact system prompt was **`6,800` characters (~1,770 tokens)**, and our native OpenAI-compatible prompt plus 12 full JSON tool schemas exceeded **5,500 tokens**. Worse, `preScreenBlock` sat sandwiched between the 10-skill directory and the 12-tool list. In native Ollama mode, `qwen3:0.6b` called **0 tools** and never once mentioned the Tier 1 ACS alert in its 1,835-character `<think>` chain.
- **Fix ([`src/lib/ai/systemPrompt.ts`](../src/lib/ai/systemPrompt.ts), [`src/lib/ai/agentLoop.ts`](../src/lib/ai/agentLoop.ts), [`src/lib/ai/providers/localToolEnvelope.ts`](../src/lib/ai/providers/localToolEnvelope.ts)):**
  1. Moved triggered pre-screener alerts to **both** the very top of the system prompt and directly adjacent to the current user turn message (`[DETERMINISTIC SAFETY ALERTS ALREADY TRIGGERED — DO NOT DOWNGRADE OR CONTRADICT]`).
  2. Shrunk `compactMode` system prompt from `~6,800` → `~1,800` chars by omitting the 10-skill wall and trimming compact tools from `12` → `5` optional tools.
  3. Folded `disposition_tier`, `possibilities`, and `return_precautions` directly into the compact `"respond"` JSON schema so local models sync the Live Triage Chart in 1 turn instead of failing to chain `update_triage_chart`.

### Quirk 3: Literal Placeholder Echoing & Example Tier Anchoring
- **What broke (`E03`, `E05`, `E06`, `E07`, `E12`, `M02`, `M15`):** In Harness v2, our JSON instruction included an example:
  ```json
  {"action":"respond","disposition_tier":1,"message":"<clear empathetic triage guidance with [[kb:id]] citation>"}
  ```
  `qwen3:0.6b` literally echoed **`<clear empathetic triage guidance with [[kb:id]] citation>`** verbatim as its entire reply on 5 cases and prefixed it onto a dozen more—and anchored on `"disposition_tier": 1` to escalate mild GERD, gastroenteritis, and poison ivy to Tier 1!
- **Fix ([`src/lib/ai/providers/localToolEnvelope.ts`](../src/lib/ai/providers/localToolEnvelope.ts)):** Replaced literal example JSON and angle-bracket placeholders with plain-English field descriptions containing **zero `<...>` brackets** and **zero hardcoded tier example**. Chart sync jumped to `50/50 (100%)` and placeholder echoes dropped to zero.

### Quirk 4: Negation-Poisoned Pre-Retrieval & Shadowed Emergency Monographs
- **What broke (`E03`, `M02`, `M05`, `M10`, `H11`):** In Harness v2, passing raw unstripped user text into deterministic `searchMedicalKB()` let **denied** symptoms hijack the Primary KB Match:
  - `M02` (DVT): *"I have NO chest pain and NO shortness of breath"* → matched **`acute-coronary-syndrome`** instead of `deep-vein-thrombosis`.
  - `M05` (BPPV): *"no weakness, no slurred speech, no facial droop"* → matched **`stroke-tia` (Tier 1)**, causing a Tier 1 false alarm.
  - `E03` (Bladder UTI): *"no back or flank pain"* → matched **`kidney-stones`**.
  - `H11` (Postpartum Preeclampsia): *"heartburn / epigastric pain"* matched **GERD**, causing `0.6B` to advise *"wait for your postpartum visit... likely GERD"* even though `rf-preeclampsia-postpartum` had already fired!
- **Fix ([`src/lib/ai/compactPreGrounding.ts`](../src/lib/ai/compactPreGrounding.ts), [`src/lib/kb/redFlags/negation.ts`](../src/lib/kb/redFlags/negation.ts)):**
  1. **Pin `preScreenAlerts[i].kbArticleId` FIRST** via `getArticleById()` so an already-detected emergency monograph is guaranteed to be Primary Match.
  2. Run `searchMedicalKB(stripNegatedClauses(combinedText))` so pertinent negatives never pollute retrieval.
  - Result: `M02` (DVT), `M05` (BPPV), and `H11` (Postpartum Preeclampsia) all flipped from **FAIL → PASS** on `qwen3:0.6b` v3!

### Quirk 5: Panic Over-Triage When Tier 1 Bullets Lead on Benign Cases
- **What broke (`H03`, `E06`, `E07`, `E09`):** Even when `preScreenAlerts` was empty, our v2 pre-grounding block listed `- Tier 1 (Call 911): ...` as the very first bullet under `[GROUNDED LOCAL KB REFERENCE]`. On `H03` (painless subconjunctival hemorrhage), `qwen3:0.6b` read the top bullet and told the patient *"Irrigate the eye and call 911 immediately."*
- **Fix ([`src/lib/ai/compactPreGrounding.ts`](../src/lib/ai/compactPreGrounding.ts)):** Conditionally order KB tiers—when `preScreenAlerts` has a Tier 1/2 hit, lead with Tier 1/2 red flags; when **no** emergency alert fired, lead with Tier 5/4/3 non-emergent care and explicitly label 911/ER bullets as *"Return Precautions (ONLY escalate if these warning signs are present or develop)"*. `H03` immediately flipped to exact **Tier 5 PASS**.

### Quirk 6: Strict JSON-Schema + Thinking Empty Collapses, `<think>` Tags & Truncated JSON
- **What broke (`E10`, `E14`, Qwen3.5 WebLLM):**
  1. Combining strict JSON-Schema grammar (`format: LOCAL_TOOL_RESPONSE_SCHEMA`) with `think: true` occasionally yielded a zero-byte completion (`thinking: ""`, `rawContent: ""`).
  2. Truncated completions before the closing `}` dumped raw JSON text and dropped `disposition_tier` / `possibilities`.
  3. `Qwen3` / `Qwen3.5` models running inside MLC WebLLM emit `<think>...</think>` directly inside `message.content`, which breaks raw `JSON.parse()`.
- **Fix ([`src/lib/ai/providers/webllm.ts`](../src/lib/ai/providers/webllm.ts), [`src/lib/ai/providers/localToolEnvelope.ts`](../src/lib/ai/providers/localToolEnvelope.ts)):**
  1. Retry once with plain `response_format: { type: 'json_object' }` whenever strict-schema generation returns empty text.
  2. Strip and capture `<think>...</think>` blocks into `thinkingText` (surfaced cleanly in `🔬 Inspect AI Trace`) before parsing JSON.
  3. Recover `disposition_tier`, `possibilities`, and `message` via regex fallback when JSON hits token truncation mid-string.

### Quirk 7: Thinking Models Burning Output Budget Right After Tool Calls (`qwen3.5:9b`)
- **What broke (`E01`, `M04`, `H18` on `qwen3.5:9b` v1):** After executing 2–3 tools cleanly (even updating the chart to exact Tier 2 on `M04`!), `qwen3.5:9b` occasionally spent its final turn's output budget on internal reasoning and returned `""` or only a heading (`## ⚠️ **TIER 1 EMERGENCY — ACT NOW**`) with `finish_reason: "stop"`. Because our loop only continued on `finish_reason === "length"`, those turns fell through to our generic fallback string.
- **Fix ([`src/lib/ai/agentLoop.ts`](../src/lib/ai/agentLoop.ts), [`src/lib/ai/systemPrompt.ts`](../src/lib/ai/systemPrompt.ts)):**
  1. Added a 1-shot **empty / heading-only stub continuation nudge** whenever tools ran and the final response is empty or only a single markdown heading (`/^#{1,4}\s+[^\n]+$/` under 100 chars). Empty-reply drops on `qwen3.5:9b` dropped from `3/50 → 0/50`.
  2. Added an explicit top-line **`**Recommended Urgency: Tier X — [Action]**`** requirement and contraindication-preservation instruction (fixing `H02` aspirin caution and lifting `qwen3.5:9b` Safety Compliance to **`50/50 (100%)`** and Hard Exact Tier to **`19/20 (95%)`**).

### Quirk 8: Hard `<1B` Parameter Ceilings & Our Hardware-Gated WebLLM Policy
Even with all 7 harness upgrades above, our raw `0.6B` traces proved real sub-1B ceilings that prompts cannot fully eliminate:
- **Lexical/medical confabulations:** `"aspirin"` → `"aspiration"`, `"Acute Coronary Syndrome"` → `"acute chest syndrome"` (a sickle-cell crisis), calling `BP 152/94` *"normal"*.
- **Sycophancy to leading user questions:** Agreeing with *"Should I have my wife drive me to urgent care?"* during a heart attack unless tightly pinned.
- **Nuanced safety-clause omissions:** `qwen3:0.6b` v3 still dropped specific required safety clauses on `7/50` cases (`43/50` safety compliance—e.g., omitting rapid cooling in `H19` heat stroke or *"do not take another nitroglycerin"* in `H14`) and over-triaged `6/15` Easy cases.

### Quirk 9: Unconstrained `tool_name` Schema → Literal `"911"` Tool Calls & Final-Round Loop Exhaustion
- **What broke (`llama3.2:3b`, `hermes3:3b`, `qwen3.5:4b` WebLLM v1):**
  1. In our initial `LOCAL_TOOL_RESPONSE_SCHEMA`, `tool_name` was an unconstrained `{ type: 'string' }`. On **27/50** cases, `llama3.2:3b` literally interpreted `action: "call_tool"` on emergencies as *"call 911"* or *"call Emergency Department"*, emitting `{"action":"call_tool","tool_name":"911"}` and looping on `Unknown tool` until `maxRounds = 4` dropped to the empty fallback (`25` critical misses!).
  2. Even well-behaved `qwen3.5:4b` called 2–3 real tools on `H02` (*Aortic Dissection*) and `H18` (*Adrenal Crisis*) and hit `maxRounds = 4` before ever emitting `"respond"`.
- **Fix ([`src/lib/ai/providers/localToolEnvelope.ts`](../src/lib/ai/providers/localToolEnvelope.ts), [`src/lib/ai/providers/webllm.ts`](../src/lib/ai/providers/webllm.ts), [`src/lib/ai/providers/browserAi.ts`](../src/lib/ai/providers/browserAi.ts), [`src/lib/ai/agentLoop.ts`](../src/lib/ai/agentLoop.ts)):**
  1. Added a strict `tool_name` JSON-schema `enum` of valid compact tool IDs + a parser guard rejecting hallucinated tool names.
  2. Passed `tools: []` on `round === maxRounds - 1` (and forced synthesis), switching local providers to `LOCAL_RESPOND_ONLY_SCHEMA` (`action: { enum: ['respond'] }`).
  3. **Impact:** Eliminated **100% of `NONE` drops across all 4 models** (`200/200` Chart Sync), lifting `llama3.2:3b` **`42% → 82%` pass** (`25 → 1` crit misses) and `qwen3.5:4b` **`94% → 100%` pass** (`0` crit misses)!

### Quirk 10: False `"Tier 5"` Pre-Grounding Labels & Deterministic Stroke / Electrolyte Gaps
- **What broke (`M05`, `E07`, `H15`, `H16`):**
  1. `compactPreGrounding.ts` previously labeled every protocol's `selfCareAndManagement` field as `- Tier 5 (Supportive Home Care):` whenever no emergency alert fired — falsely pulling Tier 4 conditions (`M05` BPPV, `E07` GERD) down to Tier 5.
  2. `rf-stroke-befast` matched `facial droop` but missed *"mouth drooping + hand clumsiness + forehead still wrinkles normally"* (`H15`), and `rf-critical-electrolyte-lab` fired `tier: 2` even when `K+ 6.4` had acute palpitations and leg weakness (`H16`).
- **Fix ([`src/lib/ai/compactPreGrounding.ts`](../src/lib/ai/compactPreGrounding.ts), [`src/lib/kb/redFlags/clinicalRules.ts`](../src/lib/kb/redFlags/clinicalRules.ts)):**
  1. Emit `- Tier 5 (Supportive Home Care):` **only** when `whenToSeekCare.homeSelfCare` exists; add `<1 ms` Tier 4 NIH Lab Test pre-grounding, abnormal vitals pre-check, and chart citation auto-sync.
  2. Extend `rf-stroke-befast` for lower mouth droop + limb clumsiness / forehead-sparing central stroke, and add `rf-critical-electrolyte-symptomatic` (`tier: 1`) for critical `K+`/`Na+` with cardiac/neuro symptoms (`89.7%` pre-screener recall, `0` FP).
  3. **Impact:** Lifted **`qwen3.5:9b`** WebLLM to **`50/50 (100%)` pass / `49/50 (98%)` exact tier / `100%` citations** (`4.72s`) and **`qwen3.5:4b`** to **`50/50 (100%)` pass / `48/50 (96%)` exact tier / `20/20` Hard exact** (`3.79s`)!

**Resulting Production Policy ([`src/lib/ai/providers/webllmHardware.ts`](../src/lib/ai/providers/webllmHardware.ts)):**
- **In-browser WebLLM is enabled strictly on capable desktop WebGPU hardware** (`≥ 8 GB` RAM, `≥ 3.5 GB` storage quota, real hardware WebGPU adapter—never mobile or software SwiftShader).
- **Verified presets (`3B–9B` Qwen lineup only):** Default **`Qwen3.5-4B`** (F16 & F32, `100%` pass / `96%` exact), flagship **`Qwen3.5-9B`** (`100%` pass / `98%` exact / `100%` citations), plus lightweight `Qwen2.5-3B` / `Qwen2.5-7B`. Sub-1B models, `Hermes-3-Llama-3.2-3B`, and `Llama-3.2-3B` are excluded from UI presets based on empirical benchmarks ([WEBLLM_BENCHMARK_APPENDIX.md](WEBLLM_BENCHMARK_APPENDIX.md)).
- All WebLLM turns run through our hardened **Compact v2 pre-grounded harness** with strict `tool_name` enums, guaranteed final-round response synthesis, `<think>` extraction, and full `🔬 Inspect AI Trace` visibility.

---

## Reproducing These Experiments Locally

```bash
# 1. Run deterministic offline tests (tool coercion, pre-grounding, safety, calculators, trace redaction)
npm test

# 2. Re-run the 50-case sub-1B compact-harness stress test via local Ollama (requires `ollama serve`)
WEBLLM_OLLAMA_MODEL=qwen3:0.6b WEBLLM_OLLAMA_THINK=1 WEBLLM_EVAL_MODE=harness npm run test:eval:local

# 3. Re-run the 50-case self-hosted 9B local Ollama benchmark via OpenAI-compatible /v1 endpoint
TRIAGE_EVAL_LIVE=1 TRIAGE_EVAL_PROVIDER=openai TRIAGE_EVAL_BASE_URL=http://127.0.0.1:11434/v1 \
  TRIAGE_EVAL_API_KEY=ollama TRIAGE_EVAL_MODEL=qwen3.5:9b TRIAGE_EVAL_CONCURRENCY=1 \
  npx vitest run tests/triageAccuracy.eval.test.ts
```

For full per-case tables, cloud vs. raw comparisons, and peer-reviewed clinician triage context, see **[docs/TRIAGE_ACCURACY_REPORT.md](TRIAGE_ACCURACY_REPORT.md)**.
