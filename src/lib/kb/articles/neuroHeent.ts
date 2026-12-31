import type { MedicalArticle } from '../../types/medical';

export const neuroHeentArticles: MedicalArticle[] = [
  {
    id: 'tension-headache',
    title: 'Tension-Type Headache',
    category: 'neuro_heent',
    acuityRange: 'Tier 5 Home Care (Tier 4 PCP if >= 2x/wk or new after age 50)',
    defaultMaxTier: 5,
    icd10Hint: 'G44.2',
    aliases: ['tension headache', 'stress headache', 'band-like headache', 'mild headache'],
    summary:
      'Tension-type headache is the most common primary headache, presenting as mild-to-moderate dull, pressing, or tightening pain on both sides of the head (often like a tight band), without vomiting, severe light/sound sensitivity, or neurologic deficits. Always screen SNOOP10 red flags before assuming a benign primary headache.',
    primarySymptoms: ['bilateral dull headache', 'band-like head pressure', 'mild to moderate head pain', 'neck or shoulder tension'],
    associatedSymptoms: ['scalp tenderness', 'eye strain', 'fatigue'],
    redFlags: [
      'Sudden explosive "thunderclap" headache peaking within seconds to 1 minute (Call 911)',
      'Headache with fever, stiff neck, confusion, or purple rash (possible meningitis)',
      'Headache with vision loss, weakness, numbness, slurred speech, or seizure',
      'New headache after head trauma (especially on blood thinners), in pregnancy/postpartum, age > 50, or with cancer/immunosuppression'
    ],
    historyQuestions: [
      'Red-Flag Screen: Did the headache come on gradually or suddenly like a thunderclap? Any fever, stiff neck, vision change, weakness, or recent head bump?',
      'Character & Triggers: Is it a dull pressure on both sides without nausea/vomiting, and have you had similar headaches before?',
      'Medication Overuse: How many days per week do you take OTC pain relievers? (> 10–15 days/month can cause rebound headaches)'
    ],
    differentialDiagnoses: [
      { articleId: 'secondary-thunderclap-headache', label: 'Secondary / Thunderclap Headache', distinguishingClue: 'Abrupt onset, fever, neuro deficits, trauma, age > 50, or pregnancy — MUST rule out first.', mustNotMiss: true },
      { articleId: 'migraine', label: 'Migraine', distinguishingClue: 'Moderate-to-severe throbbing (often one-sided) with nausea, photophobia, phonophobia, or aura.', mustNotMiss: false },
      { articleId: 'acute-rhinosinusitis', label: 'Acute Sinusitis', distinguishingClue: 'Facial pressure/fullness worse leaning forward with purulent nasal discharge.', mustNotMiss: false },
      { articleId: 'hypertensive-crisis', label: 'Severe Hypertension', distinguishingClue: 'Markedly elevated BP >= 180/120 or pregnancy BP >= 140/90.', mustNotMiss: true }
    ],
    riskFactors: ['Psychological stress', 'Poor sleep or skipped meals', 'Dehydration', 'Prolonged screen posture / neck strain', 'Frequent pain-reliever overuse'],
    diagnosticWorkup: ['Clinical history and normal neurologic status; neuroimaging is NOT needed for classic stable tension headaches without red flags'],
    causes: [
      'Episodic tension-type headaches are linked to heightened sensitivity of pericranial (scalp, jaw, and neck) myofascial pain receptors, while chronic tension headaches involve central nervous system pain sensitization.',
      'Frequent behavioral and physical triggers include psychological stress, sleep deprivation, skipped meals, dehydration, eye strain, jaw clenching (bruxism), and prolonged forward-head screen posture.',
      'Taking OTC pain relievers or caffeine-containing headache remedies too frequently (> 10–15 days per month) can paradoxically cause medication-overuse ("rebound") headaches.'
    ],
    atypicalPresentations: [
      'In adults over age 50, a new-onset dull bilateral or temporal headache should never be assumed to be a benign tension headache until secondary causes like giant cell arteritis or mass lesions are considered.',
      'Children and adolescents with tension headaches often report concurrent abdominal discomfort, fatigue, or school-stress exacerbation and may overlap with pediatric migraine features.',
      'During pregnancy and the postpartum period, new persistent headaches require blood pressure evaluation to exclude preeclampsia rather than defaulting to stress-related tension headache.'
    ],
    clinicalTreatments: [
      'For infrequent episodic attacks, clinicians commonly discuss simple OTC analgesics (acetaminophen, ibuprofen, or naproxen) taken sparingly and early, while counseling strictly against frequent combination caffeine/butalbital/opioid products.',
      'For frequent or chronic tension-type headaches (>= 15 days/month), physicians often discuss daily preventive options such as low-dose tricyclic antidepressants (e.g., amitriptyline) or selected SNRIs.',
      'Evidence-based non-pharmacologic therapies frequently recommended include physical therapy for cervical posture/trigger points, cognitive behavioral therapy (CBT), EMG biofeedback, and stress-reduction training.'
    ],
    complicationsAndOutlook: [
      'Episodic tension headaches are benign, self-limited (typically lasting 30 minutes to several hours), and carry no risk of permanent neurologic injury.',
      'The principal long-term complications are transformation into chronic daily tension headache, medication-overuse headache from frequent analgesic use, and impaired sleep, mood, or work productivity.'
    ],
    prevention: [
      'Maintain consistent sleep schedules, regular balanced meals, adequate daily hydration, and regular aerobic exercise to lower baseline headache frequency.',
      'Optimize workstation ergonomics, take regular screen/posture breaks, perform gentle neck/shoulder stretching, and address teeth grinding or uncorrected vision strain.',
      'Track headache days and limit acute pain-reliever use to fewer than 2–3 days per week to prevent medication-overuse rebound headaches.'
    ],
    medlinePlusId: 'mp-headache',
    selfCareAndManagement: [
      'Hydrate with water, rest in a comfortable setting, apply a warm compress to tight neck/shoulder muscles or cool pack to forehead, and take screen breaks.',
      'Occasional OTC acetaminophen or ibuprofen if medically safe for you (limit to <= 2–3 days/week to avoid medication-overuse headaches).'
    ],
    contraindicationsAndCautions: [
      'Avoid daily OTC analgesic/caffeine combinations (can trigger chronic rebound headaches).',
      'Always check contraindications before NSAIDs (blood thinners, kidney disease, ulcers, pregnancy).'
    ],
    whenToSeekCare: {
      emergency911: ['Sudden thunderclap onset, stroke signs, confusion, seizure, or fever + stiff neck'],
      emergencyDeptNow: ['Headache after head injury (especially on blood thinners), pregnancy/postpartum severe headache, or sudden vision loss'],
      urgentSameDay: ['Severe uncharacteristic headache not responding to rest/OTC measures'],
      routinePrimaryCare: ['Headaches occurring >= 2 times/week, progressively worsening over weeks, or new onset after age 50'],
      homeSelfCare: ['Familiar mild-to-moderate bilateral band-like tension headache with normal neurology/vision and ZERO SNOOP10 red flags — manage safely at home with hydration, rest, warm/cool compress, and occasional OTC pain relief if medically safe']
    },
    clinicalPearls: [
      'Always verify whether the current headache feels IDENTICAL to prior typical tension headaches — a "new or different" headache pattern warrants closer screening.'
    ],
    calculators: ['befast', 'vitals_check'],
    references: ['International Classification of Headache Disorders (ICHD-3)', 'AAN Headache Evaluation Guidance', 'NIH MedlinePlus: Tension Headache'],
    relatedIds: ['migraine', 'secondary-thunderclap-headache', 'acute-rhinosinusitis', 'otc-analgesics-safety', 'hypertensive-crisis']
  },
  {
    id: 'migraine',
    title: 'Migraine Headache',
    category: 'neuro_heent',
    acuityRange: 'Tier 3–5 (Rule Out Stroke / Secondary Causes)',
    defaultMaxTier: 4,
    icd10Hint: 'G43',
    aliases: ['migraine', 'throbbing headache', 'headache with aura', 'sick headache'],
    summary:
      'Migraine is a recurrent neurologic headache disorder causing moderate-to-severe throbbing or pulsating pain (often one-sided, though can be bilateral) lasting 4–72 hours, typically accompanied by nausea/vomiting and sensitivity to light (photophobia) and sound (phonophobia). About 25–30% experience reversible visual or sensory aura over 5–60 minutes.',
    primarySymptoms: ['throbbing headache', 'nausea', 'light sensitivity', 'sound sensitivity', 'one-sided head pain'],
    associatedSymptoms: ['visual aura (zigzags or shimmering spots)', 'vomiting', 'worsening with routine physical activity', 'neck stiffness (mild)'],
    redFlags: [
      'Sudden explosive thunderclap onset (peaks in < 1 minute — NOT typical gradual migraine)',
      'First-ever neurologic deficit (weakness, slurred speech, facial droop, sudden vision loss) — NEVER assume "migraine aura" without prior identical confirmed episodes (Call 911)',
      'High fever, true rigid neck, confusion, head trauma, or pregnancy/postpartum headache with high BP',
      'Intractable vomiting causing dehydration or continuous severe migraine > 72 hours (status migrainosus)'
    ],
    historyQuestions: [
      'Pattern Match: Have you been formally diagnosed with migraines before, and does this episode feel identical to your usual migraines?',
      'Aura vs Stroke: If you have visual/sensory changes, did they spread gradually over 5–20 minutes like prior auras, or hit abruptly with weakness/speech trouble?',
      'Treatments & Hydration: What acute meds (OTC or prescribed triptan/gepant) have you already tried, and can you keep fluids down?'
    ],
    differentialDiagnoses: [
      { articleId: 'secondary-thunderclap-headache', label: 'Subarachnoid Hemorrhage / Secondary Headache', distinguishingClue: 'Abrupt maximal onset, fever, papilledema, or new pattern after age 50.', mustNotMiss: true },
      { articleId: 'stroke-tia', label: 'Acute Stroke / TIA', distinguishingClue: 'Sudden focal weakness, dysarthria, or abrupt negative visual loss (dark curtain) rather than gradual shimmering aura.', mustNotMiss: true },
      { articleId: 'bacterial-meningitis', label: 'Meningitis', distinguishingClue: 'High fever, marked nuchal rigidity, and altered mentation.', mustNotMiss: true },
      { articleId: 'tension-headache', label: 'Tension-Type Headache', distinguishingClue: 'Milder dull bilateral band pain without nausea or severe photophobia.', mustNotMiss: false }
    ],
    riskFactors: ['Family history of migraine', 'Hormonal fluctuations', 'Sleep disruption, skipped meals, or dehydration', 'Stress letdown, weather changes, alcohol/caffeine shifts'],
    diagnosticWorkup: ['Clinical criteria (ICHD-3) when pattern is classic and stable', 'Neuroimaging only if red flags, atypical aura, or first-time severe presentation'],
    causes: [
      'Migraine is a genetically influenced neurovascular brain disorder involving activation of the trigeminovascular pain pathway and release of inflammatory neuropeptides — notably calcitonin gene-related peptide (CGRP) — causing meningeal sensitization and throbbing head pain.',
      'Migraine aura results from cortical spreading depression, a slow electrical wave moving across the cerebral cortex that temporarily produces shimmering visual zigzags, blind spots, or tingling over 5–60 minutes.',
      'Common triggers lower the attack threshold rather than directly causing the disease — including hormonal estrogen shifts (menstruation), sleep irregularity, dehydration, fasting, stress letdown, barometric weather changes, bright glare, alcohol (especially red wine), and caffeine withdrawal.'
    ],
    atypicalPresentations: [
      'Children and adolescents often experience shorter (1–4 hour) bilateral headaches with prominent nausea, vomiting, or migraine variants such as abdominal migraine or cyclic vomiting.',
      'Older adults can develop "acephalgic migraine" (visual aura without subsequent headache), which requires careful evaluation to rule out transient ischemic attack (TIA) or stroke.',
      'Hormonal transitions strongly alter migraine behavior: attacks often cluster around menses, frequently improve during the second and third trimesters of pregnancy (while new severe headaches in late pregnancy require preeclampsia screening), and can fluctuate during perimenopause.'
    ],
    clinicalTreatments: [
      'Acute prescription treatments clinicians commonly discuss include triptans (e.g., sumatriptan, rizatriptan — avoided in uncontrolled hypertension or coronary/cerebrovascular disease), CGRP receptor antagonists ("gepants"), or ditans, often paired with prescription antiemetics.',
      'For severe refractory attacks or status migrainosus in urgent care or the ED, hospital rescue protocols typically use IV fluids, IV antiemetics/dopamine antagonists (such as metoclopramide or prochlorperazine), IV ketorolac, magnesium sulfate, or corticosteroids to break the cycle.',
      'Preventive therapy is generally offered for patients with >= 4–6 migraine days/month or significant disability, spanning oral options (beta-blockers, topiramate, amitriptyline, candesartan), targeted CGRP monoclonal antibodies or daily gepants, and onabotulinumtoxinA (Botox) injections for chronic migraine.',
      'Clinicians also discuss evidence-based adjuncts such as magnesium, riboflavin (vitamin B2), CoQ10, neuromodulation devices, and behavioral biofeedback.'
    ],
    complicationsAndOutlook: [
      'Individual migraine attacks typically resolve within 4–72 hours (often followed by a brief fatigued "postdrome"), and most people achieve strong symptom control with modern acute and preventive therapies.',
      'Poorly controlled episodic migraine can progress into chronic migraine (>= 15 headache days/month), status migrainosus (> 72 hours of debilitating pain), or medication-overuse headache.',
      'Migraine with aura carries a modestly elevated baseline risk of ischemic stroke — a risk substantially magnified by smoking or estrogen-containing hormonal contraceptives.'
    ],
    prevention: [
      'Practice consistent daily "SEEDS" habits: regular Sleep times, routine aerobic Exercise, balanced Eating without skipping meals, a headache Diary to identify personal triggers, and daily Stress management.',
      'Avoid smoking and review hormonal contraception choices with a clinician if you experience migraine with aura.',
      'Limit acute analgesics or triptans to <= 2 days/week (roughly <= 9–10 days/month) and consult a clinician early for preventive therapy if attack frequency is climbing.'
    ],
    medlinePlusId: 'mp-migraine',
    selfCareAndManagement: [
      'Rest in a dark, quiet room with a cool compress on the forehead/neck and sip water or electrolytes.',
      'Take your clinician-prescribed acute migraine medication early if you have one, or safe OTC analgesics early in the attack (avoiding overuse > 2–3 days/week).',
      'Keep a brief trigger & attack frequency log to share with your primary care clinician or neurologist.'
    ],
    contraindicationsAndCautions: [
      'People with migraine WITH aura generally should avoid estrogen-containing contraceptives due to elevated ischemic stroke risk — discuss with your clinician.',
      'Avoid frequent opioid or butalbital use (causes severe medication-overuse headache).'
    ],
    whenToSeekCare: {
      emergency911: ['Sudden thunderclap pain, new focal weakness/numbness, slurred speech, confusion, or fever + stiff neck'],
      emergencyDeptNow: ['Status migrainosus (> 72h severe pain), uncontrollable vomiting/dehydration, or new severe headache in pregnancy/postpartum'],
      urgentSameDay: ['Severe unremitting known migraine not relieved by home meds needing IV/IM rescue care'],
      routinePrimaryCare: ['First suspected migraine diagnosis, >= 4 migraine days/month (preventive options), or changing pattern']
    },
    clinicalPearls: [
      'Migraine aura develops GRADUALLY over 5–20 minutes and features positive visual phenomena (zigzags/shimmers); stroke deficits appear INSTANTLY.',
      'Severe nausea/photophobia + disability strongly point to migraine even when pain is felt over the "sinuses" (most self-diagnosed "sinus headaches" are actually migraines).'
    ],
    calculators: ['befast', 'vitals_check'],
    references: ['American Headache Society Consensus Statement', 'ICHD-3 Migraine Criteria', 'NIH MedlinePlus: Migraine'],
    relatedIds: ['tension-headache', 'secondary-thunderclap-headache', 'stroke-tia', 'acute-rhinosinusitis', 'otc-analgesics-safety']
  },
  {
    id: 'secondary-thunderclap-headache',
    title: 'Secondary & Thunderclap Headache Red Flags (SNOOP10)',
    category: 'neuro_heent',
    acuityRange: 'Tier 1–2 (911 / ER Now)',
    defaultMaxTier: 1,
    icd10Hint: 'R51 / I60',
    aliases: ['thunderclap headache', 'worst headache of my life', 'brain bleed', 'subarachnoid hemorrhage', 'temporal arteritis', 'head injury headache'],
    summary:
      'Secondary headaches stem from an underlying structural, vascular, infectious, or metabolic emergency — including subarachnoid hemorrhage (aneurysm rupture), intracranial bleed after head trauma (especially on blood thinners), meningitis, venous sinus thrombosis, preeclampsia, carbon monoxide poisoning, or giant cell arteritis (age > 50). The SNOOP10 red-flag framework ensures life-threatening causes are never dismissed.',
    primarySymptoms: ['thunderclap headache', 'worst headache of life', 'sudden severe headache', 'headache with fever or stiff neck', 'headache after head injury'],
    associatedSymptoms: ['vomiting', 'vision loss or double vision', 'confusion', 'jaw pain while chewing', 'scalp tenderness', 'seizure'],
    redFlags: [
      'Thunderclap onset: reaches severe/maximal intensity within seconds to 1 minute (Call 911 — subarachnoid hemorrhage until proven otherwise)',
      'Headache after head trauma — ESPECIALLY in anyone taking anticoagulants/blood thinners or antiplatelets (subdural/intracranial hemorrhage risk)',
      'Headache with fever, stiff neck, confusion, focal neuro deficit, or seizure',
      'New severe headache in pregnancy (>= 20 weeks) or up to 6 weeks postpartum (preeclampsia / cerebral venous thrombosis)',
      'New headache at age > 50 with temple tenderness, jaw pain while chewing, or visual blurring (giant cell arteritis — threatens permanent blindness)',
      'Multiple household members with simultaneous headache/nausea/dizziness (carbon monoxide poisoning — evacuate immediately!)'
    ],
    historyQuestions: [
      'Speed to Peak: Did the pain hit maximum intensity suddenly within seconds ("like being hit on the head")?',
      'SNOOP10 High-Risk Check: Any fever/stiff neck, vision/speech/strength changes, recent head injury, blood thinner use, pregnancy/postpartum, cancer/immunosuppression, or age > 50?',
      'Environment: Does anyone else in your home or building have a headache or dizziness right now (carbon monoxide check)?'
    ],
    differentialDiagnoses: [
      { articleId: 'stroke-tia', label: 'Hemorrhagic / Ischemic Stroke', distinguishingClue: 'Focal neurologic signs (BE-FAST) alongside acute severe headache.', mustNotMiss: true },
      { articleId: 'bacterial-meningitis', label: 'Bacterial Meningitis', distinguishingClue: 'Fever, nuchal rigidity, photophobia, or petechial rash.', mustNotMiss: true },
      { articleId: 'hypertensive-crisis', label: 'Hypertensive Emergency / Preeclampsia', distinguishingClue: 'BP >= 180/120 or pregnancy BP >= 140/90 with severe headache.', mustNotMiss: true },
      { articleId: 'migraine', label: 'Migraine', distinguishingClue: 'Recurrent familiar gradual-onset attacks without SNOOP10 red flags.', mustNotMiss: false }
    ],
    riskFactors: ['Hypertension & smoking (aneurysm)', 'Anticoagulant / blood thinner use + even minor head bump', 'Pregnancy / postpartum', 'Age > 50', 'Active cancer or HIV/immunosuppression'],
    diagnosticWorkup: ['STAT non-contrast head CT (and CTA or lumbar puncture if SAH suspected)', 'ESR/CRP for giant cell arteritis (age > 50)', 'Carboxyhemoglobin if CO exposure suspected', 'BP & urine protein/labs in pregnancy'],
    causes: [
      'Vascular emergencies causing thunderclap or severe secondary headaches include aneurysmal subarachnoid hemorrhage (ruptured cerebral aneurysm), hemorrhagic stroke, cervical artery dissection, cerebral venous sinus thrombosis, and reversible cerebral vasoconstriction syndrome (RCVS).',
      'Traumatic and structural causes include acute or delayed subdural/epidural hematoma (particularly after minor head bumps in anticoagulated patients), brain tumors, or hydrocephalus raising intracranial pressure.',
      'Infectious, inflammatory, and systemic causes include bacterial/viral meningitis, giant cell (temporal) arteritis in adults over 50, hypertensive emergency or pregnancy preeclampsia, and indoor carbon monoxide poisoning.'
    ],
    atypicalPresentations: [
      'Older adults and patients taking anticoagulants (warfarin, apixaban, rivaroxaban) or antiplatelets can develop slowly expanding chronic subdural hematomas weeks after a trivial, forgotten head bump, presenting with progressive dull headache, confusion, or gait unsteadiness.',
      'Pregnant and postpartum patients (up to 6 weeks after delivery) face elevated risks of preeclampsia/eclampsia and cerebral venous sinus thrombosis, where a new persistent headache may precede visual changes or seizures.',
      'Immunocompromised patients (advanced HIV, chemotherapy, transplant recipients) may present with life-threatening CNS infections (cryptococcal meningitis, toxoplasmosis) with subacute headache and minimal fever or neck stiffness.'
    ],
    clinicalTreatments: [
      'Emergency care is driven strictly by the underlying cause identified on STAT neuroimaging and labs — for example, ruptured cerebral aneurysms require emergency neurosurgical clipping or endovascular coiling, tight blood pressure control, and nimodipine in a neuro-ICU.',
      'Anticoagulant-associated intracranial hemorrhage requires immediate anticoagulation reversal agents, blood pressure management, and neurosurgical evaluation for clot evacuation when indicated.',
      'Suspected bacterial meningitis is treated immediately with empiric IV broad-spectrum antibiotics and dexamethasone, while suspected giant cell arteritis requires immediate high-dose corticosteroids to protect remaining vision prior to temporal artery biopsy or ultrasound.',
      'Carbon monoxide poisoning is treated with immediate high-flow 100% oxygen (and hyperbaric oxygen in severe cases), while severe preeclampsia requires IV antihypertensives, magnesium sulfate for seizure prophylaxis, and obstetric delivery planning.'
    ],
    complicationsAndOutlook: [
      'Outcomes depend critically on time to emergency diagnosis and intervention: missed subarachnoid hemorrhage carries high re-bleeding and mortality risk, whereas rapid endovascular/surgical care significantly improves survival.',
      'Delayed diagnosis of giant cell arteritis can cause irreversible unilateral or bilateral blindness within days, and delayed treatment of meningitis or intracranial hemorrhage risks permanent neurologic disability, seizures, or death.',
      'When rapid ED evaluation rules out structural, vascular, and infectious causes, patients can safely transition to outpatient headache management with clear return precautions.'
    ],
    prevention: [
      'Control blood pressure strictly, avoid tobacco smoking, and limit heavy alcohol use — the strongest modifiable risk factors for cerebral aneurysm formation, rupture, and hemorrhagic stroke.',
      'Use seatbelts, helmets during cycling/sports, and home fall-prevention measures (especially if taking blood thinners), and seek immediate medical assessment after any head strike on anticoagulants.',
      'Install and regularly test battery-backed carbon monoxide detectors on every level of the home, attend all prenatal blood pressure checks during pregnancy/postpartum, and stay current on recommended meningitis vaccinations.'
    ],
    medlinePlusId: 'mp-headache',
    selfCareAndManagement: [
      'Any thunderclap headache, stroke sign, head injury on blood thinners, or suspected carbon monoxide exposure requires IMMEDIATE 911 / Emergency Department care.',
      'If multiple people in a home feel dizzy/headachy, move immediately to fresh air outside and call 911.'
    ],
    contraindicationsAndCautions: [
      'NEVER take aspirin or NSAIDs for a sudden thunderclap headache or post-head-injury headache before brain bleeding is ruled out.',
      'A brief "sentinel headache" that improves after an hour can still warn of a leaking brain aneurysm.'
    ],
    whenToSeekCare: {
      emergency911: ['Thunderclap headache, stroke/BE-FAST signs, confusion/seizure, suspected CO poisoning, or head trauma with loss of consciousness / blood thinners'],
      emergencyDeptNow: ['Any SNOOP10 red flag — fever + stiff neck, pregnancy/postpartum headache, immunocompromised new headache, or sudden vision/temple/jaw symptoms over age 50'],
      urgentSameDay: ['New progressively worsening headache over days with mild positional changes (worse lying flat or coughing)'],
      routinePrimaryCare: ['Chronic stable low-risk headache review only after red flags are cleared']
    },
    clinicalPearls: [
      'Patients on anticoagulants (warfarin, apixaban, rivaroxaban, dabigatran) can develop delayed subdural hematomas days to weeks after even a seemingly minor head bump.',
      'Giant cell arteritis (age > 50, temporal pain, jaw claudication) requires same-day urgent steroids from a clinician to prevent irreversible vision loss.'
    ],
    calculators: ['befast', 'vitals_check'],
    references: ['SNOOP10 Headache Red-Flag Criteria (Do et al., Neurology)', 'ACEP Acute Headache Clinical Policy', 'NIH MedlinePlus: Subarachnoid Hemorrhage'],
    relatedIds: ['stroke-tia', 'bacterial-meningitis', 'hypertensive-crisis', 'migraine', 'tension-headache']
  },
  {
    id: 'vertigo-bppv',
    title: 'Vertigo & Dizziness (Peripheral BPPV vs. Central Stroke)',
    category: 'neuro_heent',
    acuityRange: 'Tier 1–4 (Rule Out Posterior Stroke)',
    defaultMaxTier: 1,
    icd10Hint: 'H81.1 / R42',
    aliases: ['vertigo', 'room spinning', 'dizziness', 'BPPV', 'inner ear dizziness', 'lightheadedness'],
    summary:
      'Dizziness encompasses true spinning vertigo (often benign inner-ear BPPV or vestibular neuritis), presyncopal lightheadedness (dehydration/orthostasis/arrhythmia), and dangerous central posterior-circulation stroke. The crucial triage task is separating brief, head-position-triggered peripheral vertigo from continuous vertigo with central neuro red flags.',
    primarySymptoms: ['room spinning', 'vertigo', 'dizziness', 'unsteadiness', 'nausea with head movement'],
    associatedSymptoms: ['vomiting', 'ear ringing (tinnitus)', 'hearing loss', 'lightheadedness on standing'],
    redFlags: [
      'Vertigo/dizziness PLUS ANY central neuro sign ("Deadly Ds"): Double vision (diplopia), slurred speech (dysarthria), trouble swallowing (dysphagia), focal weakness/numbness, or severe new headache/neck pain (Call 911)',
      'Sudden complete inability to sit or stand upright without falling (severe truncal ataxia)',
      'Sudden hearing loss with severe vertigo, or new continuous vertigo in someone with stroke risk factors (age > 50, hypertension, diabetes, AFib)',
      'Lightheadedness/fainting accompanied by chest pain, palpitations, or black/bloody stools'
    ],
    historyQuestions: [
      'Central Stroke Screen FIRST: Do you have ANY double vision, slurred speech, trouble swallowing, weakness/numbness, severe headache, or inability to walk even with support?',
      'Spinning vs Lightheadedness: Does the room feel like it is spinning (vertigo), or do you feel faint/woozy like you might pass out on standing (orthostasis/cardiac)?',
      'Timing & Trigger: Does spinning last under 1 minute specifically when rolling over in bed or looking up (classic BPPV), or is it nonstop for hours?'
    ],
    differentialDiagnoses: [
      { articleId: 'stroke-tia', label: 'Posterior Circulation / Cerebellar Stroke', distinguishingClue: 'Continuous dizziness with diplopia, dysarthria, ataxia, focal deficits, or vascular risk factors.', mustNotMiss: true },
      { articleId: 'dehydration-rehydration', label: 'Orthostatic Hypotension / Dehydration', distinguishingClue: 'Lightheadedness specifically upon standing up, without room-spinning.', mustNotMiss: false },
      { articleId: 'palpitations-afib', label: 'Cardiac Arrhythmia / Presyncope', distinguishingClue: 'Episodic near-fainting with racing/irregular pulse or chest discomfort.', mustNotMiss: true },
      { articleId: 'otitis-media-externa', label: 'Inner/Middle Ear Infection (Labyrinthitis)', distinguishingClue: 'Ear pain, recent viral URI, or acute hearing change with vertigo.', mustNotMiss: false }
    ],
    riskFactors: ['Prior BPPV episodes', 'Recent viral URI (vestibular neuritis)', 'Minor head bump', 'Age > 50 + vascular risk factors (elevates posterior stroke suspicion)'],
    diagnosticWorkup: ['Neurologic & gait exam (HINTS exam by trained clinician for continuous vertigo)', 'Dix-Hallpike maneuver for suspected BPPV', 'Brain MRI/CT if central signs or high stroke risk; orthostatic vitals/ECG if lightheadedness'],
    causes: [
      'Benign paroxysmal positional vertigo (BPPV) is caused by tiny calcium carbonate crystals (otoconia) dislodging from the utricle into the inner ear’s semicircular canals, where head movement triggers false spinning signals.',
      'Other common peripheral inner-ear causes include vestibular neuritis or labyrinthitis (post-viral inflammation of the vestibular nerve/inner ear) and Meniere disease (episodic inner-ear fluid pressure buildup with fluctuating hearing loss and tinnitus).',
      'Dangerous central causes involve ischemia, hemorrhage, or demyelination affecting the brainstem or cerebellum (posterior circulation stroke/TIA, vestibular migraine), whereas non-spinning lightheadedness typically stems from dehydration, orthostatic hypotension, anemia, or cardiac arrhythmias.'
    ],
    atypicalPresentations: [
      'Posterior circulation (cerebellar/brainstem) strokes in older adults or people with hypertension, diabetes, or atrial fibrillation can mimic benign inner-ear vertigo without classic arm weakness — making gait/truncal ataxia and subtle double vision crucial clues.',
      'Older adults frequently report vague imbalance, "wooziness," or recurrent falls rather than distinct room-spinning, often compounded by polypharmacy (antihypertensives, sedatives) and orthostatic blood pressure drops.',
      'Vestibular migraine can cause episodic vertigo lasting minutes to hours with minimal or no accompanying headache, especially in patients with a personal or family history of migraine.'
    ],
    clinicalTreatments: [
      'For confirmed posterior-canal BPPV, clinicians or vestibular physical therapists perform canalith repositioning maneuvers (most commonly the Epley maneuver), which guide displaced crystals back out of the canal and often resolve symptoms in 1–2 sessions.',
      'Acute vestibular neuritis is managed with short-term symptomatic antiemetics or vestibular suppressants (strictly limited to 1–3 days), sometimes a brief clinician-prescribed corticosteroid course, and early vestibular rehabilitation exercises.',
      'When central posterior stroke is suspected, emergency stroke protocols apply — including urgent neuroimaging (MRI is far more sensitive than CT for posterior fossa stroke), antithrombotic/thrombolytic eligibility review, and stroke unit admission.',
      'Orthostatic or cardiac lightheadedness is treated by addressing the underlying driver — fluid/electrolyte repletion, adjusting blood pressure medications, or managing arrhythmias.'
    ],
    complicationsAndOutlook: [
      'BPPV is completely benign and typically resolves rapidly after repositioning maneuvers (or spontaneously over weeks), though recurrences affect roughly 15–50% of patients over several years.',
      'Vestibular neuritis generally improves significantly over days to a few weeks as the brain undergoes central vestibular compensation, aided by active balance rehabilitation.',
      'The greatest acute hazards are missed posterior circulation stroke (risking brainstem compression or permanent disability) and secondary head or hip trauma from vertigo-related falls.'
    ],
    prevention: [
      'Reduce fall risk during and between dizzy spells by rising slowly from bed, using bright nightlights, removing loose rugs, installing bathroom grab bars, and avoiding driving until fully steady.',
      'Manage vascular risk factors (blood pressure, cholesterol, diabetes, atrial fibrillation, and smoking cessation) to lower posterior circulation stroke risk, and stay consistently hydrated to prevent orthostatic dizziness.',
      'After BPPV diagnosis, clinicians may teach verified home repositioning exercises for recurrences and evaluate vitamin D deficiency if episodes recur frequently.'
    ],
    medlinePlusId: 'mp-dizziness-and-vertigo',
    selfCareAndManagement: [
      'If NO red flags and classic brief positional spinning: move head slowly, sit on the edge of the bed before standing, prevent falls (keep lights on at night), and do NOT drive while dizzy.',
      'Stay hydrated and arrange primary care or vestibular physical therapy evaluation (clinician-guided Epley maneuver often cures BPPV rapidly).'
    ],
    contraindicationsAndCautions: [
      'Do NOT drive, climb ladders, or operate machinery during active vertigo.',
      'Avoid long-term daily meclizine (vestibular suppressants delay brain compensation if overused beyond 1–3 days).'
    ],
    whenToSeekCare: {
      emergency911: ['Vertigo/dizziness with double vision, slurred speech, weakness/numbness, severe headache, chest pain, fainting, or inability to walk'],
      emergencyDeptNow: ['New continuous severe vertigo lasting hours (especially age > 50 or vascular risks) or uncontrollable vomiting/dehydration'],
      urgentSameDay: ['New sudden unilateral hearing loss with vertigo, or severe persistent dizziness limiting safe walking'],
      routinePrimaryCare: ['Brief (< 1 minute) positional spinning rolling in bed with normal walking and zero neurologic signs (likely BPPV)']
    },
    clinicalPearls: [
      'Classic BPPV episodes last 10–60 seconds triggered strictly by head position changes (rolling in bed, tipping head back) and completely stop when holding still.',
      'Always differentiate "spinning" (vestibular) from "about to pass out" (cardiovascular/orthostatic/hypoglycemia).'
    ],
    calculators: ['befast', 'vitals_check'],
    references: ['AAO-HNS BPPV Clinical Practice Guideline', 'GRACE-3 Acute Dizziness & Vertigo ED Guidelines', 'NIH MedlinePlus: Dizziness and Vertigo'],
    relatedIds: ['stroke-tia', 'dehydration-rehydration', 'palpitations-afib', 'otitis-media-externa', 'migraine']
  },
  {
    id: 'otitis-media-externa',
    title: 'Ear Pain: Acute Otitis Media & Otitis Externa (Swimmer’s Ear)',
    category: 'neuro_heent',
    acuityRange: 'Tier 3–4 (Urgent / Primary Care)',
    defaultMaxTier: 3,
    icd10Hint: 'H66 / H60',
    aliases: ['ear infection', 'earache', 'swimmers ear', 'otitis media', 'otitis externa', 'plugged ear'],
    summary:
      'Acute ear pain most commonly arises from either middle ear infection (otitis media — often following a viral cold, with muffled hearing and fever) or outer ear canal infection (otitis externa / swimmer’s ear — triggered by moisture/cotton swabs, with severe tenderness when pulling the outer ear or pressing the tragus).',
    primarySymptoms: ['ear pain', 'muffled hearing', 'ear fullness', 'pain when touching outer ear', 'ear drainage'],
    associatedSymptoms: ['fever', 'recent cold or congestion', 'itching in ear canal', 'irritability or ear tugging in children'],
    redFlags: [
      'Redness, swelling, or tenderness on the bone directly BEHIND the ear, or the outer ear pushed forward (possible mastoiditis — Emergency Dept)',
      'Severe ear pain in an older adult with diabetes or immunosuppression (concern for malignant/necrotizing otitis externa — Emergency Dept)',
      'Facial weakness/droop on the same side, high fever + stiff neck, severe vertigo, or severe headache',
      'Infant < 6 months with suspected ear infection or infant < 3 months with fever >= 100.4°F'
    ],
    historyQuestions: [
      'Outer vs Middle Ear Clue: Does gently tugging the outer ear lobe or pressing the small cartilage in front of the ear canal cause sharp pain (otitis externa)?',
      'Mastoid & High-Risk Screen: Is there any redness or swelling behind the ear, high fever, facial drooping, or do you have diabetes?',
      'Drainage & Triggers: Is fluid/pus draining from the ear canal, and did this follow swimming, cotton swab use, or a recent cold?'
    ],
    differentialDiagnoses: [
      { articleId: 'upper-respiratory-infection', label: 'Eustachian Tube Dysfunction (Viral URI)', distinguishingClue: 'Ear popping/fullness with congestion and minimal sharp pain or fever.', mustNotMiss: false },
      { articleId: 'acute-pharyngitis', label: 'Referred Pain from Throat / Dental / TMJ', distinguishingClue: 'Normal ear exam with jaw clicking, sore throat, or molar tenderness.', mustNotMiss: false },
      { articleId: 'herpes-zoster-shingles', label: 'Herpes Zoster Oticus (Ramsay Hunt)', distinguishingClue: 'Severe ear pain with blisters in/around ear canal and same-side facial weakness — urgent antiviral evaluation.', mustNotMiss: true }
    ],
    riskFactors: ['Recent viral URI (otitis media)', 'Swimming, humid water trapping, earbuds, or cotton swab trauma (otitis externa)', 'Young children (short Eustachian tubes)', 'Diabetes or eczema of ear canal'],
    diagnosticWorkup: ['In-person otoscopy (visualizing eardrum bulging/perforation vs. swollen ear canal)'],
    causes: [
      'Acute otitis media (middle ear infection) typically follows a viral upper respiratory infection that swells and blocks the Eustachian tube, trapping fluid behind the eardrum where bacteria (such as Streptococcus pneumoniae, Haemophilus influenzae, or Moraxella catarrhalis) or viruses multiply.',
      'Acute otitis externa ("swimmer’s ear") is an infection of the outer ear canal skin — most often by Pseudomonas aeruginosa or Staphylococcus aureus — triggered when trapped water, humidity, cotton swabs, or earbuds strip protective earwax and break the skin barrier.',
      'Non-infectious mimics of ear pain include Eustachian tube dysfunction from allergies/barotrauma, impacted cerumen (earwax), temporomandibular joint (TMJ) disorder, dental infection, and herpes zoster oticus.'
    ],
    atypicalPresentations: [
      'Infants and toddlers cannot verbalize earache and often present with unexplained fussiness, disrupted sleep, fever, poor feeding, vomiting/diarrhea, or rubbing/tugging the ear.',
      'Older adults with poorly controlled diabetes or immunosuppression can develop necrotizing (malignant) otitis externa — a deep Pseudomonas skull-base infection presenting with relentless nighttime ear pain, granulation tissue in the canal, and cranial nerve palsy even without high fever.',
      'Adults frequently experience referred otalgia (a completely normal eardrum despite marked earache) originating from molar infections, TMJ inflammation, pharyngitis, or upper airway lesions.'
    ],
    clinicalTreatments: [
      'Uncomplicated acute otitis externa is typically treated with prescription topical antibiotic ear drops (often combined with a mild steroid to reduce canal swelling) rather than oral antibiotics, sometimes using a gentle ear wick if the canal is swollen shut.',
      'For acute otitis media, clinicians weigh age and severity: infants under 6 months, children with severe pain/high fever (>= 102.2°F), or bilateral infection in children under 2 typically receive oral antibiotics (commonly amoxicillin first-line), while mild cases in older children/adults often follow a 48–72 hour watchful-waiting protocol with pain control.',
      'Clinicians emphasize safe analgesia (such as acetaminophen or ibuprofen when medically appropriate) as a cornerstone of early care for both middle and outer ear infections, as ear pain peaks in the first 24–48 hours.',
      'Complicated infections such as acute mastoiditis or necrotizing otitis externa require inpatient IV antibiotics, CT imaging, and ENT surgical consultation.'
    ],
    complicationsAndOutlook: [
      'Most uncomplicated cases of otitis media and otitis externa improve substantially within 48–72 hours of appropriate care, though mild middle ear fluid (effusion) and muffled hearing can take several weeks to clear completely.',
      'Untreated or severe otitis media can occasionally cause eardrum perforation (which usually heals spontaneously), mastoiditis (bone infection behind the ear), or rarely meningitis or intracranial abscess.',
      'Recurrent childhood middle ear fluid can temporarily affect hearing and speech development, while untreated necrotizing otitis externa in diabetic adults threatens cranial nerves and skull-base osteomyelitis.'
    ],
    prevention: [
      'Keep children and eligible adults up to date on CDC-recommended pneumococcal (PCV) and annual influenza vaccines, avoid secondhand tobacco smoke exposure, and practice good hand hygiene to lower middle ear infection rates.',
      'Prevent swimmer’s ear by drying the outer ears gently with a towel or low-heat hair dryer held at arm’s length after swimming, using well-fitted swim earplugs if prone to infections, and NEVER inserting cotton swabs or sharp objects into the ear canal.',
      'For infants, breastfeeding when feasible and feeding in a semi-upright position (avoiding bottle-propping while lying flat) reduces Eustachian tube reflux and acute otitis media risk.'
    ],
    medlinePlusId: 'mp-ear-infections',
    selfCareAndManagement: [
      'Manage pain safely with OTC acetaminophen or ibuprofen (if medically safe for you) and a warm dry compress held gently over the outer ear.',
      'Keep the ear strictly DRY (avoid swimming and keep shower water out) until evaluated; NEVER insert cotton swabs, hairpins, or objects into the ear canal.'
    ],
    contraindicationsAndCautions: [
      'Do NOT put OTC alcohol/vinegar drops or ear oils into the ear if there is fluid/pus drainage, suspected ruptured eardrum, or ear tubes.',
      'Ear infections require otoscopic exam to decide between prescription antibiotic ear drops (otitis externa), watchful waiting, or oral antibiotics (otitis media).'
    ],
    whenToSeekCare: {
      emergency911: ['Severe headache + stiff neck + high fever + confusion'],
      emergencyDeptNow: ['Swelling/redness behind the ear (mastoiditis), facial weakness, severe ear pain in a diabetic/immunocompromised adult, or infant < 3 months with fever'],
      urgentSameDay: ['Severe ear pain, fluid/pus/blood draining from ear, fever > 102°F, or ear infection in child < 2 years'],
      routinePrimaryCare: ['Mild-to-moderate earache without red flags lasting > 24–48 hours for otoscopic evaluation']
    },
    clinicalPearls: [
      'Tenderness on tragus pressure or pulling the pinna strongly favors otitis externa (treated with topical prescription ear drops, not oral antibiotics in uncomplicated cases).',
      'Always check behind the ear for mastoid tenderness/redness in every ear-pain triage.'
    ],
    calculators: ['vitals_check'],
    references: ['AAP Acute Otitis Media Guideline', 'AAO-HNS Acute Otitis Externa Guideline', 'NIH MedlinePlus: Ear Infections'],
    relatedIds: ['upper-respiratory-infection', 'acute-pharyngitis', 'herpes-zoster-shingles', 'vertigo-bppv', 'fever-evaluation', 'otc-analgesics-safety']
  },
  {
    id: 'acute-pharyngitis',
    title: 'Acute Pharyngitis & Streptococcal Throat Infection',
    category: 'neuro_heent',
    acuityRange: 'Tier 2–5 (Airway Screen + Centor Score)',
    defaultMaxTier: 3,
    icd10Hint: 'J02 / J03',
    aliases: ['strep throat', 'sore throat', 'tonsillitis', 'pharyngitis', 'white spots on tonsils'],
    summary:
      'Most acute sore throats are viral, while Group A Streptococcus ("strep throat") accounts for ~5–15% of adult and ~20–30% of pediatric cases. Systematic triage first excludes airway-threatening deep neck infections (epiglottitis, peritonsillar abscess), then applies the Modified Centor (McIsaac) Score to decide whether same-day rapid strep testing is warranted.',
    primarySymptoms: ['sore throat', 'painful swallowing', 'fever', 'swollen tender neck glands', 'tonsillar swelling or white exudates'],
    associatedSymptoms: ['headache', 'absence of cough', 'sandpaper-like rash (scarlet fever)', 'nausea or stomach ache in children'],
    redFlags: [
      'Drooling, inability to swallow your own saliva/liquids, or noisy/labored breathing (stridor) — Airway emergency (Call 911)',
      'Muffled ("hot potato") voice, inability to open mouth fully (trismus), or severe ONE-SIDED throat swelling/pain (concern for peritonsillar abscess — Emergency Dept)',
      'Severe neck stiffness, high fever, spreading non-blanching rash, or severe dehydration'
    ],
    historyQuestions: [
      'Airway & Abscess Screen FIRST: Are you having any drooling, trouble swallowing liquids, muffled voice, difficulty opening your mouth, or pain much worse on one side?',
      'Modified Centor Criteria: Do you have a fever (> 100.4°F), tender swollen glands in the front of your neck, white spots/swelling on your tonsils, or a cough? (Absence of cough increases strep probability)',
      'Allergies & Exposure: Any recent strep exposure — and do you have any antibiotic allergies (e.g., penicillin/amoxicillin)?'
    ],
    differentialDiagnoses: [
      { articleId: 'upper-respiratory-infection', label: 'Viral Pharyngitis / Common Cold', distinguishingClue: 'Sore throat accompanied by cough, runny nose, sneezing, or hoarseness (low Centor score).', mustNotMiss: false },
      { articleId: 'influenza-covid19', label: 'Influenza / COVID-19', distinguishingClue: 'Prominent body aches, cough, fever, and systemic viral symptoms.', mustNotMiss: false },
      { articleId: 'anaphylaxis', label: 'Airway Swelling / Angioedema', distinguishingClue: 'Rapid throat tightness with hives, lip/tongue swelling, or wheezing after trigger exposure.', mustNotMiss: true }
    ],
    riskFactors: ['Age 5–15 (highest strep incidence)', 'Close household/school exposure to confirmed strep', 'Winter/early spring seasons'],
    diagnosticWorkup: ['Modified Centor (McIsaac) clinical scoring', 'Rapid antigen detection test (RADT) +/- throat culture before prescribing antibiotics (scores >= 2–3)'],
    causes: [
      'Respiratory viruses (rhinovirus, adenovirus, influenza, coronavirus, parainfluenza, and Epstein-Barr virus causing infectious mononucleosis) cause 70–85% of pediatric and 85–95% of adult sore throats.',
      'Group A Streptococcus (Streptococcus pyogenes) is the primary bacterial cause requiring antibiotic confirmation and treatment, spreading via respiratory droplets in close household or school settings.',
      'Non-infectious irritants (allergies with post-nasal drip, dry indoor air, smoke, acid reflux) and serious deep neck infections (peritonsillar abscess, epiglottitis, retropharyngeal abscess) also cause acute throat pain.'
    ],
    atypicalPresentations: [
      'Children under 3 years rarely develop classic exudative strep throat and may instead show low-grade fever, thickened nasal discharge, and irritability; school-age children with strep often report prominent stomach pain, nausea, or vomiting alongside sore throat.',
      'Adolescents and young adults with Epstein-Barr mononucleosis or Fusobacterium necrophorum (Lemierre syndrome risk) can mimic severe strep throat with massive tonsillar exudates, fatigue, and posterior neck node swelling despite a negative rapid strep test.',
      'Older adults and immunocompromised patients with deep neck space infections or epiglottitis may deteriorate rapidly into airway obstruction despite initially modest throat appearance on casual inspection.'
    ],
    clinicalTreatments: [
      'Viral pharyngitis is managed supportively with hydration, analgesia, and soothing throat measures — antibiotics offer zero benefit and increase adverse effects and resistance.',
      'When Group A Strep is confirmed via rapid antigen test or throat culture, clinicians prescribe a targeted antibiotic course (typically penicillin or amoxicillin, or a safe alternative such as cephalexin, azithromycin, or clindamycin in penicillin-allergic patients).',
      'Deep neck emergencies such as peritonsillar abscess require urgent ED/ENT needle aspiration or incision-and-drainage plus IV antibiotics and steroids, while suspected epiglottitis demands immediate controlled airway management.'
    ],
    complicationsAndOutlook: [
      'Viral sore throats generally resolve within 5–7 days; confirmed strep throat typically improves within 24–48 hours of starting antibiotics, and patients become non-contagious roughly 12–24 hours after starting therapy once fever subsides.',
      'Untreated Group A Strep pharyngitis can lead to suppurative complications (peritonsillar or retropharyngeal abscess, cervical lymphadenitis) and immune-mediated acute rheumatic fever (which can damage heart valves) or post-streptococcal glomerulonephritis.',
      'Airway-obstructing epiglottitis or deep neck abscesses can rapidly become life-threatening without emergency hospital intervention.'
    ],
    prevention: [
      'Wash hands frequently with soap and water, cover coughs and sneezes, and avoid sharing utensils, drinking glasses, or toothbrushes with sick contacts.',
      'Stay home from school or work until fever-free and for at least 12–24 hours after starting prescribed antibiotics for confirmed strep throat, and complete the entire antibiotic course even after feeling better.',
      'Replace toothbrushes after 24–48 hours of antibiotic therapy for confirmed strep throat, and stay current on influenza, COVID-19, and childhood Hib vaccinations (which dramatically lowered bacterial epiglottitis).'
    ],
    medlinePlusId: 'mp-sore-throat',
    selfCareAndManagement: [
      'Warm saltwater gargles (1/4–1/2 tsp salt in 8 oz warm water), warm teas with honey (adults & kids > 1 yr), popsicles/cold liquids, throat lozenges, and humidified air.',
      'Safe OTC pain/fever relief (acetaminophen or ibuprofen if no contraindications) while awaiting test/clinician evaluation.'
    ],
    contraindicationsAndCautions: [
      'Do NOT start leftover antibiotics without a confirmed positive strep test — viral sore throats do not respond, and amoxicillin can cause a dramatic widespread rash if the sore throat is actually infectious mononucleosis.',
      'Note penicillin/amoxicillin allergies explicitly before any clinic visit so alternative coverage can be selected if strep is confirmed.'
    ],
    whenToSeekCare: {
      emergency911: ['Trouble breathing, stridor, drooling, or inability to swallow saliva'],
      emergencyDeptNow: ['Muffled "hot potato" voice, trismus (hard to open mouth), severe unilateral throat bulge, or inability to drink fluids'],
      urgentSameDay: ['Modified Centor score >= 3 (or >= 2 with strep exposure), fever > 101.5°F without cough, or sandpaper rash'],
      routinePrimaryCare: ['Mild sore throat with cough/runny nose lasting > 7 days without improvement']
    },
    clinicalPearls: [
      'Cough, runny nose, hoarseness, and pink eye strongly favor a VIRAL sore throat rather than Group A Strep.',
      'Always screen for peritonsillar abscess red flags (unilateral severe pain, muffled voice, trismus, uvular deviation) in any severe sore throat.'
    ],
    calculators: ['centor', 'vitals_check'],
    references: ['IDSA Group A Streptococcal Pharyngitis Guidelines', 'CDC Strep Throat Clinical Guidance', 'NIH MedlinePlus: Sore Throat & Strep'],
    relatedIds: ['upper-respiratory-infection', 'influenza-covid19', 'otitis-media-externa', 'fever-evaluation', 'otc-analgesics-safety']
  },
  {
    id: 'acute-rhinosinusitis',
    title: 'Acute Rhinosinusitis (Sinus Infection)',
    category: 'neuro_heent',
    acuityRange: 'Tier 2–5 (Watchful Waiting vs. Bacterial Criteria)',
    defaultMaxTier: 4,
    icd10Hint: 'J01',
    aliases: ['sinus infection', 'sinusitis', 'sinus pressure', 'facial pain'],
    summary:
      'Over 90–98% of acute sinus infections are viral and resolve within 7–10 days. Acute bacterial rhinosinusitis is suspected only when one of three IDSA criteria holds: (1) persistent symptoms >= 10 days without improvement, (2) severe onset (fever >= 102°F + purulent discharge/facial pain for >= 3–4 consecutive days), or (3) "double sickening" (worsening after 5–6 days of initial improvement).',
    primarySymptoms: ['facial pressure or pain', 'nasal congestion', 'thick nasal discharge', 'pain worse bending forward'],
    associatedSymptoms: ['upper toothache', 'reduced sense of smell', 'headache', 'fatigue', 'cough from post-nasal drip'],
    redFlags: [
      'Swelling, redness, or severe pain around the EYE, bulging eye, double vision, or vision changes (orbital cellulitis — Emergency Dept)',
      'Severe forehead/frontal swelling, severe headache with stiff neck, high fever, or confusion (intracranial extension — Call 911/ER)',
      'Severe unilateral facial pain/dark nasal lesions in poorly controlled diabetes or immunocompromised patients'
    ],
    historyQuestions: [
      'Eye & Neuro Red Flags: Do you have any eye swelling/redness, pain moving your eye, vision changes, stiff neck, or severe forehead swelling?',
      'Bacterial Timeline Check: Have symptoms lasted >= 10 full days without improvement, started severely with fever >= 102°F for 3+ days, or worsened abruptly after starting to recover ("double sickening")?',
      'Headache Pattern: Is this mainly facial pressure with nasal congestion, or throbbing head pain with nausea/light sensitivity (often misattributed migraine)?'
    ],
    differentialDiagnoses: [
      { articleId: 'upper-respiratory-infection', label: 'Viral Common Cold', distinguishingClue: 'Most sinus congestion in the first 7–10 days is viral.', mustNotMiss: false },
      { articleId: 'migraine', label: 'Migraine ("Sinus Headache" Mimic)', distinguishingClue: 'Recurrent facial/forehead pain with photophobia/nausea and minimal purulent discharge.', mustNotMiss: false },
      { articleId: 'allergic-rhinitis', label: 'Allergic Rhinitis', distinguishingClue: 'Itchy eyes/nose, clear watery discharge, and seasonal/environmental triggers.', mustNotMiss: false },
      { articleId: 'conjunctivitis-red-eye', label: 'Orbital Cellulitis / Eye Emergency', distinguishingClue: 'Red swollen eyelids with pain on eye movement or reduced vision.', mustNotMiss: true }
    ],
    riskFactors: ['Recent viral URI', 'Allergic rhinitis', 'Nasal polyps or deviated septum', 'Smoke exposure', 'Dental infection (upper molars)'],
    diagnosticWorkup: ['Clinical timeline criteria — CT sinus imaging is NOT indicated for uncomplicated acute sinusitis'],
    causes: [
      'Acute rhinosinusitis is overwhelmingly triggered by common respiratory viruses that inflame nasal and sinus mucosa, swell the narrow sinus drainage openings (ostia), and impair normal mucociliary clearance.',
      'A small fraction (~2–10%) develop secondary acute bacterial rhinosinusitis — most often caused by Streptococcus pneumoniae, Haemophilus influenzae, or Moraxella catarrhalis — after stagnant mucus becomes colonized.',
      'Predisposing anatomical and inflammatory factors include allergic rhinitis, nasal polyps, deviated septum, tobacco/vape smoke irritation, and upper molar dental infections (odontogenic sinusitis).'
    ],
    atypicalPresentations: [
      'Patients with poorly controlled diabetes, diabetic ketoacidosis, hematologic malignancy, or severe immunocompromise are at risk for acute invasive fungal sinusitis (e.g., mucormycosis), which can present with rapidly progressive unilateral facial pain, numbness, vision loss, or dark nasal eschar.',
      'Young children often present with persistent daytime cough, bad breath (halitosis), irritability, or mild morning periorbital puffiness rather than localized adult facial/forehead pressure.',
      'Many adults who report recurrent "sinus headaches" without thick purulent discharge or fever actually have migraine affecting trigeminal facial branches.'
    ],
    clinicalTreatments: [
      'For viral rhinosinusitis (and many mild early cases), clinicians emphasize supportive relief: isotonic saline irrigation, intranasal corticosteroid sprays to reduce ostial inflammation, hydration, and safe OTC analgesics.',
      'When IDSA bacterial criteria are met (>= 10 days persistent, severe onset >= 3–4 days, or double sickening), clinicians discuss either structured watchful waiting (for mild uncomplicated adults with close follow-up) or a short 5–7 day course of targeted oral antibiotics (typically amoxicillin-clavulanate first-line, or doxycycline/alternatives for penicillin allergy).',
      'Emergency complications such as orbital cellulitis or intracranial spread require immediate hospitalization, contrast CT/MRI imaging, IV broad-spectrum antibiotics, and ENT/ophthalmology or neurosurgical evaluation.',
      'Recurrent or chronic sinusitis (> 12 weeks) may warrant outpatient ENT evaluation, allergy management, sinus CT, or functional endoscopic sinus surgery (FESS) for structural obstruction or polyps.'
    ],
    complicationsAndOutlook: [
      'Over 90% of acute viral sinus infections improve noticeably within 7–10 days without antibiotics, and most bacterial cases respond within 3–5 days of appropriate therapy.',
      'Rarely, untreated severe bacterial sinusitis spreads beyond the bony sinus walls to cause preseptal or orbital cellulitis (threatening vision), frontal bone osteomyelitis (Pott puffy tumor), meningitis, or cavernous sinus thrombosis.',
      'Persistent mucosal inflammation or untreated allergies can transition into chronic rhinosinusitis lasting beyond 12 weeks.'
    ],
    prevention: [
      'Practice consistent hand hygiene and keep up to date with annual influenza and recommended respiratory vaccines to reduce triggering viral colds.',
      'Manage underlying allergic rhinitis proactively (allergen avoidance, intranasal steroid sprays), avoid tobacco smoke and indoor air irritants, and maintain good dental care for upper molars.',
      'When performing saline nasal rinses, ALWAYS use distilled, sterile, or previously boiled-and-cooled water and clean irrigation bottles thoroughly to prevent rare waterborne infections.'
    ],
    medlinePlusId: 'mp-sinusitis',
    selfCareAndManagement: [
      'Saline nasal rinses (strictly distilled, sterile, or boiled-and-cooled water), steam inhalation, hydration, and warm facial compresses.',
      'Intranasal steroid sprays (fluticasone/triamcinolone) reduce mucosal swelling; safe OTC analgesics for facial pressure.'
    ],
    contraindicationsAndCautions: [
      'Limit topical decongestant sprays (oxymetazoline / Afrin) to AT MOST 3 consecutive days to prevent severe rebound congestion (rhinitis medicamentosa).',
      'Avoid oral decongestants if you have uncontrolled hypertension or heart arrhythmias.'
    ],
    whenToSeekCare: {
      emergency911: ['Vision loss, severe headache + stiff neck + confusion'],
      emergencyDeptNow: ['Swelling/redness around the eye, pain moving eye, double vision, severe forehead swelling, or immunocompromised high fever'],
      urgentSameDay: ['Severe high fever (>= 102°F) with facial pain for >= 3 days, or abrupt worsening ("double sickening")'],
      routinePrimaryCare: ['Persistent symptoms >= 10 days without improvement (to discuss watchful waiting vs. clinician-prescribed antibiotics)']
    },
    clinicalPearls: [
      'Green/yellow mucus alone during days 1–9 does NOT mean bacterial sinusitis — duration (>= 10 days), severe onset, or double sickening are the validated discriminators.'
    ],
    calculators: ['vitals_check'],
    references: ['IDSA / AAO-HNS Adult Sinusitis Guidelines', 'CDC Sinus Infection Guidance', 'NIH MedlinePlus: Sinusitis'],
    relatedIds: ['upper-respiratory-infection', 'allergic-rhinitis', 'migraine', 'conjunctivitis-red-eye', 'otc-analgesics-safety']
  },
  {
    id: 'conjunctivitis-red-eye',
    title: 'Conjunctivitis (Pink Eye) & Red-Eye Emergencies',
    category: 'neuro_heent',
    acuityRange: 'Tier 1–5 (Contact Lens & Vision Screen Critical)',
    defaultMaxTier: 3,
    icd10Hint: 'H10',
    aliases: ['pink eye', 'red eye', 'eye infection', 'itchy red eye', 'eye discharge', 'chemical eye splash'],
    summary:
      'Red eye is commonly benign viral, allergic, or mild bacterial conjunctivitis ("pink eye"), characterized by grittiness, tearing, itching, or crusting WITHOUT true vision loss or deep eye pain. However, vision-threatening emergencies — chemical burns, contact-lens corneal ulcers, acute angle-closure glaucoma, and penetrating trauma — must be excluded immediately.',
    primarySymptoms: ['red eye', 'watery or pus-like eye discharge', 'gritty sensation', 'itchy eyes', 'morning eyelid crusting'],
    associatedSymptoms: ['mild light sensitivity', 'recent cold', 'eyelid swelling'],
    redFlags: [
      'Chemical splash into the eye (IMMEDIATE continuous tap-water/saline flushing for 15–30 minutes + Emergency Dept)',
      'Moderate-to-severe deep eye pain, blurred/decreased vision, or seeing halos around lights with headache/nausea (possible acute angle-closure glaucoma — Emergency Dept)',
      'Red painful eye in a CONTACT LENS WEARER (high risk of sight-threatening Pseudomonas corneal ulcer — same-day urgent/ED eye exam!)',
      'Severe photophobia, cloudy cornea, unequal pupils, eye trauma/foreign body, or red/swollen eye socket with pain moving the eye'
    ],
    historyQuestions: [
      'Vision & Pain Screen FIRST: Is your actual vision blurred or reduced (not just clearing when you blink away discharge), and do you have deep aching eye pain or severe light sensitivity?',
      'Contact Lens & Chemical Check: Do you wear contact lenses, or did any chemical, metal shard, or trauma hit the eye?',
      'Viral vs Allergic vs Bacterial: Is it intensely itchy in both eyes (allergic), watery with a cold (viral), or thick yellow/green pus continuously reforming (bacterial)?'
    ],
    differentialDiagnoses: [
      { articleId: 'allergic-rhinitis', label: 'Allergic Conjunctivitis', distinguishingClue: 'Intense itching in both eyes with watery tearing and seasonal/pet triggers.', mustNotMiss: false },
      { articleId: 'herpes-zoster-shingles', label: 'Herpes Zoster Ophthalmicus', distinguishingClue: 'Blisters on forehead, eyelid, or tip of nose (Hutchinson sign) — sight-threatening emergency needing immediate antivirals.', mustNotMiss: true },
      { articleId: 'acute-rhinosinusitis', label: 'Orbital Cellulitis', distinguishingClue: 'Swollen red eyelids with fever, bulging eye, or pain moving the eye.', mustNotMiss: true }
    ],
    riskFactors: ['Contact lens wear (especially sleeping in lenses)', 'Recent viral URI or sick contact', 'Seasonal allergies', 'Eye trauma or workplace debris'],
    diagnosticWorkup: ['Visual acuity check & slit-lamp fluorescein exam (essential for contact lens wearers, eye pain, or trauma)'],
    causes: [
      'Viral conjunctivitis (most commonly adenovirus, often accompanying a cold) and allergic conjunctivitis (histamine response to pollen, dust mites, or pet dander) account for the majority of benign pink eye cases in adults.',
      'Bacterial conjunctivitis (commonly Staphylococcus, Streptococcus, or Haemophilus — and Pseudomonas aeruginosa in contact lens wearers) causes thicker mucopurulent discharge and rapid eyelid matting.',
      'Sight-threatening red-eye emergencies arise from chemical alkali/acid burns, microbial corneal ulcers, acute angle-closure glaucoma (sudden intraocular pressure spike), anterior uveitis, herpes zoster/simplex keratitis, and orbital cellulitis.'
    ],
    atypicalPresentations: [
      'Newborns (first 28 days of life) with eye redness or discharge require urgent clinician evaluation for ophthalmia neonatorum (including gonococcal or chlamydial infection), which can rapidly scar the cornea or spread systemically.',
      'Contact lens wearers — especially those who sleep or swim in lenses — can present with rapidly destructive Pseudomonas corneal ulcers that initially resemble simple pink eye before progressing to severe pain and vision loss.',
      'Older adults with acute angle-closure glaucoma sometimes present primarily with severe one-sided headache, nausea, and vomiting that overshadow the red eye and blurred/halo vision.'
    ],
    clinicalTreatments: [
      'Uncomplicated viral and mild allergic conjunctivitis are managed without antibiotics: clinicians recommend preservative-free lubricating tears, cool compresses, and OTC or prescription topical antihistamine/mast-cell stabilizer drops for allergies.',
      'Confirmed or suspected bacterial conjunctivitis — and ANY contact-lens-associated keratitis — is treated with targeted prescription antibiotic eye drops or ointments (contact lens wearers require specific antipseudomonal fluoroquinolone coverage under eye-specialist care).',
      'Chemical eye exposures require immediate copious irrigation in the ED until ocular surface pH normalizes, followed by ophthalmology evaluation; herpes simplex/zoster eye disease requires prompt antiviral therapy.',
      'Acute angle-closure glaucoma is an emergency treated with immediate pressure-lowering eye drops and systemic medications followed by definitive laser peripheral iridotomy by an ophthalmologist.'
    ],
    complicationsAndOutlook: [
      'Uncomplicated viral conjunctivitis typically peaks around days 3–5 and clears within 1–2 weeks; mild bacterial conjunctivitis generally improves within 2–5 days of appropriate drops.',
      'Untreated corneal ulcers, chemical burns, herpes keratitis, or acute angle-closure glaucoma can cause permanent corneal scarring, optic nerve damage, or irreversible blindness.',
      'Improper use of unprescribed steroid eye drops can dramatically accelerate corneal ulcer perforation or herpes keratitis.'
    ],
    prevention: [
      'Follow strict contact lens hygiene: wash hands before handling lenses, never sleep, shower, or swim in lenses, replace cases regularly, and never rinse lenses with tap water or saliva.',
      'Prevent spreading infectious pink eye by washing hands frequently, avoiding eye rubbing, not sharing towels, pillowcases, or eye cosmetics, and discarding contaminated mascara/contact lenses after an infection.',
      'Wear ANSI-rated protective safety goggles whenever handling household/industrial chemicals, yard trimmers, power tools, or high-speed sports projectiles.',
      'Keep routine eye exams (especially with a family history of glaucoma or diabetes) and consider recommended shingles vaccination (Shingrix for eligible adults >= 50 or immunocompromised) to prevent herpes zoster ophthalmicus.'
    ],
    medlinePlusId: 'mp-pink-eye',
    selfCareAndManagement: [
      'If chemical splash: flush immediately and continuously with clean water for 15–30 minutes and go directly to the Emergency Department.',
      'For mild red/gritty/itchy eye with NORMAL vision, NO deep pain, and NO contact lens wear: preservative-free artificial tears, cool (allergic/viral) or warm (crusting) clean compresses, strict handwashing, and avoid rubbing or sharing towels.',
      'Remove contact lenses immediately at the first sign of eye redness and do NOT re-insert until cleared by an eye clinician.'
    ],
    contraindicationsAndCautions: [
      'NEVER patch an eye in a contact lens wearer or suspected infection.',
      'Avoid "get-the-red-out" vasoconstrictor drops long-term (cause rebound redness) and NEVER use leftover steroid eye drops (can rapidly worsen corneal ulcers/herpes keratitis).'
    ],
    whenToSeekCare: {
      emergency911: ['Severe chemical burn or penetrating eye injury (begin flushing immediately if chemical)'],
      emergencyDeptNow: ['Sudden vision loss, severe deep eye pain + headache/nausea/halos, penetrating/blunt eye trauma, blisters on tip of nose/eyelid, or painful swollen eye socket'],
      urgentSameDay: ['ANY red painful eye in a contact lens wearer, severe light sensitivity, or thick persistent yellow/green discharge'],
      routinePrimaryCare: ['Mild watery/itchy conjunctivitis not improving after 3–5 days']
    },
    clinicalPearls: [
      'Contact lens wearer + red/painful eye = assume corneal ulcer (keratitis) until evaluated with fluorescein stain the same day.',
      'Blisters on the tip of the nose (Hutchinson sign) strongly predict shingles involving the eye (herpes zoster ophthalmicus).'
    ],
    calculators: ['vitals_check'],
    references: ['AAO Conjunctivitis Preferred Practice Pattern', 'CDC Pink Eye Guidance', 'NIH MedlinePlus: Pink Eye'],
    relatedIds: ['allergic-rhinitis', 'herpes-zoster-shingles', 'acute-rhinosinusitis', 'upper-respiratory-infection']
  }
];
