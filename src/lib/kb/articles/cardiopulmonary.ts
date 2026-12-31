import type { MedicalArticle } from '../../types/medical';

export const cardiopulmonaryArticles: MedicalArticle[] = [
  {
    id: 'upper-respiratory-infection',
    title: 'Upper Respiratory Infection (Common Cold)',
    category: 'cardiopulmonary',
    acuityRange: 'Tier 5 Home Care (Tier 4 PCP only if persisting > 10d)',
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
    medlinePlusId: 'mp-common-cold',
    causes: [
      'Over 200 respiratory viruses cause the common cold—most frequently rhinoviruses (30–50% of cases), along with seasonal coronaviruses, respiratory syncytial virus (RSV), parainfluenza, and adenoviruses.',
      'Transmission occurs via respiratory droplets from coughing or sneezing and hand-to-face transfer after touching contaminated surfaces.',
      'Most symptoms (congestion, sore throat, mucus color changes) result from the body’s localized immune response in the nasal and upper airway lining rather than direct tissue destruction.'
    ],
    atypicalPresentations: [
      'Infants and young toddlers frequently present with fever, fussiness, reduced feeding, and noisy nasal congestion that can interfere with breastfeeding or bottle feeding, and RSV colds can rapidly progress to bronchiolitis.',
      'Adults and children with asthma or COPD may experience a mild cold that quickly triggers significant wheezing, chest tightness, or prolonged airway hyperreactivity.',
      'Older adults and immunocompromised individuals may present with subtler nasal symptoms alongside disproportionate fatigue or higher vulnerability to secondary bacterial sinusitis or pneumonia.'
    ],
    clinicalTreatments: [
      'Clinicians emphasize supportive care rather than antibiotics, because antibiotics have zero activity against cold viruses and increase side effects and antimicrobial resistance.',
      'For bothersome adult symptoms, clinicians may discuss short-term targeted options such as saline nasal sprays, intranasal ipratropium for heavy rhinorrhea, or brief topical/oral decongestants when cardiovascular contraindications are absent.',
      'If red flags or secondary complications arise (such as acute otitis media, strep throat, or bacterial sinusitis), clinicians evaluate and prescribe targeted therapy only for the confirmed complication.'
    ],
    complicationsAndOutlook: [
      'Uncomplicated viral colds peak around days 2–4 and typically resolve within 7–10 days, though mild residual post-nasal drip cough can linger up to 2–3 weeks.',
      'Secondary complications occur in a small percentage of cases and include acute middle-ear infection (especially in children), acute bacterial sinusitis, asthma/COPD exacerbations, or lower respiratory tract infection.',
      'Most healthy adults and children recover fully without lasting effects.'
    ],
    prevention: [
      'Wash hands thoroughly with soap and water for at least 20 seconds (or use alcohol-based hand sanitizer) and avoid touching your eyes, nose, and mouth.',
      'Cover coughs and sneezes, improve indoor ventilation, disinfect frequently touched surfaces, and stay home when acutely symptomatic to limit spread.',
      'Keep routine respiratory immunizations (annual influenza, updated COVID-19, and eligible RSV vaccines) current to prevent more severe cold-mimicking viral infections.'
    ],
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
      routinePrimaryCare: ['Symptoms persisting > 10–14 days without improvement or lingering cough > 3 weeks'],
      homeSelfCare: ['Uncomplicated day 1–7 viral cold with comfortable breathing, normal vitals, and no red flags — manage safely at home with rest, fluids, and saline (no routine clinic visit needed unless worsening or lingering > 10 days)']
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
    medlinePlusId: 'mp-flu',
    causes: [
      'Influenza (Types A and B) and SARS-CoV-2 (COVID-19) are highly contagious respiratory viruses spread primarily through respiratory aerosols and droplets during coughing, sneezing, or close indoor speaking.',
      'Both viruses infect upper and lower respiratory epithelial cells and provoke systemic inflammatory cytokines responsible for abrupt high fever, severe body aches, chills, and fatigue.',
      'Viral damage to respiratory airway linings can also impair mucociliary clearance and predispose vulnerable patients to secondary bacterial pneumonia (such as Staphylococcus aureus or Streptococcus pneumoniae).'
    ],
    atypicalPresentations: [
      'Older adults (>= 65 years) frequently present without high fever, showing instead sudden confusion, falls, extreme fatigue, loss of appetite, or exacerbation of underlying heart failure.',
      'Young children more commonly experience prominent gastrointestinal symptoms (vomiting, diarrhea, abdominal pain) alongside respiratory illness, and febrile seizures can occur with rapid temperature spikes.',
      'Pregnant patients face substantially higher risks of severe respiratory compromise and ICU admission even when initial symptoms appear moderate, and COVID-19 can cause silent hypoxia without dramatic breathlessness.'
    ],
    clinicalTreatments: [
      'For confirmed or strongly suspected influenza in high-risk or severely ill patients, clinicians commonly prescribe antivirals (such as oseltamivir or baloxavir), ideally started within 48 hours of symptom onset.',
      'For high-risk patients with mild-to-moderate COVID-19 within 5 days of onset, clinicians evaluate oral antivirals (such as nirmatrelvir/ritonavir after thorough drug-interaction screening, or molnupiravir) or IV remdesivir.',
      'Hospitalized patients with low oxygen may receive supplemental oxygen, systemic corticosteroids (such as dexamethasone for hypoxic COVID-19), and targeted anticoagulation or immunomodulators as indicated.',
      'Clinicians also evaluate and treat secondary bacterial pneumonia promptly if "double sickening" or radiographic consolidation develops.'
    ],
    complicationsAndOutlook: [
      'Severe complications include viral or secondary bacterial pneumonia, acute respiratory distress syndrome (ARDS), myocarditis, venous blood clots, sepsis, and worsening of chronic heart or lung disease.',
      'Most healthy individuals recover from acute fever and body aches within 5–7 days, though fatigue and post-viral cough can persist for 2–4 weeks.',
      'Some COVID-19 patients develop post-COVID conditions (Long COVID) characterized by prolonged fatigue, cognitive fog, exercise intolerance, or autonomic symptoms.'
    ],
    prevention: [
      'Receive annual influenza vaccination and CDC-recommended updated COVID-19 vaccines—the most effective tools to lower risks of hospitalization, severe complications, and death.',
      'Practice respiratory hygiene: improve indoor air ventilation/filtration, wear a well-fitting mask in crowded indoor spaces during high transmission or when symptomatic, and wash hands frequently.',
      'If you are at high risk for severe illness, plan ahead with your clinician so testing and antiviral evaluation can happen promptly within the early treatment window.'
    ],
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
    medlinePlusId: 'mp-pneumonia',
    causes: [
      'Acute infection of the lung alveoli caused by typical bacteria (most commonly Streptococcus pneumoniae and Haemophilus influenzae), atypical bacteria (Mycoplasma, Chlamydophila, Legionella), or respiratory viruses (influenza, RSV, SARS-CoV-2).',
      'Pathogens enter the lower airways via microaspiration of upper airway flora or inhalation of infectious droplets, triggering inflammatory fluid and pus accumulation inside air sacs that impairs oxygen exchange.',
      'Secondary bacterial pneumonia frequently develops 5–10 days after a viral respiratory infection like influenza damages normal airway defenses.'
    ],
    atypicalPresentations: [
      'Older adults (>= 65 years) often lack fever or productive cough and may present primarily with sudden confusion, weakness, falls, decreased appetite, or quiet rapid breathing.',
      'Atypical ("walking") pneumonia—often caused by Mycoplasma in younger adults and school-age children—can present with a subacute dry cough, low-grade fever, headache, and fatigue without dramatic chills.',
      'Infants and young children may show abdominal pain, vomiting, grunting, nasal flaring, or fast breathing with minimal cough; immunocompromised hosts can deteriorate rapidly with subtle initial chest findings.'
    ],
    clinicalTreatments: [
      'Clinicians prescribe targeted oral or intravenous antibiotics chosen according to patient severity, comorbidities, and likely pathogens (covering typical and atypical organisms per ATS/IDSA guidelines).',
      'For viral pneumonia (such as influenza or COVID-19), clinicians may combine antiviral therapy with supportive care and monitor closely for bacterial superinfection.',
      'Hospitalized patients receive supplemental oxygen to maintain safe SpO2, IV fluids, antipyretics, and close monitoring (with ICU support if respiratory failure or septic shock develops).',
      'Clinicians typically arrange clinical follow-up and, for older smokers or slow-resolving cases, a repeat chest X-ray 6–12 weeks later to confirm complete radiographic clearance.'
    ],
    complicationsAndOutlook: [
      'Untreated or severe pneumonia can lead to respiratory failure, sepsis, pleural effusion or empyema (infected fluid around the lung), lung abscess, or cardiac events.',
      'Most healthy outpatients begin feeling noticeably better within 48–72 hours of starting appropriate antibiotics, though cough and fatigue commonly take 3–6 weeks to fully clear.',
      'Prompt severity triage (such as CRB-65) and timely antibiotic initiation markedly reduce hospitalization duration and mortality.'
    ],
    prevention: [
      'Stay current with CDC-recommended pneumococcal vaccines (PCV20/PCV21/PCV15+PPSV23 based on age and risk group), annual influenza vaccine, COVID-19 vaccine, and RSV vaccination for eligible older adults and pregnant individuals.',
      'Quit smoking and avoid secondhand smoke or vaping, which severely impair airway clearance and lung immunity.',
      'Manage chronic lung, heart, and metabolic conditions closely, and practice regular hand hygiene.',
      'Maintain good oral hygiene and evaluate swallowing difficulties promptly in older adults or stroke survivors to lower aspiration pneumonia risk.'
    ],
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
    acuityRange: 'Tier 5 Home Care (Tier 4 PCP if cough persists > 3 wks)',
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
    medlinePlusId: 'mp-acute-bronchitis',
    causes: [
      'Over 90% of acute bronchitis episodes in otherwise healthy adults are caused by respiratory viruses—including rhinovirus, influenza, parainfluenza, RSV, coronaviruses, and human metapneumovirus.',
      'A minority (< 10%) involve atypical bacteria such as Mycoplasma pneumoniae, Chlamydophila pneumoniae, or Bordetella pertussis (whooping cough, especially if severe paroxysmal cough lasts > 2 weeks).',
      'Transient irritation and swelling of the large bronchial airways leave cough receptors hypersensitive well after the initial viral infection clears; smoke, vaping, or dust exposure worsens inflammation.'
    ],
    atypicalPresentations: [
      'Adults and children with undiagnosed asthma may experience repeated episodes of "bronchitis" that actually represent cough-variant asthma or viral-induced asthma flares.',
      'Patients with underlying COPD or chronic heart/lung disease can deteriorate rapidly from a viral chest cold into an acute COPD exacerbation requiring prompt medical therapy rather than routine home observation.',
      'Vaccinated adolescents and adults with pertussis (whooping cough) may lack the classic inspiratory "whoop" and instead present with prolonged hacking coughing fits lasting 3+ weeks, sometimes ending in vomiting.'
    ],
    clinicalTreatments: [
      'Major clinical guidelines (CDC, CHEST) advise against routine antibiotics for uncomplicated acute bronchitis in healthy adults, as antibiotics do not shorten cough duration and carry adverse effects.',
      'Clinicians focus on ruling out pneumonia or asthma and may discuss short-term symptomatic options—such as inhaled bronchodilators ONLY if wheezing/airflow obstruction is present, or targeted testing/treatment if influenza or pertussis is suspected.',
      'For patients with COPD or asthma, clinicians evaluate the need for short-course systemic corticosteroids, rescue bronchodilators, or specific exacerbation protocols.'
    ],
    complicationsAndOutlook: [
      'Uncomplicated acute bronchitis is self-limited; average cough duration is about 18 days (commonly 2–3 weeks), which is normal healing rather than treatment failure.',
      'A small subset of patients—particularly older adults, smokers, and those with chronic cardiopulmonary illness—may develop secondary pneumonia or persistent post-infectious bronchial hyperreactivity lasting up to 4–8 weeks.',
      'Almost all otherwise healthy individuals recover completely without permanent lung damage.'
    ],
    prevention: [
      'Avoid tobacco smoking, vaping, and secondhand smoke, and wear appropriate respiratory protection around occupational dust, chemical fumes, or wildfire smoke.',
      'Keep annual influenza, updated COVID-19, and Tdap (pertussis booster) vaccinations up to date.',
      'Wash hands frequently and limit close contact during peak respiratory virus seasons to reduce viral triggers.'
    ],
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
      routinePrimaryCare: ['Cough lasting > 3 weeks without improvement or interfering severely with sleep'],
      homeSelfCare: ['Uncomplicated viral chest cold in a healthy adult with normal vitals, clear resting breathing, no high fever, and no asthma/COPD — manage safely at home with hydration, humidification, and honey (viral cough normally takes 2–3 weeks)']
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
    medlinePlusId: 'mp-asthma',
    causes: [
      'Acute asthma flares involve three reversible airway changes: smooth muscle constriction (bronchospasm), inflammatory swelling of the bronchial lining, and thick mucus plugging.',
      'Common triggers include viral respiratory infections (the #1 trigger in children and adults), airborne allergens (pollen, dust mites, pet dander, mold), tobacco/wildfire smoke, cold air, exercise, and certain medications (aspirin/NSAIDs in aspirin-exacerbated respiratory disease, non-selective beta-blockers).',
      'Inconsistent use of daily anti-inflammatory controller inhalers or over-reliance on short-acting rescue inhalers alone increases baseline airway inflammation and flare severity.'
    ],
    atypicalPresentations: [
      'Some patients have "cough-variant asthma," presenting primarily with persistent dry nocturnal or exercise-induced cough and chest tightness with little or no audible wheezing.',
      'During life-threatening severe exacerbations, airflow can become so restricted that wheezing paradoxically disappears ("silent chest"), which must never be mistaken for improvement.',
      'Pregnant patients can experience unpredictable asthma worsening (roughly one-third worsen during pregnancy), and poorly controlled maternal asthma carries oxygen-delivery risks for both parent and fetus; older adults’ flares can closely mimic COPD or heart failure.'
    ],
    clinicalTreatments: [
      'Emergency and urgent care teams rapidly deliver repeated inhaled short-acting bronchodilators (albuterol, often paired with ipratropium in severe flares) via nebulizer or metered-dose inhaler with spacer.',
      'Clinicians commonly prescribe a short course of systemic corticosteroids (oral prednisone/dexamethasone or IV equivalents in severe cases) to calm underlying airway inflammation and prevent relapse.',
      'For severe refractory attacks, hospital teams add supplemental oxygen, IV magnesium sulfate, and continuous monitoring or non-invasive ventilatory support when needed.',
      'After recovery, clinicians follow GINA/NHLBI guidance to initiate or step up inhaled corticosteroid (ICS)–containing controller therapy (such as ICS-formoterol anti-inflammatory reliever regimens) and update the written Asthma Action Plan.'
    ],
    complicationsAndOutlook: [
      'Untreated severe exacerbations can progress rapidly to acute respiratory failure, severe hypoxemia, pneumothorax, or fatal cardiopulmonary arrest.',
      'Most mild-to-moderate exacerbations treated promptly with bronchodilators and a short steroid burst improve markedly over 24–72 hours, with full baseline return over 1–2 weeks.',
      'Modern daily ICS-based controller therapy allows the vast majority of people with asthma to achieve normal activity levels and prevent emergency visits.'
    ],
    prevention: [
      'Use clinician-prescribed inhaled corticosteroid controller therapy consistently and follow a personalized written Asthma Action Plan; review inhaler and spacer technique regularly.',
      'Identify and reduce personal triggers—eliminate indoor smoke/vaping, mitigate dust mites/mold/pet allergens, and monitor local air quality index (AQI) and pollen alerts.',
      'Stay up to date on annual influenza, COVID-19, and recommended pneumococcal vaccines to lower viral-triggered flares.',
      'Seek proactive controller review anytime rescue inhaler use exceeds 2 days per week or symptoms wake you at night.'
    ],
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
    medlinePlusId: 'mp-high-blood-pressure',
    causes: [
      'Most severe blood pressure spikes occur in people with chronic primary (essential) hypertension—most often triggered by missed or abruptly stopped blood pressure medications (especially clonidine or beta-blocker rebound).',
      'Secondary causes include chronic kidney disease, renal artery stenosis, obstructive sleep apnea, primary aldosteronism, thyroid disorders, or rarely pheochromocytoma.',
      'External pressor triggers include NSAIDs, oral decongestants (pseudoephedrine/phenylephrine), stimulants (cocaine, amphetamines), high-sodium dietary surges, acute severe pain, or alcohol withdrawal.',
      'In pregnancy (>= 20 weeks) and up to 6 weeks postpartum, abnormal placental vascular remodeling drives preeclampsia and gestational hypertensive emergencies.'
    ],
    atypicalPresentations: [
      'Hypertension is notoriously called the "silent killer" because even severely elevated blood pressure (>= 180/120 mmHg) frequently causes zero symptoms until organ injury develops.',
      'Postpartum preeclampsia can arise days to 6 weeks AFTER an uncomplicated delivery, sometimes presenting primarily with persistent headache, visual floaters, right upper abdominal pain, or sudden swelling rather than classic pregnancy symptoms.',
      'Older adults frequently exhibit isolated systolic hypertension (very high top number with normal or low bottom number) due to arterial stiffness, and abrupt over-lowering can provoke dizziness or falls.'
    ],
    clinicalTreatments: [
      'For true Hypertensive Emergency (acute organ injury), emergency and ICU teams administer titratable IV antihypertensives (such as nicardipine, clevidipine, or labetalol) to reduce blood pressure smoothly and safely—typically by no more than ~15–25% in the first hour (with stricter rapid targets for aortic dissection or preeclampsia).',
      'For severe preeclampsia/eclampsia, OB/GYN teams give rapid pregnancy-safe antihypertensives (IV labetalol, hydralazine, or oral nifedipine) plus IV magnesium sulfate for seizure prevention and plan definitive delivery timing.',
      'For Asymptomatic Severe Hypertension without organ damage, clinicians typically avoid aggressive IV or rapid-acting sublingual drops, instead restarting or adjusting oral antihypertensives with prompt outpatient follow-up.',
      'Long-term management combines first-line oral medication classes (thiazide diuretics, calcium channel blockers, ACE inhibitors/ARBs) tailored to comorbidities alongside validated home blood pressure monitoring.'
    ],
    complicationsAndOutlook: [
      'Untreated hypertensive emergencies can rapidly cause ischemic or hemorrhagic stroke, heart attack, acute pulmonary edema, aortic dissection, acute kidney failure, retinal injury, or eclampsia seizures.',
      'Asymptomatic severe spikes managed thoughtfully via gradual oral adjustment generally stabilize safely within days without organ damage.',
      'Sustained long-term blood pressure control dramatically cuts lifetime risk of stroke, heart failure, coronary disease, and kidney failure.'
    ],
    prevention: [
      'Take prescribed blood pressure medications consistently every day and contact your clinician before stopping any medication or if side effects or refill gaps occur.',
      'Adopt AHA-recommended lifestyle measures: DASH-style diet with sodium reduction (< 1,500–2,300 mg/day), regular aerobic exercise, healthy weight maintenance, moderation of alcohol, and smoking cessation.',
      'Use a validated upper-arm home blood pressure cuff with proper resting technique and bring a logged reading chart to clinician visits.',
      'Avoid hidden blood-pressure-raising substances like frequent NSAIDs, oral cold decongestants, and high-dose stimulants; pregnant and postpartum patients should attend all scheduled BP checks.'
    ],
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
    medlinePlusId: 'mp-atrial-fibrillation',
    causes: [
      'Atrial fibrillation (AFib) arises from chaotic electrical signaling in the upper heart chambers (atria), commonly driven by structural remodeling from chronic hypertension, coronary artery disease, valve disease, heart failure, or obstructive sleep apnea.',
      'Supraventricular tachycardia (SVT) and premature atrial/ventricular beats (PACs/PVCs) stem from abnormal re-entrant electrical circuits or irritable cardiac foci.',
      'Reversible systemic triggers include hyperthyroidism, dehydration, anemia, fever/infection, electrolyte abnormalities (low potassium or magnesium), and acute alcohol binges ("holiday heart").',
      'Stimulants—including high-dose caffeine, energy drinks, nicotine, oral decongestants (pseudoephedrine), illicit stimulants, and certain asthma or ADHD medications—frequently provoke rapid or irregular beats.'
    ],
    atypicalPresentations: [
      'Many older adults have "silent" or minimally symptomatic AFib—feeling no chest fluttering at all, or noting only gradual fatigue, reduced exercise tolerance, or mild shortness of breath until discovered incidentally or after a stroke.',
      'Women with SVT or AFib are disproportionately at risk of having true arrhythmias misattributed to anxiety or stress, making objective ECG confirmation essential.',
      'Pregnant patients experience physiologic increases in resting heart rate and frequent benign premature beats, yet new sustained tachycardia or syncope still warrants prompt cardiac evaluation.'
    ],
    clinicalTreatments: [
      'In unstable patients with hypotension, chest pain, or acute heart failure, emergency teams perform immediate synchronized electrical cardioversion to restore normal rhythm.',
      'For stable AFib, clinicians discuss rate control (beta-blockers or non-dihydropyridine calcium channel blockers) and/or rhythm control (antiarrhythmic medications, cardioversion, or catheter ablation) tailored to symptoms and heart structure.',
      'Clinicians calculate stroke risk (e.g., CHA2DS2-VASc score) for AFib patients and commonly discuss long-term oral anticoagulation (DOACs such as apixaban/rivaroxaban, or warfarin) to prevent clots from forming in the left atrial appendage.',
      'For recurrent SVT, clinicians may teach supervised vagal maneuvers, use acute IV adenosine in the ED, or refer to electrophysiology for curative catheter ablation; reversible triggers like hyperthyroidism or electrolyte deficits are treated directly.'
    ],
    complicationsAndOutlook: [
      'Untreated atrial fibrillation raises ischemic stroke risk roughly 5-fold due to blood pooling in the atria, and prolonged rapid heart rates can weaken the heart muscle (tachycardia-induced cardiomyopathy and heart failure).',
      'Benign premature beats (PVCs/PACs) in structurally normal hearts carry an excellent prognosis once reversible triggers are addressed.',
      'With appropriate stroke prevention, rate/rhythm management, and risk-factor control, most people with AFib or SVT lead full, active lives.'
    ],
    prevention: [
      'Treat key upstream arrhythmia drivers aggressively: control high blood pressure, screen for and treat obstructive sleep apnea, manage diabetes, and maintain a healthy weight.',
      'Limit or eliminate alcohol (a major AFib trigger), avoid energy drinks and unnecessary oral decongestants, stay hydrated, and avoid tobacco/nicotine.',
      'If diagnosed with AFib, adhere strictly to prescribed anticoagulation and heart-rate medications and check in regularly with your primary clinician or cardiologist.'
    ],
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
    medlinePlusId: 'mp-deep-vein-thrombosis',
    causes: [
      'DVT occurs when blood clots form inside deep venous channels (usually calf, popliteal, femoral, or iliac veins), governed by Virchow’s triad: slowed venous flow (stasis), vessel wall injury, and hypercoagulability.',
      'Major acquired triggers include recent orthopedic or abdominal surgery, prolonged bedrest or limb casting, flights or car travel > 4 hours, active malignancy, trauma, and central venous catheters.',
      'Hormonal and genetic contributors include pregnancy and the 6–12 week postpartum window, estrogen-containing contraceptives or hormone replacement therapy, obesity, and inherited clotting conditions (such as Factor V Leiden or prothrombin gene mutation).'
    ],
    atypicalPresentations: [
      'Up to half of DVT cases produce minimal or no classic leg redness and warmth, presenting only as vague deep calf tightness, cramping mistaken for a pulled muscle, or silent progression until pulmonary embolism develops.',
      'Pregnant patients experience a strong anatomic predisposition to left-sided pelvic/iliofemoral DVT (May-Thurner/uterine compression), which can present with isolated buttock, groin, or lower back pain before obvious ankle swelling appears.',
      'Upper-extremity DVT can occur in athletes or patients with PICC lines, pacemakers, or central catheters, presenting with one-sided arm/shoulder heaviness, swelling, or prominent chest-wall veins.'
    ],
    clinicalTreatments: [
      'Once confirmed by duplex ultrasound, clinicians promptly start anticoagulation—most commonly direct oral anticoagulants (such as apixaban or rivaroxaban) or low-molecular-weight heparin/warfarin—to prevent clot extension and pulmonary embolism.',
      'Typical anticoagulation lasts 3 months for a first clot with a clear temporary trigger (such as surgery), and may be extended longer for unprovoked clots, active cancer, or recurrent VTE.',
      'In rare limb-threatening extensive iliofemoral clots (phlegmasia), vascular specialists may discuss catheter-directed thrombolysis or mechanical thrombectomy; IVC filters are reserved primarily when anticoagulation is strictly contraindicated.',
      'Clinicians often discuss gradual return to walking once anticoagulated and graduated compression stockings if persistent leg swelling or discomfort develops.'
    ],
    complicationsAndOutlook: [
      'The most dangerous acute complication is pulmonary embolism (occurring when clot fragments travel to the lungs), which can be rapidly fatal if unrecognized.',
      'Long-term, 20–50% of patients with proximal DVT can develop post-thrombotic syndrome—chronic leg aching, heaviness, swelling, skin darkening, or venous ulcers caused by damaged vein valves.',
      'With timely anticoagulation, acute pain and swelling typically improve substantially over 1–3 weeks while the body gradually remodels and clears the clot over several months.'
    ],
    prevention: [
      'During prolonged travel (> 4 hours) or desk work, stand and walk every 1–2 hours, perform seated calf-pump/ankle-circle exercises, wear loose clothing, and stay well hydrated.',
      'Following major surgery, injury, or hospitalization, mobilize early as cleared and adhere closely to clinician-prescribed preventive anticoagulants or intermittent compression devices.',
      'Maintain a healthy weight, avoid tobacco smoking, and review personal or family blood-clot history with a clinician before starting estrogen therapies or planning pregnancy.'
    ],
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
