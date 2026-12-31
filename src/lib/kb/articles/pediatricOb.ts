import type { MedicalArticle } from '../../types/medical';

export const pediatricObArticles: MedicalArticle[] = [
  {
    id: 'pediatric-croup-stridor',
    title: 'Pediatric Croup & Acute Stridor (Upper Airway Swelling)',
    category: 'pediatric_ob',
    acuityRange: 'Tier 1–5 (911 for Stridor at Rest / Distress; Home Care for Mild Barking Cough)',
    defaultMaxTier: 1,
    icd10Hint: 'J05.0',
    aliases: ['croup', 'barking cough', 'seal cough', 'stridor', 'laryngotracheobronchitis'],
    summary:
      'Viral croup causes swelling below a young child’s vocal cords, creating a distinctive seal-like barking cough and hoarse cry that typically worsens at night. While mild croup resolves safely with cool air and calm reassurance, high-pitched noisy breathing while resting (stridor at rest), retractions, drooling, or blue lips signal dangerous airway narrowing.',
    primarySymptoms: ['barking seal-like cough', 'hoarse voice', 'inspiratory stridor', 'worse at night'],
    associatedSymptoms: ['low-grade fever', 'runny nose', 'chest wall retractions', 'agitation'],
    redFlags: [
      'High-pitched noisy breathing (stridor) while the child is calm and resting (not just crying)',
      'Skin pulling in between ribs, below ribcage, or above the collarbone (retractions) or nasal flaring',
      'Drooling, inability to swallow, tripod posture, or high fever with toxic appearance (epiglottitis / bacterial tracheitis)',
      'Bluish/gray lips, extreme lethargy, or worsening agitation from low oxygen'
    ],
    historyQuestions: [
      'Airway check: Do you hear a high-pitched noise when your child breathes IN while sitting calmly, or only when crying/coughing?',
      'Work of breathing: Are their ribs or neck pulling in with breaths, or are they drooling or struggling to swallow?',
      'Age & Course: How old is your child, are immunizations up to date, and could they have swallowed a small toy or food?'
    ],
    differentialDiagnoses: [
      { articleId: 'anaphylaxis', label: 'Anaphylaxis / Acute Airway Swelling', distinguishingClue: 'Sudden onset after food/sting/medication with hives or lip/tongue swelling.', mustNotMiss: true },
      { articleId: 'pediatric-rsv-bronchiolitis', label: 'RSV / Bronchiolitis', distinguishingClue: 'Infants < 2 years with lower-airway wheezing and rapid breathing rather than seal-like barking cough.', mustNotMiss: false },
      { articleId: 'acute-pharyngitis', label: 'Epiglottitis / Deep Throat Infection', distinguishingClue: 'High fever, muffled voice, drooling, toxic appearance without classic barking cough.', mustNotMiss: true }
    ],
    riskFactors: ['Age 6 months to 3 years', 'Autumn/winter viral season', 'History of prior severe croup or airway narrowing'],
    diagnosticWorkup: ['Clinical Westley Croup Score assessment', 'Pulse oximetry', 'Single-dose clinician-prescribed oral dexamethasone (reduces airway swelling)', 'Nebulized racemic epinephrine in ED for stridor at rest'],
    causes: [
      'Viral croup (laryngotracheobronchitis) is caused most commonly by parainfluenza viruses (types 1–3), and also by RSV, influenza, adenovirus, or SARS-CoV-2.',
      'Viral inflammation causes swelling of the subglottic trachea just below the vocal cords—the narrowest part of a young child’s airway—creating turbulent airflow, hoarseness, barking cough, and inspiratory stridor.',
      'Life-threatening mimics of acute stridor include inhaled foreign bodies, anaphylaxis, bacterial tracheitis, and epiglottitis (historically Haemophilus influenzae type b).'
    ],
    atypicalPresentations: [
      'In infants under 6 months or children with frequent recurrent croup episodes, clinicians consider underlying congenital airway narrowing (such as subglottic stenosis, hemangioma, or laryngomalacia) rather than simple viral croup.',
      'Children with severe upper-airway exhaustion can paradoxically become quieter with LESS audible stridor as airflow drops critically low—decreased breath sounds with lethargy is a pre-arrest emergency.',
      'Bacterial tracheitis or epiglottitis often presents with high fever, toxic appearance, muffled "hot potato" voice, and drooling WITHOUT a typical seal-like barking cough, and fails to improve with standard croup therapies.'
    ],
    clinicalTreatments: [
      'For mild croup with completely quiet breathing at rest and zero retractions, cool air and calm home observation are appropriate initially; when barking worsens over successive nights, stridor appears with agitation, or croup is moderate-to-severe, a single clinician-prescribed dose of oral corticosteroid (most commonly dexamethasone) is standard evidence-based treatment to reduce subglottic swelling within hours.',
      'For moderate-to-severe croup with stridor at rest, emergency teams administer nebulized racemic epinephrine for rapid temporary airway relief, followed by 2–4 hours of ED observation to monitor for rebound swelling.',
      'Supplemental humidified oxygen is provided if pulse oximetry drops, and clinicians minimize distressing procedures (avoiding unnecessary blood draws or X-rays) to prevent agitation-induced airway worsening.',
      'Severe refractory airway obstruction is managed in pediatric emergency/ICU settings with heliox or specialist airway support.'
    ],
    complicationsAndOutlook: [
      'Viral croup symptoms typically peak over nights 1–3 and resolve within 3–7 days; most children recover fully without hospitalization or long-term airway damage.',
      'A small percentage of children develop worsening upper-airway obstruction, hypoxia, respiratory fatigue, or secondary bacterial tracheitis requiring hospital admission.',
      'Missing a foreign-body aspiration or epiglottitis can rapidly progress to complete airway occlusion and respiratory arrest.'
    ],
    prevention: [
      'Stay current with routine childhood vaccinations—especially Hib (Haemophilus influenzae type b) to prevent epiglottitis, plus annual influenza and recommended COVID-19 vaccines.',
      'Practice frequent handwashing, clean shared toys, and keep young infants/toddlers away from people with acute viral respiratory colds when possible.',
      'Avoid exposing young children to secondhand tobacco or vaping smoke, which irritates pediatric airways and worsens respiratory illness.'
    ],
    medlinePlusId: 'mp-croup',
    selfCareAndManagement: [
      'Keep the child calm and upright — crying dramatically worsens narrow-airway turbulence.',
      'Try 10–15 minutes of cool night air (bundled warmly) or steamy bathroom mist, and offer cool sips/popsicles.',
      'Avoid OTC cough/cold medicines in young children; discuss weight-based fever/comfort dosing with a pediatric clinician.'
    ],
    contraindicationsAndCautions: [
      'Never inspect the back of a child’s throat with a spoon/stick if epiglottitis or severe stridor is suspected (can trigger airway spasm).',
      'Do not give aspirin to children/teens due to Reye syndrome risk.'
    ],
    whenToSeekCare: {
      emergency911: ['Stridor at rest with severe retractions, blue/pale lips, drooling/inability to swallow, gasping, or limpness'],
      emergencyDeptNow: ['Any stridor audible while resting calmly, visible rib/neck retractions, or suspected foreign-body choking'],
      urgentSameDay: ['Barking cough with mild stridor only when crying/agitated, or repeated nights worsening (often benefits from a single clinic steroid dose)'],
      routinePrimaryCare: ['Mild barking cough with completely quiet breathing at rest that is not improving after 3–4 days'],
      homeSelfCare: ['Mild barking cough with COMPLETELY QUIET breathing at rest, normal lip/skin color, zero rib retractions, drinking fluids well, and playful/calm demeanor — start safely at home with cool night air or bathroom mist and close overnight observation']
    },
    clinicalPearls: [
      'The single biggest triage separator in croup is stridor AT REST (Tier 2 ED / Tier 1 if distressed) vs. barking cough with quiet resting breathing (Tier 3–5).',
      'Sudden onset of stridor while eating or playing without viral prodrome = foreign body aspiration until proven otherwise.'
    ],
    calculators: ['peds_vitals_fever'],
    references: ['AAP Clinical Guidelines: Croup', 'CPS Acute Management of Croup', 'NIH MedlinePlus: Croup'],
    relatedIds: ['pediatric-rsv-bronchiolitis', 'anaphylaxis', 'fever-evaluation']
  },
  {
    id: 'pediatric-rsv-bronchiolitis',
    title: 'Pediatric RSV & Infant Bronchiolitis',
    category: 'pediatric_ob',
    acuityRange: 'Tier 1–4 (Immediate 911/ED for Apnea, Grunting, Retractions or Hypoxia)',
    defaultMaxTier: 1,
    icd10Hint: 'J21.0',
    aliases: ['rsv', 'bronchiolitis', 'infant wheezing', 'baby rapid breathing'],
    summary:
      'Bronchiolitis (most commonly caused by RSV) inflames the tiny lower airways of infants and toddlers under 2 years. Symptoms often peak around days 3–5 of illness; young infants can tire quickly from fast breathing, stop feeding, or have dangerous breathing pauses (apnea).',
    primarySymptoms: ['infant nasal congestion', 'rapid breathing', 'wheezing', 'persistent cough'],
    associatedSymptoms: ['rib retractions', 'nasal flaring', 'poor feeding', 'decreased wet diapers', 'fever'],
    redFlags: [
      'Breathing pauses (apnea > 10–15 seconds), grunting on exhalation, head bobbing, or blue lips/skin',
      'Rapid breathing (> 60 breaths/min in infants) or deep pulling in of ribs/belly (retractions)',
      'Infant < 3 months with fever >= 100.4°F or premature / congenital heart-lung infant with breathing difficulty',
      'Refusing feeds or < 3–4 wet diapers in 24 hours (dehydration)'
    ],
    historyQuestions: [
      'Age & Risk: How many weeks/months old is the baby, and were they born prematurely or with heart/lung conditions?',
      'Breathing Effort: Count breaths for a full minute — are nostrils flaring, ribs pulling in, or is there grunting?',
      'Hydration: How many wet diapers in the last 24 hours, and are they able to breastfeed or take a bottle without stopping to catch breath?'
    ],
    differentialDiagnoses: [
      { articleId: 'pediatric-croup-stridor', label: 'Croup', distinguishingClue: 'Upper-airway barking cough and inspiratory stridor rather than lower-airway wheezing.', mustNotMiss: false },
      { articleId: 'community-acquired-pneumonia', label: 'Pediatric Pneumonia', distinguishingClue: 'Higher persistent fever and focal crackles/distress.', mustNotMiss: true },
      { articleId: 'sepsis', label: 'Neonatal / Infant Sepsis', distinguishingClue: 'Lethargy, fever or hypothermia in infant < 3 months, poor perfusion.', mustNotMiss: true }
    ],
    riskFactors: ['Age < 6 months (highest risk < 12 weeks)', 'Prematurity (< 35 weeks)', 'Congenital heart disease or chronic lung disease'],
    diagnosticWorkup: ['Pulse oximetry and full respiratory rate count', 'Hydration assessment', 'Supportive nasal suctioning, humidified oxygen, or IV/NG fluids in hospital if needed'],
    causes: [
      'Bronchiolitis is an acute lower respiratory tract infection most commonly caused by respiratory syncytial virus (RSV), as well as rhinovirus, human metapneumovirus, parainfluenza, and influenza.',
      'Viral infection of the tiny bronchioles triggers airway wall swelling, sloughing of dead epithelial cells, and thick mucus plugging—leading to air trapping, wheezing, and increased work of breathing.',
      'RSV spreads readily via respiratory droplets and contaminated hands or surfaces (where the virus can survive for hours), peaking in autumn and winter in temperate regions.'
    ],
    atypicalPresentations: [
      'Young infants (< 2–3 months) and formerly premature babies may present primarily with breathing pauses (apnea), lethargy, or poor feeding BEFORE obvious wheezing or severe cough appears.',
      'Older children and healthy adults infected with RSV typically experience only mild upper-respiratory cold symptoms, yet can unknowingly transmit severe lower-airway disease to infants and frail older adults.',
      'Cyanosis (low oxygen) can be harder to spot in skin on darker skin tones—always inspect the central lips, tongue, gums, and nail beds along with breathing effort (retractions, grunting, head bobbing).'
    ],
    clinicalTreatments: [
      'Hospital management of bronchiolitis is primarily supportive: gentle nasal suctioning, supplemental humidified oxygen (or high-flow nasal cannula / CPAP for severe work of breathing), and IV or nasogastric hydration when feeding is unsafe.',
      'Per AAP guidelines, routine albuterol/bronchodilators, systemic corticosteroids, and antibiotics are generally NOT recommended for typical viral bronchiolitis because evidence shows minimal benefit.',
      'Routine chest X-rays and viral panels are usually reserved for atypical, severe, or hospitalized cases where bacterial pneumonia or other diagnoses are suspected.',
      'Close cardiorespiratory monitoring is standard for hospitalized infants < 2–3 months due to apnea risk.'
    ],
    complicationsAndOutlook: [
      'Symptoms typically worsen through days 3–5 of illness before gradually improving, though a lingering cough and nasal congestion often persist for 2–3 weeks.',
      'Major acute complications include dehydration from feeding fatigue, hypoxemia, apnea, respiratory failure requiring ICU support, and occasional secondary ear infection or bacterial pneumonia.',
      'Infants who experience severe early-life RSV bronchiolitis have a higher likelihood of recurrent wheezing episodes during early childhood.'
    ],
    prevention: [
      'CDC recommends protecting infants from severe RSV through EITHER maternal RSV vaccination (Abrysvo) during weeks 32–36 of pregnancy (seasonal) OR an infant long-acting RSV monoclonal antibody dose (nirsevimab) entering their first RSV season (plus eligible high-risk infants in season 2).',
      'Wash hands thoroughly before holding or feeding a baby, disinfect high-touch surfaces, and ask sick visitors to delay contact with newborns and young infants.',
      'Breastfeeding provides protective maternal antibodies that help lower severe infant respiratory infection risk.',
      'Eliminate infant exposure to secondhand cigarette and e-cigarette smoke, which markedly increases bronchiolitis hospitalization risk.'
    ],
    medlinePlusId: 'mp-respiratory-syncytial-virus-infections',
    selfCareAndManagement: [
      'Use saline nasal drops followed by gentle bulb/nasal aspirator suction BEFORE feeding and sleep (infants are obligate nose-breathers).',
      'Offer smaller, more frequent feeds to prevent dehydration and monitor wet diaper count closely.',
      'Expect mucus and cough to peak on days 3–5 before gradually improving over 1–2 weeks.'
    ],
    contraindicationsAndCautions: [
      'Never give honey to infants under 1 year (infant botulism risk).',
      'Avoid OTC cough/cold syrups in children under 4 years.'
    ],
    whenToSeekCare: {
      emergency911: ['Apnea/breathing pauses, bluish lips/face, grunting, head bobbing, extreme limpness, or gasping'],
      emergencyDeptNow: ['Visible rib retractions, rapid breathing (> 60/min), SpO2 < 92%, fever >= 100.4°F in infant < 3 months, or inability to feed'],
      urgentSameDay: ['Worsening cough/wheezing on days 3–5, reduced feeding (< 50% normal), or high-risk young infant needing lung check'],
      routinePrimaryCare: ['Mild congestion/cough with comfortable breathing and normal wet diapers']
    },
    clinicalPearls: [
      'Bronchiolitis commonly worsens around days 3–5 — always warn parents about day-3–5 escalation precautions.',
      'In very young infants (< 2 months), apnea can occur BEFORE obvious wheezing or severe cough.'
    ],
    calculators: ['peds_vitals_fever', 'dehydration'],
    references: ['AAP Clinical Practice Guideline: Bronchiolitis', 'CDC RSV Clinical Guidance', 'NIH MedlinePlus: Bronchiolitis'],
    relatedIds: ['pediatric-croup-stridor', 'fever-evaluation', 'dehydration-rehydration']
  },
  {
    id: 'kawasaki-disease-misc',
    title: 'Kawasaki Disease & Pediatric MIS-C Warning Signs',
    category: 'pediatric_ob',
    acuityRange: 'Tier 2 (Emergency Department / Pediatric Hospital Evaluation Today)',
    defaultMaxTier: 2,
    icd10Hint: 'M30.3',
    aliases: ['kawasaki disease', 'kawasaki', 'strawberry tongue', 'mis-c', 'prolonged pediatric fever'],
    summary:
      'Kawasaki disease is an acute childhood blood-vessel inflammation (vasculitis) that causes >= 5 days of persistent high fever paired with bloodshot non-pus eyes, red cracked lips/strawberry tongue, swollen red palms/soles, body rash, and a swollen neck lymph node. Prompt hospital IVIG treatment within 10 days dramatically reduces life-threatening coronary artery aneurysms.',
    primarySymptoms: ['persistent high fever >= 5 days', 'bloodshot eyes without pus', 'red cracked lips or strawberry tongue', 'swollen red palms and soles', 'body rash'],
    associatedSymptoms: ['extreme irritability', 'unilateral swollen neck lymph node', 'peeling fingers/toes later', 'abdominal pain (MIS-C)'],
    redFlags: [
      'High fever persisting >= 5 days in a child with >= 2 mucocutaneous signs (non-exudative red eyes, red lips/tongue, rash, swollen hands/feet, neck node)',
      'Extreme inconsolable irritability, lethargy, rapid heartbeat, cold/mottled skin, or abdominal pain/vomiting (possible MIS-C or shock)'
    ],
    historyQuestions: [
      'Fever Duration: Exactly how many consecutive days has the fever lasted, and how high does it spike?',
      'CRASH Criteria: Have you noticed bloodshot eyes WITHOUT pus, red cracked lips or bumpy tongue, swollen/red hands or feet, rash, or a swollen neck lump?',
      'Perfusion: Is your child unusually pale, limp, dizzy, or having severe belly pain/vomiting?'
    ],
    differentialDiagnoses: [
      { articleId: 'acute-pharyngitis', label: 'Scarlet Fever (Group A Strep)', distinguishingClue: 'Sandpaper rash and strawberry tongue, typically responds to antibiotics and lacks prolonged 5+ day non-exudative conjunctivitis/edema.', mustNotMiss: false },
      { articleId: 'stevens-johnson-syndrome-ten', label: 'Stevens-Johnson Syndrome (SJS)', distinguishingClue: 'Painful dusky blistering/peeling skin and hemorrhagic mucosal erosions triggered by medication.', mustNotMiss: true },
      { articleId: 'sepsis', label: 'Pediatric Sepsis / Toxic Shock', distinguishingClue: 'Hypotension, poor perfusion, lethargy requiring immediate resuscitation.', mustNotMiss: true }
    ],
    riskFactors: ['Children under 5 years old (most common ages 1–4)', 'Recent SARS-CoV-2 exposure (2–6 weeks prior for MIS-C)'],
    diagnosticWorkup: ['Urgent inflammatory markers (ESR, CRP, CBC, CMP, BNP/troponin if MIS-C suspected)', 'Echocardiogram to evaluate coronary arteries', 'Inpatient IVIG + clinician-directed anti-inflammatory therapy'],
    causes: [
      'Kawasaki disease is an acute, self-limited systemic medium-vessel vasculitis (blood vessel inflammation) thought to result from an abnormal immune response to one or more common infectious or environmental triggers in genetically susceptible children.',
      'Multisystem Inflammatory Syndrome in Children (MIS-C) is a related hyperinflammatory condition occurring 2–6 weeks after SARS-CoV-2 infection (including mild or asymptomatic COVID-19), capable of causing severe shock and myocardial dysfunction.',
      'In both conditions, intense vascular inflammation can weaken the walls of the coronary arteries supplying the heart muscle.'
    ],
    atypicalPresentations: [
      'Infants under 6–12 months frequently present with "incomplete" (atypical) Kawasaki disease—prolonged high fever and extreme irritability with fewer than 4 classic CRASH signs—yet carry the HIGHEST risk of developing coronary artery aneurysms.',
      'On darker skin tones, the polymorphous body rash and redness of the palms/soles may appear muted or dusky, making hand/foot swelling, non-pus conjunctival injection, cracked lips, and persistent fever critical diagnostic clues.',
      'MIS-C tends to affect slightly older children and adolescents (median age ~8–9 years) and more prominently presents with severe abdominal pain, vomiting/diarrhea, and hypotension/shock compared with classic Kawasaki disease.'
    ],
    clinicalTreatments: [
      'First-line inpatient treatment for Kawasaki disease is high-dose intravenous immunoglobulin (IVIG) given ideally within the first 10 days of fever onset to rapidly halt vessel inflammation and protect the coronary arteries.',
      'Hospital teams pair IVIG with clinician-directed anti-inflammatory aspirin (initially anti-inflammatory dosing, then low-dose antiplatelet therapy during follow-up) and may add systemic corticosteroids or biologic agents (such as infliximab or anakinra) for high-risk or IVIG-resistant cases.',
      'MIS-C management typically combines inpatient IVIG, IV corticosteroids, thromboprophylaxis, and pediatric ICU hemodynamic support when shock or cardiac dysfunction is present.',
      'Serial echocardiograms (baseline, 1–2 weeks, and 4–6 weeks) guide ongoing pediatric cardiology follow-up and antiplatelet duration.'
    ],
    complicationsAndOutlook: [
      'With timely IVIG treatment within 10 days, most children recover completely without lasting heart damage, and coronary artery aneurysm risk drops from ~20–25% down to < 5%.',
      'Delayed or missed treatment risks coronary artery dilation/aneurysms, coronary thrombosis, myocardial infarction, myocarditis, and sudden cardiac death.',
      'MIS-C can cause acute vasodilatory or cardiogenic shock and multi-organ dysfunction, though cardiac function recovers in the vast majority of children after prompt hospital care.'
    ],
    prevention: [
      'There is currently no vaccine or proven method to prevent Kawasaki disease itself—so early parental and clinician recognition of persistent fever (>= 5 days) is the key defense against heart complications.',
      'Staying up to date with recommended COVID-19 vaccination significantly lowers the risk of SARS-CoV-2 infection and subsequent MIS-C in children.',
      'After IVIG therapy for Kawasaki disease, pediatricians advise temporarily deferring live viral vaccines (such as MMR and varicella) per CDC schedules (often ~11 months) and ensuring annual inactivated influenza vaccination while taking low-dose aspirin.'
    ],
    medlinePlusId: 'mp-kawasaki-disease',
    selfCareAndManagement: [
      'Do NOT wait through a weekend once a child reaches day 5 of persistent high fever with mucocutaneous clues — go to a pediatric ED/hospital today.',
      'Maintain hydration and bring an exact fever calendar and photos of rashes/swollen hands.'
    ],
    contraindicationsAndCautions: [
      'Never give OTC aspirin to a febrile child on your own — aspirin in Kawasaki disease is ONLY started under direct hospital physician supervision.'
    ],
    whenToSeekCare: {
      emergency911: ['Child is pale/mottled, limp, hard to wake, struggling to breathe, or fainting (shock/MIS-C)'],
      emergencyDeptNow: ['Fever >= 5 days with red non-pus eyes, red cracked lips/strawberry tongue, swollen palms/soles, rash, or unilateral neck swelling'],
      urgentSameDay: ['Unexplained persistent pediatric fever reaching day 4–5 even with partial/incomplete features'],
      routinePrimaryCare: ['Follow-up pediatric cardiology echocardiograms after hospital treatment']
    },
    clinicalPearls: [
      'Remember the CRASH mnemonic after >= 5 days fever: Conjunctivitis (bilateral, NO pus), Rash, Adenopathy (neck >= 1.5cm), Strawberry tongue/lips, Hands/feet swelling.',
      'Timely IVIG therapy cuts coronary artery aneurysm risk from ~25% down to < 5%.'
    ],
    calculators: ['peds_vitals_fever'],
    references: ['AHA Scientific Statement: Diagnosis and Management of Kawasaki Disease', 'CDC MIS-C Clinical Overview', 'NIH MedlinePlus: Kawasaki Disease'],
    relatedIds: ['fever-evaluation', 'stevens-johnson-syndrome-ten', 'sepsis']
  },
  {
    id: 'pediatric-febrile-seizures',
    title: 'Pediatric Febrile Seizures',
    category: 'pediatric_ob',
    acuityRange: 'Tier 1–3 (Call 911 if > 5 Min, Breathing Trouble, or Repeat; Prompt Evaluation After First Seizure)',
    defaultMaxTier: 1,
    icd10Hint: 'R56.0',
    aliases: ['febrile seizure', 'fever seizure', 'child convulsion', 'seizure with fever'],
    summary:
      'Simple febrile seizures are brief (< 15 minutes), full-body convulsions occurring with a rapid fever rise in otherwise healthy children aged 6 months to 5 years. Although frightening to witness, simple febrile seizures do not cause brain damage — however, prolonged (> 5 min), one-sided, or repeated seizures, or meningitis signs require immediate emergency care.',
    primarySymptoms: ['brief generalized shaking with fever', 'eye rolling', 'brief unresponsiveness during fever'],
    associatedSymptoms: ['post-seizure drowsiness', 'fever >= 100.4°F', 'recent viral ear or respiratory illness'],
    redFlags: [
      'Seizure lasting > 5 minutes (status epilepticus — call 911 immediately)',
      'Breathing difficulty, turning blue, or child does not wake up/return toward normal alertness afterward',
      'One-sided (focal) shaking, > 1 seizure in 24 hours, or age < 6 months or > 5 years',
      'Stiff neck, bulging infant soft spot, non-blanching purple rash, or incomplete Hib/pneumococcal vaccines (meningitis risk)'
    ],
    historyQuestions: [
      'Active Safety: Is the seizure still happening right now, and how many minutes did it last?',
      'Pattern: Did both sides of the body shake symmetrically, or only one arm/leg/side of the face?',
      'Recovery & Meningitis Check: Is your child waking up and recognizing you now, and is there any stiff neck, purple spots, or repeated vomiting?'
    ],
    differentialDiagnoses: [
      { articleId: 'bacterial-meningitis', label: 'Bacterial Meningitis / Encephalitis', distinguishingClue: 'Stiff neck, persistent lethargy/irritability, petechiae, or unimmunized child.', mustNotMiss: true },
      { articleId: 'sepsis', label: 'Severe Sepsis / Hypoglycemia', distinguishingClue: 'Mottled skin, persistent unresponsiveness, shock.', mustNotMiss: true }
    ],
    riskFactors: ['Age 6 months to 5 years', 'Family history of febrile seizures', 'Rapid temperature rise from viral illness (e.g., roseola/HHV-6, influenza)'],
    diagnosticWorkup: ['Focused clinical exam to find the fever source (ears, throat, lungs, urine)', 'Neurologic recovery check (routine CT/EEG is NOT needed for simple febrile seizures)'],
    causes: [
      'Febrile seizures are triggered by a child’s developing brain reacting to a fever (commonly a rapid temperature spike >= 100.4°F / 38°C) during an acute non-CNS infection, without underlying meningitis, encephalitis, or metabolic imbalance.',
      'Common viral illnesses—especially human herpesvirus 6 (roseola), influenza, adenovirus, enterovirus, and acute otitis media—account for the vast majority of episodes.',
      'Genetic predisposition plays a strong role: children with a parent or sibling who had febrile seizures have a markedly higher likelihood of experiencing one.'
    ],
    atypicalPresentations: [
      'A febrile seizure frequently occurs on day 1 of illness—sometimes as the very first sign that the child has a fever before parents even realize they are sick.',
      'Complex febrile seizures (lasting > 15 minutes, focal/one-sided limb twitching, or recurring within 24 hours) or seizures in infants < 6 months or children > 5 years fall outside the benign simple febrile seizure category and require broader urgent workup.',
      'In young infants (< 12 months), bacterial meningitis can present with a fever and seizure WITHOUT classic neck stiffness—making lethargy, irritability, bulging fontanelle, and vaccination history essential checks.'
    ],
    clinicalTreatments: [
      'For an active seizure lasting > 5 minutes (status epilepticus), emergency clinicians administer fast-acting rescue benzodiazepines (such as intranasal/buccal midazolam, rectal diazepam, or IV lorazepam) alongside airway and oxygen support.',
      'After a brief simple febrile seizure with full return to alertness, clinicians focus on identifying and treating the underlying source of fever (such as an ear or urinary infection) rather than routine brain CT/MRI or EEG.',
      'Long-term daily anti-seizure medications are generally NOT recommended for simple febrile seizures because medication side effects outweigh the benign nature of simple episodes.',
      'For children with prior prolonged (> 5 min) febrile seizures, pediatricians or neurologists may discuss a home emergency rescue seizure action plan.'
    ],
    complicationsAndOutlook: [
      'Simple febrile seizures do NOT cause brain damage, intellectual disability, or developmental delay, and children outgrow them by ages 5–6.',
      'About 30–35% of children who have one febrile seizure will experience at least one recurrence during a future febrile illness (higher if the first occurred before age 12–18 months).',
      'Lifetime epilepsy risk after a simple febrile seizure is only slightly above the general population (~1–2%), though complex febrile seizures or underlying neurologic conditions carry a higher risk.'
    ],
    prevention: [
      'Keep routine childhood immunizations (including Hib, pneumococcal conjugate, MMR, and annual influenza vaccines) up to date to reduce serious febrile infections and meningitis.',
      'Recognize that giving fever reducers (acetaminophen or ibuprofen) improves child comfort during illness but has NOT been proven to prevent febrile seizures—so avoid alternating or overdosing antipyretics out of fear.',
      'Parents of children with a prior febrile seizure benefit from reviewing seizure first-aid steps (side-lying recovery position, timing the event, when to call 911) with their pediatrician.'
    ],
    medlinePlusId: 'mp-seizures',
    selfCareAndManagement: [
      'During a seizure: gently place the child on their SIDE on a safe flat surface, clear nearby objects, loosen tight neck clothing, and time the seizure on a clock.',
      'After a FIRST brief (< 5 min) febrile seizure with full recovery, have a clinician evaluate the child promptly the same day to confirm the fever source.'
    ],
    contraindicationsAndCautions: [
      'NEVER put anything into the child’s mouth, restrain their limbs, or place them in a cold bath/ice water.'
    ],
    whenToSeekCare: {
      emergency911: ['Seizure lasting > 5 minutes, blue lips/breathing trouble, injury during seizure, or failure to wake up'],
      emergencyDeptNow: ['Complex features (focal/one-sided, > 15 min, or second seizure within 24h), age < 6 months, stiff neck, purple rash, or persistent lethargy'],
      urgentSameDay: ['First-ever brief simple febrile seizure after child has fully recovered to alert baseline'],
      routinePrimaryCare: ['Follow-up counseling and fever action plan for children with known recurrent simple febrile seizures']
    },
    clinicalPearls: [
      'Antipyretics (acetaminophen/ibuprofen) improve comfort during fever but do NOT reliably prevent febrile seizures.',
      'Always screen for meningitis red flags (stiff neck, bulging fontanelle, petechiae, persistent drowsiness) before assuming a benign febrile seizure.'
    ],
    calculators: ['peds_vitals_fever'],
    references: ['AAP Clinical Practice Guideline: Febrile Seizures', 'NINDS Febrile Seizures Fact Sheet', 'NIH MedlinePlus: Febrile Seizures'],
    relatedIds: ['bacterial-meningitis', 'fever-evaluation', 'pediatric-viral-exanthems']
  },
  {
    id: 'pediatric-viral-exanthems',
    title: 'Common Pediatric Viral Rashes (HFMD, Roseola & Fifth Disease)',
    category: 'pediatric_ob',
    acuityRange: 'Tier 5 Home Care if Alert & Hydrated (Tier 1/2 for Petechiae or Meningitis)',
    defaultMaxTier: 4,
    icd10Hint: 'B08.4',
    aliases: ['hand foot and mouth', 'hfmd', 'roseola', 'fifth disease', 'slapped cheek', 'child rash'],
    summary:
      'Many common childhood viral infections produce benign, self-limited blanching rashes — including Hand-Foot-Mouth Disease (mouth sores + palm/sole spots), Roseola (3 days of high fever followed by a pink trunk rash right as fever breaks), and Fifth Disease (bright red "slapped cheeks" + lacy rash). The critical triage priority is ruling out non-blanching petechiae/purpura, airway/dehydration danger, and Kawasaki/SJS.',
    primarySymptoms: ['blanching pink or red childhood rash', 'mouth sores with palm/sole spots', 'rash appearing after fever breaks', 'slapped-cheek facial redness'],
    associatedSymptoms: ['low-grade or prior fever', 'mild sore throat', 'decreased appetite', 'mild fatigue'],
    redFlags: [
      'Non-blanching purple/red pinpoint spots (petechiae) or bruise-like patches that do NOT fade when pressed with a clear drinking glass',
      'Stiff neck, severe drowsiness/lethargy, inconsolable crying, or breathing difficulty',
      'Refusal to swallow liquids with dry mouth, crying without tears, or < 3–4 wet diapers/day (dehydration from painful mouth sores)',
      'Painful peeling/blistering skin with red eyes/raw lips after medication (SJS) or fever >= 5 days (Kawasaki)'
    ],
    historyQuestions: [
      'Glass Test: When you press a clear glass firmly against the spots, do they briefly fade/turn pale (blanch) or stay bright red/purple?',
      'Hydration: Is your child drinking fluids and making regular wet diapers/urinating normally despite any mouth sores?',
      'Timeline & Alertness: Did the rash appear right after a fever broke, and is your child playful and interactive when fever is down?'
    ],
    differentialDiagnoses: [
      { articleId: 'bacterial-meningitis', label: 'Meningococcemia / Bacterial Meningitis', distinguishingClue: 'Non-blanching petechial/purpuric rash + fever + lethargy or stiff neck.', mustNotMiss: true },
      { articleId: 'kawasaki-disease-misc', label: 'Kawasaki Disease', distinguishingClue: 'Persistent high fever >= 5 days with red non-pus eyes, strawberry tongue, and swollen hands/feet.', mustNotMiss: true },
      { articleId: 'stevens-johnson-syndrome-ten', label: 'Stevens-Johnson Syndrome (SJS)', distinguishingClue: 'Painful dusky blistering/peeling skin and severe mucosal erosions following new medication.', mustNotMiss: true }
    ],
    riskFactors: ['Daycare/school exposure', 'Pregnant household contacts exposed to Fifth Disease (parvovirus B19 — advise OB notification)'],
    diagnosticWorkup: ['Clinical pattern recognition and hydration assessment'],
    causes: [
      'Hand, Foot, and Mouth Disease (HFMD) is caused by enteroviruses—most commonly Coxsackievirus A16 and A6—spreading easily through saliva, blister fluid, respiratory droplets, and stool.',
      'Roseola infantum (sixth disease) is caused primarily by human herpesvirus 6 (HHV-6), producing 3–5 days of high fever followed by a blanching pink maculopapular rash as the fever resolves.',
      'Fifth disease (erythema infectiosum) is caused by parvovirus B19, triggering bright red cheeks and a lacy reticular rash via immune-complex deposition after peak viral contagiousness has already passed.'
    ],
    atypicalPresentations: [
      'On darker skin tones, blanching pink rashes (roseola, lacy fifth disease, slapped cheeks) and non-blanching petechiae are much less obvious visually—inspect lighter areas like the palms, soles, inner lower eyelids, and palate, and feel for raised texture.',
      'Coxsackievirus A6 can cause "atypical HFMD" with more extensive blisters over the buttocks, thighs, elbows, and perioral skin (and eczema-prone areas), followed weeks later by painless fingernail/toenail shedding (onychomadesis).',
      'In pregnant individuals (risk of fetal anemia/hydrops) and children with sickle cell disease or chronic hemolytic anemia (risk of transient aplastic crisis), parvovirus B19 (fifth disease) can cause serious complications requiring prompt physician contact.'
    ],
    clinicalTreatments: [
      'Uncomplicated viral exanthems have no specific antiviral cure; clinicians focus on supportive hydration, pain/fever comfort guidance, and verifying that bacterial or systemic emergencies are excluded.',
      'For severe HFMD oral pain causing dehydration, emergency or pediatric teams may provide oral/IV fluid rehydration and safe age-appropriate analgesic schedules (avoiding viscous lidocaine in young children due to toxicity risk).',
      'Clinicians evaluate secondary impetigo/bacterial superinfection of scratched lesions for targeted topical or oral antibiotics.',
      'If a pregnant contact or child with sickle cell disease is exposed to parvovirus B19, physicians arrange serologic immunity testing, blood count checks, or targeted obstetric ultrasound monitoring.'
    ],
    complicationsAndOutlook: [
      'Most healthy children recover completely from HFMD, roseola, and fifth disease within 7–10 days (fifth disease’s lacy rash may transiently reappear for weeks with heat, sun, or exercise).',
      'The most common acute complication of HFMD is dehydration from painful mouth ulcers; roseola’s rapid high fever is a leading trigger of benign febrile seizures in toddlers.',
      'Rare complications include viral meningitis/encephalitis (enterovirus), transient joint aches in older children/adults with parvovirus B19, or missed meningococcemia/Kawasaki disease when red flags are overlooked.'
    ],
    prevention: [
      'Frequent handwashing with soap and water (especially after diaper changes and toileting) and disinfecting shared toys/surfaces curb enterovirus and HFMD outbreaks—soap and water is especially important since alcohol sanitizers are less effective against some enteroviruses.',
      'Follow pediatric/daycare exclusion guidance: keep children home while febrile, drooling uncontrollably with open mouth sores, or feeling too unwell to participate.',
      'Maintain routine childhood vaccinations (MMR, varicella) to prevent vaccine-preventable severe exanthems like measles, rubella, and chickenpox, and notify pregnant or sickle-cell contacts promptly if fifth disease is diagnosed.'
    ],
    medlinePlusId: 'mp-rashes',
    selfCareAndManagement: [
      'Prioritize cool liquids, popsicles, milk, or cold yogurt for painful HFMD mouth sores (avoid acidic/citrus/salty foods).',
      'Supportive rest and clinician-appropriate weight-based fever comfort care (never aspirin in children).',
      'Note: If Fifth Disease (parvovirus B19) is suspected, inform any pregnant contacts so they can check immunity with their OB.'
    ],
    contraindicationsAndCautions: [
      'Never ignore a non-blanching purple rash in a febrile child — treat as Tier 1/2 emergency immediately.'
    ],
    whenToSeekCare: {
      emergency911: ['Non-blanching purple spots with fever/lethargy, difficulty breathing, or child hard to wake'],
      emergencyDeptNow: ['Any non-blanching petechiae with fever, severe dehydration (no urine > 8h), stiff neck, or fever >= 100.4°F in infant < 3 months'],
      urgentSameDay: ['Painful mouth sores preventing fluid intake, fever > 3–4 days, or rash spreading with pus/honey-colored crusting'],
      routinePrimaryCare: ['Typical blanching viral rash in a playful, hydrated child if diagnosis confirmation or daycare return guidance is needed'],
      homeSelfCare: ['Classic blanching viral rash (such as HFMD, roseola after fever breaks, or fifth disease) in an alert, playful, well-hydrated child drinking fluids with normal wet diapers and ZERO petechiae, stiff neck, or breathing trouble — manage safely at home with cool fluids and comfort care']
    },
    clinicalPearls: [
      'Roseola classic pearl: 3–4 days of high fever in an otherwise fairly happy toddler, then fever abruptly disappears and a blanching pink trunk rash blooms.',
      'The clear glass press test is an easy, high-yield parent screen for petechiae vs. blanching viral exanthems.'
    ],
    calculators: ['peds_vitals_fever', 'dehydration'],
    references: ['CDC Hand, Foot, and Mouth Disease & Parvovirus B19', 'AAP HealthyChildren Pediatric Rashes', 'NIH MedlinePlus: Viral Infections'],
    relatedIds: ['kawasaki-disease-misc', 'bacterial-meningitis', 'dehydration-rehydration']
  },
  {
    id: 'preeclampsia-postpartum-red-flags',
    title: 'Preeclampsia & Postpartum Emergency Warning Signs',
    category: 'pediatric_ob',
    acuityRange: 'Tier 1–2 (Call 911 for Seizure / Severe Dyspnea / BP >= 160/110 w/ Symptoms; ED/L&D Now)',
    defaultMaxTier: 1,
    icd10Hint: 'O14.1',
    aliases: ['preeclampsia', 'postpartum preeclampsia', 'pregnancy high blood pressure', 'hellp syndrome', 'eclampsia'],
    summary:
      'Preeclampsia is a life-threatening hypertensive disorder that can strike after 20 weeks of pregnancy AND up to 6–12 weeks AFTER delivery (even if blood pressure was completely normal during pregnancy!). Severe headache, visual spots/flashes, upper-right belly pain, sudden facial/hand swelling, shortness of breath, or BP >= 140/90 require immediate hospital/OB emergency care to prevent stroke, seizures (eclampsia), and HELLP syndrome.',
    primarySymptoms: ['pregnancy or postpartum high blood pressure >= 140/90', 'persistent severe headache unrelieved by acetaminophen', 'vision spots flashing lights or blur', 'upper right abdominal or epigastric pain'],
    associatedSymptoms: ['sudden facial or hand swelling', 'shortness of breath when lying flat', 'nausea/vomiting late in pregnancy', 'rapid weight gain'],
    redFlags: [
      'BP >= 160/110 mmHg during pregnancy or within 12 weeks postpartum (stroke emergency — even without symptoms!)',
      'BP >= 140/90 mmHg with headache, visual changes (flashes, floaters, blur, blind spots), RUQ/epigastric pain, chest pain, or shortness of breath',
      'Seizure (eclampsia), confusion, or severe shortness of breath / pink frothy cough (pulmonary edema)',
      'Postpartum heavy bleeding soaking > 1 pad per hour, foul-smelling discharge + fever, or unilateral swollen leg (postpartum DVT/PE)'
    ],
    historyQuestions: [
      'Pregnancy / Postpartum Window: How many weeks pregnant are you, or how many days/weeks ago did you give birth?',
      'Blood Pressure: What was your blood pressure reading (both top and bottom numbers)?',
      'Severe Features: Are you having a stubborn headache, flashing lights/blurry vision, upper right stomach pain, or trouble breathing when lying flat?'
    ],
    differentialDiagnoses: [
      { articleId: 'hypertensive-crisis', label: 'Hypertensive Emergency', distinguishingClue: 'Pregnancy/postpartum threshold is LOWER (>= 160/110 or >= 140/90 with symptoms) than non-pregnant adults (>= 180/120).', mustNotMiss: true },
      { articleId: 'pulmonary-embolism', label: 'Postpartum Pulmonary Embolism', distinguishingClue: 'Postpartum period carries 5–20x higher VTE risk; screen dyspnea, pleuritic pain, and leg swelling.', mustNotMiss: true },
      { articleId: 'cholecystitis-biliary-colic', label: 'Gallbladder / HELLP Syndrome Mimic', distinguishingClue: 'RUQ pain in late pregnancy or postpartum MUST exclude HELLP liver capsule stretching before assuming simple heartburn/gallstones.', mustNotMiss: true }
    ],
    riskFactors: ['First pregnancy', 'Prior preeclampsia', 'Chronic hypertension, diabetes, kidney disease, autoimmune disease', 'Multiple gestation', 'Age >= 35'],
    diagnosticWorkup: ['Immediate blood pressure recheck, urine protein/creatinine, CBC (platelets), liver enzymes (AST/ALT), creatinine', 'IV antihypertensives & magnesium sulfate seizure prophylaxis in hospital'],
    causes: [
      'Preeclampsia originates from abnormal early placental blood-vessel development (impaired spiral artery remodeling), leading to placental underperfusion and release of anti-angiogenic factors into the maternal bloodstream.',
      'These circulating factors cause widespread maternal endothelial dysfunction and blood-vessel spasm—driving hypertension, kidney protein leakage, liver injury, low platelets (HELLP syndrome), and cerebral vascular swelling (eclampsia).',
      'Postpartum preeclampsia can emerge days to 6+ weeks after delivery as shifting postpartum fluid volumes, vascular tone changes, and inflammatory mediators trigger new severe hypertension even after an uncomplicated pregnancy.'
    ],
    atypicalPresentations: [
      'Up to 20–30% of eclampsia seizures and many severe preeclampsia cases occur AFTER hospital discharge (most often within the first 7–10 days postpartum, and up to 6–12 weeks), frequently in patients whose blood pressure was normal throughout pregnancy.',
      'HELLP syndrome (Hemolysis, Elevated Liver enzymes, Low Platelets) can present with severe right-upper-quadrant or epigastric pain mimicking routine pregnancy heartburn, nausea, or gallbladder disease—and ~15–20% of patients have normal or only mildly elevated blood pressure initially.',
      'Black, American Indian, and Alaska Native pregnant and postpartum patients face disproportionately higher rates of severe preeclampsia and maternal mortality, making prompt escalation of any warning sign (headache, dyspnea, swelling, elevated BP) essential.'
    ],
    clinicalTreatments: [
      'Acute severe-range blood pressure (>= 160/110 mmHg) is treated urgently in Labor & Delivery or the ED with clinician-administered rapid-acting antihypertensives (such as IV labetalol, IV hydralazine, or oral immediate-release nifedipine) to prevent maternal stroke.',
      'Hospital teams administer intravenous magnesium sulfate for seizure prophylaxis in preeclampsia with severe features and to treat/prevent recurrent eclamptic seizures.',
      'Definitive resolution of antepartum preeclampsia is timed delivery of the baby and placenta—balancing maternal safety against gestational age (often with antenatal corticosteroids for fetal lung maturity if preterm).',
      'Postpartum patients with persistent hypertension are managed with breastfeeding-compatible oral blood pressure medications and close early follow-up (typically blood pressure recheck within 3–7 days of discharge).'
    ],
    complicationsAndOutlook: [
      'Without urgent treatment, preeclampsia can rapidly progress to maternal stroke, eclamptic seizures, pulmonary edema, kidney/liver failure, placental abruption, or fetal growth restriction/stillbirth.',
      'With timely recognition, blood pressure control, and delivery, acute organ dysfunction usually begins improving within days to weeks postpartum, though close BP monitoring remains critical for at least 6–12 weeks.',
      'A history of preeclampsia is an important lifelong cardiovascular marker associated with a higher future risk of chronic hypertension, heart disease, and stroke—warranting annual primary care screening.'
    ],
    prevention: [
      'ACOG and USPSTF recommend discussing clinician-guided low-dose aspirin (typically started between 12 and 28 weeks, ideally before 16 weeks) for pregnant patients with high or moderate preeclampsia risk factors.',
      'Attend all scheduled prenatal visits and early postpartum blood pressure checks, and use a validated upper-arm home blood pressure cuff if advised by your OB team.',
      'Learn the CDC Hear Her urgent maternal warning signs (severe headache, vision changes, RUQ pain, chest pain/dyspnea, extreme swelling, heavy bleeding) and share them with your partner or support person for the full first year after birth.'
    ],
    medlinePlusId: 'mp-high-blood-pressure-in-pregnancy',
    selfCareAndManagement: [
      'Do NOT wait for a routine prenatal or 6-week postpartum visit if warning signs or elevated home BP appear.',
      'Have someone drive you immediately to Labor & Delivery triage or the Emergency Department (call 911 if severely symptomatic, dizzy, short of breath, or seizing).'
    ],
    contraindicationsAndCautions: [
      'Never dismiss new "heartburn" (epigastric/RUQ pain) or headache in late pregnancy or the first 6 weeks postpartum without checking blood pressure.',
      'Avoid NSAIDs (ibuprofen/naproxen) during pregnancy and if postpartum hypertension is elevated unless explicitly cleared by your OB.'
    ],
    whenToSeekCare: {
      emergency911: ['Seizure, severe shortness of breath, chest pain, stroke signs, fainting, or soaking > 1 pad/hour with dizziness'],
      emergencyDeptNow: ['BP >= 160/110 (pregnant or <= 12 weeks postpartum), OR BP >= 140/90 with headache, vision changes, RUQ/epigastric pain, or sudden facial/hand swelling'],
      urgentSameDay: ['New isolated home BP 140–159 / 90–109 without any severe symptoms (call OB/L&D immediately for same-day evaluation)'],
      routinePrimaryCare: ['Structured home BP monitoring after OB clearance']
    },
    clinicalPearls: [
      'Up to 20–30% of eclampsia and many severe preeclampsia cases occur AFTER leaving the hospital — always ask about delivery within the past 6–12 weeks!',
      'Lower emergency BP cutoff in pregnancy/postpartum: >= 160/110 mmHg = immediate hospital emergency (vs. >= 180/120 in non-pregnant adults).'
    ],
    calculators: ['vitals_check'],
    references: ['ACOG Practice Bulletin: Gestational Hypertension & Preeclampsia', 'CDC Hear Her Urgent Maternal Warning Signs', 'NIH MedlinePlus: Preeclampsia'],
    relatedIds: ['hypertensive-crisis', 'pulmonary-embolism', 'acute-abdomen-ectopic']
  },
  {
    id: 'testicular-torsion-scrotal-pain',
    title: 'Testicular Torsion & Acute Scrotal Pain',
    category: 'pediatric_ob',
    acuityRange: 'Tier 2 (Emergency Department Now — 6-Hour Organ Salvage Window)',
    defaultMaxTier: 2,
    icd10Hint: 'N44.0',
    aliases: ['testicular torsion', 'twisted testicle', 'acute scrotal pain', 'sudden testicle pain', 'epididymitis'],
    summary:
      'Testicular torsion occurs when the spermatic cord twists, cutting off blood flow to the testicle. It strikes abruptly with severe one-sided testicular pain, swelling, and often nausea/vomiting (most commonly in boys and men ages 12–25, though possible at any age). Surgical untwisting within 6 hours is critical to save the testicle — NEVER wait until morning.',
    primarySymptoms: ['sudden severe one-sided testicular pain', 'scrotal swelling', 'nausea or vomiting', 'high-riding or horizontal testicle'],
    associatedSymptoms: ['lower abdominal or groin pain', 'waking from sleep with pain', 'no urinary burning'],
    redFlags: [
      'Abrupt onset of moderate-to-severe unilateral testicular or scrotal pain (especially waking from sleep or with nausea/vomiting)',
      'Scrotal redness/swelling with fever, chills, or severe tenderness',
      'Lower abdominal pain in an adolescent boy (torsion can present primarily as lower belly pain!)',
      'Rapidly spreading black/purple skin or severe pain with fever in groin/perineum (Fournier gangrene — Tier 1/2 emergency)'
    ],
    historyQuestions: [
      'Onset & Timing: Exactly how many hours ago did the pain start, and did it hit suddenly or build slowly over days?',
      'Associated Signs: Have you had nausea, vomiting, scrotal swelling, fever, or burning when urinating?',
      'Trauma: Was there any recent sports injury or groin impact?'
    ],
    differentialDiagnoses: [
      { articleId: 'kidney-stones', label: 'Kidney Stone (Referred Groin/Testicle Pain)', distinguishingClue: 'Flank-to-groin colic with normal, non-tender testicle on exam.', mustNotMiss: false },
      { articleId: 'uti-pyelonephritis', label: 'Epididymitis / Orchitis', distinguishingClue: 'More gradual onset over days with burning urination, discharge, or fever — still requires urgent exam to exclude torsion first.', mustNotMiss: false },
      { articleId: 'acute-appendicitis', label: 'Incarcerated Inguinal Hernia / Appendicitis', distinguishingClue: 'Firm tender groin bulge that cannot be pushed back, or RLQ abdominal pain.', mustNotMiss: true }
    ],
    riskFactors: ['Adolescence & young adulthood (peak ages 12–18, also neonates)', 'Prior brief episodes of sudden self-resolving testicular pain (intermittent torsion)'],
    diagnosticWorkup: ['Immediate physical exam (cremasteric reflex, testicular lie)', 'Stat scrotal Doppler ultrasound (or direct emergency surgical exploration without delaying for imaging)'],
    causes: [
      'Testicular torsion occurs when the testicle rotates around the spermatic cord, twisting and occluding venous outflow followed by arterial blood supply, causing rapid testicular ischemia.',
      'Most adolescent and adult cases stem from an underlying congenital anatomic variant called the "bell-clapper deformity," in which the testicle lacks normal posterior attachment to the scrotal wall and hangs freely (usually present bilaterally).',
      'Other common causes of acute scrotal pain include torsion of a small testicular appendage (appendix testis), bacterial epididymo-orchitis (STI-related in sexually active young men or enteric/UTI bacteria in older men), incarcerated hernia, and blunt trauma.'
    ],
    atypicalPresentations: [
      'Prepubertal and adolescent boys frequently report only lower abdominal, groin, or flank pain—sometimes with vomiting—and may omit or feel embarrassed to mention scrotal pain unless explicitly asked.',
      'Intermittent testicular torsion causes abrupt severe pain episodes that spontaneously resolve within minutes to hours when the cord untwists; these are critical warning events that still require prompt urology evaluation to prevent permanent torsion.',
      'Newborns (neonatal/extravaginal torsion) often present with a painless, firm, darkened or swollen hemiscrotum noticed at birth or in the first weeks of life without crying or obvious distress.'
    ],
    clinicalTreatments: [
      'Confirmed or strongly suspected testicular torsion is treated with emergency surgical exploration (detorsion) to restore blood flow and bilateral orchiopexy (anchoring both testicles to the scrotal wall to prevent future torsion on either side).',
      'If the testicle is found to be non-viable due to prolonged ischemia, surgeons perform an orchiectomy (removal) while still anchoring the remaining contralateral testicle.',
      'In rare cases while awaiting an operating room, an experienced clinician may attempt manual detorsion, which is always followed by definitive surgical fixation.',
      'Once torsion is excluded, bacterial epididymitis is treated with targeted oral antibiotics, scrotal elevation, and anti-inflammatory supportive care.'
    ],
    complicationsAndOutlook: [
      'Testicular salvage rates exceed ~90% when surgical untwisting occurs within 6 hours of onset, drop to ~50% at 12 hours, and fall below ~10% after 24 hours.',
      'Delayed care leads to testicular infarction/loss, testicular atrophy, chronic scrotal pain, and potential impact on future fertility or hormone production.',
      'Patients who undergo timely detorsion and bilateral orchiopexy typically recover well within 1–2 weeks with very low risk of recurrence.'
    ],
    prevention: [
      'Because the bell-clapper deformity is congenital, primary torsion cannot be prevented by lifestyle changes—rapid recognition and immediate ED evaluation are the most effective way to save the testicle.',
      'Bilateral surgical fixation (orchiopexy) during emergency surgery—or electively after suspected intermittent torsion episodes—prevents torsion in the opposite testicle.',
      'Protect against infectious causes of acute scrotal pain (epididymitis) through safer sex practices/STI screening and wear protective athletic cups during contact sports.'
    ],
    medlinePlusId: 'mp-testicular-disorders',
    selfCareAndManagement: [
      'Go IMMEDIATELY to the nearest Emergency Department — do NOT eat or drink anything in case urgent surgery is required.',
      'Do NOT take pain medicine to "wait until morning" or go to a clinic without surgical/ultrasound capability.'
    ],
    contraindicationsAndCautions: [
      'Salvage rates exceed ~90% within 6 hours, drop sharply after 12 hours, and approach 0% after 24 hours — time is tissue.'
    ],
    whenToSeekCare: {
      emergency911: ['Severe fainting/shock or rapidly spreading blackened/necrotic perineal infection with high fever'],
      emergencyDeptNow: ['ANY sudden severe unilateral testicular/scrotal pain, swelling with nausea/vomiting, or significant blunt scrotal trauma'],
      urgentSameDay: ['Gradual mild scrotal ache with burning urination and NO acute onset/swelling (still verify urgently if any doubt)'],
      routinePrimaryCare: ['Chronic painless scrotal lump/fullness (e.g., hydrocele/varicocele/mass workup)']
    },
    clinicalPearls: [
      'Nausea/vomiting paired with acute unilateral testicular pain has a high predictive value for torsion.',
      'Never reassure away sudden testicular pain just because the patient has no history of trauma — most torsion occurs spontaneously (often during sleep).'
    ],
    references: ['AUA Acute Scrotum Guidelines', 'ACEP Emergency Medicine Clinical Resources', 'NIH MedlinePlus: Testicular Disorders'],
    relatedIds: ['kidney-stones', 'acute-appendicitis', 'uti-pyelonephritis']
  },
  {
    id: 'ovarian-torsion-pid',
    title: 'Ovarian Torsion & Pelvic Inflammatory Disease (PID)',
    category: 'pediatric_ob',
    acuityRange: 'Tier 1–3 (Tier 2 ED Now for Sudden Severe Pelvic Pain / Torsion; Tier 3 Urgent for Uncomplicated PID)',
    defaultMaxTier: 2,
    icd10Hint: 'N83.5',
    aliases: ['ovarian torsion', 'twisted ovary', 'pelvic inflammatory disease', 'pid', 'ruptured ovarian cyst'],
    summary:
      'Sudden, severe one-sided lower pelvic pain with nausea and vomiting in a person with ovaries can signal ovarian torsion (twisted blood supply needing urgent surgery) or a ruptured ectopic pregnancy/hemorrhagic cyst. Subacute lower pelvic pain with fever and unusual vaginal discharge suggests pelvic inflammatory disease (PID), which needs prompt antibiotic therapy to prevent abscess and fertility complications.',
    primarySymptoms: ['sudden severe one-sided pelvic pain', 'pelvic pain with nausea/vomiting', 'lower abdominal pain with fever and abnormal vaginal discharge'],
    associatedSymptoms: ['pain during urination or intercourse', 'irregular vaginal spotting', 'lightheadedness', 'pain radiating to groin or flank'],
    redFlags: [
      'Any positive pregnancy test, missed/late period, or shoulder-tip pain/dizziness with pelvic pain (ectopic pregnancy — Tier 1/2!)',
      'Abrupt severe unilateral pelvic pain with persistent vomiting (ovarian torsion — surgical emergency)',
      'High fever (>= 101°F), severe abdominal guarding/rigidity, fainting, or inability to keep oral fluids down (tubo-ovarian abscess / sepsis)'
    ],
    historyQuestions: [
      'Pregnancy Screen First: When was your last normal menstrual period, and is there ANY chance of pregnancy?',
      'Onset: Did the pain hit abruptly at full intensity (torsion/rupture) or build over several days with fever/discharge (PID)?',
      'Systemic Signs: Are you vomiting, dizzy/lightheaded when standing, or having a fever?'
    ],
    differentialDiagnoses: [
      { articleId: 'acute-abdomen-ectopic', label: 'Ruptured Ectopic Pregnancy', distinguishingClue: 'MUST be ruled out FIRST with a pregnancy test in every reproductive-age pelvic pain case.', mustNotMiss: true },
      { articleId: 'acute-appendicitis', label: 'Acute Appendicitis', distinguishingClue: 'Right lower quadrant pain migrating from belly button with anorexia and fever.', mustNotMiss: true },
      { articleId: 'kidney-stones', label: 'Kidney Stone', distinguishingClue: 'Colicky flank-to-groin pain with blood in urine.', mustNotMiss: false }
    ],
    riskFactors: ['Known ovarian cyst >= 4–5 cm or fertility treatments (torsion)', 'Recent IUD insertion or unprotected STI exposure (PID)'],
    diagnosticWorkup: ['Stat urine/serum beta-hCG pregnancy test', 'Pelvic ultrasound with Doppler blood flow', 'STI/NAAT testing and CBC'],
    causes: [
      'Ovarian (adnexal) torsion occurs when an ovary and/or fallopian tube twists around its supporting vascular ligaments—most commonly weighted down by a benign ovarian cyst or mass >= 4–5 cm, ovarian hyperstimulation, or pregnancy—cutting off venous and arterial blood flow.',
      'Pelvic inflammatory disease (PID) is an ascending polymicrobial infection of the uterus, fallopian tubes, and ovaries, most commonly triggered by sexually transmitted Chlamydia trachomatis or Neisseria gonorrhoeae along with vaginal anaerobic flora.',
      'Ruptured ovarian cysts or ectopic pregnancy can acutely release blood into the pelvis, causing abrupt severe unilateral pain and peritoneal irritation.'
    ],
    atypicalPresentations: [
      'Ovarian torsion can occur in prepubertal girls and postmenopausal women—and even in normal-sized ovaries without a cyst—where lower right abdominal pain and vomiting often mimic appendicitis or gastroenteritis.',
      'A substantial proportion of PID cases (especially chlamydial) present subtly with only mild dull pelvic ache, post-coital spotting, urinary discomfort, or atypical discharge WITHOUT high fever ("silent" or subclinical PID).',
      'During pregnancy, an enlarging uterus can displace the ovaries upward into the mid-abdomen, making ovarian torsion pain feel higher than usual and mimicking kidney stones, appendicitis, or gallbladder pain.'
    ],
    clinicalTreatments: [
      'Suspected ovarian torsion requires urgent gynecologic laparoscopy for detorsion (untwisting) and cyst removal if present; modern practice favors conserving and untwisting the ovary whenever possible rather than automatic removal.',
      'Mild-to-moderate PID is treated promptly with CDC-recommended broad-spectrum empiric antibiotics (typically an intramuscular injection plus a 14-day oral combination regimen covering gonorrhea, chlamydia, and anaerobes) even before lab results return.',
      'Severe PID—with high fever, pregnancy, vomiting, inability to tolerate oral meds, or suspected tubo-ovarian abscess—requires inpatient IV antibiotics and sometimes image-guided drainage or surgery.',
      'Sexual partners from the preceding 60 days require evaluation and presumptive STI treatment to prevent rapid reinfection.'
    ],
    complicationsAndOutlook: [
      'Prompt laparoscopic detorsion preserves ovarian blood flow and future fertility in the majority of torsion cases, whereas prolonged torsion leads to ovarian necrosis, infection, or peritonitis.',
      'Untreated or delayed PID can cause fallopian tube scarring, tubo-ovarian abscess, chronic pelvic pain, tubal-factor infertility, and a markedly elevated risk of future ectopic pregnancy.',
      'Uncomplicated PID typically improves within 48–72 hours of starting antibiotics; lack of improvement requires prompt re-evaluation for abscess or alternative diagnoses.'
    ],
    prevention: [
      'Follow CDC routine STI screening recommendations (annual chlamydia/gonorrhea screening for sexually active women < 25 years and older individuals with risk factors) and use barrier protection (condoms) consistently.',
      'Complete the full prescribed antibiotic course for PID, avoid sexual intercourse until both you and your partner(s) finish treatment and symptoms resolve, and arrange routine 3-month retesting for reinfection.',
      'Keep gynecologic follow-up for known ovarian cysts >= 5 cm so clinicians can monitor resolution or discuss elective laparoscopic cystectomy before torsion occurs.'
    ],
    medlinePlusId: 'mp-pelvic-inflammatory-disease',
    selfCareAndManagement: [
      'Do NOT eat or drink if going to the ED for sudden severe pelvic pain (in case urgent laparoscopy is needed).',
      'Never rely on OTC pain relievers to mask worsening unilateral pelvic pain.'
    ],
    contraindicationsAndCautions: [
      'A normal or intermittent pain dip does NOT exclude ovarian torsion (torsion can twist and partially untwist).'
    ],
    whenToSeekCare: {
      emergency911: ['Severe pelvic pain with fainting, collapse, shoulder-tip pain, or uncontrolled heavy bleeding'],
      emergencyDeptNow: ['Sudden severe unilateral pelvic pain with nausea/vomiting (possible ovarian torsion), possible pregnancy with pain/bleeding, or PID with high fever/vomiting'],
      urgentSameDay: ['Gradual lower pelvic ache with abnormal discharge/spotting, mild fever, negative pregnancy test, and stable vitals (same-day STI/PID exam)'],
      routinePrimaryCare: ['Mild recurrent menstrual cramps or routine follow-up of a small asymptomatic ovarian cyst']
    },
    clinicalPearls: [
      'Every reproductive-age pelvic pain triage starts with pregnancy/ectopic exclusion — never skip it.',
      'Ovarian torsion frequently causes waves of severe pain accompanied by disproportionate nausea and vomiting.'
    ],
    references: ['ACOG Adnexal Torsion & PID Guidelines', 'CDC STI Treatment Guidelines: PID', 'NIH MedlinePlus: Pelvic Inflammatory Disease'],
    relatedIds: ['acute-abdomen-ectopic', 'acute-appendicitis', 'uti-pyelonephritis']
  },
  {
    id: 'early-pregnancy-bleeding-hyperemesis',
    title: 'Early Pregnancy Bleeding & Hyperemesis Gravidarum',
    category: 'pediatric_ob',
    acuityRange: 'Tier 1–3 (Tier 1/2 for Heavy Bleeding, Unilateral Pain, or Severe Dehydration)',
    defaultMaxTier: 1,
    icd10Hint: 'O20.9',
    aliases: ['pregnancy bleeding', 'miscarriage warning', 'hyperemesis gravidarum', 'severe morning sickness'],
    summary:
      'Light spotting in early pregnancy is common and sometimes benign, but any bleeding accompanied by one-sided pelvic pain, dizziness, shoulder-tip pain, or heavy clots requires immediate emergency evaluation to rule out ectopic pregnancy or hemorrhage. Similarly, severe pregnancy nausea/vomiting (hyperemesis gravidarum) with inability to keep fluids down requires prompt IV rehydration and vitamin support.',
    primarySymptoms: ['vaginal bleeding or spotting in early pregnancy', 'pelvic cramping in pregnancy', 'persistent severe vomiting in pregnancy'],
    associatedSymptoms: ['dizziness on standing', 'dark concentrated urine', 'weight loss', 'unable to keep liquids down > 24h'],
    redFlags: [
      'One-sided pelvic pain, shoulder-tip pain, or lightheadedness/fainting in early pregnancy (ruptured ectopic — Tier 1!)',
      'Heavy bleeding soaking through >= 1–2 maxi pads per hour for 2 consecutive hours, or passing large clots with weakness',
      'Fever >= 100.4°F with foul-smelling discharge/pelvic pain (septic miscarriage)',
      'Unable to keep any liquids down for > 24 hours, dark scanty urine, or dizzy standing (hyperemesis dehydration)'
    ],
    historyQuestions: [
      'Location & Confirmation: Have you had an ultrasound confirming the pregnancy is inside the uterus (excluding ectopic)?',
      'Bleeding Volume: Are you seeing light spotting on wiping, or soaking pads / passing clots?',
      'Hydration: Are you able to keep fluids down and urinating regularly without feeling dizzy standing up?'
    ],
    differentialDiagnoses: [
      { articleId: 'acute-abdomen-ectopic', label: 'Ectopic Pregnancy', distinguishingClue: 'Must be excluded until an intrauterine pregnancy is confirmed on ultrasound.', mustNotMiss: true },
      { articleId: 'dehydration-rehydration', label: 'Hyperemesis Gravidarum Dehydration', distinguishingClue: 'Intractable vomiting with ketonuria, weight loss > 5%, and electrolyte imbalance.', mustNotMiss: false }
    ],
    riskFactors: ['Prior ectopic pregnancy or tubal surgery', 'Multiple gestation (higher hyperemesis risk)', 'Rh-negative blood type (may need RhoGAM discussion with OB)'],
    diagnosticWorkup: ['Quantitative serum beta-hCG, Rh blood type, CBC, and transvaginal pelvic ultrasound', 'Electrolytes & urine ketones for hyperemesis'],
    causes: [
      'First-trimester vaginal bleeding ranges from benign implantation spotting, cervical irritation, or subchorionic hematoma to serious causes including early pregnancy loss (miscarriage), gestational trophoblastic disease, and life-threatening ectopic pregnancy.',
      'Most early pregnancy losses (~50–70%) result from random fetal chromosomal abnormalities occurring at conception—not from routine daily activities, exercise, stress, or minor falls.',
      'Nausea and vomiting of pregnancy and its severe form, hyperemesis gravidarum, are linked to rising placental hormones—particularly growth differentiation factor 15 (GDF15) and human chorionic gonadotropin (hCG)—along with genetic susceptibility.'
    ],
    atypicalPresentations: [
      'Ectopic pregnancy can present with light dark-brown spotting, rectal pressure, dizziness, or subtle shoulder-tip pain (from diaphragmatic blood irritation) even before a person knows they are pregnant or before severe abdominal pain strikes.',
      'Patients who have had a tubal ligation, use an IUD, or conceived through assisted reproduction still carry a higher relative probability that an unexpected positive pregnancy test is ectopic.',
      'In hyperemesis gravidarum, severe dehydration and starvation ketosis can cause transient abnormal liver enzymes or elevated thyroid hormone tests (gestational transient thyrotoxicosis) that mimic primary liver or thyroid disease.'
    ],
    clinicalTreatments: [
      'For confirmed early pregnancy loss, clinicians discuss individualized options—expectant management, medication management (such as misoprostol/mifepristone where appropriate), or outpatient uterine aspiration—plus Rh immunoglobulin (RhoGAM) evaluation when indicated for Rh-negative patients.',
      'Confirmed ectopic pregnancy is treated urgently with either clinician-monitored methotrexate therapy (for stable early unruptured cases) or emergency laparoscopic surgery if ruptured or unstable.',
      'Stepwise evidence-based pharmacologic care for pregnancy nausea/hyperemesis commonly includes vitamin B6 (pyridoxine) with doxylamine, escalating to prescription antiemetics (such as antihistamines, metoclopramide, or ondansetron) as clinically appropriate.',
      'Intractable hyperemesis with dehydration or ketonuria requires emergency IV fluid rehydration, electrolyte replacement, and IV thiamine (vitamin B1) supplementation prior to dextrose.'
    ],
    complicationsAndOutlook: [
      'About half of women with light early-pregnancy spotting and a confirmed intrauterine heartbeat go on to have healthy full-term pregnancies.',
      'Ruptured ectopic pregnancy can cause rapid life-threatening internal hemorrhage, while untreated septic miscarriage can progress to maternal sepsis.',
      'Uncontrolled hyperemesis gravidarum can cause severe dehydration, electrolyte disturbances, acute kidney injury, esophageal tears, or Wernicke encephalopathy—yet most cases peak around weeks 9–12 and improve substantially by weeks 16–20 with early treatment.'
    ],
    prevention: [
      'Start a daily prenatal vitamin containing folic acid (400–800 mcg) before conception or as soon as pregnancy is recognized; taking a prenatal multivitamin around conception is also associated with milder pregnancy nausea.',
      'Initiate early prenatal care promptly after a positive pregnancy test—especially if you have a prior ectopic pregnancy, pelvic infection/tubal surgery, or severe nausea in a previous pregnancy—so ultrasound confirmation and early antiemetics can begin immediately.',
      'Know your blood type/Rh status and avoid smoking, alcohol, and unapproved medications or herbal remedies during pregnancy.'
    ],
    medlinePlusId: 'mp-health-problems-in-pregnancy',
    selfCareAndManagement: [
      'Contact your OB/midwife promptly for ANY first-trimester bleeding (even light spotting) to verify intrauterine location and Rh status.',
      'For mild nausea, try small bland meals, ginger/vitamin B6 (confirm with OB), and frequent sips of cold electrolyte fluids.'
    ],
    contraindicationsAndCautions: [
      'Do not insert tampons or douche during pregnancy bleeding.',
      'Avoid NSAIDs (ibuprofen/naproxen) during pregnancy.'
    ],
    whenToSeekCare: {
      emergency911: ['Severe dizziness/fainting, severe one-sided pelvic pain, shoulder-tip pain, or rapid heavy hemorrhage'],
      emergencyDeptNow: ['Unconfirmed pregnancy location with unilateral pain/bleeding, soaking > 1 pad/hour, fever + bleeding, or unable to keep liquids down > 24h with dizziness'],
      urgentSameDay: ['Light first-trimester spotting without severe pain or dizziness (same-day OB/urgent clinic call for beta-hCG & ultrasound)'],
      routinePrimaryCare: ['Mild morning sickness while staying hydrated and keeping fluids down']
    },
    clinicalPearls: [
      'Until an ultrasound confirms an intrauterine pregnancy, early pregnancy bleeding + pain is ectopic until proven otherwise.',
      'Severe prolonged vomiting in pregnancy needs thiamine (vitamin B1) before IV dextrose in the hospital to prevent Wernicke encephalopathy.'
    ],
    calculators: ['dehydration'],
    references: ['ACOG Practice Bulletins: Early Pregnancy Loss & Nausea/Vomiting of Pregnancy', 'NIH MedlinePlus: Vaginal Bleeding'],
    relatedIds: ['acute-abdomen-ectopic', 'preeclampsia-postpartum-red-flags', 'dehydration-rehydration']
  }
];
