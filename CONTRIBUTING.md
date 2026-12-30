# Contributing to TriageKit

Thank you for helping improve TriageKit! We warmly welcome contributions from **software engineers, accessibility specialists, and licensed clinicians / nurses / medical educators** who want to audit protocols, sharpen triage accuracy, or improve usability.

> **Important Scope Reminder:** TriageKit is strictly an **educational health reference and visit-preparation toolkit**, not a medical device. All contributions must preserve non-diagnostic framing (*"possibilities to discuss with a clinician"*), zero prescription recommendations, and immediate 911/988 emergency escalation rules.

---

## Ways to Contribute

1. **Clinical Monograph & Skill Audits (Clinicians & Nurses Especially Welcome!):**
   - Review our 44 Tier 1 monographs under `src/lib/kb/articles/` and 8 AAACN nursing triage skills in `src/lib/kb/skills.ts`.
   - Cite authoritative public-domain or guideline sources (e.g., NIH/MedlinePlus, CDC, AAACN, AHRQ, AHA/ACC, IDSA, ACEP, WHO IITT) in every clinical PR.
   - Never copy copyrighted proprietary text verbatim — write clear, original, plain-language clinical syntheses.
2. **Expanding the 30-Case Triage Accuracy Benchmark:**
   - Add realistic, non-leading patient vignettes (never naming the disease in the user prompt) to `tests/triageAccuracy.dataset.ts` to test atypical presentations, benign mimics, and special populations.
3. **Deterministic Calculators & Red-Flag Rules:**
   - Add unit tests in `tests/calculators.test.ts` or `tests/safety.test.ts` covering both positive triggers and negated pertinent negatives (*"no fever, no chest pain"*) so false-positive emergency banners remain at zero.
4. **Frontend, Accessibility & Provider Improvements:**
   - Preserve our **zero-framework core** (pure Svelte 5 + TypeScript + Vite + hand-crafted WCAG 2.1 AA CSS, with zero backend and zero third-party UI/CSS/AI-SDK frameworks).
   - Keep heavy optional runtimes (like `@mlc-ai/web-llm` and `pdfjs-dist`) strictly lazy-loaded via dynamic `import()` so initial page load stays fast.

---

## Local Development Setup

Requirements: **Node.js ≥ 20**

```bash
npm install
npm run dev
```

## Required Checks Before Opening a Pull Request

Run all offline verification commands locally (these also run automatically in CI):

```bash
# 1. Offline unit, calculator, KB, safety, attachment, profile & dataset tests
npm test

# 2. Svelte 5 & TypeScript typecheck (must pass with 0 errors and 0 warnings)
npm run check

# 3. Static production build
npm run build
```

### Optional: Running the Live 30-Case Clinical Accuracy Benchmark

If your PR edits `src/lib/kb/skills.ts`, `src/lib/kb/redFlags.ts`, `src/lib/ai/systemPrompt.ts`, or `src/lib/kb/articles/*`, please run the live accuracy benchmark and include before/after metrics in your PR description:

```bash
# Uses GEMINI_API_KEY + gemini-4-helium by default (or override via TRIAGE_EVAL_PROVIDER / TRIAGE_EVAL_MODEL)
npm run test:eval
```

---

## Pull Request Guidelines

- Keep PRs focused and well-scoped.
- For clinical changes, explain the clinical rationale and cite guideline/public-domain references.
- Never commit API keys, `.env` files, real patient data, or personal health profiles.
- All contributions are licensed under the **[Apache License, Version 2.0](LICENSE)**.
