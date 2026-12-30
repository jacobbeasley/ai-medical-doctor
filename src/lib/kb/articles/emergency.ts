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
