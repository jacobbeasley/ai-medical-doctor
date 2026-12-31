import type { MedicalArticle } from '../../types/medical';

export const emergencyArticles: MedicalArticle[] = [
  {
    id: 'acute-coronary-syndrome',
    title: 'Acute Coronary Syndrome & High-Risk Chest Pain',
    category: 'emergency',
    acuityRange: 'Tier 1 (Call 911)',
    defaultMaxTier: 1,
    icd10Hint: 'I20–I24',
    aliases: ['heart attack', 'myocardial infarction', 'MI', 'angina', 'chest pressure', 'crushing chest pain'],
    summary:
      'Acute coronary syndrome (ACS) encompasses unstable angina and myocardial infarction caused by reduced blood flow to heart muscle. Classic and atypical presentations require immediate emergency evaluation via EMS because delayed treatment increases permanent heart damage and mortality.',
    primarySymptoms: ['chest pain', 'chest pressure', 'chest tightness', 'shortness of breath', 'diaphoresis', 'left arm pain', 'jaw pain'],
    associatedSymptoms: ['nausea', 'vomiting', 'lightheadedness', 'syncope', 'unusual fatigue', 'epigastric discomfort', 'back pain'],
    redFlags: [
      'Central chest pressure, squeezing, fullness, or pain lasting > 5 minutes or recurring',
      'Chest discomfort radiating to jaw, neck, shoulders, arms, or upper back',
      'Chest symptoms accompanied by sweating (diaphoresis), shortness of breath, nausea, or fainting',
      'Atypical acute dyspnea, unexplained sudden fatigue, or upper abdominal discomfort in women, older adults, or people with diabetes'
    ],
    historyQuestions: [
      'Onset: Did the chest discomfort start suddenly, during exertion, or at rest?',
      'Characteristics & Radiation: Does it feel like squeezing, pressure, or tightness, and does it spread to your arm, jaw, neck, or back?',
      'Associated Symptoms: Are you sweating, short of breath, nauseated, or feeling faint?',
      'Treatments Tried: Have you taken nitroglycerin or aspirin, and did anything change the pain?'
    ],
    differentialDiagnoses: [
      { articleId: 'pulmonary-embolism', label: 'Pulmonary Embolism', distinguishingClue: 'Pleuritic sharp chest pain, sudden dyspnea, leg swelling, or recent immobility/surgery.', mustNotMiss: true },
      { articleId: 'gerd-peptic-ulcer', label: 'GERD / Esophageal Spasm', distinguishingClue: 'Burning retrosternal pain linked to meals/lying flat; cannot safely exclude ACS remotely.', mustNotMiss: false },
      { articleId: 'panic-attack-anxiety', label: 'Panic Attack', distinguishingClue: 'Acute fear with palpitations/hyperventilation; only consider after cardiac/PE causes are ruled out.', mustNotMiss: false },
      { articleId: 'community-acquired-pneumonia', label: 'Pneumonia / Pleurisy', distinguishingClue: 'Fever, productive cough, and sharp pain worse on deep inspiration.', mustNotMiss: false }
    ],
    riskFactors: ['Age > 45 (men) or > 55 (women)', 'Hypertension', 'Diabetes mellitus', 'Hyperlipidemia', 'Smoking/vaping', 'Known coronary artery disease or family history of premature heart disease', 'Cocaine or stimulant use'],
    diagnosticWorkup: ['Immediate 12-lead ECG (within 10 minutes of arrival)', 'Serial high-sensitivity cardiac troponins', 'Chest X-ray', 'Continuous cardiac telemetry and vital signs'],
    medlinePlusId: 'mp-heart-attack',
    causes: [
      'Rupture or erosion of an atherosclerotic plaque in a coronary artery, triggering an acute blood clot (thrombus) that partially or completely blocks blood flow to heart muscle.',
      'Severe coronary artery spasm (vasospasm), spontaneous coronary artery dissection (SCAD, more common in younger women), or stimulant-induced vasoconstriction (e.g., cocaine).',
      'Acute oxygen supply-demand mismatch (Type 2 MI) driven by severe anemia, tachyarrhythmias, profound hypotension, or severe hypoxia in patients with underlying coronary narrowing.'
    ],
    atypicalPresentations: [
      'Women are more likely than men to present with shortness of breath, unusual fatigue, nausea/indigestion, or pain in the jaw, neck, or upper back without classic crushing chest pain.',
      'People with long-standing diabetes may experience "silent" or painless myocardial ischemia due to autonomic neuropathy, presenting mainly with sudden dyspnea, diaphoresis, or unexplained weakness.',
      'Older adults (>= 75 years) frequently present with acute confusion, syncope, sudden weakness, or new heart failure symptoms rather than typical substernal chest pressure.'
    ],
    clinicalTreatments: [
      'Emergency teams rapidly restore blood flow in blocked arteries—typically through percutaneous coronary intervention (PCI/coronary stenting) or, when PCI is not immediately available, clot-dissolving fibrinolytic therapy.',
      'Hospital clinicians commonly administer antiplatelet agents (such as aspirin plus a P2Y12 inhibitor) and anticoagulants to prevent further clot propagation.',
      'Medical teams often discuss nitrates, beta-blockers, supplemental oxygen (when SpO2 is low), and pain control to reduce cardiac workload and myocardial oxygen demand.',
      'After stabilization, cardiology teams typically initiate high-intensity statins, guideline-directed secondary prevention medications, and structured cardiac rehabilitation.'
    ],
    complicationsAndOutlook: [
      'Without rapid reperfusion, heart muscle necrosis can cause life-threatening arrhythmias (ventricular fibrillation or tachycardia), cardiogenic shock, acute heart failure, mechanical wall/valve rupture, or sudden cardiac death.',
      'Early recognition and timely PCI dramatically improve survival and preserve pumping function, with most patients transitioning from hospital monitoring to multi-week cardiac rehabilitation.',
      'Long-term outlook depends on infarct size, residual ventricular function, and consistent adherence to risk-factor control and cardiac rehabilitation.'
    ],
    prevention: [
      'Control core cardiovascular risk factors through blood pressure management, lipid lowering, diabetes control, and complete smoking/vaping cessation (AHA Life’s Essential 8).',
      'Maintain regular aerobic physical activity (at least 150 minutes/week of moderate activity as cleared by a clinician) and a heart-healthy dietary pattern rich in vegetables, whole grains, and unsaturated fats.',
      'After a prior cardiac event, attend structured cardiac rehabilitation and stay consistent with clinician-prescribed secondary prevention therapies and follow-up visits.'
    ],
    selfCareAndManagement: [
      'STOP activity immediately, sit or lie calmly, and call 911 — do NOT drive yourself to the hospital.',
      'Follow EMS dispatcher instructions; dispatchers may advise chewing aspirin ONLY if you have no aspirin allergy, no active severe bleeding, and no aortic dissection signs.',
      'Unlock the front door if safely reachable and gather your medication list for paramedics.'
    ],
    contraindicationsAndCautions: [
      'Never delay calling 911 to see if pain resolves or to wait for an urgent care clinic.',
      'Do not take someone else’s nitroglycerin, and never combine nitroglycerin with PDE-5 inhibitors (sildenafil/tadalafil).',
      'Never assume chest pain in younger adults, women, or anxious individuals is benign without proper evaluation.'
    ],
    whenToSeekCare: {
      emergency911: ['Any suspected heart attack, chest pressure/squeezing, or chest pain with dyspnea, sweating, fainting, or radiation to jaw/arm/back'],
      emergencyDeptNow: ['New unexplained chest discomfort even if currently mild or intermittent'],
      urgentSameDay: ['Known stable musculoskeletal chest wall pain that is worsening or behaving differently'],
      routinePrimaryCare: ['Follow-up cardiac risk assessment only after acute causes have been formally cleared']
    },
    clinicalPearls: [
      'Normal pain relief after antacids or belching does NOT rule out acute coronary syndrome.',
      'Women, older adults, and patients with diabetes frequently present with dyspnea, nausea, jaw/back pain, or sudden fatigue without classic crushing pain.'
    ],
    calculators: ['vitals_check'],
    references: ['AHA/ACC Chest Pain & ACS Guidelines', 'WHO Interagency Integrated Triage Tool (IITT)', 'NIH MedlinePlus: Heart Attack'],
    relatedIds: ['pulmonary-embolism', 'palpitations-afib', 'hypertensive-crisis', 'gerd-peptic-ulcer', 'panic-attack-anxiety']
  },
  {
    id: 'stroke-tia',
    title: 'Acute Stroke & Transient Ischemic Attack (BE-FAST)',
    category: 'emergency',
    acuityRange: 'Tier 1 (Call 911)',
    defaultMaxTier: 1,
    icd10Hint: 'I63 / G45',
    aliases: ['brain attack', 'CVA', 'mini stroke', 'TIA', 'facial droop', 'slurred speech', 'one-sided weakness'],
    summary:
      'Stroke occurs when blood flow to part of the brain is blocked (ischemic) or a cerebral vessel ruptures (hemorrhagic). Rapid EMS activation is critical because clot-busting and endovascular treatments are strictly time-dependent ("time is brain"). Even resolved symptoms (TIA) carry high immediate stroke risk.',
    primarySymptoms: ['facial droop', 'arm weakness', 'one-sided weakness', 'slurred speech', 'aphasia', 'sudden vision loss', 'sudden severe imbalance'],
    associatedSymptoms: ['confusion', 'sudden severe headache', 'numbness on one side', 'double vision', 'difficulty walking', 'trouble understanding speech'],
    redFlags: [
      'BE-FAST positive: Balance loss, Eye/vision loss, Face drooping, Arm/leg weakness or numbness, Speech slurred/garbled',
      'Sudden confusion or difficulty understanding simple statements',
      'Sudden "worst headache of life" with neurologic deficits or vomiting',
      'Transient symptoms that resolved minutes later (TIA still requires emergency evaluation)'
    ],
    historyQuestions: [
      'Time Last Known Well: What exact time was the person last seen completely normal? (Critical for emergency stroke team)',
      'BE-FAST Check: Is one side of the face drooping, one arm drifting downward, or speech slurred/confused?',
      'Blood Thinners & Conditions: Does the person take anticoagulants (warfarin, apixaban, rivaroxaban) or have diabetes (check blood glucose if possible)?'
    ],
    differentialDiagnoses: [
      { articleId: 'diabetic-emergencies', label: 'Severe Hypoglycemia', distinguishingClue: 'Low blood sugar can perfectly mimic stroke; check fingerstick glucose if available without delaying 911.', mustNotMiss: true },
      { articleId: 'secondary-thunderclap-headache', label: 'Subarachnoid Hemorrhage', distinguishingClue: 'Abrupt thunderclap headache peaking within seconds, often with neck stiffness or vomiting.', mustNotMiss: true },
      { articleId: 'migraine', label: 'Migraine with Aura', distinguishingClue: 'Gradual spreading visual/sensory aura over 5–20 minutes in a patient with identical prior episodes; new/first neuro deficit still needs ER.', mustNotMiss: false },
      { articleId: 'vertigo-bppv', label: 'Peripheral Vertigo (BPPV)', distinguishingClue: 'Brief (< 1 min) spinning triggered by head turns without diplopia, weakness, dysarthria, or severe gait ataxia.', mustNotMiss: false }
    ],
    riskFactors: ['Hypertension', 'Atrial fibrillation', 'Prior stroke or TIA', 'Diabetes', 'Smoking', 'Carotid artery disease', 'Hypercoagulable states'],
    diagnosticWorkup: ['Immediate non-contrast head CT to exclude hemorrhage', 'CT angiography / brain MRI', 'Point-of-care blood glucose', 'ECG and coagulation panel'],
    medlinePlusId: 'mp-stroke',
    causes: [
      'Ischemic stroke (~87% of cases) results from a blood clot blocking a cerebral artery—either forming locally on atherosclerotic plaque (thrombotic) or traveling from the heart or carotid arteries (embolic, especially in atrial fibrillation).',
      'Hemorrhagic stroke (~13% of cases) occurs when a weakened cerebral blood vessel ruptures—most commonly from chronic uncontrolled hypertension, cerebral aneurysms, or arteriovenous malformations.',
      'Transient ischemic attack (TIA) is a temporary blockage that resolves before permanent brain infarction, serving as an urgent warning of high short-term stroke risk.'
    ],
    atypicalPresentations: [
      'Posterior circulation (brainstem/cerebellar) strokes often lack classic facial droop or arm weakness, presenting instead with sudden severe vertigo, double vision, trouble swallowing, or inability to walk straight.',
      'Women can more frequently report non-traditional accompanying symptoms such as sudden generalized weakness, confusion, disorientation, or abrupt severe headache alongside focal deficits.',
      'Older adults or patients with prior strokes may present with sudden worsening confusion, abrupt loss of vision in one visual field, or sudden inability to find or understand words (aphasia) without obvious paralysis.'
    ],
    clinicalTreatments: [
      'For eligible acute ischemic strokes within narrow time windows from "last known well," stroke teams may administer IV thrombolytic therapy (tenecteplase or alteplase) once CT excludes hemorrhage.',
      'For large-vessel occlusions, specialized neurointerventional teams frequently perform mechanical thrombectomy to physically retrieve the clot from the cerebral artery.',
      'For hemorrhagic strokes, emergency teams prioritize rapid blood pressure control, reversal of any anticoagulants, intracranial pressure management, and neurosurgical evaluation when indicated.',
      'Following acute stabilization, clinicians typically initiate antiplatelet or anticoagulation therapy (for ischemic causes), statins, swallowing safety screening, and early multidisciplinary stroke rehabilitation.'
    ],
    complicationsAndOutlook: [
      'Untreated or delayed stroke can result in permanent paralysis, speech/language impairment, swallowing difficulties (aspiration pneumonia risk), vascular cognitive impairment, cerebral edema, or death.',
      'A TIA carries an elevated risk of a full stroke within the first 48 hours to 90 days, making immediate diagnostic workup and secondary prevention critical.',
      'Functional recovery is fastest during the first 3–6 months with intensive physical, occupational, and speech therapy, and meaningful improvements can continue for a year or longer.'
    ],
    prevention: [
      'Strict blood pressure control is the single most impactful modifiable measure to prevent both ischemic and hemorrhagic strokes.',
      'Detect and appropriately manage atrial fibrillation, diabetes, high cholesterol, and carotid artery stenosis with your clinician.',
      'Avoid tobacco smoking, limit excessive alcohol, stay physically active, and follow a low-sodium heart-healthy diet.'
    ],
    selfCareAndManagement: [
      'Call 911 immediately — EMS pre-notifies stroke centers and gets faster CT imaging than walk-in arrivals.',
      'Note the EXACT "last known well" timestamp.',
      'Do NOT give food, water, or aspirin (risk of aspiration or worsening a hemorrhagic stroke before CT).'
    ],
    contraindicationsAndCautions: [
      'NEVER give aspirin before a CT scan rules out brain hemorrhage.',
      'Do not wait to see if symptoms resolve; even resolved TIA symptoms require immediate ED evaluation.'
    ],
    whenToSeekCare: {
      emergency911: ['Any positive BE-FAST sign, sudden focal weakness/numbness, acute speech or vision loss, or sudden inability to walk'],
      emergencyDeptNow: ['Symptoms resembling a stroke that resolved on their own within the past 48 hours (possible TIA)'],
      urgentSameDay: ['Subacute mild sensory changes evaluated by clinician clearance'],
      routinePrimaryCare: ['Long-term blood pressure, atrial fibrillation, and cholesterol stroke prevention']
    },
    clinicalPearls: [
      'Documenting the exact "last known well" time is one of the highest-value facts to hand paramedics.',
      'Posterior circulation strokes can present primarily with sudden severe dizziness, double vision, and inability to walk straight.'
    ],
    calculators: ['befast', 'vitals_check'],
    references: ['AHA/ASA Acute Ischemic Stroke Guidelines', 'CDC Stroke Signs & Symptoms (BE-FAST)', 'NIH MedlinePlus: Stroke'],
    relatedIds: ['secondary-thunderclap-headache', 'vertigo-bppv', 'diabetic-emergencies', 'palpitations-afib', 'hypertensive-crisis']
  },
  {
    id: 'anaphylaxis',
    title: 'Anaphylaxis & Severe Allergic Reaction',
    category: 'emergency',
    acuityRange: 'Tier 1 (Call 911)',
    defaultMaxTier: 1,
    icd10Hint: 'T78.2',
    aliases: ['severe allergic reaction', 'throat closing', 'epipen emergency', 'allergic shock'],
    summary:
      'Anaphylaxis is a rapid, potentially fatal multi-system allergic reaction involving airway swelling, breathing compromise, or dangerous blood pressure drop. Intramuscular epinephrine is the only first-line life-saving treatment, and emergency medical care is mandatory even after epinephrine improves symptoms due to biphasic rebound risk.',
    primarySymptoms: ['throat swelling', 'tongue swelling', 'wheezing', 'shortness of breath', 'hives', 'dizziness', 'stridor'],
    associatedSymptoms: ['hoarse voice', 'difficulty swallowing', 'flushing', 'abdominal cramps', 'vomiting', 'fainting', 'sense of impending doom'],
    redFlags: [
      'Swelling of lips, tongue, throat, or uvula, or sudden hoarseness/stridor',
      'Difficulty breathing, wheezing, chest tightness, or drop in oxygen',
      'Lightheadedness, collapse, pale/clammy skin, or hypotension after allergen exposure',
      'Rapid hives/flushing combined with gastrointestinal symptoms (vomiting/cramps) or breathing/dizziness symptoms'
    ],
    historyQuestions: [
      'Airway & Breathing: Is there any throat tightness, tongue/lip swelling, hoarse voice, wheezing, or trouble breathing?',
      'Trigger & Timing: What food, medication, insect sting, or product exposure happened in the minutes to hours before onset?',
      'Epinephrine Access: Does the person have a prescribed epinephrine auto-injector (EpiPen / Auvi-Q) available right now?'
    ],
    differentialDiagnoses: [
      { articleId: 'urticaria-angioedema', label: 'Simple Urticaria (Hives)', distinguishingClue: 'Skin-only itchy welts with completely normal breathing, voice, swallowing, and blood pressure.', mustNotMiss: false },
      { articleId: 'asthma-exacerbation', label: 'Acute Asthma Attack', distinguishingClue: 'Wheezing/dyspnea without hives, lip/tongue swelling, or sudden hypotension (though asthma worsens anaphylaxis severity).', mustNotMiss: true },
      { articleId: 'panic-attack-anxiety', label: 'Acute Panic / Vocal Cord Dysfunction', distinguishingClue: 'No true mucosal swelling, urticaria, hypoxia, or hemodynamic instability; always err on airway safety first.', mustNotMiss: false }
    ],
    riskFactors: ['History of prior anaphylaxis', 'Food allergies (peanuts, tree nuts, shellfish, milk, eggs)', 'Insect venom allergy', 'Medication allergies (penicillins, NSAIDs, contrast)', 'Coexisting asthma'],
    diagnosticWorkup: ['Immediate clinical diagnosis (never delayed for labs)', 'Airway and hemodynamic stabilization', 'Observation for 4–8+ hours for biphasic recurrence'],
    medlinePlusId: 'mp-anaphylaxis',
    causes: [
      'Rapid IgE-mediated activation of mast cells and basophils releases massive amounts of histamine, tryptase, and leukotrienes, triggering widespread vasodilation, capillary leak, bronchospasm, and airway mucosal edema.',
      'Most common triggers include foods (peanuts, tree nuts, shellfish, fish, milk, eggs, sesame), medications (beta-lactam antibiotics, NSAIDs, neuromuscular blockers), and stinging insect venoms.',
      'Non-IgE pathways (such as radiocontrast media, latex, or exercise-dependent reactions) and idiopathic anaphylaxis can produce identical life-threatening physiology.'
    ],
    atypicalPresentations: [
      'Up to 10–20% of anaphylaxis episodes occur without hives, itching, or flushing—presenting primarily with sudden collapse, severe wheezing, or shock.',
      'Infants and young children cannot describe throat tightness and may instead show sudden hoarse crying, persistent vomiting, drooling, lethargy, irritability, or limpness.',
      'Older adults and people taking beta-blockers or ACE inhibitors may have blunted compensatory heart-rate responses, prolonged severe hypotension, or muted initial response to a single epinephrine dose.'
    ],
    clinicalTreatments: [
      'Emergency teams treat intramuscular epinephrine as the immediate first-line therapy to reverse airway swelling, relax bronchial smooth muscle, and support blood pressure.',
      'Hospital teams typically provide high-flow supplemental oxygen, rapid IV isotonic fluid resuscitation for hypotension, and inhaled bronchodilators (such as albuterol) if wheezing persists.',
      'Clinicians may add H1/H2 antihistamines or systemic corticosteroids as secondary adjuncts for skin comfort, though these never replace epinephrine.',
      'Emergency departments observe patients for 4–8+ hours (or longer if severe) to monitor for biphasic rebound reactions and arrange an epinephrine auto-injector prescription and allergist follow-up.'
    ],
    complicationsAndOutlook: [
      'Without prompt epinephrine, anaphylaxis can progress within minutes to complete upper airway obstruction, severe hypoxemia, distributive shock, cardiac arrest, and death.',
      'Biphasic reactions—a recurrence of symptoms hours after initial recovery without re-exposure—occur in roughly 5–20% of cases.',
      'With immediate intramuscular epinephrine and emergency care, the vast majority of patients recover completely within 24 hours.'
    ],
    prevention: [
      'Consult a board-certified allergist to confirm specific triggers, receive a written Anaphylaxis Emergency Action Plan, and discuss venom immunotherapy or food allergy therapies when appropriate.',
      'Carry two unexpired prescribed epinephrine auto-injectors at all times and train family members, coworkers, or school caregivers on proper use.',
      'Carefully read food and medication labels, communicate severe allergies clearly at restaurants and healthcare visits, and consider wearing a medical alert bracelet.'
    ],
    selfCareAndManagement: [
      'If a prescribed epinephrine auto-injector is available, administer IM into the outer mid-thigh IMMEDIATELY and call 911.',
      'Have the person lie flat with legs elevated if dizzy/hypotensive (or sit upright if breathing is severely labored — never force sudden standing).',
      'A second epinephrine dose may be needed after 5–15 minutes if symptoms persist while waiting for EMS.'
    ],
    contraindicationsAndCautions: [
      'Antihistamines (diphenhydramine/cetirizine) and inhalers do NOT treat anaphylactic airway swelling or shock — never substitute them for epinephrine or 911.',
      'Do not stand or walk suddenly during suspected anaphylaxis (can trigger fatal empty-ventricle collapse).'
    ],
    whenToSeekCare: {
      emergency911: ['Any throat/tongue swelling, wheezing, voice change, faintness, or multi-system symptoms after an allergen exposure — or anytime epinephrine is used'],
      emergencyDeptNow: ['Progressive facial/lip angioedema even before breathing changes'],
      urgentSameDay: ['Widespread hives without airway/GI/dizziness signs that fail to respond to OTC antihistamines'],
      routinePrimaryCare: ['Allergist referral and prescription epinephrine action plan after recovery']
    },
    clinicalPearls: [
      'Up to 10–20% of anaphylaxis cases present WITHOUT hives or skin rash — sudden shock or bronchospasm after exposure still counts.',
      'Biphasic reactions can recur hours after initial improvement, which is why ED observation is required even if epinephrine worked completely.'
    ],
    calculators: ['vitals_check'],
    references: ['WAO / AAAAI Anaphylaxis Practice Parameter', 'CDC / NIH MedlinePlus: Anaphylaxis'],
    relatedIds: ['urticaria-angioedema', 'asthma-exacerbation', 'allergic-rhinitis', 'panic-attack-anxiety']
  },
  {
    id: 'sepsis',
    title: 'Sepsis & Systemic Infection Warning',
    category: 'emergency',
    acuityRange: 'Tier 1–2 (911 / ER Now)',
    defaultMaxTier: 1,
    icd10Hint: 'A41 / R65.2',
    aliases: ['blood poisoning', 'septic shock', 'systemic infection', 'severe infection'],
    summary:
      'Sepsis is a life-threatening medical emergency triggered by the body’s dysregulated response to an infection (such as pneumonia, UTI, skin cellulitis, or abdominal infection), leading to organ dysfunction and shock. Early recognition and rapid IV antibiotics save lives.',
    primarySymptoms: ['high fever', 'hypothermia', 'confusion', 'rapid breathing', 'rapid heart rate', 'extreme weakness', 'chills'],
    associatedSymptoms: ['mottled skin', 'low blood pressure', 'little or no urination', 'severe pain', 'dizziness on standing', 'rigors'],
    redFlags: [
      'New confusion, drowsiness, slurred speech, or difficulty waking during an infection',
      'Fast breathing (RR >= 22/min), oxygen saturation < 92%, or severe shortness of breath',
      'Low blood pressure (SBP <= 100 mmHg), fainting, or cold/mottled/bluish skin',
      'Fever >= 100.4°F (or abnormally low temp < 96.8°F) in an immunocompromised, chemotherapy, elderly, or infant (< 3 months) patient',
      'No urination for > 12–18 hours or rapidly spreading dark/blistering skin redness'
    ],
    historyQuestions: [
      'Mental Status & Perfusion: Is the person confused, unusually drowsy, shivering violently, or having mottled/cold extremities?',
      'Suspected Source: Are there urinary symptoms, cough/shortness of breath, an infected wound/cellulitis, or severe abdominal pain?',
      'High-Risk Background: Is the person on chemotherapy/immunosuppressants, elderly, diabetic, or recently hospitalized/post-surgical?'
    ],
    differentialDiagnoses: [
      { articleId: 'community-acquired-pneumonia', label: 'Pneumonia', distinguishingClue: 'Most common respiratory source of sepsis; assess CRB-65 and qSOFA.', mustNotMiss: true },
      { articleId: 'uti-pyelonephritis', label: 'Pyelonephritis (Kidney Infection)', distinguishingClue: 'Flank pain, fever/chills, and urinary symptoms — common urosepsis trigger especially in older adults.', mustNotMiss: true },
      { articleId: 'bacterial-meningitis', label: 'Bacterial Meningitis', distinguishingClue: 'Fever with severe headache, stiff neck, photophobia, or petechial rash.', mustNotMiss: true },
      { articleId: 'cellulitis-skin-abscess', label: 'Severe Cellulitis / Necrotizing Infection', distinguishingClue: 'Rapidly spreading warm red skin or pain out of proportion to visible skin findings.', mustNotMiss: true }
    ],
    riskFactors: ['Age >= 65 or infants < 1 year', 'Immunocompromised / chemotherapy / steroids', 'Diabetes, kidney, or liver disease', 'Indwelling catheters or recent surgery', 'Asplenia'],
    diagnosticWorkup: ['Blood cultures & lactate level', 'Complete blood count, comprehensive metabolic panel, urinalysis', 'Chest imaging / source imaging', 'Immediate broad-spectrum IV antibiotics and IV fluids'],
    medlinePlusId: 'mp-sepsis',
    causes: [
      'Sepsis arises when an infection—most commonly bacterial pneumonia, urinary tract infection, intra-abdominal infection, or skin/soft-tissue cellulitis—triggers a dysregulated host immune cascade.',
      'Widespread endothelial injury, microvascular clotting, and capillary leak impair oxygen delivery to vital organs (brain, kidneys, lungs, liver), potentially advancing to septic shock.',
      'Although bacteria are the most frequent culprits, severe viral (influenza, COVID-19) and fungal infections can also trigger sepsis, especially in high-risk hosts.'
    ],
    atypicalPresentations: [
      'Older adults (>= 65 years) frequently lack high fever and instead present with acute confusion (delirium), sudden falls, extreme weakness, loss of appetite, or abnormally low body temperature (< 96.8°F).',
      'Immunocompromised and chemotherapy patients may show minimal localizing pain or pus because of low white blood cells (neutropenia), making an isolated fever >= 100.4°F a critical emergency.',
      'Pregnant and postpartum patients have higher baseline heart and respiratory rates that can mask early deterioration, while young infants may present mainly with poor feeding, lethargy, irritability, or mottled skin.'
    ],
    clinicalTreatments: [
      'Hospital teams follow Surviving Sepsis bundles emphasizing immediate broad-spectrum IV antibiotics—ideally within the first hour of recognition—after drawing blood cultures.',
      'Clinicians administer targeted IV crystalloid fluids and monitor serial lactate levels to restore tissue perfusion, adding vasopressor medications (such as norepinephrine) in the ICU if blood pressure remains low.',
      'Teams pursue rapid source control whenever an anatomical focus exists, such as draining an abscess, removing an infected catheter, or relieving an obstructed infected kidney stone.',
      'Supportive organ care may include supplemental oxygen or mechanical ventilation, kidney support, and tailored narrowing of antibiotics once culture results return.'
    ],
    complicationsAndOutlook: [
      'Delayed treatment rapidly increases mortality and can cause acute kidney injury, acute respiratory distress syndrome (ARDS), disseminated intravascular coagulation (DIC), limb ischemia, or multi-organ failure.',
      'Survivors—particularly after ICU care—may experience Post-Sepsis Syndrome, involving weeks to months of fatigue, muscle weakness, cognitive fog, sleep disruption, or heightened reinfection risk.',
      'Early recognition and rapid hospital antibiotic and fluid therapy significantly lower mortality and shorten recovery time.'
    ],
    prevention: [
      'Stay up to date on CDC-recommended vaccines (influenza, COVID-19, pneumococcal, RSV, meningococcal, and Hib) to prevent common sepsis-triggering infections.',
      'Practice consistent hand hygiene and keep cuts, scrapes, and surgical wounds clean, covered, and monitored for worsening redness, warmth, or pus.',
      'Manage chronic conditions such as diabetes and kidney disease closely, and seek prompt evaluation for worsening localized infections rather than waiting.',
      'People with splenectomy/asplenia or active chemotherapy should follow clinician-provided emergency fever action plans immediately.'
    ],
    selfCareAndManagement: [
      'Suspected sepsis CANNOT be managed at home — go to the Emergency Department immediately or call 911 if confused, hypotensive, or struggling to breathe.',
      'Tell triage staff immediately if the patient is on chemotherapy, immunosuppressants, or has had recent surgery.'
    ],
    contraindicationsAndCautions: [
      'Older adults and immunocompromised patients can develop severe sepsis WITHOUT a high fever (normal or low body temperature < 96.8°F is an ominous sign).'
    ],
    whenToSeekCare: {
      emergency911: ['Infection symptoms plus new confusion, trouble breathing, bluish/mottled skin, fainting, or SBP <= 100 mmHg'],
      emergencyDeptNow: ['qSOFA >= 2, fever in chemotherapy/neutropenic patients, or severe rigors with worsening systemic illness'],
      urgentSameDay: ['Localized infection with moderate fever and completely normal mental status, breathing, and hydration'],
      routinePrimaryCare: ['Mild uncomplicated viral illness with normal vitals and good oral intake']
    },
    clinicalPearls: [
      'qSOFA (RR >= 22, altered mentation, SBP <= 100) >= 2 identifies high mortality risk, but a score of 0–1 does NOT rule out early sepsis if clinical red flags exist.',
      'Always screen neutropenic/chemotherapy patients with fever >= 100.4°F directly to the Emergency Department.'
    ],
    calculators: ['qsofa', 'vitals_check'],
    references: ['Surviving Sepsis Campaign Guidelines', 'CDC: Get Ahead of Sepsis', 'WHO IITT'],
    relatedIds: ['community-acquired-pneumonia', 'uti-pyelonephritis', 'bacterial-meningitis', 'cellulitis-skin-abscess', 'fever-evaluation']
  },
  {
    id: 'pulmonary-embolism',
    title: 'Pulmonary Embolism (PE)',
    category: 'emergency',
    acuityRange: 'Tier 1 (Call 911)',
    defaultMaxTier: 1,
    icd10Hint: 'I26',
    aliases: ['blood clot in lung', 'lung clot', 'PE'],
    summary:
      'A pulmonary embolism occurs when a blood clot (usually traveling from a deep vein in the leg) blocks a pulmonary artery. It can cause sudden shortness of breath, sharp pleuritic chest pain, rapid heart rate, fainting, or sudden collapse and requires emergency evaluation.',
    primarySymptoms: ['shortness of breath', 'pleuritic chest pain', 'rapid heart rate', 'coughing up blood', 'lightheadedness', 'syncope'],
    associatedSymptoms: ['one-sided leg swelling', 'calf pain', 'anxiety', 'sweating', 'low oxygen'],
    redFlags: [
      'Sudden unexplained shortness of breath or sharp chest pain worse when taking a deep breath',
      'Fainting (syncope), severe lightheadedness, or SpO2 < 92%',
      'Coughing up blood (hemoptysis) with chest pain or dyspnea',
      'Breathing symptoms paired with one-sided leg swelling/pain, recent surgery, cancer, hormone therapy, pregnancy/postpartum, or long-haul travel'
    ],
    historyQuestions: [
      'Clot Risk Factors: Have you had surgery, hospitalization, leg immobilization, long-distance travel (> 4 hours), active cancer, or estrogen therapy/pregnancy recently?',
      'Leg Check: Do you have swelling, warmth, or tenderness in one calf or thigh?',
      'Severity & Breathing: Does the chest pain sharpen when you inhale deeply, and are you feeling dizzy or short of breath at rest?'
    ],
    differentialDiagnoses: [
      { articleId: 'deep-vein-thrombosis', label: 'Deep Vein Thrombosis (DVT)', distinguishingClue: 'Often coexists as the clot source in the calf or thigh.', mustNotMiss: true },
      { articleId: 'acute-coronary-syndrome', label: 'Acute Coronary Syndrome', distinguishingClue: 'Pressure-like chest pain radiating to arm/jaw rather than sharp pleuritic pain, though presentations overlap.', mustNotMiss: true },
      { articleId: 'community-acquired-pneumonia', label: 'Pneumonia', distinguishingClue: 'Fever and productive cough are more prominent, though PE can cause low-grade fever.', mustNotMiss: true },
      { articleId: 'panic-attack-anxiety', label: 'Panic Attack', distinguishingClue: 'Must NEVER be assumed in patients with clot risk factors, hypoxia, or persistent tachycardia.', mustNotMiss: false }
    ],
    riskFactors: ['Recent surgery or immobilization (> 3 days)', 'Prior DVT or PE', 'Active malignancy', 'Pregnancy or postpartum (up to 6–12 weeks)', 'Estrogen-containing birth control or HRT', 'Long flights/car rides', 'Obesity or thrombophilia'],
    diagnosticWorkup: ['Wells PE / PERC clinical probability stratification', 'D-dimer blood test (low-risk rule-out) or CT Pulmonary Angiography (CTPA)', 'ECG, pulse oximetry, lower-extremity Doppler ultrasound'],
    medlinePlusId: 'mp-pulmonary-embolism',
    causes: [
      'Most pulmonary emboli originate as deep vein thrombi (blood clots) in the lower extremities or pelvis that detach and travel through the right heart into the pulmonary arteries.',
      'Clot formation is driven by Virchow’s triad: venous stasis (immobility, long flights, hospitalization), endothelial injury (surgery, trauma, catheters), and hypercoagulability (cancer, pregnancy, estrogen therapy, inherited thrombophilias).',
      'Blocking pulmonary blood flow impairs gas exchange and sharply increases resistance against the right ventricle, which can trigger acute right heart strain and circulatory collapse.'
    ],
    atypicalPresentations: [
      'Pregnant and postpartum patients (up to 6–12 weeks after delivery) face markedly elevated clot risk, and mild baseline shortness of breath or leg swelling of pregnancy can mask early PE symptoms.',
      'Older adults may present primarily with unexplained syncope, sudden confusion, or gradual exertional breathlessness rather than sharp pleuritic chest pain.',
      'Small peripheral emboli can mimic mild musculoskeletal chest pain, asthma flare, or anxiety, with persistent resting tachycardia (> 100 bpm) as the only early clue.'
    ],
    clinicalTreatments: [
      'Hospital clinicians typically start prompt anticoagulation (such as low-molecular-weight heparin, unfractionated heparin, or direct oral anticoagulants) to halt further clot growth while the body dissolves existing thrombus.',
      'Emergency teams provide supplemental oxygen and cautious hemodynamic support for low oxygen levels or right heart strain.',
      'For massive or high-risk PE with shock, specialty teams may discuss systemic thrombolysis ("clot-busters") or catheter-directed thrombectomy/thrombolysis.',
      'Clinicians generally continue anticoagulation for at least 3–6 months (or longer for unprovoked/recurrent clots or active cancer) and evaluate underlying triggers.'
    ],
    complicationsAndOutlook: [
      'Untreated PE carries high risk of sudden cardiac arrest, acute right ventricular failure, recurrent fatal embolization, and pulmonary infarction.',
      'Most patients diagnosed and anticoagulated promptly recover steadily over several weeks to months, though a minority develop persistent exertional breathlessness or chronic thromboembolic pulmonary hypertension (CTEPH).',
      'Follow-up with primary care, hematology, or pulmonology ensures safe anticoagulation duration and monitors recovery of exercise tolerance.'
    ],
    prevention: [
      'During long flights or road trips (> 4 hours), stand and walk periodically, flex calf muscles and ankles while seated, and stay well hydrated.',
      'After surgery, hospitalization, or childbirth, follow clinician instructions for early ambulation, compression devices, and prescribed short-term preventive blood thinners when indicated.',
      'Discuss personal or family clot history before starting estrogen-containing contraceptives or hormone therapy, and address modifiable risks like smoking and prolonged sedentariness.'
    ],
    selfCareAndManagement: [
      'Call 911 if severely short of breath, dizzy, fainting, coughing blood, or having chest pain; do not drive yourself.',
      'If symptoms are milder but PE risk factors are present, have someone take you to the Emergency Department immediately.'
    ],
    contraindicationsAndCautions: [
      'Do NOT massage a swollen painful calf (can theoretically dislodge clot fragments).',
      'PERC rule only applies if clinician pre-test probability is genuinely low.'
    ],
    whenToSeekCare: {
      emergency911: ['Sudden dyspnea, pleuritic chest pain with dizziness/fainting, hemoptysis, or SpO2 < 92%'],
      emergencyDeptNow: ['Any suspected PE, unexplained tachycardia + dyspnea, or chest pain/dyspnea with DVT risk factors'],
      urgentSameDay: ['Not appropriate for suspected PE — evaluate in ED where CTPA/D-dimer are available'],
      routinePrimaryCare: ['Anticoagulation follow-up only after formal emergency diagnosis and stabilization']
    },
    clinicalPearls: [
      'Unexplained persistent tachycardia (HR > 100 bpm) + dyspnea is a classic subtle clue to PE.',
      'Postpartum patients remain at elevated VTE risk for at least 6 weeks after delivery.'
    ],
    calculators: ['wells_pe', 'perc', 'vitals_check'],
    references: ['ESC / CHEST Pulmonary Embolism Guidelines', 'MDCalc Wells PE & PERC Criteria', 'NIH MedlinePlus: Pulmonary Embolism'],
    relatedIds: ['deep-vein-thrombosis', 'acute-coronary-syndrome', 'community-acquired-pneumonia', 'asthma-exacerbation', 'panic-attack-anxiety']
  },
  {
    id: 'bacterial-meningitis',
    title: 'Bacterial Meningitis & CNS Infection Red Flags',
    category: 'emergency',
    acuityRange: 'Tier 1 (Call 911)',
    defaultMaxTier: 1,
    icd10Hint: 'G00–G03',
    aliases: ['meningitis', 'stiff neck and fever', 'brain lining infection'],
    summary:
      'Meningitis is inflammation of the membranes surrounding the brain and spinal cord. Bacterial meningitis progresses rapidly over hours and can be fatal or cause permanent neurological injury without immediate IV antibiotics in an Emergency Department.',
    primarySymptoms: ['fever', 'severe headache', 'stiff neck', 'confusion', 'photophobia', 'non-blanching rash'],
    associatedSymptoms: ['nausea', 'vomiting', 'seizure', 'extreme drowsiness', 'irritability in infants'],
    redFlags: [
      'Fever combined with severe headache and stiff neck (pain/inability to touch chin to chest)',
      'New purple/red pinpoint spots (petechiae) or bruise-like rash that does NOT fade when pressed with a clear glass',
      'Confusion, lethargy, difficulty waking, seizures, or focal neurologic signs',
      'Infants with fever, inconsolable high-pitched crying, bulging soft spot (fontanelle), or limpness'
    ],
    historyQuestions: [
      'Meningeal Signs: Do you have a fever along with neck stiffness (hurts to bend chin forward) or severe light sensitivity?',
      'Rash & Mentation: Have you noticed any spreading purple/red spots on the skin, confusion, or unusual sleepiness?',
      'Exposures & Context: Any recent ear/sinus infection, close contact with meningitis, college dorm living, or immunocompromise?'
    ],
    differentialDiagnoses: [
      { articleId: 'secondary-thunderclap-headache', label: 'Subarachnoid Hemorrhage', distinguishingClue: 'Abrupt maximal headache within seconds; stiff neck can occur without initial fever.', mustNotMiss: true },
      { articleId: 'sepsis', label: 'Sepsis / Meningococcemia', distinguishingClue: 'Petechial rash and shock can accompany bacterial meningitis directly.', mustNotMiss: true },
      { articleId: 'migraine', label: 'Migraine', distinguishingClue: 'Headache with photophobia/nausea, typically WITHOUT high fever, true nuchal rigidity, or altered mental status.', mustNotMiss: false },
      { articleId: 'influenza-covid19', label: 'Influenza / Viral Illness', distinguishingClue: 'Fever, myalgias, and mild neck ache without true rigidity, confusion, or petechiae.', mustNotMiss: false }
    ],
    riskFactors: ['Unvaccinated status (meningococcal, pneumococcal, Hib)', 'Congregate living (dorms, barracks)', 'Infants and older adults', 'Immunocompromise or asplenia', 'Recent skull base fracture or neurosurgery'],
    diagnosticWorkup: ['Immediate empiric IV antibiotics & dexamethasone', 'Blood cultures and lumbar puncture (CSF analysis)', 'Head CT before LP if focal deficit, seizure, or altered mentation'],
    medlinePlusId: 'mp-meningitis',
    causes: [
      'Bacterial invasion of the meninges and cerebrospinal fluid—most commonly Streptococcus pneumoniae, Neisseria meningitidis, Group B Streptococcus (newborns), or Listeria monocytogenes (older adults, pregnant, immunocompromised)—triggers intense intracranial inflammation.',
      'Pathogens typically reach the meninges via the bloodstream (bacteremia) or direct spread from adjacent sinus, middle-ear, or mastoid infections, or after skull trauma/neurosurgery.',
      'Viral (enteroviruses, herpesviruses) and fungal causes also produce meningitis, though bacterial meningitis progresses far more rapidly and is an immediate life threat.'
    ],
    atypicalPresentations: [
      'Infants and neonates rarely exhibit a stiff neck; instead they present with fever or hypothermia, inconsolable high-pitched crying, poor feeding, lethargy, vomiting, or a bulging fontanelle.',
      'Older adults and immunocompromised patients often present predominantly with sudden confusion, drowsiness, or subtle fever without prominent headache or classic nuchal rigidity.',
      'Partially treated meningitis (after recent oral antibiotics for an ear or sinus infection) can blunt fever and classic signs while still causing serious progression.'
    ],
    clinicalTreatments: [
      'Emergency teams administer empiric broad-spectrum IV antibiotics immediately upon suspicion—never delaying therapy while awaiting lumbar puncture or CT results.',
      'Clinicians frequently give IV dexamethasone before or alongside the first antibiotic dose to reduce brain inflammation and lower neurologic complication risk in suspected pneumococcal meningitis.',
      'Hospital teams provide close ICU-level monitoring, IV fluids, fever and seizure management, and intracranial pressure support as needed.',
      'Public health and clinical teams coordinate prophylactic antibiotics for close household or roommate contacts when Neisseria meningitidis is identified.'
    ],
    complicationsAndOutlook: [
      'Without immediate IV antibiotics, bacterial meningitis can rapidly cause fatal septic shock, brain swelling, herniation, strokes, or refractory seizures.',
      'Even with treatment, survivors can occasionally face lasting complications such as hearing loss, cognitive or memory changes, epilepsy, or limb injury from meningococcemia.',
      'Prompt emergency care markedly improves survival and neurologic recovery, with inpatient IV antibiotic courses typically lasting 7–21 days depending on the organism.'
    ],
    prevention: [
      'Stay current with CDC-recommended meningitis vaccines: MenACWY and MenB (adolescents, college students, and high-risk groups), pneumococcal vaccines (infants, older adults, chronic conditions), and Hib (routine childhood series).',
      'Pregnant individuals and older/immunocompromised adults should avoid unpasteurized dairy and high-risk ready-to-eat deli foods to reduce Listeria meningitis risk.',
      'Close contacts of someone diagnosed with meningococcal meningitis should promptly contact a clinician or health department regarding preventive post-exposure antibiotics.'
    ],
    selfCareAndManagement: [
      'Suspected meningitis is a true emergency — call 911 or go immediately to the nearest Emergency Department.',
      'Do not wait for all classic symptoms to appear; many patients lack one part of the classic triad.'
    ],
    contraindicationsAndCautions: [
      'Do not delay emergency care by trying fever reducers or waiting until morning if stiff neck + fever or confusion are present.'
    ],
    whenToSeekCare: {
      emergency911: ['Fever + stiff neck + confusion/lethargy, seizure, or non-blanching purple/petechial rash'],
      emergencyDeptNow: ['Fever + severe new headache + photophobia or neck rigidity, or fever in infant < 3 months'],
      urgentSameDay: ['Not appropriate when meningitis is suspected'],
      routinePrimaryCare: ['Preventive meningitis vaccinations (MenACWY, MenB, pneumococcal)']
    },
    clinicalPearls: [
      'The classic triad (fever, stiff neck, altered mental status) is present in fewer than half of bacterial meningitis cases — two of four (including headache) should prompt emergency evaluation.',
      'The "glass test" (pressing a clear glass against a rash — spots stay visible) can flag meningococcal petechiae, though absence of rash never rules out meningitis.'
    ],
    calculators: ['qsofa', 'vitals_check'],
    references: ['IDSA Bacterial Meningitis Guidelines', 'CDC Meningitis Clinical Signs', 'NIH MedlinePlus: Meningitis'],
    relatedIds: ['secondary-thunderclap-headache', 'sepsis', 'fever-evaluation', 'migraine']
  },
  {
    id: 'diabetic-emergencies',
    title: 'Diabetic Emergencies (DKA & Severe Hypoglycemia)',
    category: 'emergency',
    acuityRange: 'Tier 1–2 (911 / ER Now)',
    defaultMaxTier: 1,
    icd10Hint: 'E10.1 / E11.1 / E16.2',
    aliases: ['low blood sugar', 'high blood sugar', 'DKA', 'diabetic ketoacidosis', 'hypoglycemia', 'insulin shock'],
    summary:
      'Acute glycemic emergencies include severe hypoglycemia (dangerously low blood glucose < 54–70 mg/dL, which rapidly starves the brain) and diabetic ketoacidosis / HHS (dangerously high glucose with dehydration, acidosis, nausea/vomiting, and deep rapid breathing). Both require urgent intervention.',
    primarySymptoms: ['shakiness', 'sweating', 'confusion', 'excessive thirst', 'frequent urination', 'nausea', 'vomiting', 'fruity breath'],
    associatedSymptoms: ['abdominal pain', 'deep rapid breathing', 'slurred speech', 'seizure', 'drowsiness', 'weakness'],
    redFlags: [
      'Hypoglycemia (< 70 mg/dL) with confusion, inability to swallow safely, seizure, or unconsciousness',
      'Blood glucose persistently > 250–300 mg/dL with vomiting, abdominal pain, fruity/acetone breath, deep fast breathing (Kussmaul), or moderate/large ketones',
      'Inability to keep down fluids in any person with Type 1 diabetes',
      'Severe blood sugar > 600 mg/dL or altered mental status (possible HHS)'
    ],
    historyQuestions: [
      'Current Glucose & Ketones: What is the latest blood glucose reading (and ketone strip reading if available)?',
      'Alertness & Swallowing: Is the person fully awake and able to swallow safely right now?',
      'Insulin & Medications: Do they take insulin, sulfonylureas (glipizide/glyburide), or SGLT2 inhibitors (empagliflozin/dapagliflozin — can cause euglycemic DKA)?'
    ],
    differentialDiagnoses: [
      { articleId: 'stroke-tia', label: 'Acute Stroke', distinguishingClue: 'Hypoglycemia can cause focal weakness and slurred speech — always check glucose.', mustNotMiss: true },
      { articleId: 'sepsis', label: 'Sepsis / Underlying Infection', distinguishingClue: 'Infection is the #1 precipitant of DKA and HHS.', mustNotMiss: true },
      { articleId: 'acute-gastroenteritis', label: 'Acute Gastroenteritis', distinguishingClue: 'Vomiting in a person with diabetes can both mimic and trigger DKA.', mustNotMiss: false },
      { articleId: 'dehydration-rehydration', label: 'Severe Dehydration', distinguishingClue: 'Hyperglycemia drives massive osmotic fluid loss requiring IV resuscitation.', mustNotMiss: false }
    ],
    riskFactors: ['Type 1 or insulin-treated Type 2 diabetes', 'Missed insulin doses or pump failure', 'Acute infection or illness ("sick days")', 'Sulfonylurea use', 'SGLT2 inhibitor use during fasting/illness'],
    diagnosticWorkup: ['Point-of-care glucose & serum/urine ketones', 'Basic metabolic panel (potassium, anion gap, bicarbonate) and venous blood gas', 'Infection workup & ECG'],
    medlinePlusId: 'mp-diabetes',
    causes: [
      'Severe hypoglycemia occurs when excess insulin or insulin-secreting medications (such as sulfonylureas) outpace carbohydrate intake, heightened physical exertion, alcohol use, or impaired kidney clearance.',
      'Diabetic ketoacidosis (DKA) develops when severe insulin deficiency forces the body to break down fat into acidic ketones, most often triggered by acute infection, missed insulin doses, insulin pump failure, or newly diagnosed Type 1 diabetes.',
      'Hyperosmolar hyperglycemic state (HHS) occurs primarily in Type 2 diabetes when profound hyperglycemia (> 600 mg/dL) drives massive osmotic dehydration and confusion without marked ketoacidosis.',
      'SGLT2 inhibitor medications can precipitate "euglycemic DKA" during fasting, illness, surgery, or dehydration even when blood glucose readings stay below 250 mg/dL.'
    ],
    atypicalPresentations: [
      'People with long-standing diabetes or recurrent low blood sugars can develop hypoglycemia unawareness—losing early shakiness and sweating warnings and progressing directly to confusion, slurred speech, or collapse.',
      'Pregnant patients with diabetes and individuals taking SGLT2 inhibitors can develop full-blown ketoacidosis with normal or only mildly elevated blood sugars (< 250 mg/dL).',
      'Children and older adults in DKA or HHS may present predominantly with isolated abdominal pain/vomiting (mimicking gastroenteritis or appendicitis) or sudden delirium mimicking stroke.'
    ],
    clinicalTreatments: [
      'For severe hypoglycemia when a patient cannot safely swallow, emergency teams administer IV dextrose or intramuscular/intranasal glucagon and monitor blood glucose closely—especially for 12–24 hours after sulfonylurea overdoses.',
      'For DKA and HHS, hospital teams use protocolized IV fluid resuscitation to correct severe dehydration, continuous IV insulin infusion to shut down ketone production, and meticulous potassium/electrolyte replacement.',
      'Clinicians simultaneously search for and treat underlying triggers such as pneumonia, urinary tract infection, myocardial infarction, or insulin delivery device malfunctions.',
      'Before discharge, diabetes care teams adjust insulin/medication regimens and review structured sick-day rules and emergency glucagon access.'
    ],
    complicationsAndOutlook: [
      'Untreated severe hypoglycemia can rapidly trigger seizures, coma, cardiac arrhythmias, or permanent neurologic injury; untreated DKA/HHS can lead to fatal electrolyte shifts (hypokalemia/hyperkalemia), shock, venous thrombosis, or cerebral edema (especially in children).',
      'Most mild-to-moderate hypoglycemic episodes resolve within 15–30 minutes of oral carbohydrates, whereas DKA/HHS typically requires 1–3 days of closely monitored inpatient care.',
      'Structured follow-up, continuous glucose monitoring (CGM), and sick-day planning significantly lower recurrence risk.'
    ],
    prevention: [
      'Maintain a written diabetes "sick-day plan" with your clinician: never stop basal insulin completely during illness, hydrate actively, and check blood glucose and ketones more frequently.',
      'Use regular blood glucose monitoring or a continuous glucose monitor (CGM) with low-glucose alerts, and carry fast-acting carbohydrates plus unexpired emergency glucagon if using insulin.',
      'Review medication adjustments with your clinician before fasting, heavy exercise, surgery, or illness—especially regarding SGLT2 inhibitors and insulin pump backup supplies.',
      'Educate family members, friends, and coworkers on recognizing hypoglycemia symptoms and administering nasal or injectable glucagon.'
    ],
    selfCareAndManagement: [
      'Awake & able to swallow with low glucose (< 70 mg/dL): Follow the 15-15 Rule — 15 g fast-acting carbohydrate (4 oz juice/regular soda or glucose tabs), recheck in 15 minutes, repeat if still < 70 mg/dL, then eat a balanced snack.',
      'Unconscious, seizing, or unable to swallow with low sugar: Call 911 immediately and administer prescribed emergency glucagon (nasal or injectable) if available — do NOT put food or liquid into the mouth.',
      'Suspected DKA (high sugar + vomiting/ketones/abdominal pain/fast breathing): Go to the Emergency Department immediately for IV fluids, insulin, and electrolyte monitoring.'
    ],
    contraindicationsAndCautions: [
      'NEVER put food, juice, or gel into the mouth of an unconscious or seizing person (choking/aspiration hazard).',
      'SGLT2 inhibitors can cause "euglycemic DKA" where glucose is < 250 mg/dL despite dangerous ketoacidosis.'
    ],
    whenToSeekCare: {
      emergency911: ['Unresponsive, seizing, severely confused, or unable to swallow with low/high glucose, or glucagon administered'],
      emergencyDeptNow: ['Suspected DKA (vomiting, abdominal pain, ketones, deep fast breathing), glucose > 400–500 mg/dL with symptoms, or sulfonylurea hypoglycemia (long-acting rebound risk)'],
      urgentSameDay: ['Repeated low sugars or persistent glucose > 300 mg/dL without vomiting/ketones'],
      routinePrimaryCare: ['Diabetes medication adjustment and sick-day action plan review']
    },
    clinicalPearls: [
      'Sulfonylureas (glipizide, glyburide, glimepiride) cause prolonged hypoglycemia that frequently rebounds after initial oral sugar — ED monitoring is often needed.',
      'Vomiting + abdominal pain in Type 1 diabetes is DKA until proven otherwise.'
    ],
    calculators: ['vitals_check', 'dehydration'],
    references: ['ADA Standards of Care in Diabetes', 'CDC Diabetes Emergencies', 'NIH MedlinePlus: Diabetic Ketoacidosis'],
    relatedIds: ['stroke-tia', 'sepsis', 'dehydration-rehydration', 'acute-gastroenteritis']
  },
  {
    id: 'acute-abdomen-ectopic',
    title: 'Acute Abdomen & Ruptured Ectopic Pregnancy Red Flags',
    category: 'emergency',
    acuityRange: 'Tier 1–2 (911 / ER Now)',
    defaultMaxTier: 1,
    icd10Hint: 'R10.0 / O00',
    aliases: ['severe stomach pain', 'ectopic pregnancy', 'rigid belly', 'internal bleeding', 'ruptured aneurysm'],
    summary:
      'An "acute abdomen" refers to sudden, severe abdominal pain indicating a potentially life-threatening intra-abdominal emergency — such as ruptured ectopic pregnancy, perforated viscus, bowel ischemia, strangulated hernia, or abdominal aortic aneurysm (AAA). Immediate emergency evaluation is essential.',
    primarySymptoms: ['severe abdominal pain', 'rigid abdomen', 'dizziness', 'fainting', 'vaginal bleeding in pregnancy', 'shoulder tip pain'],
    associatedSymptoms: ['nausea', 'vomiting blood', 'black tarry stools', 'fever', 'rapid heart rate', 'pain worse with movement or bumps'],
    redFlags: [
      'Severe abdominal or pelvic pain in anyone who is pregnant or could be pregnant — especially with dizziness, fainting, vaginal bleeding, or shoulder-tip pain (ectopic pregnancy emergency)',
      'Board-like rigid/hard abdomen or excruciating pain with light touch, coughing, or car bumps (peritonitis)',
      'Sudden tearing abdominal/back pain with faintness in adults > 50 or with hypertension/smoking (possible AAA)',
      'Vomiting blood (coffee-ground or bright red), passing black tarry or maroon stools, or fainting'
    ],
    historyQuestions: [
      'Pregnancy Possibility: Is there ANY chance of pregnancy (missed/late period, positive test, childbearing potential)?',
      'Perfusion & Peritonitis: Are you feeling faint, dizzy on standing, or having severe pain with any movement or gentle touch to the belly?',
      'GI Bleeding & Trauma: Any vomiting blood, black/bloody stools, recent abdominal injury, or blood thinner use?'
    ],
    differentialDiagnoses: [
      { articleId: 'acute-appendicitis', label: 'Acute Appendicitis', distinguishingClue: 'Pain migrating from periumbilical area to right lower quadrant with anorexia and low-grade fever.', mustNotMiss: true },
      { articleId: 'cholecystitis-biliary-colic', label: 'Acute Cholecystitis', distinguishingClue: 'Right upper quadrant pain radiating to right shoulder/back with fever or post-fatty-meal trigger.', mustNotMiss: true },
      { articleId: 'constipation-bowel-obstruction', label: 'Bowel Obstruction', distinguishingClue: 'Crampy severe pain, abdominal distension, vomiting, and inability to pass gas or stool.', mustNotMiss: true },
      { articleId: 'kidney-stones', label: 'Kidney Stones (Nephrolithiasis)', distinguishingClue: 'Waves of severe flank-to-groin pain with restlessness (hard to lie still) rather than lying motionless.', mustNotMiss: false }
    ],
    riskFactors: ['Possible/early pregnancy or prior ectopic/PID/IUD', 'Age > 60 with vascular disease or smoking (AAA)', 'Anticoagulant or chronic NSAID use (perforated ulcer/bleed)', 'Prior abdominal surgeries (adhesions)'],
    diagnosticWorkup: ['STAT urine/serum pregnancy test (beta-hCG)', 'Hemodynamic assessment, CBC, type & screen, metabolic panel, lipase', 'Pelvic/abdominal ultrasound or CT abdomen/pelvis', 'Emergent surgical or OB/GYN consultation'],
    medlinePlusId: 'mp-ectopic-pregnancy',
    causes: [
      'Ectopic pregnancy occurs when a fertilized egg implants outside the uterine cavity (most commonly a fallopian tube), often linked to prior tubal scarring from pelvic inflammatory disease, endometriosis, prior ectopic pregnancy, or tubal surgery; rupture causes rapid internal hemorrhage.',
      'Perforated abdominal organs (such as a perforated peptic ulcer, ruptured appendix, or perforated diverticulum) spill digestive contents and bacteria into the peritoneal cavity, triggering chemical and bacterial peritonitis.',
      'Vascular catastrophes include ruptured abdominal aortic aneurysm (AAA), acute mesenteric ischemia (clot cutting off intestinal blood flow), and twisted organs (ovarian or testicular torsion, bowel volvulus).',
      'Severe upper or lower GI hemorrhage from bleeding ulcers, esophageal varices, or diverticula can rapidly produce hemorrhagic shock alongside abdominal pain.'
    ],
    atypicalPresentations: [
      'Older adults, immunocompromised patients, and those on chronic corticosteroids frequently have muted abdominal tenderness, minimal rigidity, and absent fever despite life-threatening perforation or bowel ischemia.',
      'In early ruptured ectopic pregnancy, patients may report light irregular spotting mistaken for a period, or predominantly dizziness, fainting, and referred shoulder-tip pain with surprisingly modest pelvic pain.',
      'Pregnant patients in the second or third trimester have displaced abdominal organs (for example, the appendix shifts upward toward the right upper abdomen), obscuring classic pain locations.'
    ],
    clinicalTreatments: [
      'Emergency teams prioritize rapid hemodynamic stabilization with large-bore IV access, isotonic fluids, blood product transfusion if bleeding, and immediate surgical or OB/GYN consultation.',
      'For an unruptured early ectopic pregnancy in stable patients, OB/GYN clinicians may discuss medical management (methotrexate) with serial beta-hCG monitoring; ruptured or unstable ectopic pregnancy requires emergent laparoscopic or open surgery.',
      'Perforated viscus, strangulated obstruction, or ruptured AAA typically requires emergency operative or endovascular repair alongside broad-spectrum IV antibiotics and bowel rest.',
      'Clinicians carefully manage pain and nausea in the emergency department while completing diagnostic imaging, as controlled analgesia does not mask true surgical findings.'
    ],
    complicationsAndOutlook: [
      'Delayed treatment of ruptured ectopic pregnancy, AAA, or bowel perforation can rapidly progress to hemorrhagic or septic shock, peritonitis, organ necrosis, and death.',
      'With rapid emergency intervention, survival rates for ruptured ectopic pregnancy and perforated appendicitis/ulcers are very high, with surgical recovery generally spanning 2–6 weeks.',
      'Following an ectopic pregnancy, OB/GYN clinicians provide counseling on future early pregnancy ultrasounds because recurrence risk is modestly elevated (~10–15%).'
    ],
    prevention: [
      'Seek early prenatal care and early ultrasound confirmation of intrauterine pregnancy—especially if you have a history of prior ectopic pregnancy, pelvic infection, fertility treatments, or pregnancy with an IUD in place.',
      'Reduce ectopic risk factors by preventing and promptly treating sexually transmitted infections (chlamydia/gonorrhea) and avoiding tobacco smoking, which impairs fallopian tube motility.',
      'Follow USPSTF one-time abdominal aortic aneurysm ultrasound screening guidance (men ages 65–75 who have ever smoked) and avoid chronic unmonitored NSAID overuse to lower ulcer perforation risk.'
    ],
    selfCareAndManagement: [
      'Call 911 immediately if fainting, dizzy, pale/sweaty, vomiting blood, or in severe pain during possible pregnancy.',
      'Do NOT eat or drink anything (NPO) in case emergency surgery is needed.'
    ],
    contraindicationsAndCautions: [
      'Do not take NSAIDs (ibuprofen/naproxen/aspirin) for unexplained severe abdominal pain (can worsen GI bleeding or perforated ulcer).',
      'Never rely solely on a normal period history to exclude ectopic pregnancy if bleeding was lighter or differently timed than usual.'
    ],
    whenToSeekCare: {
      emergency911: ['Severe abdominal/pelvic pain with fainting, dizziness, rigid belly, vomiting blood, tearing back pain, or suspected ruptured ectopic pregnancy'],
      emergencyDeptNow: ['Any severe progressive abdominal pain, pregnancy with pelvic pain/bleeding, or inability to keep fluids down'],
      urgentSameDay: ['Moderate persistent localized pain without red flags or pregnancy'],
      routinePrimaryCare: ['Mild recurrent indigestion or chronic intermittent discomfort without weight loss or bleeding']
    },
    clinicalPearls: [
      'Referred shoulder-tip pain + lower abdominal pain + dizziness in a person of childbearing potential is a classic sign of intraperitoneal bleeding from a ruptured ectopic pregnancy.',
      'Peritonitis patients lie completely still (every bump hurts), whereas kidney stone patients pace and writhe.'
    ],
    calculators: ['vitals_check', 'qsofa'],
    references: ['ACOG Ectopic Pregnancy Practice Bulletin', 'ACEP Acute Abdominal Pain Clinical Policy', 'WHO IITT'],
    relatedIds: ['acute-appendicitis', 'cholecystitis-biliary-colic', 'constipation-bowel-obstruction', 'kidney-stones', 'gerd-peptic-ulcer']
  }
];
