import type { MedicalArticle } from '../../types/medical';

export const cardiopulmonaryArticles: MedicalArticle[] = [
  {
    id: 'upper-respiratory-infection',
    title: 'Upper Respiratory Infection (Common Cold)',
    category: 'cardiopulmonary',
    acuityRange: 'Tier 4–5 (Self-Care / PCP)',
    defaultMaxTier: 5,
    icd10Hint: 'J06.9',
    aliases: ['common cold', 'URI', 'head cold', 'runny nose', 'nasal congestion', 'stuffy nose'],
    summary:
      'Viral upper respiratory infections (rhinoviruses, seasonal coronaviruses, RSV, parainfluenza) cause nasal congestion, rhinorrhea, mild sore throat, sneezing, and cough. Most uncomplicated colds peak on days 2–4 and improve within 7–10 days with supportive home care; antibiotics do not treat viral colds.',
    primarySymptoms: ['runny nose', 'nasal congestion', 'sneezing', 'mild sore throat', 'cough'],
    associatedSymptoms: ['mild fatigue', 'low-grade fever', 'mild headache', 'hoarse voice', 'post-nasal drip'],
    redFlags: [
      'Shortness of breath, wheezing, chest pain, or oxygen saturation < 92%',
      'High persistent fever (> 102°F) or worsening fever after initial improvement ("double sickening")',
      'Inability to swallow fluids, drooling, severe facial swelling, or stiff neck',
      'Infant < 3 months with fever >= 100.4°F or labored breathing (nasal flaring, rib retractions)'
    ],
    historyQuestions: [
      'Timeline: How many days ago did symptoms begin, and are they gradually improving or suddenly worsening after day 5–7?',
      'Breathing Check: Are you breathing comfortably at rest without wheezing, chest tightness, or shortness of breath?',
      'High-Risk Factors: Do you have asthma, COPD, heart failure, immunocompromise, or are you caring for a young infant?'
    ],
    differentialDiagnoses: [
      { articleId: 'influenza-covid19', label: 'Influenza or COVID-19', distinguishingClue: 'More abrupt onset with high fever, pronounced body aches, profound fatigue, or loss of taste/smell.', mustNotMiss: false },
      { articleId: 'acute-pharyngitis', label: 'Strep Pharyngitis', distinguishingClue: 'Severe sore throat, fever, tender neck nodes, and ABSENCE of cough/runny nose.', mustNotMiss: false },
      { articleId: 'acute-rhinosinusitis', label: 'Acute Bacterial Sinusitis', distinguishingClue: 'Symptoms lasting > 10 days without improvement, severe facial pain/fever > 3–4 days, or worsening after initial improvement.', mustNotMiss: false },
      { articleId: 'community-acquired-pneumonia', label: 'Pneumonia', distinguishingClue: 'High fever, chills, shortness of breath, pleuritic chest pain, or rapid breathing.', mustNotMiss: true }
    ],
    riskFactors: ['Close indoor contact with sick individuals', 'Seasonal peaks (fall/winter)', 'Daycare/school exposure', 'Underlying asthma or COPD (higher risk of secondary exacerbation)'],
    diagnosticWorkup: ['Clinical history — lab/imaging rarely needed for mild uncomplicated URI', 'Home rapid COVID-19 / flu test if high-risk or eligible for early antivirals'],
    selfCareAndManagement: [
      'Rest, warm fluids (broth, tea), saline nasal sprays/rinses (using distilled or boiled-and-cooled water only), and cool-mist humidification.',
      'Honey (1/2–1 teaspoon) can soothe cough in adults and children OVER 1 year old (NEVER give honey to infants < 12 months due to botulism risk).',
      'OTC analgesics/antipyretics (acetaminophen or ibuprofen) if medically safe for you — avoid multi-symptom cold products that duplicate active ingredients.'
    ],
    contraindicationsAndCautions: [
      'Avoid oral decongestants (pseudoephedrine/phenylephrine) if you have uncontrolled hypertension, heart disease, or arrhythmias.',
      'Do not use OTC cough/cold medicines in children under 4–6 years without pediatrician direction.',
      'Antibiotics do not speed recovery from viral colds and carry side-effect/resistance risks.'
    ],
    whenToSeekCare: {
      emergency911: ['Severe trouble breathing, bluish lips/nails, chest pain, or unresponsiveness'],
      emergencyDeptNow: ['Infant < 3 months with fever >= 100.4°F, SpO2 < 92%, or severe dehydration'],
      urgentSameDay: ['New wheezing, ear pain with high fever, severe throat pain without cough, or "double sickening"'],
      routinePrimaryCare: ['Symptoms persisting > 10–14 days without improvement or lingering cough > 3 weeks']
    },
    clinicalPearls: [
      'Green or yellow nasal mucus is a normal inflammatory phase of viral colds and does NOT by itself indicate a bacterial infection requiring antibiotics.',
      'Always remind patients using neti pots/nasal irrigation to use ONLY distilled, sterile, or previously boiled and cooled water.'
    ],
    calculators: ['vitals_check'],
    references: ['CDC Common Cold Clinical Guidance', 'AAP Pediatric URI Guidance', 'NIH MedlinePlus: Common Cold'],
    relatedIds: ['influenza-covid19', 'acute-rhinosinusitis', 'acute-pharyngitis', 'acute-bronchitis', 'allergic-rhinitis', 'otc-analgesics-safety']
  },
  {
    id: 'influenza-covid19',
    title: 'Influenza & COVID-19 (Acute Viral Respiratory Syndromes)',
    category: 'cardiopulmonary',
    acuityRange: 'Tier 2–5 (Risk-Stratified)',
    defaultMaxTier: 3,
    icd10Hint: 'J10 / U07.1',
    aliases: ['flu', 'covid', 'covid-19', 'coronavirus', 'body aches and fever'],
    summary:
      'Influenza and SARS-CoV-2 (COVID-19) cause acute systemic viral illness featuring abrupt fever, myalgias, headache, fatigue, sore throat, and cough. High-risk adults and children benefit substantially from early clinician-prescribed antivirals (within 48 hours for flu; within 5 days for COVID-19).',
    primarySymptoms: ['fever', 'body aches', 'fatigue', 'cough', 'sore throat', 'headache', 'chills'],
    associatedSymptoms: ['loss of taste or smell', 'nasal congestion', 'nausea', 'diarrhea', 'shortness of breath'],
    redFlags: [
      'Shortness of breath, persistent chest pain/pressure, or pulse oximeter reading < 92–94%',
      'New confusion, inability to stay awake, bluish/pale lips or nail beds',
      'Inability to keep liquids down or signs of severe dehydration',
      'Fever returning higher with worse cough/shortness of breath after initially starting to feel better (secondary bacterial pneumonia)'
    ],
    historyQuestions: [
      'Exact Onset Window: When did your first symptom start? (Antivirals are most effective within 48 hours for flu and 5 days for COVID-19)',
      'Testing & Oxygen: Have you taken a home rapid COVID/flu test, and do you have a pulse oximeter or shortness of breath?',
      'High-Risk Eligibility: Are you age >= 65, pregnant, immunocompromised, or living with heart, lung, kidney disease, or diabetes?'
    ],
    differentialDiagnoses: [
      { articleId: 'community-acquired-pneumonia', label: 'Community-Acquired Pneumonia', distinguishingClue: 'Focal chest pain, shortness of breath, hypoxia, high fever, or worsening after day 5.', mustNotMiss: true },
      { articleId: 'sepsis', label: 'Sepsis', distinguishingClue: 'Confusion, hypotension, rapid breathing, or extreme weakness.', mustNotMiss: true },
      { articleId: 'upper-respiratory-infection', label: 'Common Cold', distinguishingClue: 'Milder gradual onset with prominent runny nose/sneezing and minimal fever/body aches.', mustNotMiss: false },
      { articleId: 'acute-pharyngitis', label: 'Strep Pharyngitis', distinguishingClue: 'Dominant severe throat pain with tender neck nodes and no cough.', mustNotMiss: false }
    ],
    riskFactors: ['Age >= 65 or children < 5 (especially < 2)', 'Pregnancy or recent postpartum', 'Asthma, COPD, heart disease, diabetes, CKD, obesity', 'Immunocompromised state'],
    diagnosticWorkup: ['Home or clinic rapid antigen / PCR testing for Influenza A/B and SARS-CoV-2', 'Pulse oximetry and chest imaging if dyspnea or prolonged fever develops'],
    selfCareAndManagement: [
      'Isolate/mask per current public health guidance to protect high-risk contacts, rest, and hydrate consistently.',
      'If you are in a high-risk group and tested positive (or strongly suspect flu/COVID), contact a clinician promptly — prescription antivirals work best early (48h flu / 5d COVID).',
      'Manage fever/aches with safe OTC antipyretics (acetaminophen or ibuprofen if no contraindications).'
    ],
    contraindicationsAndCautions: [
      'NEVER give aspirin to children or teenagers with flu-like illness due to risk of Reye syndrome.',
      'COVID-19 antiviral (nirmatrelvir/ritonavir) has major drug-drug interactions (including blood thinners and statins) — clinicians/pharmacists must review your full medication list.'
    ],
    whenToSeekCare: {
      emergency911: ['Severe shortness of breath, persistent chest pain/pressure, confusion, bluish lips, or SpO2 < 90%'],
      emergencyDeptNow: ['SpO2 < 92–94%, worsening dyspnea, severe dehydration, or fever in infant < 3 months'],
      urgentSameDay: ['High-risk patient within the early antiviral window (<= 48h flu / <= 5d COVID) or worsening symptoms after initial improvement'],
      routinePrimaryCare: ['Low-risk mild illness needing work/school note or lingering cough > 2–3 weeks']
    },
    clinicalPearls: [
      'Silent hypoxia can occur in COVID-19 — checking a home pulse oximeter when feeling unusually winded or fatigued is high-yield.',
      'Always ask onset hour/day early because antiviral windows are tight (48h for oseltamivir; 5 days for Paxlovid).'
    ],
    calculators: ['crb65', 'vitals_check'],
    references: ['CDC Influenza & COVID-19 Clinical Care Guidelines', 'IDSA Antiviral Treatment Guidelines', 'NIH MedlinePlus: Flu & COVID-19'],
    relatedIds: ['upper-respiratory-infection', 'community-acquired-pneumonia', 'asthma-exacerbation', 'fever-evaluation', 'otc-analgesics-safety']
  },
  {
    id: 'community-acquired-pneumonia',
    title: 'Community-Acquired Pneumonia',
    category: 'cardiopulmonary',
    acuityRange: 'Tier 2–3 (ER / Urgent Same-Day)',
    defaultMaxTier: 2,
    icd10Hint: 'J18.9',
    aliases: ['pneumonia', 'lung infection', 'chest infection', 'walking pneumonia'],
    summary:
      'Pneumonia is an acute infection of the lung parenchyma caused by bacteria, viruses, or atypical organisms. It typically presents with cough (often productive), fever/chills, shortness of breath, and sharp pleuritic chest pain. In-person clinician evaluation and chest imaging are needed to confirm diagnosis and guide antibiotic therapy.',
    primarySymptoms: ['productive cough', 'fever', 'shortness of breath', 'chills', 'pleuritic chest pain'],
    associatedSymptoms: ['fatigue', 'rapid breathing', 'sweating', 'nausea', 'confusion in older adults'],
    redFlags: [
      'Oxygen saturation < 92%, severe shortness of breath, or inability to speak in full sentences',
      'New confusion or drowsiness (especially common in adults >= 65)',
      'Respiratory rate >= 30/min, systolic BP < 90 mmHg, or CRB-65 score >= 2',
      'Coughing up significant blood or bluish discoloration of lips/fingers'
    ],
    historyQuestions: [
      'CRB-65 Check: Are you experiencing any confusion, fast breathing, dizziness/low blood pressure, and what is your age?',
      'Cough & Fever Trajectory: Are you coughing up rust/green/blood-tinged sputum, and did symptoms worsen after an earlier viral cold/flu?',
      'Oxygen & Comorbidities: Do you have a pulse oximeter reading, asthma/COPD, heart disease, or immunosuppression?'
    ],
    differentialDiagnoses: [
      { articleId: 'pulmonary-embolism', label: 'Pulmonary Embolism', distinguishingClue: 'Abrupt dyspnea and pleuritic pain with VTE risk factors and typically minimal sputum/fever.', mustNotMiss: true },
      { articleId: 'sepsis', label: 'Sepsis', distinguishingClue: 'Systemic organ dysfunction — qSOFA >= 2, hypotension, or confusion.', mustNotMiss: true },
      { articleId: 'acute-bronchitis', label: 'Acute Bronchitis', distinguishingClue: 'Cough without high fever, hypoxia, tachypnea, or focal lung distress.', mustNotMiss: false },
      { articleId: 'asthma-exacerbation', label: 'Asthma / COPD Exacerbation', distinguishingClue: 'Prominent wheezing and chest tightness in known obstructive airway disease.', mustNotMiss: false }
    ],
    riskFactors: ['Age >= 65 or < 2', 'Smoking', 'COPD, asthma, heart failure, diabetes', 'Recent influenza or COVID-19', 'Immunosuppression', 'Aspiration risk'],
    diagnosticWorkup: ['In-person lung auscultation and pulse oximetry', 'Chest X-ray (gold standard confirmation)', 'CRB-65 / CURB-65 severity stratification', 'CBC/BMP and sputum/viral testing when severe'],
    selfCareAndManagement: [
      'Suspected pneumonia requires in-person medical evaluation — do not attempt to treat suspected bacterial pneumonia at home without clinician assessment.',
      'While arranging same-day evaluation (if stable with no red flags): rest, stay hydrated, and monitor breathing and temperature closely.'
    ],
    contraindicationsAndCautions: [
      'Avoid strong cough suppressants (codeine/dextromethorphan) if you have a heavy productive cough unless advised by a clinician, as clearing secretions is important.',
      'Older adults with pneumonia may have NO fever and present mainly with confusion, falls, or rapid breathing.'
    ],
    whenToSeekCare: {
      emergency911: ['Severe respiratory distress, SpO2 < 90%, bluish lips, collapse, or acute confusion'],
      emergencyDeptNow: ['CRB-65 >= 2, SpO2 < 92%, significant shortness of breath, age >= 65 with high fever, or immunocompromised'],
      urgentSameDay: ['Suspected mild pneumonia (CRB-65 = 0–1) with normal oxygen and stable vitals for chest exam/X-ray'],
      routinePrimaryCare: ['Follow-up recovery check and pneumococcal vaccination prevention after resolution']
    },
    clinicalPearls: [
      'CRB-65 (Confusion, RR >= 30, BP < 90/60, Age >= 65) requires zero lab values and maps cleanly to outpatient vs. hospital triage.',
      'Pneumonia following 5–7 days of influenza ("double sickening") raises concern for secondary bacterial superinfection.'
    ],
    calculators: ['crb65', 'qsofa', 'vitals_check'],
    references: ['ATS/IDSA Community-Acquired Pneumonia Guidelines', 'NICE Pneumonia CRB-65 Triage', 'NIH MedlinePlus: Pneumonia'],
    relatedIds: ['acute-bronchitis', 'influenza-covid19', 'pulmonary-embolism', 'sepsis', 'asthma-exacerbation']
  },
  {
    id: 'acute-bronchitis',
    title: 'Acute Bronchitis (Chest Cold)',
    category: 'cardiopulmonary',
    acuityRange: 'Tier 4–5 (Self-Care / PCP)',
    defaultMaxTier: 4,
    icd10Hint: 'J20.9',
    aliases: ['chest cold', 'bronchitis', 'lingering cough', 'hacking cough'],
    summary:
      'Acute bronchitis is self-limited inflammation of the large airways (bronchi), caused by viruses in > 90% of healthy adults. The hallmark is a bothersome cough (dry or productive) lasting 1–3 weeks, without pneumonia red flags like high fever, hypoxia, or rapid breathing.',
    primarySymptoms: ['cough', 'mucus production', 'mild chest soreness from coughing', 'mild fatigue'],
    associatedSymptoms: ['low-grade fever', 'mild wheezing', 'sore throat', 'nasal congestion'],
    redFlags: [
      'High fever (> 101–102°F) or fever lasting > 3 days (consider pneumonia)',
      'Shortness of breath at rest, rapid breathing, or SpO2 < 92%',
      'Coughing up blood or pink frothy sputum',
      'Underlying COPD, heart failure, or immunosuppression with worsening dyspnea'
    ],
    historyQuestions: [
      'Pneumonia Rule-Out: Do you have a high fever, shaking chills, shortness of breath, or sharp chest pain when taking a deep breath?',
      'Duration & Pattern: How long has the cough lasted, and is it worse at night or accompanied by wheezing?',
      'Lung History: Do you have asthma, COPD, smoking history, or take ACE inhibitors (e.g., lisinopril, which causes chronic dry cough)?'
    ],
    differentialDiagnoses: [
      { articleId: 'community-acquired-pneumonia', label: 'Community-Acquired Pneumonia', distinguishingClue: 'High fever, chills, tachypnea, hypoxia, or systemic toxicity.', mustNotMiss: true },
      { articleId: 'asthma-exacerbation', label: 'Asthma / Cough-Variant Asthma', distinguishingClue: 'Episodic wheezing, nocturnal cough, or relief with bronchodilator inhaler.', mustNotMiss: false },
      { articleId: 'influenza-covid19', label: 'Influenza / COVID-19', distinguishingClue: 'Prominent fever, myalgias, and sudden systemic onset.', mustNotMiss: false },
      { articleId: 'gerd-peptic-ulcer', label: 'GERD-Related Cough', distinguishingClue: 'Chronic cough worse after meals or lying down with heartburn.', mustNotMiss: false }
    ],
    riskFactors: ['Recent viral URI', 'Tobacco or vape smoke exposure', 'Air pollution or chemical irritants', 'Underlying asthma or COPD'],
    diagnosticWorkup: ['Clinical diagnosis once pneumonia is excluded by normal vital signs and clear lung exam', 'Chest X-ray only if fever, tachycardia, tachypnea, or elderly/high-risk'],
    selfCareAndManagement: [
      'Set realistic expectations: a viral bronchitis cough commonly persists 2–3 weeks even as you recover.',
      'Hydrate well, use a cool-mist humidifier or warm shower steam, and try honey (adults & kids > 1 year) or lozenges to calm throat irritation.',
      'Avoid smoke, vaping, and airway irritants.'
    ],
    contraindicationsAndCautions: [
      'Routine antibiotics are NOT recommended for uncomplicated acute bronchitis in healthy adults (even when sputum is yellow or green).',
      'Seek prompt evaluation if you have COPD or asthma, as viral bronchitis frequently triggers exacerbations needing targeted care.'
    ],
    whenToSeekCare: {
      emergency911: ['Severe shortness of breath, bluish lips, or severe chest pain'],
      emergencyDeptNow: ['SpO2 < 92%, coughing up significant blood, or severe wheezing not relieved by rescue inhaler'],
      urgentSameDay: ['High fever (> 101.5°F), worsening shortness of breath, or known COPD/asthma flare'],
      routinePrimaryCare: ['Cough lasting > 3 weeks without improvement or interfering severely with sleep']
    },
    clinicalPearls: [
      'Colored sputum reflects dead white blood cells (peroxidase), NOT bacterial pneumonia; vital signs (HR, RR, temp, SpO2) are much better discriminators.'
    ],
    calculators: ['crb65', 'vitals_check'],
    references: ['CDC Adult Acute Bronchitis Treatment Recommendations', 'CHEST Acute Cough Guidelines', 'NIH MedlinePlus: Acute Bronchitis'],
    relatedIds: ['community-acquired-pneumonia', 'upper-respiratory-infection', 'asthma-exacerbation', 'influenza-covid19']
  },
  {
    id: 'asthma-exacerbation',
    title: 'Asthma Exacerbation (Asthma Flare)',
    category: 'cardiopulmonary',
    acuityRange: 'Tier 1–3 (911 / ER / Urgent)',
    defaultMaxTier: 1,
    icd10Hint: 'J45.901',
    aliases: ['asthma attack', 'wheezing', 'tight chest', 'inhaler not working'],
    summary:
      'An asthma exacerbation is acute narrowing and inflammation of the airways causing wheezing, chest tightness, cough, and shortness of breath. Rapid response to a short-acting bronchodilator (e.g., albuterol) and ability to speak in full sentences guide whether home Asthma Action Plan steps suffice or emergency care is required.',
    primarySymptoms: ['wheezing', 'shortness of breath', 'chest tightness', 'cough'],
    associatedSymptoms: ['difficulty speaking full sentences', 'rapid breathing', 'using neck/rib muscles to breathe', 'anxiety'],
    redFlags: [
      'Unable to speak in complete sentences, struggling for every breath, or hunched forward gasping',
      'Rescue inhaler (albuterol) provides little/no relief OR is needed again within < 2–4 hours',
      'Bluish/gray lips or fingernails, SpO2 < 92%, or sudden silence in a previously wheezing chest ("silent chest")',
      'Drowsiness, exhaustion, or confusion during an asthma flare'
    ],
    historyQuestions: [
      'Speech & Work of Breathing: Can you speak a full sentence comfortably in one breath right now?',
      'Rescue Inhaler Response: Have you used your prescribed rescue inhaler (albuterol/budesonide-formoterol), how many puffs, and did your breathing clearly improve?',
      'Triggers & History: Was this triggered by a virus, allergen, or exercise — and have you ever been hospitalized or intubated for asthma?'
    ],
    differentialDiagnoses: [
      { articleId: 'anaphylaxis', label: 'Anaphylaxis', distinguishingClue: 'Wheezing accompanied by hives, lip/tongue swelling, throat tightness, GI cramps, or sudden dizziness after allergen exposure.', mustNotMiss: true },
      { articleId: 'pulmonary-embolism', label: 'Pulmonary Embolism', distinguishingClue: 'Sudden dyspnea with pleuritic chest pain, leg swelling, or clot risk factors without typical asthma response.', mustNotMiss: true },
      { articleId: 'community-acquired-pneumonia', label: 'Pneumonia', distinguishingClue: 'High fever, chills, and productive sputum alongside dyspnea.', mustNotMiss: true },
      { articleId: 'acute-bronchitis', label: 'Acute Bronchitis', distinguishingClue: 'Viral cough often triggers asthma flares.', mustNotMiss: false }
    ],
    riskFactors: ['Prior ICU admission or ED visits for asthma', 'Frequent rescue inhaler overuse (> 2 days/week baseline)', 'Viral URI', 'Allergen or smoke exposure', 'Stopping daily controller inhaler'],
    diagnosticWorkup: ['Pulse oximetry and peak expiratory flow (PEF) measurement', 'Lung auscultation and response to nebulized bronchodilators + systemic corticosteroids'],
    selfCareAndManagement: [
      'Follow your clinician-written Asthma Action Plan immediately (typically prescribed rescue inhaler with spacer, sitting upright calmly).',
      'Move away from obvious triggers (smoke, cold air, dander/dust).',
      'If breathing does not rapidly and durably improve after rescue puffs, escalate immediately to ER or 911.'
    ],
    contraindicationsAndCautions: [
      'NEVER wait out a severe flare that isn’t responding to your rescue inhaler — fatal asthma attacks can decompensate rapidly.',
      'Do not take sedatives or sleeping pills during shortness of breath.'
    ],
    whenToSeekCare: {
      emergency911: ['Can only speak single words, bluish lips, severe retractions, exhaustion/drowsiness, SpO2 < 90%, or no relief after rescue inhaler'],
      emergencyDeptNow: ['Rescue inhaler needed more often than every 4 hours, SpO2 < 92–94%, or persistent labored breathing'],
      urgentSameDay: ['Mild-to-moderate flare needing rescue inhaler repeatedly over 24 hours (may require short oral steroid course from clinician)'],
      routinePrimaryCare: ['Asthma Action Plan update or controller adjustment if using rescue inhaler > 2 days/week']
    },
    clinicalPearls: [
      'A "silent chest" (diminished wheezing in a severely distressed asthmatic) means airflow is dangerously low — a Tier 1 emergency.',
      'History of prior intubation or recent ER visit for asthma significantly raises fatal exacerbation risk.'
    ],
    calculators: ['vitals_check'],
    references: ['GINA Global Strategy for Asthma Management', 'NHLBI Asthma Guidelines', 'NIH MedlinePlus: Asthma'],
    relatedIds: ['anaphylaxis', 'community-acquired-pneumonia', 'acute-bronchitis', 'allergic-rhinitis', 'pulmonary-embolism']
  },
  {
    id: 'hypertensive-crisis',
    title: 'Severe Hypertension & Hypertensive Emergency',
    category: 'cardiopulmonary',
    acuityRange: 'Tier 1–3 (Symptom-Dependent)',
    defaultMaxTier: 1,
    icd10Hint: 'I16',
    aliases: ['high blood pressure', 'hypertensive emergency', 'hypertensive urgency', 'BP spike', 'blood pressure over 180'],
    summary:
      'Blood pressure >= 180/120 mmHg requires immediate differentiation between Hypertensive Emergency (elevated BP WITH signs of acute organ injury — chest pain, shortness of breath, stroke signs, severe headache/vision changes, pregnancy/preeclampsia) and Asymptomatic Severe Hypertension (no acute organ symptoms, which still requires prompt clinician follow-up but should NOT be dropped precipitously with unprescribed meds).',
    primarySymptoms: ['very high blood pressure', 'headache', 'chest pain', 'shortness of breath', 'vision changes'],
    associatedSymptoms: ['dizziness', 'nausea', 'nosebleed', 'anxiety', 'weakness or numbness'],
    redFlags: [
      'BP >= 180/120 mmHg WITH chest pain, shortness of breath, back pain, numbness/weakness, vision changes, confusion, or severe headache (Call 911)',
      'Pregnancy (>= 20 weeks) or up to 6 weeks postpartum with BP >= 140/90 (especially >= 160/110), severe headache, vision spots, or upper right abdominal pain (Preeclampsia emergency)',
      'Sudden tearing chest or back pain with elevated BP (aortic dissection risk)'
    ],
    historyQuestions: [
      'Organ Injury Screen: Are you having ANY chest pain, shortness of breath, vision changes, severe headache, weakness/numbness, or trouble speaking?',
      'Measurement Technique: Did you rest quietly seated for 5 minutes with feet flat and arm supported at heart level, and repeat the reading after 5 minutes?',
      'Pregnancy & Medications: Are you pregnant or recently postpartum? Did you miss your regular blood pressure medications or take NSAIDs/decongestants?'
    ],
    differentialDiagnoses: [
      { articleId: 'acute-coronary-syndrome', label: 'Acute Coronary Syndrome', distinguishingClue: 'Chest pressure/dyspnea/diaphoresis with elevated BP.', mustNotMiss: true },
      { articleId: 'stroke-tia', label: 'Acute Stroke', distinguishingClue: 'Focal weakness, facial droop, speech or visual loss with markedly elevated BP.', mustNotMiss: true },
      { articleId: 'panic-attack-anxiety', label: 'Acute Pain or Anxiety Surge', distinguishingClue: 'Temporary reactive BP elevation during severe pain or panic without end-organ symptoms.', mustNotMiss: false },
      { articleId: 'secondary-thunderclap-headache', label: 'Intracranial Hemorrhage', distinguishingClue: 'Abrupt severe headache with vomiting or neuro changes.', mustNotMiss: true }
    ],
    riskFactors: ['Missed antihypertensive doses', 'Chronic kidney disease', 'Pregnancy / postpartum', 'NSAID, oral decongestant, or stimulant use', 'High-sodium intake or obstructive sleep apnea'],
    diagnosticWorkup: ['Verified repeat cuff measurements in both arms', 'ECG, basic metabolic panel (creatinine), urinalysis, troponin, and neuroimaging if organ symptoms present'],
    selfCareAndManagement: [
      'If BP >= 180/120 with NO emergency symptoms: Sit calmly in a quiet room for 5 minutes, ensure proper cuff sizing/arm height, and recheck once.',
      'If still >= 180/120 without symptoms, contact your healthcare provider promptly the same day for safe medication guidance.'
    ],
    contraindicationsAndCautions: [
      'NEVER double up on blood pressure pills or take someone else’s antihypertensive medication — dropping BP too fast can cause stroke or kidney injury.',
      'Avoid oral decongestants (pseudoephedrine/phenylephrine) and NSAIDs, which raise blood pressure.'
    ],
    whenToSeekCare: {
      emergency911: ['BP >= 180/120 with chest pain, dyspnea, neuro/vision signs, severe headache, or tearing back pain'],
      emergencyDeptNow: ['Pregnancy/postpartum with BP >= 160/110 (or >= 140/90 with headache/vision/RUQ pain), or persistent symptomatic severe elevation'],
      urgentSameDay: ['Confirmed repeat BP >= 180/120 with completely NO symptoms (contact PCP/urgent clinician same day)'],
      routinePrimaryCare: ['Persistently elevated home BP readings (>= 130/80 to 160/100) without symptoms for medication review']
    },
    clinicalPearls: [
      'Postpartum preeclampsia can occur up to 6 weeks AFTER delivery — always ask about recent childbirth.',
      'Improper cuff size (too small) or measuring immediately after caffeine/stress commonly overestimates systolic BP by 10–30 mmHg.'
    ],
    calculators: ['vitals_check', 'befast'],
    references: ['AHA/ACC High Blood Pressure Guidelines', 'ACOG Gestational Hypertension & Preeclampsia Guidelines', 'NIH MedlinePlus: High Blood Pressure'],
    relatedIds: ['acute-coronary-syndrome', 'stroke-tia', 'palpitations-afib', 'panic-attack-anxiety', 'secondary-thunderclap-headache']
  },
  {
    id: 'palpitations-afib',
    title: 'Palpitations & Atrial Fibrillation / Arrhythmias',
    category: 'cardiopulmonary',
    acuityRange: 'Tier 1–4 (Stability-Dependent)',
    defaultMaxTier: 1,
    icd10Hint: 'R00.2 / I48',
    aliases: ['racing heart', 'irregular heartbeat', 'AFib', 'heart fluttering', 'skipped beats', 'SVT'],
    summary:
      'Palpitations are an awareness of rapid, pounding, or irregular heartbeats. Causes range from benign premature beats, dehydration, caffeine, or anxiety to clinically important arrhythmias like atrial fibrillation (AFib) or supraventricular tachycardia (SVT). Hemodynamic stability (chest pain, fainting, dyspnea, pulse rate) determines immediate urgency.',
    primarySymptoms: ['racing heart', 'irregular heartbeat', 'heart fluttering', 'pounding chest'],
    associatedSymptoms: ['lightheadedness', 'shortness of breath', 'chest discomfort', 'fatigue', 'fainting'],
    redFlags: [
      'Palpitations accompanied by fainting (syncope), near-fainting, chest pain, or severe shortness of breath',
      'Sustained resting heart rate > 130–150 bpm (or abnormally slow < 45–50 bpm with dizziness)',
      'New irregular pulse combined with stroke warning signs (BE-FAST)',
      'Palpitations in someone with known structural heart disease, heart failure, or family history of sudden cardiac death'
    ],
    historyQuestions: [
      'Stability Screen: Are you having any chest pain, shortness of breath, dizziness, or feeling like you might pass out?',
      'Rate & Rhythm: Have you checked your pulse or smartwatch — is it fast and regular, or noticeably irregular, and how long has this episode lasted?',
      'Triggers & History: Any recent dehydration, fever, high caffeine/energy drinks, alcohol binge ("holiday heart"), decongestants, thyroid disease, or prior AFib?'
    ],
    differentialDiagnoses: [
      { articleId: 'acute-coronary-syndrome', label: 'Acute Coronary Syndrome', distinguishingClue: 'Chest pain/pressure with diaphoresis or dyspnea alongside arrhythmia.', mustNotMiss: true },
      { articleId: 'pulmonary-embolism', label: 'Pulmonary Embolism', distinguishingClue: 'Persistent sinus tachycardia with dyspnea or pleuritic pain.', mustNotMiss: true },
      { articleId: 'panic-attack-anxiety', label: 'Panic Attack / Anxiety', distinguishingClue: 'Gradual-to-rapid regular heart racing tied to acute panic/hyperventilation; avoid assuming without excluding arrhythmia.', mustNotMiss: false },
      { articleId: 'anemia-persistent-fatigue', label: 'Anemia or Dehydration', distinguishingClue: 'Compensatory fast heart rate on standing with fatigue, pallor, or fluid loss.', mustNotMiss: false }
    ],
    riskFactors: ['Hypertension', 'Age > 60', 'Heart disease or sleep apnea', 'Hyperthyroidism', 'Alcohol, caffeine, stimulants, or decongestants', 'Electrolyte imbalances or dehydration'],
    diagnosticWorkup: ['12-lead ECG (or ambulatory rhythm patch/Holter monitor)', 'TSH (thyroid), CBC, electrolytes (potassium, magnesium)', 'Echocardiogram if AFib or structural disease suspected'],
    selfCareAndManagement: [
      'If completely stable (no chest pain, dyspnea, or dizziness): sit down calmly, hydrate with water, avoid caffeine/alcohol/nicotine/decongestants, and log pulse rate & duration.',
      'Smartwatch single-lead ECG strips can be saved and brought to your clinician — but never rely on a consumer wearable to rule out serious heart disease.'
    ],
    contraindicationsAndCautions: [
      'Do NOT attempt carotid sinus massage at home (stroke risk).',
      'If you have known AFib and miss blood thinner doses or feel new stroke signs, contact your clinician or 911 immediately.'
    ],
    whenToSeekCare: {
      emergency911: ['Palpitations with fainting, chest pain, severe shortness of breath, or stroke warning signs'],
      emergencyDeptNow: ['Sustained rapid heart rate (> 130–150 bpm) not slowing at rest, new suspected AFib with symptoms, or dizziness'],
      urgentSameDay: ['New persistent irregular heartbeat without severe distress, or sustained mild tachycardia (> 110 bpm at rest)'],
      routinePrimaryCare: ['Brief occasional isolated "skipped beats" lasting seconds without dizziness, fainting, or chest pain']
    },
    clinicalPearls: [
      'Brief isolated skipped beats (PVCs/PACs) in healthy people with no syncope or exertional symptoms are frequently benign, whereas exertional syncope is a major cardiac red flag.',
      'Always check for OTC cold/decongestant use (pseudoephedrine/phenylephrine) and energy drinks when triaging sudden palpitations.'
    ],
    calculators: ['vitals_check'],
    references: ['ACC/AHA/HRS Atrial Fibrillation Guidelines', 'NIH MedlinePlus: Heart Palpitations & Arrhythmia'],
    relatedIds: ['acute-coronary-syndrome', 'stroke-tia', 'hypertensive-crisis', 'pulmonary-embolism', 'panic-attack-anxiety', 'anemia-persistent-fatigue']
  },
  {
    id: 'deep-vein-thrombosis',
    title: 'Deep Vein Thrombosis (DVT)',
    category: 'cardiopulmonary',
    acuityRange: 'Tier 1–2 (911 if PE signs / ER Now)',
    defaultMaxTier: 2,
    icd10Hint: 'I82.4',
    aliases: ['leg blood clot', 'blood clot in leg', 'calf clot', 'DVT', 'swollen painful calf'],
    summary:
      'Deep vein thrombosis is a blood clot forming in a deep vein, most commonly in the calf, thigh, or pelvis. Its greatest immediate danger is embolization to the lungs (pulmonary embolism). Prompt same-day Doppler ultrasound evaluation is mandatory whenever DVT is suspected.',
    primarySymptoms: ['one-sided leg swelling', 'calf pain', 'calf tenderness', 'leg warmth', 'leg redness'],
    associatedSymptoms: ['pain worse when standing or walking', 'pitting edema in one leg', 'prominent superficial veins'],
    redFlags: [
      'ANY accompanying shortness of breath, sharp chest pain, rapid heart rate, dizziness, or coughing up blood (possible Pulmonary Embolism — Call 911)',
      'Severe tense leg swelling with pale/blue/cold foot or severe pain (phlegmasia — limb-threatening emergency)',
      'One-sided leg swelling/pain after recent surgery, cast/immobilization, long-haul travel, active cancer, estrogen therapy, or pregnancy/postpartum'
    ],
    historyQuestions: [
      'Lung Clot Screen FIRST: Are you having ANY shortness of breath, chest pain, fast heartbeat, or lightheadedness right now?',
      'Wells DVT Criteria: Is the swelling in ONE leg only? Have you had recent surgery, bedrest > 3 days, a cast, active cancer, or prior blood clots?',
      'Onset & Trauma: Did this follow a direct muscle strain/injury, or did swelling/ache appear spontaneously (e.g., after a long flight)?'
    ],
    differentialDiagnoses: [
      { articleId: 'pulmonary-embolism', label: 'Pulmonary Embolism (Complication)', distinguishingClue: 'Check for dyspnea, pleuritic pain, tachycardia, or hemoptysis on every suspected DVT.', mustNotMiss: true },
      { articleId: 'cellulitis-skin-abscess', label: 'Cellulitis', distinguishingClue: 'Bright spreading skin redness with clearer borders, fever, and skin break — can coexist with or mimic DVT.', mustNotMiss: true },
      { articleId: 'ankle-joint-sprains', label: 'Calf Muscle Strain / Baker Cyst Rupture', distinguishingClue: 'Immediate tear/pop during exercise or behind-the-knee fullness; cannot reliably rule out DVT without exam/ultrasound.', mustNotMiss: false }
    ],
    riskFactors: ['Recent surgery or hospitalization', 'Immobility / long flights (> 4 hrs)', 'Prior DVT/PE', 'Active cancer', 'Pregnancy or postpartum', 'Estrogen birth control / HRT', 'Family history of clotting disorders'],
    diagnosticWorkup: ['Wells DVT clinical probability score', 'Compression venous duplex ultrasound of the leg', 'D-dimer blood test (low pre-test probability only)'],
    selfCareAndManagement: [
      'Suspected DVT requires prompt in-person ultrasound evaluation — do NOT wait several days.',
      'Avoid vigorous exercise or massaging the swollen leg until evaluated.'
    ],
    contraindicationsAndCautions: [
      'Do NOT massage, foam-roll, or aggressively stretch a swollen tender calf suspected of DVT.',
      'Do not take someone else’s blood thinners prior to medical evaluation.'
    ],
    whenToSeekCare: {
      emergency911: ['Suspected DVT PLUS any chest pain, shortness of breath, fainting, or coughing blood'],
      emergencyDeptNow: ['Suspected DVT (Wells >= 2 or unilateral leg swelling + pain) — needs same-day duplex ultrasound (ED or urgent center confirmed to have vascular ultrasound)'],
      urgentSameDay: ['Only if the urgent care clinic explicitly has on-site venous Doppler ultrasound'],
      routinePrimaryCare: ['Not appropriate for acute suspected DVT; follow-up anticoagulation monitoring only after diagnosis']
    },
    clinicalPearls: [
      'Always ask about pulmonary embolism symptoms FIRST during any leg-swelling triage.',
      'Bilateral symmetric ankle swelling without pain more commonly reflects heart, kidney, venous insufficiency, or medication (e.g., amlodipine) edema than acute DVT.'
    ],
    calculators: ['wells_dvt', 'wells_pe', 'vitals_check'],
    references: ['ASH Venous Thromboembolism Guidelines', 'MDCalc Wells Criteria for DVT', 'NIH MedlinePlus: Deep Vein Thrombosis'],
    relatedIds: ['pulmonary-embolism', 'cellulitis-skin-abscess', 'ankle-joint-sprains', 'acute-coronary-syndrome']
  }
];
