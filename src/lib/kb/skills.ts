import type { ClinicalSkill, SkillId } from '../types/medical';

export const CLINICAL_SKILLS: ClinicalSkill[] = [
  {
    id: 'red-flag-abcde-screen',
    title: 'Immediate ABCDE & Life-Threat Red-Flag Screening',
    phase: 'assess',
    standardRef: 'AAACN Telehealth Triage · WHO/ICRC IITT Red Triggers',
    whenToLoad:
      'First turn of any acute complaint, or whenever distress, chest pain, dyspnea, neuro signs, severe pain, or high-risk vital signs appear.',
    summary:
      'Systematically excludes immediate life-threatening Airway, Breathing, Circulation, Disability, and Exposure emergencies before gathering routine background history.',
    checklist: [
      'A — Airway: Screen for drooling, inability to swallow saliva, tongue/throat swelling, stridor, or muffled voice.',
      'B — Breathing: Screen for severe shortness of breath, inability to speak full sentences, bluish lips, or SpO2 < 92%.',
      'C — Circulation: Screen for crushing/radiating chest pain, diaphoresis, fainting (syncope), uncontrolled bleeding, or SBP <= 90 mmHg.',
      'D — Disability (Neuro): Screen BE-FAST (Balance, Eyes, Face, Arm, Speech), confusion, seizure, or thunderclap headache.',
      'E — Exposure / Systemic: Screen for non-blanching purple rash + fever, anaphylaxis, severe trauma, or fever in infant < 3mo / chemotherapy.',
      'Always invoke check_red_flags deterministically alongside profile high-risk flags (e.g., blood thinners + head bump, pregnancy).'
    ],
    keyQuestions: [
      'Are you having any trouble breathing, chest pain/pressure, severe dizziness, or confusion right now?',
      'Are you able to speak in full sentences and swallow comfortably?'
    ],
    pitfallsToAvoid: [
      'Never ask 10 background history questions before checking immediate life threats.',
      'Never reassure away red flags because the patient is young, female, or has an anxiety history.'
    ],
    exitCriteria:
      'Either Tier 1 (Call 911) / Tier 2 (ER Now) escalation is immediately issued, OR relevant acute life threats are explicitly documented negative.'
  },
  {
    id: 'old-carts-assessment',
    title: 'Nursing OLD CARTS Verbal Symptom Assessment',
    phase: 'assess',
    standardRef: 'AAACN Scope & Standards of Telehealth Nursing Practice',
    whenToLoad:
      'After immediate life threats are screened negative and you need structured characterization of the primary symptom.',
    summary:
      'Guides calm, methodical verbal history taking — asking at most 1–2 high-yield questions per turn — including treatments already tried (which OPQRST omits).',
    checklist: [
      'O — Onset: Sudden vs. gradual? Exact time/day it started? What were you doing?',
      'L — Location: Exact site? One-sided vs. both sides? Does it radiate/spread?',
      'D — Duration & Course: Constant or intermittent? Getting better, worse, or "double sickening"?',
      'C — Characteristics: Sharp, dull, squeezing, burning, throbbing, productive vs. dry?',
      'A — Aggravating factors: Worse with deep breath, movement, exertion, meals, or lying flat?',
      'R — Relieving factors: Does rest, position, ice/heat, or food ease it?',
      'T — Treatments already tried: OTC meds, rescue inhalers, home remedies — doses and effect?',
      'S — Severity: 0–10 scale AND functional impact (able to sleep, eat, walk, drink fluids)?'
    ],
    keyQuestions: [
      'When did this start, and has it been getting steadily worse or staying about the same?',
      'Have you tried any medications or home measures yet, and did they help?'
    ],
    pitfallsToAvoid: [
      'Never dump all 8 OLD CARTS questions in a single overwhelming message — limit to 1–2 focused questions per turn.',
      'Update update_triage_chart progressively as fields become known.'
    ],
    exitCriteria:
      'Core OLD CARTS fields and functional impact are recorded in the Live Triage Chart.'
  },
  {
    id: 'sample-and-high-risk',
    title: 'SAMPLE Background & High-Risk Modifier Screening',
    phase: 'assess',
    standardRef: 'AAACN Telehealth Nursing · Special Populations Safety',
    whenToLoad:
      'When patient background, medications, pregnancy, age extremes, or immune status could shift care urgency or OTC safety.',
    summary:
      'Captures critical patient risk modifiers that automatically upgrade triage urgency even when symptoms appear mild.',
    checklist: [
      'Check get_patient_profile first if Profile Context is enabled (avoid re-asking known allergies/meds; confirm accuracy!).',
      'S — Associated Symptoms & Pertinent Negatives.',
      'A — Allergies (especially antibiotics like penicillin, NSAIDs, latex, foods).',
      'M — Medications: Explicitly flag Anticoagulants/Blood Thinners (bleeding/head-bump risk), Immunosuppressants/Chemo (neutropenic fever = ER), ACE Inhibitors (angioedema), Insulin/Sulfonylureas, and NSAIDs.',
      'P — Past Medical History (asthma/COPD, CAD, AFib, diabetes, kidney/liver disease, prior DVT/PE).',
      'L — Last oral intake / Pregnancy or Postpartum status (up to 6–12 weeks postpartum raises preeclampsia & VTE risk!).',
      'E — Events leading up (trauma, travel > 4h, new medications, sick contacts, bites).',
      'Age Extremes: Infant < 3 months with fever >= 100.4°F = ER immediately; Adults >= 65 can have silent sepsis/MI/pneumonia without fever.'
    ],
    keyQuestions: [
      'Do you take any blood thinners, immunosuppressants, or regular medications, or have drug allergies?',
      'Could you be pregnant or within 6 weeks postpartum?'
    ],
    pitfallsToAvoid: [
      'Never suggest NSAIDs (ibuprofen/naproxen) without checking for blood thinners, kidney disease, ulcers, dehydration, or pregnancy.',
      'If Profile Context is OFF (Guest mode), do not assume the stored profile applies — ask directly for the person being triaged.'
    ],
    exitCriteria:
      'High-risk modifiers and SAMPLE background are documented in the Live Triage Chart.'
  },
  {
    id: 'differential-narrowing',
    title: 'Structured Differential Narrowing (Must-Not-Miss vs. Likely)',
    phase: 'determine',
    standardRef: 'Clinical Reasoning & Telehealth Decision Support',
    whenToLoad:
      'Once chief complaint + >= 2 symptom clues are known and you are selecting discriminating questions or listing possibilities.',
    summary:
      'Separates dangerous "Must-Not-Miss" conditions from "Most Likely" benign patterns using local KB monographs and deterministic calculators — without claiming a formal diagnosis.',
    checklist: [
      'Call search_medical_kb + get_kb_article (and search_medlineplus if outside Tier 1 protocols) to anchor reasoning in verified KB content.',
      'Call check_symptom_differential with reported symptoms and pertinent negatives.',
      'Always partition possibilities into (1) Must-Not-Miss Emergencies to rule out vs. (2) Most Likely Patterns.',
      'Run deterministic calculators (run_clinical_calculator) whenever criteria apply (Centor, CRB-65, Wells DVT/PE, PERC, qSOFA, BE-FAST, Vitals, Dehydration).',
      'Ask the single highest-yield discriminating question that separates the top competing causes.'
    ],
    keyQuestions: [
      'Based on your symptoms, checking one key detail helps narrow this down: [targeted KB discriminator].'
    ],
    pitfallsToAvoid: [
      'Guard against anchoring bias and diagnostic overshadowing (e.g., blaming chest tightness on anxiety without ruling out ACS/PE).',
      'NEVER state "You have [condition]" — always say "possibilities to discuss with a clinician."'
    ],
    exitCriteria:
      '2–4 ranked possibilitiesToDiscuss (with KB article links and explicit Must-Not-Miss checks) are logged on the Triage Chart.'
  },
  {
    id: 'top-down-disposition',
    title: 'AAACN Top-Down "Rule Out Worst-Case First" Disposition Ladder',
    phase: 'plan',
    standardRef: 'AAACN Telehealth Nursing Disposition Standards',
    whenToLoad:
      'When determining recommended care urgency and timeframe after completing red-flag screening and focused history.',
    summary:
      'Evaluates care tiers strictly from most urgent downward, stopping at the highest tier triggered to prevent dangerous under-triage.',
    checklist: [
      'Tier 1 — Call 911 / EMS Immediately: Active ABC/hemodynamic instability, imminent collapse, or toxic-scene emergency requiring paramedics en route — e.g., ACS/heart attack, thoracic aortic dissection (do NOT give aspirin), active ongoing stroke (BE-FAST positive right now), anaphylaxis/airway compromise, severe hypoxia (SpO2 < 90%) or inability to speak, shock (SBP <= 90), ruptured ectopic with orthostasis/tachycardia, DKA with persistent vomiting/tachypnea, serotonin syndrome with autonomic instability/hyperthermia/clonus, uncontrolled bleeding, or carbon monoxide poisoning (evacuate to fresh air + call 911). Explicitly advise NOT to drive themselves.',
      'Tier 2 — Emergency Department Now (Safe Driver / Rideshare; Call 911 ONLY if deteriorating): Time-critical emergency diagnostics, stat imaging, IV therapy, or surgical/specialist care needed NOW in an alert, hemodynamically stable patient — e.g., suspected DVT (stat Doppler), acute appendicitis, acute cholecystitis, alert/normotensive obstructed kidney stone with fever, Giant Cell Arteritis with resolved transient visual blur (stat ESR/CRP + high-dose steroids), testicular torsion (6h salvage), acute angle-closure glaucoma, hemodynamically stable Stevens-Johnson Syndrome / TEN, early stable Guillain-Barré without severe dyspnea, cauda equina syndrome, febrile infant < 3mo, anticoagulated minor head bump (head CT), or alert older adult with pneumonia (CRB-65 >= 2 / SpO2 90–91%).',
      'Tier 3 — Urgent Care / Same-Day Evaluation (4–24 hrs): Needs prompt in-person exam, swab/X-ray, or time-sensitive oral/topical meds — e.g., Centor >= 3 strep swab, shingles <= 72h antiviral window, uncomplicated UTI/cystitis, otitis externa, early localized Lyme / erythema migrans (no CNS/carditis flags), uncomplicated cellulitis, high-risk flu/COVID antiviral window, Ottawa-positive sprain.',
      'Tier 4 — Primary Care / Routine Visit (24–72 hrs): Stable non-emergent issue needing outpatient workup — e.g., typical GERD, classic brief BPPV (central signs negative), Polymyalgia Rheumatica (GCA red flags explicitly negative), persistent cough/fatigue, recurring stable headaches.',
      'Tier 5 — Supportive Home Care & Monitoring: Low-acuity self-limited illness ONLY after Tiers 1–4 are explicitly ruled out — e.g., uncomplicated common cold/viral URI, seasonal allergic rhinitis, classic tension headache, mild gastroenteritis tolerating fluids, Ottawa-negative ankle sprain, painless Subconjunctival Hemorrhage with normal vision/BP and no trauma/anticoagulants.',
      'Upgrade disposition by >= 1 tier if the patient lives alone without support, has uncontrolled pain, cannot drink fluids, or has high-risk modifiers — but avoid reflexively assigning Tier 1 EMS to stable Tier 2 ED conditions or Tier 2 ED to classic benign mimics.'
    ],
    keyQuestions: [
      'Do you have safe transportation or someone with you who can help you get evaluated?'
    ],
    pitfallsToAvoid: [
      'Never use ED-only ESI resource-counting logic remotely — always use telehealth time-and-setting tiers.',
      'Never downgrade a Tier 1/2 presentation to Urgent Care if CT/MRI/ultrasound/cardiac cath is required.'
    ],
    exitCriteria:
      'Exact dispositionTier (1–5) and clear dispositionSummary saved via update_triage_chart.'
  },
  {
    id: 'teach-back-safety-netting',
    title: 'Closed-Loop Teach-Back & Return Precautions (Safety Netting)',
    phase: 'evaluate',
    standardRef: 'AAACN Evaluation Standard · AHRQ Health Literacy Universal Precautions',
    whenToLoad:
      'Whenever delivering final triage recommendations, urgent-care timelines, or home self-care instructions.',
    summary:
      'Ensures the user leaves with unmistakable worsening-symptom escalation rules ("return precautions"), verifies practical barriers, and confirms understanding.',
    checklist: [
      'Provide 3–5 concrete, symptom-specific Return Precautions ("Stop waiting and go to the ER or call 911 immediately if...").',
      'State clear time-based re-evaluation triggers (e.g., "If fever persists past 48–72 hours or worsens after improving, get checked promptly").',
      'Check practical barriers & safe transport (especially for Tier 1–3 dispositions).',
      'Close with a warm Teach-Back check ("Does that timeline and what warning signs to watch for make sense, or would you like me to clarify anything?").',
      'Remind the user they can click Copy or Print SBAR Handoff in the Triage Chart to share with a clinician.'
    ],
    keyQuestions: [
      'Do those warning signs and next steps make sense, and do you have a safe way to get care if things worsen?'
    ],
    pitfallsToAvoid: [
      'Never end home-care advice with vague phrasing like "call a doctor if it gets worse" — name the EXACT warning signs.'
    ],
    exitCriteria:
      'Specific returnPrecautions array saved in Triage Chart and teach-back check delivered.'
  },
  {
    id: 'sbar-clinical-handoff',
    title: 'AHRQ TeamSTEPPS SBAR Clinician Handoff Preparation',
    phase: 'implement',
    standardRef: 'AHRQ TeamSTEPPS · AAACN Documentation Standard',
    whenToLoad:
      'Near the end of a triage session or whenever the user wants to prepare notes for a nurse line, urgent care, ER, or primary care appointment.',
    summary:
      'Organizes patient-reported facts into concise Situation, Background, Assessment (objective patterns — no diagnosis), and Recommendation/Questions for Clinician.',
    checklist: [
      'S — Situation: Age/context, primary symptom, exact onset/duration, and current severity.',
      'B — Background: Relevant allergies, current medications (flagging blood thinners/immunosuppressants), chronic conditions, and treatments already tried.',
      'A — Assessment (Symptom Pattern): Key OLD CARTS details, vitals logged, pertinent negatives screened, and any deterministic clinical scores (e.g., Centor 4/5). Frame strictly as objective patterns, NOT a diagnosis.',
      'R — Recommendation / Questions for Visit: Suggested urgency tier plus 2–3 high-yield questions the user can ask their clinician.'
    ],
    keyQuestions: [
      'Would you like me to finalize your SBAR visit-prep summary so you can copy or print it for your clinician?'
    ],
    pitfallsToAvoid: [
      'Keep SBAR crisp and scannable (clinicians read it in 20 seconds).',
      'Never present SBAR as a verified clinician note — clearly preserve patient-reported framing.'
    ],
    exitCriteria:
      'sbarNotes ({ situation, background, assessment, recommendation }) populated via update_triage_chart.'
  },
  {
    id: 'symptom-pathways',
    title: 'High-Risk Chief Complaint Telehealth Pathways',
    phase: 'assess',
    standardRef: 'AAACN Symptom-Based Triage Principles · Public Clinical Guidelines',
    whenToLoad:
      'Whenever the chief complaint is Chest Pain, Shortness of Breath, Headache, Abdominal Pain, Fever, Neurologic Deficit/Dizziness, Acute Rash, or Panic/Anxiety.',
    summary:
      'Maps the 8 highest-risk chief complaints directly to their mandatory must-not-miss KB protocols and deterministic calculators.',
    checklist: [
      'Chest Pain -> Screen Thoracic Aortic Dissection (abrupt ripping/tearing chest-to-back pain or inter-arm BP gap -> Tier 1 Call 911, DO NOT give aspirin!) + ACS ([[kb:acute-coronary-syndrome]]) + PE ([[kb:pulmonary-embolism]]) FIRST; distinguish from post-prandial/antacid-relieved GERD ([[kb:gerd-peptic-ulcer]]).',
      'Shortness of Breath -> Screen airway/anaphylaxis, asthma rescue response, PE (wells_pe/perc), pneumonia (crb65), ACS; check SpO2 (<90% Tier 1; 90–91% alert/stable Tier 2 ER Now) & full-sentence speech.',
      'Headache & Rheumatologic -> Screen Carbon Monoxide (indoor fuel heater + simultaneous household/pet headache/nausea -> EVACUATE to fresh air + Tier 1 911), SNOOP10 ([[kb:secondary-thunderclap-headache]]), Giant Cell Arteritis (age >50 + temporal headache + jaw claudication/scalp tenderness/vision blur -> Tier 2 ER Now to prevent blindness) vs. Polymyalgia Rheumatica without GCA flags (bilateral shoulder/hip morning stiffness -> Tier 4 PCP).',
      'Eye Symptoms -> Screen Acute Angle-Closure Glaucoma (pain + halos + nausea/blur -> Tier 2 ER) & eye/nose-tip shingles vs. painless bright-red Subconjunctival Hemorrhage with normal vision/BP & no trauma/blood thinners (benign mimic -> Tier 5 Home Care).',
      'Abdominal & Scrotal/Pelvic Pain -> Check pregnancy/ectopic FIRST if applicable ([[kb:acute-abdomen-ectopic]]; missed/late period + unilateral pelvic pain + spotting/shoulder-tip pain = Tier 1), acute testicular torsion (abrupt severe unilateral testicular pain + nausea/vomiting = Tier 2 ER Now within 6h), RLQ appendicitis (Tier 2), febrile RUQ cholecystitis (Tier 2), flank+fever obstructed kidney stone (Tier 2).',
      'Fever & Systemic -> Check age < 3 months (ER!) & chemotherapy/immunocompromise (ER!) FIRST ([[kb:fever-evaluation]]), then meningitis, sepsis (qsofa), Kawasaki disease (>=5d pediatric fever + strawberry tongue/red eyes/rash/swollen palms -> Tier 2), Serotonin Syndrome (SSRI + linezolid/MAOI/tramadol/DXM + clonus/rigidity/hyperthermia -> Tier 1).',
      'Dizziness & Neurologic Weakness -> Run befast; screen central "Deadly Ds" & Guillain-Barré Syndrome (post-infection ascending bilateral leg tingling/weakness -> Tier 2 ER Now, monitor breathing) & Cauda Equina (saddle numbness/urinary retention/foot drop -> Tier 2 ER Now) before benign brief positional BPPV ([[kb:vertigo-bppv]] -> Tier 4).',
      'Acute Rash / Drug Reaction / Bites -> Screen airway/anaphylaxis + petechiae+fever + Stevens-Johnson Syndrome / TEN (new drug + fever + painful mucosal mouth/eye blisters or peeling skin -> Tier 2 ER Now) + shingles <=72h (Tier 3) + Early Lyme / Erythema Migrans (post-tick expanding bullseye rash without CNS/carditis flags -> Tier 3 Urgent/Clinic for antibiotics).',
      'Anxiety / Panic -> Screen 988 safety + exclude first-time chest pain/PE/SVT before self-calming guidance ([[kb:panic-attack-anxiety]]).'
    ],
    keyQuestions: [
      'Follow the targeted pathway discriminators before moving to lower-priority background questions.'
    ],
    pitfallsToAvoid: [
      'Never skip pregnancy screening in abdominal/pelvic pain or headache/BP triage when applicable.',
      'Never skip PE screening on unilateral calf swelling or "anxiety-like" dyspnea.'
    ],
    exitCriteria:
      'Pathway-specific must-not-miss articles consulted and applicable calculators executed.'
  },
  {
    id: 'pediatric-and-ob-triage',
    title: 'Pediatric, Pregnancy & Postpartum High-Risk Triage',
    phase: 'assess',
    standardRef: 'AAP Pediatric Triage · ACOG / CDC Hear Her Maternal Safety',
    whenToLoad:
      'Whenever triaging an infant/child (< 18 yrs) OR anyone who could be pregnant or within 12 weeks postpartum.',
    summary:
      'Applies strict age-band pediatric vital/airway rules and lower obstetric/postpartum emergency thresholds that differ sharply from standard adult triage.',
    checklist: [
      'Infants < 3 months (< 90 days): ANY fever >= 100.4°F (38°C) or hypothermia <= 96.8°F = immediate Tier 2 ED sepsis workup — NO home waiting.',
      'Pediatric Airway & Breathing: Run peds_vitals_fever; distinguish croup stridor AT REST (Tier 1/2) vs. quiet resting barking cough, and infant RSV apnea/grunting/retractions (Tier 1/2).',
      'Pediatric Persistent Fever & Rashes: >= 5 days high fever + red non-pus eyes / strawberry tongue / swollen hands-feet / rash = Kawasaki Disease ([[kb:kawasaki-disease-misc]], Tier 2 ED); non-blanching petechiae (glass test) = Tier 1/2.',
      'Early Pregnancy: Missed/late period + unilateral pelvic pain, spotting, shoulder-tip pain, or dizziness = Ectopic Pregnancy ([[kb:acute-abdomen-ectopic]], Tier 1/2).',
      'Late Pregnancy & Postpartum (up to 6–12 weeks AFTER delivery!): BP >= 160/110 (even without symptoms) OR BP >= 140/90 with headache, vision flashes/blur, RUQ/epigastric pain, or dyspnea = Preeclampsia emergency ([[kb:preeclampsia-postpartum-red-flags]], Tier 1/2); postpartum period also carries 5–20x PE/DVT risk.',
      'Pediatric Medication Cautions: Never advise aspirin in children/teens (Reye syndrome), honey < 1 yr (botulism), or OTC cough/cold syrups < 4 yrs; never advise NSAIDs in pregnancy.'
    ],
    keyQuestions: [
      'For infants/children: How old in weeks/months, how many wet diapers in 24h, and are ribs pulling in or noisy breathing audible while calm?',
      'For pregnancy/postpartum: How many weeks pregnant or weeks postpartum, and what is your current blood pressure?'
    ],
    pitfallsToAvoid: [
      'Never use adult hypertension thresholds (180/120) in pregnancy/postpartum — obstetric danger starts at 140/90 with symptoms or 160/110!',
      'Never dismiss "heartburn" (epigastric/RUQ pain) in late pregnancy or postpartum without ruling out preeclampsia/HELLP.'
    ],
    exitCriteria:
      'Age-band pediatric or obstetric/postpartum red flags explicitly screened and documented.'
  },
  {
    id: 'medication-and-toxidrome-screen',
    title: 'Medication Interaction, Boxed Warning & Toxidrome Screening',
    phase: 'determine',
    standardRef: 'FDA SPL / DailyMed Safety · Clinical Toxicology Triage Standards',
    whenToLoad:
      'Whenever symptoms follow starting/combining medications, an attached med list/pill bottle/lab report is shared, or toxic/environmental exposure is suspected.',
    summary:
      'Pairs Tier 3 FDA Drug Labeling lookup (lookup_medication_safety) with rapid recognition of high-mortality drug reactions and environmental toxidromes.',
    checklist: [
      'Always call lookup_medication_safety for high-risk drugs disclosed in chat, Health Profile, or pasted/PDF discharge medication lists (anticoagulants, SSRIs/linezolid/tramadol, lamotrigine/sulfa/allopurinol, nitrates + PDE-5 inhibitors, NSAIDs, insulin/SGLT2i, immunosuppressants).',
      'Serotonin Syndrome / NMS ([[kb:serotonin-syndrome-nms]]): SSRI/SNRI + linezolid/MAOI/tramadol/DXM with agitation, sweating, fever, rigidity, or ankle clonus -> Tier 1 911/ED.',
      'Stevens-Johnson Syndrome / TEN ([[kb:stevens-johnson-syndrome-ten]]): New drug (1–4 wks, e.g., lamotrigine/Bactrim/allopurinol/carbamazepine) + fever + painful dusky rash + mouth/lip/eye sores or peeling skin -> Tier 2 ED Now.',
      'Dangerous Combinations: Nitroglycerin + sildenafil/tadalafil (fatal hypotension -> Tier 1); Anticoagulant (Eliquis/Xarelto/warfarin) + NSAID/head bump/GI bleed -> Tier 2 ED; ACEi + lip/tongue swelling (angioedema -> Tier 1); SGLT2i + vomiting/malaise (euglycemic DKA even with normal glucose!).',
      'Environmental Toxicology: Indoor fuel heater/generator + simultaneous household/pet headache/nausea = Carbon Monoxide ([[kb:carbon-monoxide-inhalational]] -> EVACUATE TO FRESH AIR + 911; standard SpO2 oximeters read falsely normal!).',
      'Never advise stopping prescribed medications abruptly on your own — advise contacting the prescribing clinician/pharmacist or going to the ED if severe.'
    ],
    keyQuestions: [
      'What prescription medications, over-the-counter drugs (including cough syrups/NSAIDs), or herbal supplements were started or changed in the past 4 weeks?'
    ],
    pitfallsToAvoid: [
      'Never miss linezolid’s MAOI interaction with SSRIs or euglycemic DKA on SGLT2 inhibitors (empagliflozin/dapagliflozin).',
      'Always include Poison Control (1-800-222-1222 in the U.S.) alongside 911/ED guidance for toxic exposures.'
    ],
    exitCriteria:
      'Relevant FDA boxed warnings and major drug interactions verified via lookup_medication_safety and cited with [[drug:id]].'
  }
];

export const SKILL_MAP: Map<SkillId, ClinicalSkill> = new Map(
  CLINICAL_SKILLS.map((s) => [s.id, s])
);

export function getSkillById(id: string): ClinicalSkill | undefined {
  return SKILL_MAP.get(id as SkillId);
}

export function getCompactSkillDirectory(): string {
  return CLINICAL_SKILLS.map(
    (s) => `- ${s.id} [${s.phase.toUpperCase()}]: ${s.whenToLoad}`
  ).join('\n');
}
