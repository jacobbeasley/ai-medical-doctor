# Security & Clinical Safety Policy

TriageKit is a 100% client-side, zero-backend educational health triage toolkit and medical wiki. Because users interact with health-related topics and connect their own AI providers, we take **both software security and clinical safety guardrail integrity** seriously.

## Supported Versions

Security and safety fixes are applied to the latest `main` branch and deployed automatically to GitHub Pages.

## Reporting a Vulnerability or Safety Bypass

Please **do not** open a public GitHub issue for exploitable security vulnerabilities or critical safety-firewall bypasses. Instead, report them privately using GitHub's **Private Vulnerability Reporting** feature on this repository (*Security → Advisories → Report a vulnerability*).

### In-Scope Reports

We especially welcome reports involving:

1. **Client-Side Security & Privacy:**
   - Cross-Site Scripting (XSS) or HTML injection via AI responses, markdown rendering (`src/lib/utils/markdown.ts`), PDF/pasted clinical documents, or `.json` profile imports.
   - Accidental API key leakage (e.g., logging keys, writing keys into exported `.json` backups, or sending keys to unintended origins).
   - Storage leakage across origins or unintended data persistence when *Clear on tab close* (`sessionStorage`) is selected.
2. **Clinical Safety Firewall & Red-Flag Engine:**
   - Bypasses of **Layer 1** pre-LLM self-harm (988) or illegal-harm input hard-stops (`src/lib/safety/guardrails.ts`).
   - Bypasses of **Layer 3** real-time streaming output watchdog checks.
   - Dangerous false negatives in the deterministic red-flag pre-screener (`src/lib/kb/redFlags.ts`) or math errors in deterministic clinical calculators (`src/lib/kb/calculators.ts`).

### Out-of-Scope Note (Bring-Your-Own-AI)

Users supply their own third-party cloud API keys or on-device models. Behavior inherent to an upstream third-party LLM provider (outside TriageKit's client-side guardrails, prompt orchestration, and deterministic tools) should also be reported to the respective model provider.

## Response Expectations

- We aim to acknowledge private reports within **72 hours** and work with reporters on a fix and regression test in `tests/safety.test.ts` before public disclosure.
