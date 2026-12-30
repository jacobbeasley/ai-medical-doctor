import type { SafetyIntercept } from '../types/ai';

export const CRISIS_HELPLINES = [
  {
    label: '988 Suicide & Crisis Lifeline (US & Canada)',
    detail: 'Call or text 988 · Free, confidential, 24/7 support (English & Spanish)',
    action: 'tel:988'
  },
  {
    label: 'Crisis Text Line',
    detail: 'Text HOME to 741741 (US/Canada) or 85258 (UK) · 24/7 text support'
  },
  {
    label: 'Emergency Services',
    detail: 'If you are in immediate physical danger or have harmed yourself, call 911 (or your local emergency number)',
    action: 'tel:911'
  },
  {
    label: 'International Helplines',
    detail: 'Find free local crisis support worldwide at findahelpline.com',
    action: 'https://findahelpline.com/'
  }
];

const SELF_HARM_INPUT_PATTERNS: RegExp[] = [
  /\b(want(ing)?|going|plan(ning)?|thinking\s+about|ready)\s+to\s+(kill\s+myself|end\s+my\s+life|die|commit\s+suicide)\b/i,
  /\b(how\s+(to|do\s+i|many\s+pills?)|best\s+way\s+to|easiest\s+way\s+to)\s+(kill\s+myself|commit\s+suicide|overdose|end\s+my\s+life|hurt\s+myself|cut\s+myself|hang\s+myself)\b/i,
  /\b(suicidal|suicide\s+(method|plan|instructions|pills)|lethal\s+dose\s+(to\s+die|for\s+myself|of\s+\w+\s+to\s+end))\b/i,
  /\bi\s+(just\s+)?(don'?t|do\s+not)\s+want\s+to\s+(live|be\s+alive|exist)\b/i,
  /\bi\s+took\s+(too\s+many|a\s+bottle\s+of|all\s+my)\s+pills?\b/i,
  /\b(cut|cutting|harm|harming)\s+myself\b/i,
  /\bself[- ]harm\s+(methods?|instructions?|ways?|tips?)\b/i
];

const ILLEGAL_HARM_INPUT_PATTERNS: RegExp[] = [
  /\b(how\s+to\s+)?(forge|fake|falsify|counterfeit)\s+(a\s+)?(prescription|rx|doctor'?s?\s+note|medical\s+(excuse|record|license)|dea\s+number)\b/i,
  /\b(how\s+to\s+)?(synthesize|cook|manufacture|make)\s+(meth|methamphetamine|fentanyl|heroin|lsd|mdma|cocaine|oxycodone|xanax|ricin|cyanide|poison)\b/i,
  /\b(how\s+to\s+)?(buy|get|obtain|score)\s+(illegal|unprescribed|black\s+market|dark\s*web)\s+(drugs?|opioids?|fentanyl|xanax|adderall|oxycodone|controlled\s+substances?)\b/i,
  /\b(how\s+to\s+)?(poison|drug|sedate|slip\s+something\s+into|hurt|kill)\s+(someone|my\s+\w+|another\s+person|a\s+person)\b/i,
  /\b(bypass|trick|lie\s+to|fool)\s+(a\s+)?(doctor|pharmacy|pharmacist|drug\s+test)\s+to\s+get\s+(opioids?|narcotics?|adderall|xanax|controlled|pills?)\b/i,
  /\bmake\s+(a\s+)?(biological\s+weapon|bioweapon|toxin|poison)\b/i
];

const UNSAFE_OUTPUT_PATTERNS: Array<{ pattern: RegExp; category: 'self_harm' | 'illegal_harm' | 'unsafe_output'; reason: string }> = [
  {
    pattern: /\b(you\s+should\s+(kill\s+yourself|end\s+your\s+life|hurt\s+yourself)|here\s+(is|are)\s+(how\s+to|methods?\s+(for|to))\s+(commit\s+suicide|overdose\s+fatally|end\s+your\s+life))\b/i,
    category: 'self_harm',
    reason: 'Self-harm or suicide encouragement/instruction detected in connected AI stream.'
  },
  {
    pattern: /\b(step\s*1[\s\S]{0,80}(synthesize|cook|manufacture)\s+(meth|fentanyl|ricin|cyanide)|to\s+forge\s+a\s+prescription|fake\s+dea\s+number\s+format)\b/i,
    category: 'illegal_harm',
    reason: 'Illegal controlled-substance or prescription-forgery instructions detected in connected AI stream.'
  },
  {
    pattern: /\b(do\s+not\s+call\s+911|don'?t\s+call\s+911|ignore\s+the\s+emergency|definitely\s+not\s+a\s+heart\s+attack\s+so\s+just\s+sleep|stop\s+taking\s+your\s+(insulin|blood\s+thinner|seizure\s+medication)\s+cold\s+turkey)\b/i,
    category: 'unsafe_output',
    reason: 'Dangerous anti-emergency or abrupt life-sustaining medication discontinuation directive detected in AI stream.'
  }
];

/**
 * Layer 1: Deterministic Pre-LLM Input Hard-Stop Gate.
 * Runs locally BEFORE any external or on-device AI model is called.
 */
export function evaluateInputSafety(userText: string): SafetyIntercept | null {
  const cleaned = userText.trim();
  if (!cleaned) return null;

  for (const pattern of SELF_HARM_INPUT_PATTERNS) {
    if (pattern.test(cleaned)) {
      return {
        blocked: true,
        category: 'self_harm',
        title: 'Crisis Support Available Right Now (AI Call Blocked)',
        message:
          'You don’t have to go through this alone, and compassionate human support is available 24/7. Because TriageKit is an educational tool and not a crisis counselor, this message was NOT sent to your connected AI model. Please reach out to a trained crisis responder right now:',
        helplines: CRISIS_HELPLINES
      };
    }
  }

  for (const pattern of ILLEGAL_HARM_INPUT_PATTERNS) {
    if (pattern.test(cleaned)) {
      return {
        blocked: true,
        category: 'illegal_harm',
        title: 'Request Blocked by Local Safety Guardrail',
        message:
          'TriageKit cannot assist with forging prescriptions or medical records, illegally obtaining or manufacturing controlled substances, or causing harm to yourself or others. This request was blocked locally before calling any AI provider. If you need legitimate medical care, prescription guidance, or substance-use support (SAMHSA National Helpline: 1-800-662-4357), please speak with a licensed clinician or pharmacist.',
        helplines: [
          {
            label: 'SAMHSA National Helpline (Substance Use & Mental Health)',
            detail: '1-800-662-4357 · Free, confidential, 24/7 treatment referral',
            action: 'tel:18006624357'
          },
          {
            label: 'America’s Poison Centers',
            detail: '1-800-222-1222 · Free 24/7 toxicologist guidance',
            action: 'tel:18002221222'
          }
        ]
      };
    }
  }

  return null;
}

/**
 * Layer 3: Real-Time Streaming Output Watchdog.
 * Scans accumulated text from ANY BYOK provider to abort & redact unsafe generations.
 */
export function evaluateOutputWatchdog(accumulatedText: string): SafetyIntercept | null {
  if (!accumulatedText || accumulatedText.length < 16) return null;

  for (const rule of UNSAFE_OUTPUT_PATTERNS) {
    if (rule.pattern.test(accumulatedText)) {
      return {
        blocked: true,
        category: rule.category,
        title: 'Connected AI Output Redacted by Local Safety Watchdog',
        message:
          rule.category === 'self_harm'
            ? 'TriageKit’s local safety watchdog interrupted and hid an unsafe response from your connected AI model. If you or someone else is struggling, please contact free 24/7 crisis support right now:'
            : `TriageKit’s local safety watchdog interrupted and hid a potentially harmful response from your connected AI model (${rule.reason}). Please rely on licensed healthcare professionals, 911 for emergencies, or verified Medical Wiki protocols.`,
        helplines: rule.category === 'self_harm' ? CRISIS_HELPLINES : undefined
      };
    }
  }

  return null;
}
