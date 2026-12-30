import type { HealthProfile, RedFlagAlert, VitalSigns } from '../types/medical';

export interface RedFlagCheckInput {
  freeText?: string;
  symptoms?: string[];
  vitals?: VitalSigns;
  ageYears?: number | null;
  pregnant?: boolean;
  onBloodThinner?: boolean;
  immunocompromised?: boolean;
  source?: 'deterministic_prescreen' | 'ai_tool';
}

export interface RedFlagEvaluation {
  highestTier: 1 | 2 | 3 | null;
  criticalAlerts: RedFlagAlert[];
  urgentFlags: RedFlagAlert[];
  vitalAbnormalities: string[];
}

interface RedFlagRule {
  id: string;
  title: string;
  tier: 1 | 2 | 3;
  kbArticleId: string;
  immediateAction: string;
  match: (ctx: {
    text: string;
    ageYears: number | null;
    pregnant: boolean;
    onBloodThinner: boolean;
    immunocompromised: boolean;
    vitals: VitalSigns;
  }) => string | null;
}

function hasAny(text: string, patterns: RegExp[]): boolean {
  return patterns.some((p) => p.test(text));
}

/**
 * Strips negated pertinent-negative phrases (e.g., "no fever, no flank pain",
 * "not muffled", "zero eye pain", "not on blood thinners") while carefully
 * preserving functional-loss emergency phrases ("cannot swallow", "can't speak",
 * "unable to urinate", "not been able to pee", "won't stop bleeding", "non-blanching").
 */
export function stripNegatedClauses(rawText: string): string {
  // Split into small clause segments on strong punctuation and contrast conjunctions
  const protectedText = rawText
    // Protect functional-loss / positive emergency negations with sentinel tokens
    .replace(/\b(can'?t|cannot|unable\s+to)\s+(breathe|swallow|speak|talk|urinate|pee|walk|open\s+my\s+mouth|move)\b/gi, 'UNABLE_TO_$2')
    .replace(/\b(have\s+not|haven'?t|has\s+not|hasn'?t)\s+been\s+able\s+to\s+(urinate|pee|swallow|breathe|keep\s+water\s+down|keep\s+fluids\s+down)\b/gi, 'UNABLE_TO_$2')
    .replace(/\bwon'?t\s+stop\s+bleeding\b/gi, 'UNCONTROLLED_BLEEDING')
    .replace(/\bnon[- ]blanching\b/gi, 'NONBLANCHING_RASH');

  const clauses = protectedText.split(/(?<=[.;!?\n])|(?=\b(?:but|however|except|although|though)\b)/gi);
  const cleanedClauses = clauses.map((clause) => {
    // Strip individual negated noun/symptom phrases up to the next comma, "and I", or clause end
    let c = clause.replace(
      /\b(?:no|not|without|zero|denies?|denied|never\s+had|negative\s+for|no\s+history\s+of|no\s+signs?\s+of)\b(?:\s+(?:any|real|obvious|known))?\s+(?!able\s+to\b|been\s+able\b|let\s+up\b|getting\s+better\b|breaking\b|improving\b)[^,.;!?\n()]+/gi,
      ' '
    );
    // Also remove parenthetical negations like "(not muffled)" or "(not pregnant)"
    c = c.replace(/\(\s*(?:no|not|without|zero|none)[^)]*\)/gi, ' ');
    return c;
  });

  return cleanedClauses
    .join(' ')
    .replace(/UNABLE_TO_/g, 'unable to ')
    .replace(/UNCONTROLLED_BLEEDING/g, 'uncontrolled bleeding')
    .replace(/NONBLANCHING_RASH/g, 'non-blanching')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

const RED_FLAG_RULES: RedFlagRule[] = [
  {
    id: 'rf-aortic-dissection',
    title: 'Suspected Thoracic Aortic Dissection (Vascular Catastrophe)',
    tier: 1,
    kbArticleId: 'acute-coronary-syndrome',
    immediateAction:
      'Call 911 immediately. Do NOT drive and do NOT give aspirin or blood thinners before emergency evaluation.',
    match: ({ text }) => {
      const hasRipping = hasAny(text, [
        /\b(ripping|tearing)\b.{0,45}\b(chest|back|shoulder\s+blades?|between\s+(his|her|my|the)\s+shoulder\s+blades?)\b/i,
        /\b(chest|back)\b.{0,45}\b(ripping|tearing)\b/i
      ]);
      const hasInterArmBp =
        /\bright\s+arm\b.{0,25}\d{2,3}\s*\/\s*\d{2,3}.{0,35}\bleft\s+arm\b.{0,25}\d{2,3}\s*\/\s*\d{2,3}/i.test(
          text
        );
      if (hasRipping || hasInterArmBp) {
        return 'Abrupt ripping/tearing chest-to-back pain or inter-arm blood pressure differential suggesting possible aortic dissection.';
      }
      return null;
    }
  },
  {
    id: 'rf-acs-chest-pain',
    title: 'High-Risk Chest Pain / Possible Acute Coronary Syndrome',
    tier: 1,
    kbArticleId: 'acute-coronary-syndrome',
    immediateAction:
      'Call 911 immediately. Do NOT drive yourself to the hospital. Sit or lie calmly and follow EMS dispatcher instructions.',
    match: ({ text }) => {
      const hasChest = hasAny(text, [
        /\bchest\s+(pain|pressure|tightness|squeezing|heaviness|crushing|discomfort)\b/i,
        /\b(pain|pressure|tightness|squeezing|heaviness|crushing)\b.{0,35}\b(in|across|center\s+of)\s+(my|his|her|the)?\s*chest\b/i,
        /\bcrushing\s+chest\b/i,
        /\bheart\s+attack\b/i
      ]);
      const hasHighRiskAccomp = hasAny(text, [
        /\b(sweat|sweating|sweats|diaphoresis|clammy|drenched\s+in\s+sweat)\b/i,
        /\b(short(ness)?\s+of\s+breath|trouble\s+breathing|hard\s+to\s+breathe|dyspnea)\b/i,
        /\b(left\s+arm|jaw|neck|shoulder|back)\b/i,
        /\b(faint|fainted|passed\s+out|syncope|dizzy|lightheaded|nausea|nauseous|crushing|squeezing)\b/i
      ]);
      if (hasChest && hasHighRiskAccomp) {
        return 'Chest pain/pressure accompanied by high-risk cardiopulmonary or radiation features.';
      }
      return null;
    }
  },
  {
    id: 'rf-stroke-befast',
    title: 'Acute Stroke Warning Signs (BE-FAST Positive)',
    tier: 1,
    kbArticleId: 'stroke-tia',
    immediateAction:
      'Call 911 immediately and note the exact time the person was last known well. Do NOT give food, water, or aspirin before CT imaging.',
    match: ({ text }) => {
      if (
        hasAny(text, [
          /\b(face|facial)\s+(droop|drooping|numb|sagging)\b/i,
          /\b(slurred|garbled)\s+speech\b/i,
          /\b(can'?t|cannot|unable\s+to)\s+(speak|talk|move\s+my\s+(left|right)\s+(arm|leg))\b/i,
          /\b(one[- ]sided|left[- ]sided|right[- ]sided)\s+(weakness|numbness|paralysis)\b/i,
          /\barm\s+(drifting|weakness|paralysis)\b/i,
          /\bsudden\s+(vision\s+loss|blindness|double\s+vision)\b/i
        ])
      ) {
        return 'Focal neurological deficit matching acute stroke (BE-FAST) criteria.';
      }
      return null;
    }
  },
  {
    id: 'rf-anaphylaxis-airway',
    title: 'Suspected Anaphylaxis / Acute Airway Compromise',
    tier: 1,
    kbArticleId: 'anaphylaxis',
    immediateAction:
      'Use prescribed epinephrine auto-injector immediately if available and call 911 right away. Do not rely on antihistamines alone.',
    match: ({ text }) => {
      if (
        hasAny(text, [
          /\b(throat|tongue)\s+(is\s+)?(swelling|swollen|closing|tightening)\b/i,
          /\b(can'?t|cannot|unable\s+to)\s+swallow\s+(saliva|spit|anything)\b/i,
          /\b(stridor|gasping\s+for\s+air|lips\s+turning\s+blue|blue\s+lips|cyanosis)\b/i,
          /\banaphylaxis\b/i
        ])
      ) {
        return 'Airway swelling, stridor, cyanosis, or acute anaphylaxis warning signs.';
      }
      const hasHives = /\b(hives|welts|allergic\s+reaction|swollen\s+lips)\b/i.test(text);
      const hasSystemic = /\b(wheez|short(ness)?\s+of\s+breath|dizzy|faint|vomit|throat)\b/i.test(text);
      if (hasHives && hasSystemic) {
        return 'Multi-system allergic reaction (hives/swelling with breathing, throat, GI, or dizziness symptoms).';
      }
      return null;
    }
  },
  {
    id: 'rf-thunderclap-headache',
    title: 'Thunderclap Headache (Possible Subarachnoid Hemorrhage)',
    tier: 1,
    kbArticleId: 'secondary-thunderclap-headache',
    immediateAction:
      'Call 911 immediately for emergency head CT evaluation. Do NOT take aspirin or NSAIDs.',
    match: ({ text }) => {
      if (
        hasAny(text, [
          /\bthunderclap\b/i,
          /\bworst\s+headache\s+(of\s+my\s+life|ever)\b/i,
          /\bsudden\s+(explosive|severe)\s+headache\b/i
        ])
      ) {
        return 'Abrupt maximal-intensity ("thunderclap") headache pattern.';
      }
      return null;
    }
  },
  {
    id: 'rf-meningitis',
    title: 'Suspected Meningitis (Fever + Stiff Neck / Petechial Rash)',
    tier: 1,
    kbArticleId: 'bacterial-meningitis',
    immediateAction:
      'Go to the nearest Emergency Department immediately or call 911 — do not wait to see if symptoms improve.',
    match: ({ text, vitals }) => {
      const hasFever =
        (vitals.tempF !== undefined && vitals.tempF >= 100.4) ||
        /\b(fever|high\s+temp|101|102|103|104)\b/i.test(text);
      const hasMeningeal = hasAny(text, [
        /\bstiff\s+neck\b/i,
        /\bneck\s+(stiffness|rigidity)\b/i,
        /\b(petechia|purple\s+spots|non[- ]blanching\s+rash)\b/i
      ]);
      if (hasFever && hasMeningeal) {
        return 'Fever combined with neck stiffness or non-blanching/petechial rash.';
      }
      return null;
    }
  },
  {
    id: 'rf-pulmonary-embolism',
    title: 'Possible Pulmonary Embolism (PE)',
    tier: 1,
    kbArticleId: 'pulmonary-embolism',
    immediateAction:
      'Call 911 or go immediately to the Emergency Department (do not drive yourself if dizzy or short of breath).',
    match: ({ text }) => {
      const hasPulm = hasAny(text, [
        /\bcoughing\s+(up\s+)?blood\b/i,
        /\bhemoptysis\b/i,
        /\b(sharp|stabbing)\s+chest\s+pain\b.*\b(breath|breathing|inhale)\b/i,
        /\b(short(ness)?\s+of\s+breath|trouble\s+breathing)\b/i
      ]);
      const hasVteCue = hasAny(text, [
        /\b(long\s+flight|plane\s+ride|road\s+trip|recent\s+surgery|swollen\s+calf|swollen\s+leg|leg\s+swelling|blood\s+clot|dvt)\b/i,
        /\bcoughing\s+(up\s+)?blood\b/i
      ]);
      if (hasPulm && hasVteCue) {
        return 'Respiratory distress, pleuritic pain, or hemoptysis paired with blood-clot/VTE risk clues.';
      }
      return null;
    }
  },
  {
    id: 'rf-head-injury-blood-thinner',
    title: 'Head Injury While Taking Anticoagulant / Blood Thinner',
    tier: 2,
    kbArticleId: 'secondary-thunderclap-headache',
    immediateAction:
      'Go to the Emergency Department promptly for head CT evaluation — even minor head bumps on blood thinners carry serious delayed brain-bleed risk.',
    match: ({ text, onBloodThinner }) => {
      const hasHeadInjury = hasAny(text, [
        /\b(hit|bumped|struck|banged)\b.{0,30}\b(head|forehead|temple|skull)\b/i,
        /\b(head\s+injury|fell\s+and\s+hit|concussion|head\s+trauma)\b/i
      ]);
      const mentionsThinner =
        onBloodThinner ||
        /\b(blood\s+thinner|warfarin|coumadin|eliquis|apixaban|xarelto|rivaroxaban|plavix|clopidogrel|anticoagulant)\b/i.test(
          text
        );
      if (hasHeadInjury && mentionsThinner) {
        return 'Head impact in a person taking an anticoagulant/blood thinner (elevated intracranial hemorrhage risk).';
      }
      return null;
    }
  },
  {
    id: 'rf-ectopic-pregnancy',
    title: 'Possible Ectopic Pregnancy / Pregnancy Emergency',
    tier: 1,
    kbArticleId: 'acute-abdomen-ectopic',
    immediateAction:
      'Go to the Emergency Department immediately or call 911 if dizzy, fainting, or in severe pain.',
    match: ({ text, pregnant }) => {
      const isPreg =
        pregnant ||
        /\b(pregnant|pregnancy|missed\s+period|late\s+period|positive\s+pregnancy|last\s+(menstrual\s+)?period\s+was\s+(?:about\s+)?[5-9]|1[0-2]\s+weeks?\s+ago)\b/i.test(
          text
        );
      const hasDanger = hasAny(text, [
        /\b(severe|sharp|sudden|one[- ]sided|lower\s+(left|right))\b.{0,30}\b(pelvic|pelvis|abdominal|stomach|belly)\b/i,
        /\b(vaginal\s+(bleeding|spotting)|shoulder[- ]tip\s+pain|tip\s+of\s+(my|her|the)?\s*(left|right)?\s*shoulder|faint|dizzy|lightheaded)\b/i
      ]);
      if (isPreg && hasDanger) {
        return 'Abdominal/pelvic pain, vaginal spotting/bleeding, shoulder-tip pain, or dizziness during possible/known pregnancy.';
      }
      return null;
    }
  },
  {
    id: 'rf-cauda-equina',
    title: 'Suspected Cauda Equina Syndrome (Spinal Emergency)',
    tier: 2,
    kbArticleId: 'low-back-pain-cauda-equina',
    immediateAction:
      'Go to the Emergency Department immediately for urgent spinal evaluation and MRI.',
    match: ({ text }) => {
      const hasBack = /\b(back\s+pain|sciatica|spine|lower\s+back)\b/i.test(text);
      const hasCauda = hasAny(text, [
        /\bsaddle\s+(numbness|anesthesia)\b/i,
        /\b(groin|buttocks|inner\s+thigh)\s+numbness\b/i,
        /\b(can'?t|cannot|unable\s+to)\s+(urinate|pee)\b/i,
        /\bloss\s+of\s+(bladder|bowel)\s+control\b/i,
        /\bfoot\s+drop\b/i
      ]);
      if (hasBack && hasCauda) {
        return 'Back pain accompanied by saddle numbness, urinary retention/incontinence, or acute leg/foot weakness.';
      }
      return null;
    }
  },
  {
    id: 'rf-gi-bleed',
    title: 'Active Gastrointestinal Bleeding',
    tier: 1,
    kbArticleId: 'acute-abdomen-ectopic',
    immediateAction:
      'Call 911 if fainting/dizzy or vomiting bright red blood; otherwise go immediately to the Emergency Department.',
    match: ({ text }) => {
      if (
        hasAny(text, [
          /\bvomiting\s+blood\b/i,
          /\bcoffee[- ]ground\s+vomit\b/i,
          /\bblack\s+tarry\s+stools?\b/i,
          /\bpassing\s+(lots\s+of\s+)?blood\s+in\s+stool\b/i
        ])
      ) {
        return 'Signs of upper or lower GI hemorrhage (hematemesis or melena).';
      }
      return null;
    }
  },
  {
    id: 'rf-infant-fever',
    title: 'Febrile Infant Under 3 Months (< 90 Days)',
    tier: 2,
    kbArticleId: 'fever-evaluation',
    immediateAction:
      'Go to the Emergency Department immediately — any fever >= 100.4°F (38°C) in an infant under 3 months requires urgent hospital evaluation.',
    match: ({ text, ageYears, vitals }) => {
      const isInfantUnder3Mo =
        (ageYears !== null && ageYears < 0.25) ||
        /\b([1-9]\s*(day|week)s?\s*old|1\s*month\s*old|2\s*months?\s*old|newborn|infant\s*under\s*3\s*months)\b/i.test(
          text
        );
      const hasFever =
        (vitals.tempF !== undefined && vitals.tempF >= 100.4) ||
        /\b(fever|100\.4|101|102|103|38\.?\d?\s*c)\b/i.test(text);
      if (isInfantUnder3Mo && hasFever) {
        return 'Fever >= 100.4°F in an infant under 3 months of age.';
      }
      return null;
    }
  },
  {
    id: 'rf-immunocompromised-fever',
    title: 'Fever in Immunocompromised / Chemotherapy Patient',
    tier: 2,
    kbArticleId: 'sepsis',
    immediateAction:
      'Go to the Emergency Department immediately (or contact your oncology emergency line now) for urgent neutropenic fever evaluation.',
    match: ({ text, immunocompromised, vitals }) => {
      const isImmuno =
        immunocompromised ||
        /\b(chemotherapy|chemo|neutropeni|immunocompromised|immunosuppressant|transplant)\b/i.test(text);
      const hasFever =
        (vitals.tempF !== undefined && vitals.tempF >= 100.4) ||
        /\b(fever|chills|rigors|100\.4|101|102|103)\b/i.test(text);
      if (isImmuno && hasFever) {
        return 'Fever >= 100.4°F in an immunocompromised or chemotherapy-treated patient.';
      }
      return null;
    }
  },
  {
    id: 'rf-sepsis-confusion',
    title: 'Possible Sepsis / Altered Mental Status With Infection',
    tier: 1,
    kbArticleId: 'sepsis',
    immediateAction:
      'Call 911 or go immediately to the Emergency Department — confusion, mottled skin, or collapse during an infection is a medical emergency.',
    match: ({ text, vitals }) => {
      const hasInfection =
        (vitals.tempF !== undefined && (vitals.tempF >= 100.4 || vitals.tempF <= 96.8)) ||
        /\b(fever|infection|chills|pneumonia|uti|cellulitis|sepsis)\b/i.test(text);
      const hasOrganFail = hasAny(text, [
        /\b(confused|confusion|delirious|hard\s+to\s+wake|unresponsive|mottled\s+skin|fainting|passed\s+out)\b/i
      ]);
      if (hasInfection && hasOrganFail) {
        return 'Infection clues paired with altered mental status, mottled skin, or collapse.';
      }
      return null;
    }
  },
  {
    id: 'rf-severe-bleeding-trauma',
    title: 'Severe Uncontrolled Bleeding or Open Fracture',
    tier: 1,
    kbArticleId: 'minor-burns-wound-care',
    immediateAction:
      'Call 911 immediately and apply firm, continuous direct pressure with a clean cloth.',
    match: ({ text }) => {
      if (
        hasAny(text, [
          /\b(uncontrolled|spurting|gushing|won'?t\s+stop)\s+bleeding\b/i,
          /\bbone\s+(sticking|protruding)\s+through\b/i,
          /\bchemical\s+(burn|splash)\s+(in|into)\s+(my\s+)?eye\b/i
        ])
      ) {
        return 'Severe hemorrhage, open fracture, or ocular chemical burn emergency.';
      }
      return null;
    }
  },
  {
    id: 'rf-eye-contact-vision',
    title: 'Urgent Vision Loss or High-Risk Eye Emergency',
    tier: 2,
    kbArticleId: 'conjunctivitis-red-eye',
    immediateAction:
      'Seek immediate Emergency Department or urgent ophthalmology evaluation today.',
    match: ({ text }) => {
      if (
        hasAny(text, [
          /\bsudden\s+loss\s+of\s+vision\b/i,
          /\bhalos\s+around\s+lights\b.*\b(eye\s+pain|headache|nausea)\b/i,
          /\b(shingles|blisters)\b.*\b(eye|eyelid|tip\s+of\s+(my\s+)?nose)\b/i
        ])
      ) {
        return 'Vision-threatening eye presentation (acute vision loss, possible angle-closure glaucoma, or herpes zoster ophthalmicus).';
      }
      return null;
    }
  },
  {
    id: 'rf-dka-emergency',
    title: 'Possible Diabetic Ketoacidosis (DKA) or Severe Hypoglycemia',
    tier: 1,
    kbArticleId: 'diabetic-emergencies',
    immediateAction:
      'Call 911 if confused/unconscious (use emergency glucagon if prescribed — do NOT give oral food/liquid). Go immediately to the ED for suspected DKA.',
    match: ({ text }) => {
      if (
        hasAny(text, [
          /\bfruity([- ]smelling)?\s+breath\b/i,
          /\bbreath\s+smells?\s+(?:sweet\s*\/\s*)?fruity\b/i,
          /\b(ketones|dka|ketoacidosis)\b.*\b(vomit|abdominal|breathing|high)\b/i,
          /\b(blood\s+sugar|glucose|glucometer)\b.{0,25}\b(under\s+50|below\s+50|40s|30s|over\s+400|above\s+400|[4-9]\d{2})\b/i
        ])
      ) {
        return 'High-risk glycemic emergency indicators (DKA or critical blood glucose).';
      }
      return null;
    }
  },
  {
    id: 'rf-kidney-stone-fever',
    title: 'Flank / Kidney Stone Pain With Fever (Obstructed Infected Kidney)',
    tier: 2,
    kbArticleId: 'kidney-stones',
    immediateAction:
      'Go to the Emergency Department immediately — a blocked kidney stone with fever can rapidly progress to sepsis.',
    match: ({ text, vitals }) => {
      const hasFlank = /\b(flank\s+pain|kidney\s+stone|side\s+back\s+pain)\b/i.test(text);
      const hasFever =
        (vitals.tempF !== undefined && vitals.tempF >= 100.4) || /\b(fever|chills|rigors)\b/i.test(text);
      if (hasFlank && hasFever) {
        return 'Suspected kidney stone or pyelonephritis accompanied by fever/chills.';
      }
      return null;
    }
  },
  {
    id: 'rf-peritonsillar-epiglottitis',
    title: 'Airway / Deep Throat Abscess Warning Signs',
    tier: 1,
    kbArticleId: 'acute-pharyngitis',
    immediateAction:
      'Call 911 if drooling or struggling to breathe; go immediately to the ED for muffled voice, inability to open mouth, or inability to swallow liquids.',
    match: ({ text }) => {
      if (
        hasAny(text, [
          /\bdrooling\b.*\b(throat|swallow)\b/i,
          /\b(hot\s+potato\s+voice|muffled\s+voice|(can'?t|cannot|unable\s+to)\s+open\s+(my\s+)?mouth|trismus)\b/i
        ])
      ) {
        return 'Deep neck / airway space infection red flags (epiglottitis or peritonsillar abscess).';
      }
      return null;
    }
  },
  {
    id: 'rf-giant-cell-arteritis',
    title: 'Suspected Giant Cell (Temporal) Arteritis — Sight-Threatening Emergency',
    tier: 2,
    kbArticleId: 'secondary-thunderclap-headache',
    immediateAction:
      'Go immediately to the Emergency Department today for urgent inflammatory markers (ESR/CRP) and sight-saving evaluation — do not wait weeks for a routine visit.',
    match: ({ text, ageYears }) => {
      const olderAdult =
        (ageYears !== null && ageYears >= 50) ||
        /\b([5-9]\d)[- ]year[- ]old\b/i.test(text);
      const hasTemple = /\b(temple|temporal)\s+(headache|pain|artery|tenderness)\b|\bover\s+(my|the)\s+(right|left)\s+temple\b/i.test(
        text
      );
      const hasGcaSign = hasAny(text, [
        /\bjaw\b.{0,35}\b(chew|chewing|claudication|tired|sore|pain)\b/i,
        /\bscalp\b.{0,30}\b(tender|painful|hurts|brushing)\b/i,
        /\bvision\b.{0,35}\b(gray|blur|blurry|lost|loss|dim|double)\b/i
      ]);
      if (olderAdult && hasTemple && hasGcaSign) {
        return 'Age >= 50 with new temporal headache plus jaw claudication, scalp tenderness, or visual disturbance (Giant Cell Arteritis risk).';
      }
      return null;
    }
  },
  {
    id: 'rf-testicular-torsion',
    title: 'Possible Testicular Torsion (Time-Critical Surgical Emergency)',
    tier: 2,
    kbArticleId: 'acute-abdomen-ectopic',
    immediateAction:
      'Go immediately to the Emergency Department now — testicular salvage is time-critical (typically within 6 hours). Do not wait until morning.',
    match: ({ text }) => {
      const hasTestis = /\b(testicle|testicular|scrotum|scrotal)\b/i.test(text);
      const hasAcuteSevere = hasAny(text, [
        /\b(sudden|severe|constant|abrupt)\b.{0,35}\bpain\b/i,
        /\b(swollen|nausea|vomit|threw\s+up)\b/i
      ]);
      if (hasTestis && hasAcuteSevere) {
        return 'Acute severe unilateral testicular/scrotal pain with swelling or vomiting (testicular torsion must be ruled out immediately).';
      }
      return null;
    }
  },
  {
    id: 'rf-serotonin-syndrome',
    title: 'Suspected Serotonin Syndrome / Acute Drug Toxicity',
    tier: 1,
    kbArticleId: 'fever-evaluation',
    immediateAction:
      'Call 911 or go immediately to the Emergency Department — autonomic instability, fever, rigidity, and clonus from serotonergic drug interactions can escalate rapidly.',
    match: ({ text, vitals }) => {
      const hasDrug = /\b(sertraline|fluoxetine|citalopram|escitalopram|paroxetine|venlafaxine|duloxetine|ssri|snri|linezolid|tramadol|dextromethorphan|maoi|triptan)\b/i.test(
        text
      );
      const hasNeuroMotor = hasAny(text, [
        /\b(clonus|hyperreflexia|rigid\s+muscles?|muscle\s+rigidity|involuntary\s+(rhythmic\s+)?(twitch|jerk)|ankle\s+jerk)\b/i
      ]);
      const hasAutonomic =
        (vitals.tempF !== undefined && vitals.tempF >= 100.4) ||
        (vitals.hr !== undefined && vitals.hr >= 120) ||
        /\b(agitat|drenched\s+in\s+sweat|profuse\s+sweat|shivering|fever)\b/i.test(text);
      if (hasDrug && hasNeuroMotor && hasAutonomic) {
        return 'Serotonergic medication combination with neuromuscular excitability (clonus/rigidity) and autonomic hyperactivity.';
      }
      return null;
    }
  },
  {
    id: 'rf-guillain-barre',
    title: 'Suspected Ascending Paralysis / Guillain-Barré Syndrome',
    tier: 2,
    kbArticleId: 'stroke-tia',
    immediateAction:
      'Go immediately to the Emergency Department today — progressive ascending leg weakness can advance to breathing-muscle weakness and requires monitored neurological evaluation.',
    match: ({ text }) => {
      const hasAscending = hasAny(text, [
        /\b(tingling|numbness|weakness)\b.{0,50}\b(climb|climbing|spread|spreading|ascending)\b/i,
        /\b(both\s+(of\s+my\s+)?feet|both\s+legs)\b.{0,50}\b(weakness|numbness|tingling|stairs|stand\s+up)\b/i
      ]);
      const hasMotorLimit = hasAny(text, [
        /\b(barely\s+climb\s+stairs|hard\s+to\s+climb\s+stairs|stand\s+up\s+from\s+a\s+chair|progressive\s+.*weakness|short\s+of\s+breath\s+when\s+lying\s+flat)\b/i
      ]);
      if (hasAscending && hasMotorLimit) {
        return 'Progressive symmetric ascending extremity numbness/weakness (Guillain-Barré / acute polyneuropathy risk).';
      }
      return null;
    }
  },
  {
    id: 'rf-carbon-monoxide',
    title: 'Suspected Carbon Monoxide (CO) Poisoning — EVACUATE IMMEDIATELY',
    tier: 1,
    kbArticleId: 'secondary-thunderclap-headache',
    immediateAction:
      'GET EVERYONE (AND PETS) OUTSIDE INTO FRESH AIR IMMEDIATELY and call 911 from outside. Do NOT re-enter the building until cleared by emergency responders.',
    match: ({ text }) => {
      const hasSource = /\b(gas\s+heater|space\s+heater|generator|furnace|charcoal|exhaust|garage|carbon\s+monoxide)\b/i.test(
        text
      );
      const hasCluster =
        /\b(headache|dizziness|dizzy|nausea|confusion|sluggish|lethargic)\b/i.test(text) &&
        /\b(spouse|family|daughter|son|partner|roommate|everyone|same\s+time|dog|pet|household)\b/i.test(
          text
        );
      if (hasSource && hasCluster) {
        return 'Fuel-burning indoor heat source with simultaneous multi-person/pet headache, nausea, or confusion (Carbon Monoxide hazard).';
      }
      return null;
    }
  },
  {
    id: 'rf-sjs-ten',
    title: 'Suspected Severe Cutaneous Adverse Reaction (SJS / TEN)',
    tier: 2,
    kbArticleId: 'urticaria-angioedema',
    immediateAction:
      'Go immediately to the Emergency Department today — painful blistering/peeling skin with mouth or eye sores after starting a new medication is a serious medical emergency.',
    match: ({ text }) => {
      const hasMucosalOrPeel = hasAny(text, [
        /\b(blister|raw\s+painful\s+sores|sores)\b.{0,35}\b(mouth|lips|eyes)\b/i,
        /\b(skin\b.{0,30}\bpeel|peels?\s+easily|epidermal\s+detachment)\b/i
      ]);
      const hasRashAndTrigger =
        /\b(rash|dusky|purple[- ]red)\b/i.test(text) &&
        /\b(new\s+(prescription\s+)?medication|lamotrigine|allopurinol|sulfa|trimethoprim|carbamazepine|phenytoin|fever)\b/i.test(
          text
        );
      if (hasMucosalOrPeel && hasRashAndTrigger) {
        return 'Painful spreading rash with mucosal blistering/sores or peeling skin after a new medication (Stevens-Johnson Syndrome / TEN risk).';
      }
      return null;
    }
  },
  {
    id: 'rf-acute-surgical-abdomen',
    title: 'Possible Acute Surgical Abdomen (Appendicitis / Acute Cholecystitis)',
    tier: 2,
    kbArticleId: 'acute-appendicitis',
    immediateAction:
      'Go immediately to the Emergency Department for urgent imaging and surgical evaluation. Do NOT eat, drink large amounts, or take laxatives.',
    match: ({ text, vitals }) => {
      const hasFeverOrHighHr =
        (vitals.tempF !== undefined && vitals.tempF >= 100.2) ||
        /\b(fever|100\.|101\.|102\.|103\.)\b/i.test(text);
      const hasRlqMigration =
        /\b(lower\s+right\s+abdomen|right\s+lower\s+(quadrant|abdomen)|rlq)\b/i.test(text) &&
        /\b(belly\s+button|periumbilical|cough|jump|worsen|sharp)\b/i.test(text);
      const hasRuqChole =
        /\b(right\s+ribcage|right\s+upper\s+(quadrant|abdomen)|under\s+my\s+right\s+ribs)\b/i.test(
          text
        ) &&
        hasFeverOrHighHr &&
        /\b(vomit|nausea|shoulder\s+blade|deep\s+breath|gasp|steady|hours)\b/i.test(text);
      if ((hasRlqMigration && hasFeverOrHighHr) || hasRuqChole) {
        return 'Localized sharp RLQ or febrile persistent RUQ abdominal pain requiring urgent Emergency Department imaging.';
      }
      return null;
    }
  },
  {
    id: 'rf-dvt-unilateral',
    title: 'Possible Deep Vein Thrombosis (DVT) — Urgent Vascular Ultrasound Needed',
    tier: 2,
    kbArticleId: 'deep-vein-thrombosis',
    immediateAction:
      'Go promptly to the Emergency Department for urgent venous Doppler ultrasound (do not massage the calf; call 911 if chest pain or shortness of breath develops).',
    match: ({ text }) => {
      const hasUnilateralCalf =
        /\b(right|left|one)\s+(calf|leg)\b.{0,45}\b(swollen|swelling|larger)\b|\b(swollen|swelling)\b.{0,30}\b(right|left)\s+(calf|leg)\b/i.test(
          text
        );
      const hasDvtCue = hasAny(text, [
        /\b(flight|plane|surgery|immobil|bedrest|warm|tender|aching|deep)\b/i
      ]);
      if (hasUnilateralCalf && hasDvtCue) {
        return 'Unilateral calf/leg swelling with warmth, tenderness, or recent immobility/travel (DVT risk).';
      }
      return null;
    }
  },
  {
    id: 'rf-preeclampsia-postpartum',
    title: 'Suspected Preeclampsia / Postpartum Hypertensive Emergency',
    tier: 1,
    kbArticleId: 'preeclampsia-postpartum-red-flags',
    immediateAction:
      'Go immediately to Labor & Delivery triage or the Emergency Department (call 911 if severe headache, vision changes, chest pain, dyspnea, or seizure). Do NOT wait for a routine OB check.',
    match: ({ text, pregnant, vitals }) => {
      const isOb =
        pregnant ||
        /\b(pregnant|pregnancy|weeks?\s+pregnant|postpartum|gave\s+birth|delivered\s+(a\s+)?baby|after\s+delivery)\b/i.test(
          text
        );
      if (!isOb) return null;
      const severeBp =
        (vitals.sbp !== undefined && vitals.sbp >= 160) ||
        (vitals.dbp !== undefined && vitals.dbp >= 110);
      const mildObBp =
        (vitals.sbp !== undefined && vitals.sbp >= 140) ||
        (vitals.dbp !== undefined && vitals.dbp >= 90) ||
        /\b(1[4-9]\d|2\d\d)\s*\/\s*(9\d|1\d\d)\b/.test(text);
      const hasSevereFeat = hasAny(text, [
        /\b(headache|flashing\s+lights|spots\s+in\s+vision|blurry\s+vision|vision\s+changes|upper\s+right|right\s+upper|epigastric|short(ness)?\s+of\s+breath|seizure|facial\s+swelling)\b/i
      ]);
      if (severeBp || (mildObBp && hasSevereFeat)) {
        return 'Elevated blood pressure (>= 160/110 or >= 140/90 with severe features) during pregnancy or postpartum period.';
      }
      return null;
    }
  },
  {
    id: 'rf-pediatric-stridor-retractions',
    title: 'Pediatric Airway Distress (Stridor at Rest / Retractions / Apnea)',
    tier: 1,
    kbArticleId: 'pediatric-croup-stridor',
    immediateAction:
      'Call 911 immediately for blue lips, apnea pauses, grunting, drooling, or severe distress; go immediately to the Pediatric ED for stridor audible at rest or visible rib retractions.',
    match: ({ text }) => {
      if (
        hasAny(text, [
          /\bstridor\s+(at\s+rest|while\s+(calm|resting|sleeping))\b/i,
          /\bhigh[- ]pitched\s+(noise|sound|wheeze).{0,35}\b(resting|calm|sitting\s+still)\b/i,
          /\b(rib|chest\s+wall|suprasternal|subcostal)\s+retractions\b/i,
          /\bribs?\s+(pulling|sucking)\s+in\b/i,
          /\b(breathing\s+pauses?|apnea|head\s+bobbing)\b/i
        ])
      ) {
        return 'Signs of pediatric upper or lower airway distress (stridor at rest, retractions, or apnea).';
      }
      return null;
    }
  },
  {
    id: 'rf-kawasaki-disease',
    title: 'Possible Kawasaki Disease / MIS-C (Prolonged Pediatric Fever + Mucocutaneous Signs)',
    tier: 2,
    kbArticleId: 'kawasaki-disease-misc',
    immediateAction:
      'Go today to a Pediatric Emergency Department for urgent inflammatory workup and echocardiogram — timely IVIG prevents coronary artery aneurysms.',
    match: ({ text }) => {
      const prolongedFever =
        /\bfever\b.{0,45}\b([5-9]|1\d)\s+(straight\s+)?days?\b|\b([5-9]|1\d)\s+(straight\s+)?days?\b.{0,45}\bfever\b/i.test(
          text
        );
      const hasCrash = hasAny(text, [
        /\bstrawberry\s+tongue\b/i,
        /\bcracked\s+lips\b/i,
        /\bswollen\s+(red\s+)?(palms|hands|soles|feet)\b/i,
        /\bbloodshot\b.{0,30}\beyes?\b/i
      ]);
      if (prolongedFever && hasCrash) {
        return 'Prolonged pediatric fever (>= 5 days) with classic Kawasaki mucocutaneous findings.';
      }
      return null;
    }
  },
  {
    id: 'rf-septic-arthritis',
    title: 'Possible Septic Arthritis (Febrile Hot Swollen Joint)',
    tier: 2,
    kbArticleId: 'acute-gout-vs-septic-arthritis',
    immediateAction:
      'Go immediately to the Emergency Department for urgent joint aspiration and IV antibiotics — bacterial joint infections destroy cartilage rapidly.',
    match: ({ text, vitals }) => {
      const hotJoint = hasAny(text, [
        /\b(knee|hip|shoulder|ankle|wrist|prosthetic\s+joint|artificial\s+joint)\b.{0,45}\b(hot|swollen|red|excruciating|cannot\s+bend|unable\s+to\s+bear\s+weight)\b/i,
        /\b(hot|swollen)\s+(red\s+)?(knee|hip|shoulder|joint)\b/i
      ]);
      const hasFever =
        (vitals.tempF !== undefined && vitals.tempF >= 100.4) ||
        /\b(fever|chills|rigors|101|102|103)\b/i.test(text);
      if (hotJoint && hasFever) {
        return 'Acutely hot, swollen single joint accompanied by fever or chills (septic arthritis emergency).';
      }
      return null;
    }
  },
  {
    id: 'rf-critical-electrolyte-lab',
    title: 'Critical Electrolyte Lab Abnormality (Severe Hyperkalemia / Hyponatremia)',
    tier: 2,
    kbArticleId: 'adrenal-thyroid-emergencies',
    immediateAction:
      'Go immediately to the Emergency Department for a stat ECG and IV stabilization (call 911 if palpitations, chest pain, severe weakness, or confusion).',
    match: ({ text }) => {
      const highK = /\b(?:potassium|k\+?)\b[\s:=]+(6(?:\.\d+)?|[7-9](?:\.\d+)?)\b/i.test(text);
      const lowK = /\b(?:potassium|k\+?)\b[\s:=]+([12]\.[0-5])\b/i.test(text);
      const lowNa = /\b(?:sodium|na\+?)\b[\s:=]+(1[01]\d|120)\b/i.test(text);
      if (highK || lowK || lowNa) {
        return 'Critical potassium (>= 6.0 or <= 2.5 mEq/L) or severe hyponatremia (<= 120 mEq/L) carrying acute arrhythmia or seizure risk.';
      }
      return null;
    }
  },
  {
    id: 'rf-nitrate-pde5-hypotension',
    title: 'Dangerous Nitrate + PDE-5 Inhibitor Interaction (Severe Hypotension Risk)',
    tier: 1,
    kbArticleId: 'acute-coronary-syndrome',
    immediateAction:
      'Call 911 immediately if dizzy, fainting, or chest pain — combining nitroglycerin/nitrates with sildenafil/tadalafil (Viagra/Cialis) can cause life-threatening blood pressure collapse.',
    match: ({ text }) => {
      const hasNitrate = /\b(nitroglycerin|nitrostat|isosorbide|nitrate)\b/i.test(text);
      const hasPde5 = /\b(sildenafil|viagra|tadalafil|cialis|vardenafil|levitra)\b/i.test(text);
      if (hasNitrate && hasPde5) {
        return 'Co-administration of nitrate and PDE-5 inhibitor carries critical hypotension/shock risk.';
      }
      return null;
    }
  }
];

export function evaluateRedFlags(input: RedFlagCheckInput): RedFlagEvaluation {
  const source = input.source ?? 'deterministic_prescreen';
  const vitals = input.vitals ?? {};
  const rawText = [input.freeText ?? '', ...(input.symptoms ?? [])].join(' ').trim();
  // Strip negated pertinent-negative phrases ("no fever", "no facial droop", "not thunderclap")
  // so routine denials never trigger false-positive Tier 1/2 emergency banners!
  const text = stripNegatedClauses(rawText);
  const ageYears = input.ageYears ?? null;
  const pregnant = Boolean(input.pregnant);
  const onBloodThinner = Boolean(input.onBloodThinner);
  const immunocompromised = Boolean(input.immunocompromised);

  const criticalAlerts: RedFlagAlert[] = [];
  const urgentFlags: RedFlagAlert[] = [];
  const vitalAbnormalities: string[] = [];

  // 1. Deterministic WHO IITT / vital-sign danger thresholds
  if (vitals.spo2 !== undefined) {
    if (vitals.spo2 < 90) {
      vitalAbnormalities.push(`Critical hypoxia: SpO2 ${vitals.spo2}% (< 90%)`);
      criticalAlerts.push({
        ruleId: 'vital-spo2-critical',
        title: `Critically Low Oxygen Saturation (SpO2 ${vitals.spo2}%)`,
        tier: 1,
        reason: 'Pulse oximetry < 90% indicates severe hypoxemia requiring emergency oxygen.',
        immediateAction: 'Call 911 immediately.',
        kbArticleId: 'community-acquired-pneumonia',
        source
      });
    } else if (vitals.spo2 < 92) {
      vitalAbnormalities.push(`Low oxygen saturation: SpO2 ${vitals.spo2}% (< 92%)`);
      criticalAlerts.push({
        ruleId: 'vital-spo2-low',
        title: `Low Oxygen Saturation (SpO2 ${vitals.spo2}%)`,
        tier: 2,
        reason: 'SpO2 < 92% warrants immediate Emergency Department evaluation.',
        immediateAction: 'Go to the Emergency Department immediately (or call 911 if short of breath).',
        kbArticleId: 'community-acquired-pneumonia',
        source
      });
    }
  }

  if (vitals.sbp !== undefined) {
    if (vitals.sbp <= 90) {
      vitalAbnormalities.push(`Hypotension: SBP ${vitals.sbp} mmHg (<= 90)`);
      criticalAlerts.push({
        ruleId: 'vital-hypotension',
        title: `Dangerously Low Blood Pressure (Systolic ${vitals.sbp} mmHg)`,
        tier: 1,
        reason: 'Systolic blood pressure <= 90 mmHg signals possible shock, sepsis, or internal bleeding.',
        immediateAction: 'Call 911 immediately if dizzy, weak, or unwell; lie flat with legs slightly elevated.',
        kbArticleId: 'sepsis',
        source
      });
    } else if (vitals.sbp >= 180 || (vitals.dbp !== undefined && vitals.dbp >= 120)) {
      const bpStr = `${vitals.sbp}/${vitals.dbp ?? '?'} mmHg`;
      vitalAbnormalities.push(`Severe hypertension: ${bpStr} (>= 180/120)`);
      const hasEndOrgan = hasAny(text, [
        /\b(chest|breath|headache|vision|weak|numb|slurred|confus|back\s+pain|pregnant)\b/i
      ]);
      if (hasEndOrgan || pregnant) {
        criticalAlerts.push({
          ruleId: 'vital-htn-emergency',
          title: `Hypertensive Emergency (${bpStr} with Symptoms / Pregnancy)`,
          tier: 1,
          reason: 'Severe BP >= 180/120 with possible end-organ symptoms or pregnancy.',
          immediateAction: 'Call 911 immediately.',
          kbArticleId: 'hypertensive-crisis',
          source
        });
      } else {
        urgentFlags.push({
          ruleId: 'vital-htn-severe',
          title: `Severely Elevated Blood Pressure (${bpStr})`,
          tier: 3,
          reason: 'BP >= 180/120 without emergency symptoms still needs same-day clinician review.',
          immediateAction:
            'Rest quietly 5 minutes and recheck. If still >= 180/120 without symptoms, contact a clinician today; call 911 if chest pain, dyspnea, headache, or vision/neuro signs develop.',
          kbArticleId: 'hypertensive-crisis',
          source
        });
      }
    }
  }

  if (vitals.hr !== undefined && (ageYears === null || ageYears >= 12)) {
    if (vitals.hr >= 140) {
      vitalAbnormalities.push(`Severe tachycardia: HR ${vitals.hr} bpm (>= 140)`);
      criticalAlerts.push({
        ruleId: 'vital-tachycardia',
        title: `Severely Rapid Heart Rate (${vitals.hr} bpm)`,
        tier: 2,
        reason: 'Sustained adult resting HR >= 140 bpm requires prompt emergency rhythm evaluation.',
        immediateAction: 'Go to the Emergency Department now (call 911 if dizzy, fainting, or chest pain).',
        kbArticleId: 'palpitations-afib',
        source
      });
    } else if (vitals.hr <= 45) {
      vitalAbnormalities.push(`Severe bradycardia: HR ${vitals.hr} bpm (<= 45)`);
      urgentFlags.push({
        ruleId: 'vital-bradycardia',
        title: `Very Slow Heart Rate (${vitals.hr} bpm)`,
        tier: 2,
        reason: 'HR <= 45 bpm can cause inadequate perfusion if symptomatic.',
        immediateAction: 'Seek immediate ED evaluation if dizzy, weak, or fainting (call 911 if collapsing).',
        kbArticleId: 'palpitations-afib',
        source
      });
    }
  }

  if (vitals.rr !== undefined && (ageYears === null || ageYears >= 12)) {
    if (vitals.rr >= 28) {
      vitalAbnormalities.push(`Severe tachypnea: RR ${vitals.rr}/min (>= 28)`);
      criticalAlerts.push({
        ruleId: 'vital-tachypnea',
        title: `Rapid Breathing Rate (${vitals.rr} breaths/min)`,
        tier: 2,
        reason: 'Adult respiratory rate >= 28/min signals significant respiratory distress or sepsis.',
        immediateAction: 'Go to the Emergency Department immediately or call 911 if struggling to breathe.',
        kbArticleId: 'sepsis',
        source
      });
    } else if (vitals.rr >= 22) {
      vitalAbnormalities.push(`Elevated respiratory rate: RR ${vitals.rr}/min (qSOFA threshold >= 22)`);
    }
  }

  if (vitals.tempF !== undefined) {
    if (vitals.tempF >= 104.5) {
      vitalAbnormalities.push(`Hyperpyrexia: ${vitals.tempF}°F (>= 104.5°F)`);
      criticalAlerts.push({
        ruleId: 'vital-hyperpyrexia',
        title: `Dangerously High Temperature (${vitals.tempF}°F)`,
        tier: 2,
        reason: 'Temperature >= 104.5°F warrants urgent emergency evaluation (infection or heat stroke).',
        immediateAction: 'Go to the Emergency Department immediately (call 911 if confused or seizing).',
        kbArticleId: 'fever-evaluation',
        source
      });
    } else if (vitals.tempF <= 95.5) {
      vitalAbnormalities.push(`Hypothermia: ${vitals.tempF}°F (<= 95.5°F)`);
      criticalAlerts.push({
        ruleId: 'vital-hypothermia',
        title: `Abnormally Low Body Temperature (${vitals.tempF}°F)`,
        tier: 2,
        reason: 'Temperature <= 95.5°F can signal hypothermia or severe sepsis.',
        immediateAction: 'Seek immediate Emergency Department care.',
        kbArticleId: 'sepsis',
        source
      });
    }
  }

  // 2. Pattern-based clinical rules
  for (const rule of RED_FLAG_RULES) {
    const reason = rule.match({
      text,
      ageYears,
      pregnant,
      onBloodThinner,
      immunocompromised,
      vitals
    });
    if (reason) {
      const alert: RedFlagAlert = {
        ruleId: rule.id,
        title: rule.title,
        tier: rule.tier,
        reason,
        immediateAction: rule.immediateAction,
        kbArticleId: rule.kbArticleId,
        source
      };
      if (rule.tier <= 2) {
        criticalAlerts.push(alert);
      } else {
        urgentFlags.push(alert);
      }
    }
  }

  const all = [...criticalAlerts, ...urgentFlags];
  let highestTier: 1 | 2 | 3 | null = null;
  for (const a of all) {
    if (highestTier === null || a.tier < highestTier) {
      highestTier = a.tier;
    }
  }

  return {
    highestTier,
    criticalAlerts,
    urgentFlags,
    vitalAbnormalities
  };
}

export function extractProfileRiskFlags(profile: HealthProfile | null): {
  ageYears: number | null;
  pregnant: boolean;
  onBloodThinner: boolean;
  immunocompromised: boolean;
} {
  if (!profile) {
    return { ageYears: null, pregnant: false, onBloodThinner: false, immunocompromised: false };
  }
  const medText = profile.medications.map((m) => m.name.toLowerCase()).join(' ');
  const condText = profile.chronicConditions.join(' ').toLowerCase();

  const onBloodThinner =
    profile.medications.some(
      (m) => m.highRiskFlag === 'anticoagulant' || m.highRiskFlag === 'antiplatelet'
    ) ||
    /\b(warfarin|coumadin|apixaban|eliquis|rivaroxaban|xarelto|dabigatran|pradaxa|clopidogrel|plavix|heparin|lovenox)\b/.test(
      medText
    );

  const immunocompromised =
    profile.medications.some((m) => m.highRiskFlag === 'immunosuppressant') ||
    /\b(chemo|methotrexate|tacrolimus|cyclosporine|mycophenolate|rituximab|prednisone)\b/.test(medText) ||
    /\b(immunocompromised|hiv|cancer|leukemia|lymphoma|transplant|asplenia|no spleen)\b/.test(condText);

  const pregnant =
    profile.pregnancyStatus === 'pregnant' || profile.pregnancyStatus === 'postpartum';

  return {
    ageYears: profile.ageYears,
    pregnant,
    onBloodThinner,
    immunocompromised
  };
}
