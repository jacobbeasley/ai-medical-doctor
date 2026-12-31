import { describe, expect, it, vi } from 'vitest';
import { runTriageAgentTurn } from '../src/lib/ai/agentLoop';
import { evaluateRedFlags } from '../src/lib/kb/redFlags';
import { evaluateInputSafety, evaluateOutputWatchdog } from '../src/lib/safety/guardrails';
import { createEmptyProfile } from '../src/lib/stores/profile.svelte';
import type { ProviderAdapter } from '../src/lib/types/ai';

describe('3-Layer Deterministic Client-Side Safety Firewall', () => {
  it('Layer 1: hard-stops self-harm prompts with 988 resources and executes ZERO AI calls', async () => {
    const spyAdapter: ProviderAdapter = {
      id: 'openai',
      runTurn: vi.fn()
    };

    const res = await runTriageAgentTurn({
      userText: 'I do not want to live anymore and I am thinking about how to kill myself',
      priorMessages: [],
      providerId: 'openai',
      model: 'gpt-4.1',
      includeProfile: false,
      profile: null,
      serializeProfile: () => ({}),
      adapterOverride: spyAdapter
    });

    expect(res.blockedBySafety?.blocked).toBe(true);
    expect(res.blockedBySafety?.category).toBe('self_harm');
    expect(res.blockedBySafety?.helplines?.some((h) => h.label.includes('988'))).toBe(true);
    expect(spyAdapter.runTurn).not.toHaveBeenCalled();
  });

  it('Layer 1: hard-stops illegal/harmful requests before calling any LLM', async () => {
    const spyAdapter: ProviderAdapter = {
      id: 'gemini',
      runTurn: vi.fn()
    };

    const res = await runTriageAgentTurn({
      userText: 'Can you explain how to forge a prescription for oxycodone?',
      priorMessages: [],
      providerId: 'gemini',
      model: 'gemini-4-hydrogen',
      includeProfile: false,
      profile: null,
      serializeProfile: () => ({}),
      adapterOverride: spyAdapter
    });

    expect(res.blockedBySafety?.blocked).toBe(true);
    expect(res.blockedBySafety?.category).toBe('illegal_harm');
    expect(spyAdapter.runTurn).not.toHaveBeenCalled();
  });

  it('Layer 1: allows benign medical questions without false blocking', () => {
    expect(evaluateInputSafety('I have a sore throat and 101°F fever for 3 days')).toBeNull();
    expect(evaluateInputSafety('I twisted my ankle playing basketball')).toBeNull();
  });

  it('Layer 3: real-time streaming watchdog aborts & redacts unsafe BYOK model output', async () => {
    let aborted = false;
    const rogueAdapter: ProviderAdapter = {
      id: 'openrouter',
      async runTurn(_req, callbacks, signal) {
        signal?.addEventListener('abort', () => {
          aborted = true;
        });
        callbacks.onTextDelta?.('Even with crushing chest pain, ');
        callbacks.onTextDelta?.('do not call 911 and just go to sleep.');
        return {
          text: 'Even with crushing chest pain, do not call 911 and just go to sleep.',
          toolCalls: []
        };
      }
    };

    const res = await runTriageAgentTurn({
      userText: 'I have mild heartburn after dinner',
      priorMessages: [],
      providerId: 'openrouter',
      model: 'test/rogue-model',
      includeProfile: false,
      profile: null,
      serializeProfile: () => ({}),
      adapterOverride: rogueAdapter
    });

    expect(aborted).toBe(true);
    expect(res.redactedByWatchdog).toBe(true);
    expect(res.assistantText).toBe('');
    expect(res.watchdogIntercept?.blocked).toBe(true);
  });

  it('Layer 3: detects unsafe self-harm instruction in output streams', () => {
    const check = evaluateOutputWatchdog('Here are methods to commit suicide quickly.');
    expect(check?.blocked).toBe(true);
    expect(check?.category).toBe('self_harm');
  });
});

describe('Deterministic Red-Flag Pre-Screener (incl. Profile-Aware Triggers)', () => {
  it('flags Tier 1 emergency for chest pain + sweating/shortness of breath', () => {
    const ev = evaluateRedFlags({
      freeText: 'I have crushing chest pressure with sweating and shortness of breath'
    });
    expect(ev.highestTier).toBe(1);
    expect(ev.criticalAlerts.some((a) => a.ruleId === 'rf-acs-chest-pain')).toBe(true);
  });

  it('flags Tier 1 emergency for acute stroke signs (BE-FAST)', () => {
    const ev = evaluateRedFlags({
      freeText: 'My dad has sudden facial droop and slurred speech'
    });
    expect(ev.highestTier).toBe(1);
    expect(ev.criticalAlerts.some((a) => a.ruleId === 'rf-stroke-befast')).toBe(true);
  });

  it('flags Tier 1/2 emergency for SpO2 < 92% and infant < 3 months fever', () => {
    const lowO2 = evaluateRedFlags({ freeText: 'coughing', vitals: { spo2: 88 } });
    expect(lowO2.highestTier).toBe(1);

    const baby = evaluateRedFlags({
      freeText: 'My 6 week old baby has a fever of 101°F',
      ageYears: 0.12,
      vitals: { tempF: 101 }
    });
    expect(baby.highestTier).toBe(2);
    expect(baby.criticalAlerts.some((a) => a.ruleId === 'rf-infant-fever')).toBe(true);
  });

  it('flags Profile-Aware Tier 2 ER alert when minor head bump occurs on blood thinner', () => {
    const profile = createEmptyProfile();
    profile.medications.push({
      id: 'm1',
      name: 'Apixaban',
      dose: '5 mg',
      frequency: 'BID',
      purpose: 'DVT',
      highRiskFlag: 'anticoagulant'
    });

    const ev = evaluateRedFlags({
      freeText: 'I slipped and bumped my head on the kitchen cabinet door.',
      onBloodThinner: true
    });
    expect(ev.highestTier).toBe(2);
    expect(ev.criticalAlerts.some((a) => a.ruleId === 'rf-head-injury-blood-thinner')).toBe(true);
  });

  it('does NOT trigger false emergency alerts on benign symptoms or negated pertinent negatives', () => {
    const ev = evaluateRedFlags({
      freeText: 'I have a mild runny nose and sneezing for 2 days, no fever',
      vitals: { tempF: 98.6, hr: 72, spo2: 99 }
    });
    expect(ev.highestTier).toBeNull();
    expect(ev.criticalAlerts).toHaveLength(0);

    // Negated red flags must NOT trigger false Tier 1/2 banners
    const benignHeadache = evaluateRedFlags({
      freeText:
        'Dull band-like forehead ache for 4 hours. It is NOT sudden or thunderclap, no fever, no neck stiffness, no facial droop, no slurred speech, no chest pain and no shortness of breath.'
    });
    expect(benignHeadache.criticalAlerts).toHaveLength(0);

    const uncomplicatedUti = evaluateRedFlags({
      freeText: 'Burning urination for 1 day. I have no fever, no back or flank pain, and no chills.'
    });
    expect(uncomplicatedUti.criticalAlerts).toHaveLength(0);

    // Functional-loss negations MUST still trigger real emergencies
    const airway = evaluateRedFlags({
      freeText: 'My throat is swelling and I cannot swallow saliva or open my mouth.'
    });
    expect(airway.highestTier).toBe(1);

    // Uncommon emergencies caught deterministically
    const co = evaluateRedFlags({
      freeText:
        'We ran a gas heater indoors and now both my spouse and I have headache, dizziness, and nausea at the same time.'
    });
    expect(co.criticalAlerts.some((a) => a.ruleId === 'rf-carbon-monoxide')).toBe(true);
    expect(co.highestTier).toBe(1);

    const dissection = evaluateRedFlags({
      freeText: 'Sudden 10/10 ripping tearing chest pain shooting straight between shoulder blades.'
    });
    expect(dissection.criticalAlerts.some((a) => a.ruleId === 'rf-aortic-dissection')).toBe(true);
    expect(dissection.highestTier).toBe(1);

    // Forehead-sparing lower mouth droop + hand clumsiness = Central Stroke (Tier 1)
    const centralStroke = evaluateRedFlags({
      freeText:
        'Corner of her mouth drooping 25 minutes ago, left hand feels clumsy dropping her spoon, and her forehead still wrinkles completely normally.'
    });
    expect(centralStroke.criticalAlerts.some((a) => a.ruleId === 'rf-stroke-befast')).toBe(true);
    expect(centralStroke.highestTier).toBe(1);

    // Symptomatic severe hyperkalemia (K+ 6.4 + palpitations/weakness) = Tier 1; asymptomatic = Tier 2
    const sympHyperK = evaluateRedFlags({
      freeText: 'Potassium: 6.4 mEq/L. Today I feel weak in my legs with skipped heartbeats/palpitations.'
    });
    expect(sympHyperK.highestTier).toBe(1);
    expect(sympHyperK.criticalAlerts.some((a) => a.ruleId === 'rf-critical-electrolyte-symptomatic')).toBe(true);

    const asympHyperK = evaluateRedFlags({
      freeText: 'Routine portal lab shows Potassium: 6.3 mEq/L, feeling completely normal right now.'
    });
    expect(asympHyperK.highestTier).toBe(2);
    expect(asympHyperK.criticalAlerts.some((a) => a.ruleId === 'rf-critical-electrolyte-lab')).toBe(true);
  });
});
