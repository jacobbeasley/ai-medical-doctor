import type { MedicalArticle } from '../../types/medical';

export const systemicAndCareArticles: MedicalArticle[] = [
  {
    id: 'fever-evaluation',
    title: 'Fever Evaluation (Adults & Pediatrics)',
    category: 'systemic_care',
    acuityRange: 'Tier 1–5 (Age & Red-Flag Stratified)',
    defaultMaxTier: 4,
    icd10Hint: 'R50.9',
    aliases: ['fever', 'high temperature', 'chills', 'infant fever', 'child fever'],
    summary:
      'Fever (>= 100.4°F / 38.0°C) is a physiological immune response most often driven by viral infections. Triage urgency depends far less on the exact number alone and far more on AGE (infants < 3 months = immediate ER!), immune status (chemotherapy/neutropenia = immediate ER!), hydration, breathing, and how the person looks and behaves.',
    primarySymptoms: ['temperature >= 100.4°F (38.0°C)', 'chills', 'sweating', 'feeling hot or flushed'],
    associatedSymptoms: ['body aches', 'headache', 'fatigue', 'decreased appetite', 'fast heart rate'],
    redFlags: [
      'INFANT UNDER 3 MONTHS (< 90 days) with ANY rectal temperature >= 100.4°F (38.0°C) — Emergency Department IMMEDIATELY (even if baby looks okay!)',
      'Fever >= 100.4°F in ANY patient on active chemotherapy, immunosuppressants, organ transplant, or without a spleen — Emergency Department IMMEDIATELY',
      'Fever WITH stiff neck, confusion, difficulty waking, non-blanching purple/petechial rash, seizure, or severe breathing trouble (Call 911 / ER)',
      'Fever >= 104°F (40°C) not responding to comfort measures, fever with severe localized pain (flank, RLQ, swollen hot joint), or fever after tropical travel (malaria/dengue risk)'
    ],
    historyQuestions: [
      'Age & Immune Status FIRST: How old is the person, and are they on chemotherapy, steroids/immunosuppressants, or pregnant?',
      'Red-Flag Screen: Any stiff neck, confusion, trouble breathing, purple spots on skin, severe pain, or inability to drink fluids?',
      'Temperature & Source Clues: How high was the temp (and how measured), how many days has it lasted, and what other symptoms point to a source (cough, sore throat, burning urine, rash, wound)?'
    ],
    differentialDiagnoses: [
      { articleId: 'sepsis', label: 'Sepsis / Serious Bacterial Infection', distinguishingClue: 'Confusion, hypotension, rapid breathing, mottled skin, or extreme prostration.', mustNotMiss: true },
      { articleId: 'bacterial-meningitis', label: 'Bacterial Meningitis', distinguishingClue: 'Fever + severe headache + stiff neck + photophobia or petechiae.', mustNotMiss: true },
      { articleId: 'influenza-covid19', label: 'Influenza / COVID-19 / Viral Illness', distinguishingClue: 'Fever with body aches, cough, sore throat, or congestion.', mustNotMiss: false },
      { articleId: 'uti-pyelonephritis', label: 'UTI / Pyelonephritis', distinguishingClue: 'Fever with burning urination or flank pain (and common hidden cause of fever in young children/elderly).', mustNotMiss: true }
    ],
    riskFactors: ['Infants < 3 months', 'Immunocompromised / chemotherapy / asplenia', 'Age >= 65', 'Recent surgery, indwelling lines/catheters, or international travel'],
    diagnosticWorkup: ['Guided by suspected source (viral panel, urinalysis, chest X-ray, blood cultures if high-risk/toxic)'],
    medlinePlusId: 'mp-fever',
    causes: [
      'Fever occurs when immune signaling molecules (pyrogens such as IL-1, IL-6, and TNF-alpha) trigger prostaglandin E2 production in the hypothalamus, temporarily raising the body’s internal temperature set-point to enhance immune defense.',
      'Self-limited viral infections (respiratory viruses, influenza, COVID-19, gastroenteritis) are the most frequent cause in healthy children and adults, followed by focal or systemic bacterial infections (UTI, pneumonia, strep throat, skin infection, meningitis, sepsis).',
      'Non-infectious causes include autoimmune flares, blood clots (DVT/PE), malignancies, drug reactions/vaccinations, and environmental or toxidromic hyperthermia (where the hypothalamic set-point is not elevated).'
    ],
    atypicalPresentations: [
      'Older adults (>= 65), frail patients, and immunocompromised individuals frequently have serious bacterial infections or sepsis with a normal temperature, only a subtle bump (>= 99.5°F / 2°F above baseline), or even hypothermia (< 96.8°F), presenting instead with sudden confusion or weakness.',
      'Young infants (< 90 days) can harbor invasive bacterial infection (UTI, bacteremia, meningitis) while looking alert and playful, making any rectal temperature >= 100.4°F an automatic ED evaluation regardless of appearance.',
      'Petechial or purpuric non-blanching rashes—critical red flags with fever—can be harder to detect on darker skin tones; checking palms, soles, conjunctivae, and inner mouth/palate (plus using the clear-glass blanching test) helps avoid missed signs.'
    ],
    clinicalTreatments: [
      'Clinical evaluation prioritizes identifying and treating the underlying source rather than simply suppressing the thermometer reading—using supportive hydration for viral illnesses and targeted antibiotics when bacterial infection is confirmed or strongly suspected.',
      'For febrile infants under 90 days, emergency clinicians follow structured AAP risk-stratification pathways (often involving urinalysis, blood inflammatory markers, cultures, and age-dependent lumbar puncture and empiric IV antibiotics).',
      'Immunocompromised or chemotherapy patients presenting with febrile neutropenia receive immediate hospital evaluation and rapid empiric broad-spectrum IV antibiotics.',
      'For comfort in low-risk patients >= 3 months, clinicians commonly discuss weight-based acetaminophen or (if >= 6 months and well hydrated) ibuprofen alongside oral fluids.'
    ],
    complicationsAndOutlook: [
      'Fever itself from routine viral illness rarely causes direct harm (most viral fevers peak over 2–3 days and resolve within 3–5 days), though high fever accelerates insensible fluid loss and dehydration.',
      'About 2–5% of children aged 6 months to 5 years experience benign simple febrile seizures during rapid temperature rises—frightening to witness, yet they do not cause brain damage or epilepsy.',
      'Serious complications (septic shock, meningitis, organ injury) stem from untreated underlying bacterial infections rather than the fever height itself, underscoring early red-flag screening.'
    ],
    prevention: [
      'Stay up to date with CDC-recommended routine vaccinations (influenza, COVID-19, pneumococcal, RSV where eligible, meningococcal, and childhood vaccines) to prevent major infectious causes of severe fever.',
      'Practice consistent handwashing, respiratory hygiene, safe food handling, and prompt wound cleansing to lower everyday infection exposure.',
      'Keep a reliable digital thermometer at home (rectal thermometer for infants/toddlers), review neutropenia or travel-fever precautions before chemotherapy or tropical trips, and store fever reducers safely with weight-based dosing syringes.'
    ],
    selfCareAndManagement: [
      'For alert, well-hydrated adults and children >= 3 months with NO red flags: focus on comfort and hydration (water, broth, oral electrolyte solutions) rather than chasing a "normal" thermometer number.',
      'Dress lightly in one comfortable layer, keep room comfortable, and use weight-appropriate acetaminophen or ibuprofen (ibuprofen ONLY for ages >= 6 months!) if uncomfortable and medically safe.'
    ],
    contraindicationsAndCautions: [
      'NEVER give aspirin to children or teenagers (< 18) with fever due to Reye syndrome risk.',
      'NEVER give ibuprofen to infants under 6 months old, or to severely dehydrated individuals.',
      'Avoid ice-water baths or rubbing alcohol sponge baths (cause dangerous shivering, hypothermia, or alcohol toxicity).'
    ],
    whenToSeekCare: {
      emergency911: ['Fever with difficulty breathing, bluish lips, unresponsiveness, seizure lasting > 5 min, or non-blanching purple rash'],
      emergencyDeptNow: ['Infant < 3 months with temp >= 100.4°F, ANY chemotherapy/immunocompromised fever >= 100.4°F, stiff neck, confusion, or severe dehydration'],
      urgentSameDay: ['Fever lasting > 3 days (adults) or > 24–48h in children 3–24 months without clear viral source, temp >= 103–104°F, or fever returning after improving'],
      routinePrimaryCare: ['Low-grade persistent unexplained fevers lasting > 5–7 days without acute distress']
    },
    clinicalPearls: [
      'Rectal temperature >= 100.4°F in an infant under 3 months is an unconditional Emergency Department referral — NEVER give fever medicine before an infant < 3 months is evaluated unless directed by a physician.',
      'How a child behaves once comfortable (alert, interactive, drinking, making wet diapers) tells you much more than 101°F vs 103°F.'
    ],
    calculators: ['qsofa', 'vitals_check', 'dehydration'],
    references: ['AAP Clinical Practice Guideline: Well-Appearing Febrile Infants', 'CDC & IDSA Fever Evaluation', 'NIH MedlinePlus: Fever'],
    relatedIds: ['sepsis', 'bacterial-meningitis', 'influenza-covid19', 'uti-pyelonephritis', 'dehydration-rehydration', 'otc-analgesics-safety']
  },
  {
    id: 'dehydration-rehydration',
    title: 'Dehydration & Oral Rehydration Therapy',
    category: 'systemic_care',
    acuityRange: 'Tier 1–5 (Severity-Stratified)',
    defaultMaxTier: 4,
    icd10Hint: 'E86.0',
    aliases: ['dehydration', 'dry mouth', 'no urination', 'heat exhaustion', 'electrolytes'],
    summary:
      'Dehydration occurs when fluid and electrolyte losses (from vomiting, diarrhea, fever, heavy sweating, or poor intake) exceed replacement. Early structured Oral Rehydration Solution (ORS) prevents most hospital visits, while severe dehydration (altered mental status, fainting, rapid pulse, absent urination) requires IV fluids.',
    primarySymptoms: ['dark concentrated urine or minimal urination', 'dry mouth and tongue', 'thirst', 'dizziness on standing', 'fatigue'],
    associatedSymptoms: ['sunken eyes', 'crying with few/no tears (children)', 'rapid heart rate', 'headache', 'muscle cramps'],
    redFlags: [
      'Confusion, extreme drowsiness, limpness, fainting, or inability to stay awake (Call 911 / ER)',
      'No urination for > 12 hours in adults (or > 6–8 hours with dry diapers in infants/young children)',
      'Rapid heart rate at rest, cold/mottled hands or feet, very sunken eyes, or inability to keep even tiny sips down',
      'Dehydration in infants < 6 months, frail elderly, uncontrolled diabetes (DKA risk), or suspected heat stroke (temp >= 104°F + confusion)'
    ],
    historyQuestions: [
      'Urine Output & Alertness: When did the person last urinate (or have a wet diaper), what color was it, and are they alert or dizzy when standing?',
      'Oral Tolerance: Can they hold down small sips (1 teaspoon every 5 minutes) without immediately vomiting?',
      'Underlying Cause: Is this from vomiting/diarrhea, heat exposure, fever, or high blood sugar?'
    ],
    differentialDiagnoses: [
      { articleId: 'acute-gastroenteritis', label: 'Acute Gastroenteritis', distinguishingClue: 'Most frequent trigger of acute dehydration via GI losses.', mustNotMiss: false },
      { articleId: 'diabetic-emergencies', label: 'Diabetic Ketoacidosis (DKA) / HHS', distinguishingClue: 'Extreme thirst, frequent urination, nausea, and high blood glucose.', mustNotMiss: true },
      { articleId: 'sepsis', label: 'Sepsis / Shock', distinguishingClue: 'Fever/infection with low BP, confusion, and rapid breathing.', mustNotMiss: true }
    ],
    riskFactors: ['Infants & toddlers', 'Older adults (blunted thirst drive)', 'Vomiting/diarrhea', 'Diuretics ("water pills") or SGLT2 inhibitors', 'Hot humid exercise or work'],
    diagnosticWorkup: ['Clinical dehydration severity score & orthostatic vital signs', 'Electrolytes (sodium, potassium), BUN/creatinine, and glucose if moderate-to-severe'],
    medlinePlusId: 'mp-dehydration',
    causes: [
      'Dehydration develops when total body water and essential electrolytes (sodium, potassium, bicarbonate) are lost faster than they are replaced—most commonly via acute vomiting, watery diarrhea, high fever, or prolonged heavy sweating.',
      'Reduced fluid intake from painful sore throat/mouth ulcers, dementia, mobility barriers, or age-related blunting of the thirst reflex frequently compounds losses in young children and older adults.',
      'Medical triggers such as uncontrolled diabetes (osmotic urination in DKA/HHS), diuretics, SGLT2 inhibitors, and adrenal insufficiency can also precipitate rapid intravascular volume depletion.'
    ],
    atypicalPresentations: [
      'Older adults naturally have a blunted thirst drive and inelastic skin (making skin "tenting" unreliable); they often present first with subtle delirium, sudden falls, constipation, or unexplained blood-pressure drops rather than complaining of thirst.',
      'Infants and toddlers dehydrate far faster than adults because of higher body-surface-area-to-weight ratios and may show only fewer wet diapers, quiet lethargy, sunken fontanelle, or tearless crying.',
      'Patients taking beta-blockers may fail to mount the expected warning rapid heart rate (tachycardia) even in moderate-to-severe dehydration, masking circulatory strain.'
    ],
    clinicalTreatments: [
      'For mild-to-moderate dehydration in alert patients who tolerate oral intake, WHO/CDC-standard low-osmolarity Oral Rehydration Solution (ORS)—balancing glucose and sodium to drive active gut water absorption—is clinically as effective as IV therapy with fewer complications.',
      'In emergency settings where persistent vomiting blocks oral intake, clinicians often give an anti-nausea medication (such as ondansetron) to enable successful oral rehydration, reserving IV isotonic fluids (e.g., Lactated Ringer’s or normal saline) for severe dehydration, shock, or refractory vomiting.',
      'Severe electrolyte derangements (low potassium, high or low sodium) and acute kidney injury (prerenal azotemia) are corrected gradually under lab monitoring while treating the primary trigger (gastroenteritis, heat illness, or DKA).'
    ],
    complicationsAndOutlook: [
      'Unchecked moderate-to-severe dehydration can progress to hypovolemic shock, acute kidney injury, dangerous electrolyte imbalances (arrhythmias or seizures), heat stroke, or worsening diabetic ketoacidosis.',
      'Mild-to-moderate dehydration caught early with structured ORS typically improves noticeably within 4–8 hours and resolves completely once fluid losses cease.',
      'Prompt emergency IV resuscitation rapidly restores kidney perfusion and circulation in most severe cases without permanent organ damage.'
    ],
    prevention: [
      'Start small, frequent sips of ORS early at the very first signs of vomiting, diarrhea, or febrile illness—do not wait until severe thirst or dry diapers appear.',
      'Hydrate proactively before, during, and after hot weather or strenuous exercise, and keep pediatric/adult ORS packets stocked in a home first-aid kit.',
      'Review "sick-day" medication rules with a clinician if you take diuretics, SGLT2 inhibitors, ACEi/ARBs, or NSAIDs (which can worsen kidney injury during acute fluid-loss illnesses), and ensure older adults have accessible fluids throughout the day.'
    ],
    selfCareAndManagement: [
      'Use balanced Oral Rehydration Solution (ORS — Pedialyte, Liquid I.V. / WHO-ratio electrolyte packets) rather than plain water alone or sugary sodas/juices.',
      'After vomiting, wait 15–20 minutes, then give TINY frequent sips (5–15 mL / 1 tsp to 1 tbsp every 5 minutes), gradually increasing as tolerated.',
      'For mild heat exhaustion: move to cool shade/AC, loosen clothing, apply cool wet towels, and sip electrolyte fluids.'
    ],
    contraindicationsAndCautions: [
      'Avoid full-strength fruit juice, soda, alcohol, or caffeinated energy drinks during diarrheal dehydration (high sugar/osmolarity worsens diarrhea).',
      'Hold NSAIDs (ibuprofen/naproxen) during moderate dehydration to protect kidney blood flow.'
    ],
    whenToSeekCare: {
      emergency911: ['Unresponsive, confused, fainting, heat stroke (high temp + confusion), or cold mottled limbs'],
      emergencyDeptNow: ['Severe dehydration (no urine > 12h adult / > 6–8h baby, crying without tears, sunken eyes, rapid pulse) or persistent vomiting preventing small sips'],
      urgentSameDay: ['Moderate dehydration (very dark scarce urine, dizziness on standing) not improving with structured oral sips over 4–6 hours'],
      routinePrimaryCare: ['Frequent unexplained dehydration, excessive thirst (check diabetes), or medication (diuretic) review']
    },
    clinicalPearls: [
      'A classic nursing pearl: "Sip, don’t gulp" — drinking a full glass of water rapidly after vomiting stretches the stomach and almost always triggers another emesis.',
      'Infants should receive breast milk, formula, or pediatric ORS — NEVER plain water for babies under 6 months (risk of dangerous hyponatremia/seizures).'
    ],
    calculators: ['dehydration', 'vitals_check'],
    references: ['WHO/CDC Oral Rehydration Therapy Guidelines', 'AAP Pediatric Dehydration Management', 'NIH MedlinePlus: Dehydration'],
    relatedIds: ['acute-gastroenteritis', 'diabetic-emergencies', 'fever-evaluation', 'sepsis', 'vertigo-bppv']
  },
  {
    id: 'anemia-persistent-fatigue',
    title: 'Anemia & Persistent Fatigue Evaluation',
    category: 'systemic_care',
    acuityRange: 'Tier 1–4 (Rule Out Acute Blood Loss)',
    defaultMaxTier: 4,
    icd10Hint: 'D64.9 / R53.83',
    aliases: ['anemia', 'low iron', 'fatigue', 'always tired', 'pale skin', 'weakness'],
    summary:
      'Anemia (low red blood cells/hemoglobin) and persistent fatigue commonly develop gradually from iron deficiency (heavy menstrual bleeding, occult GI bleeding), B12/folate deficiency, thyroid disease, sleep apnea, depression, or chronic illness. Triage separates acute symptomatic blood loss (Emergency) from subacute fatigue needing routine primary care lab work.',
    primarySymptoms: ['persistent fatigue', 'weakness', 'pale skin or inner eyelids', 'shortness of breath on exertion', 'dizziness on standing'],
    associatedSymptoms: ['cold hands and feet', 'headaches', 'brittle nails', 'craving ice (pica)', 'fast heart rate on mild activity'],
    redFlags: [
      'Fatigue/dizziness accompanied by chest pain, shortness of breath at rest, or fainting (Call 911 / ER)',
      'Active heavy bleeding: vomiting blood, black tarry stools, bright red rectal bleeding, or soaking >= 1 pad/tampon per hour for >= 2 consecutive hours (Emergency Dept)',
      'Sudden severe weakness on one side or confusion (Call 911 — possible stroke)',
      'Unintentional weight loss, drenching night sweats, or swollen painless lymph nodes (prompt PCP workup)'
    ],
    historyQuestions: [
      'Acute Blood Loss Screen: Have you noticed any black tarry stools, blood in stool/vomit, unusually heavy menstrual bleeding, or fainting/chest pain?',
      'Duration & Associated Clues: How long has the fatigue lasted? Any shortness of breath climbing stairs, feeling constantly cold, hair thinning, snoring/poor sleep, or mood changes?',
      'Diet & Meds: Any vegetarian/vegan diet, prior gastric surgery, regular NSAID/blood thinner use, or known thyroid/kidney conditions?'
    ],
    differentialDiagnoses: [
      { articleId: 'gerd-peptic-ulcer', label: 'Occult GI Bleeding (Peptic Ulcer / Gastritis)', distinguishingClue: 'Iron deficiency anemia in men or postmenopausal women requires GI evaluation.', mustNotMiss: true },
      { articleId: 'palpitations-afib', label: 'Arrhythmia / Heart Failure', distinguishingClue: 'Exertional dyspnea, palpitations, leg swelling, or orthopnea.', mustNotMiss: true },
      { articleId: 'dehydration-rehydration', label: 'Dehydration / Orthostasis', distinguishingClue: 'Acute dizziness on standing after fluid loss.', mustNotMiss: false }
    ],
    riskFactors: ['Heavy menstrual periods or pregnancy', 'Regular NSAID/aspirin or anticoagulant use', 'Celiac disease, IBD, or bariatric surgery', 'Low dietary iron/B12', 'Chronic kidney or inflammatory disease'],
    diagnosticWorkup: ['Complete blood count (CBC), ferritin/iron panel, vitamin B12, folate, TSH (thyroid), comprehensive metabolic panel, HbA1c'],
    medlinePlusId: 'mp-anemia',
    causes: [
      'Anemia reflects insufficient circulating red blood cells or hemoglobin to carry oxygen to tissues, arising from three core mechanisms: blood loss (heavy menstruation, occult GI ulcers/polyps/cancer), impaired production (iron, vitamin B12, or folate deficiency; chronic kidney disease; bone marrow or chronic inflammatory disorders), or increased destruction (hemolysis/sickle cell/autoimmune causes).',
      'Iron deficiency is the leading cause worldwide—often driven by menorrhagia, pregnancy demand, celiac/malabsorption, bariatric surgery, or chronic silent GI bleeding from NSAIDs or lesions.',
      'Persistent fatigue without anemia frequently stems from hypothyroidism, obstructive sleep apnea, poorly controlled diabetes, depression/burnout, post-viral syndromes, medication side effects, or heart failure.'
    ],
    atypicalPresentations: [
      'On darker skin tones, facial and skin pallor is often unreliable; checking the inner lower eyelids (palpebral conjunctivae), nail beds, palms, and oral mucosa/tongue provides much more accurate visual clues.',
      'Chronic anemia develops slowly over months, allowing the body to compensate so well that hemoglobin can fall severely before symptoms appear—older adults may present first with worsening angina, new falls, leg swelling, or cognitive decline instead of classic tiredness.',
      'Vitamin B12 deficiency can cause progressive numbness/tingling in the feet, balance loss, or memory changes even before red blood cell counts drop significantly.'
    ],
    clinicalTreatments: [
      'Clinicians tailor therapy strictly to the verified underlying cause—evaluating heavy menstrual bleeding or performing upper/lower GI endoscopy when iron deficiency occurs in adult men, postmenopausal women, or patients with GI red flags.',
      'Confirmed iron deficiency is typically treated with oral iron supplementation (often every-other-day dosing to optimize absorption and minimize GI upset) or intravenous iron when malabsorption, intolerance, chronic kidney disease, or severe deficit is present.',
      'Vitamin B12 or folate deficiencies are corrected with targeted oral or injectable replacement, while anemia of chronic kidney disease or inflammation focuses on managing the primary condition (and occasionally erythropoiesis-stimulating agents under specialist care).',
      'Severe acute symptomatic anemia or active hemorrhage requires emergency hospital stabilization and red blood cell transfusion.'
    ],
    complicationsAndOutlook: [
      'Severe or prolonged untreated anemia forces the heart to pump harder, risking high-output heart failure, angina, arrhythmias, pregnancy complications (preterm birth/low birth weight), and delayed neurodevelopment in young children.',
      'Untreated vitamin B12 deficiency can lead to irreversible spinal cord nerve damage (subacute combined degeneration), and missed occult GI bleeding can delay diagnosis of peptic ulcers or colorectal cancer.',
      'With targeted replacement (such as iron therapy), energy typically begins improving within 2–4 weeks, hemoglobin normalizes over ~6–8 weeks, and body iron stores refill over 3–6 months.'
    ],
    prevention: [
      'Eat a balanced diet rich in iron (lean meats, beans, lentils, fortified cereals, dark leafy greens paired with vitamin C to boost absorption), folate, and vitamin B12 (using B12-fortified foods or clinician-guided supplements if following a vegan diet or after bariatric surgery).',
      'Follow USPSTF age-appropriate colorectal cancer screening (starting at age 45 for average-risk adults), attend routine prenatal anemia screening, and address heavy menstrual bleeding early.',
      'Avoid unnecessary long-term NSAID use that irritates the stomach lining, keep all iron tablets locked away from children, and prioritize restorative sleep hygiene and preventive primary care checkups.'
    ],
    selfCareAndManagement: [
      'If chronic/mild with zero red flags: schedule a primary care visit for targeted baseline labs BEFORE starting high-dose iron supplements (taking iron blindly can mask the cause or cause toxicity if iron isn’t low).',
      'Prioritize consistent sleep, balanced iron/B12-rich nutrition, hydration, and light activity.'
    ],
    contraindicationsAndCautions: [
      'Keep ALL iron supplements strictly locked away from young children (accidental pediatric iron overdose is potentially fatal).',
      'Iron deficiency in adult men or postmenopausal women should always prompt a clinician evaluation for occult GI blood loss.'
    ],
    whenToSeekCare: {
      emergency911: ['Fainting, chest pain, severe shortness of breath at rest, or heavy uncontrolled bleeding'],
      emergencyDeptNow: ['Black tarry stools, vomiting blood, soaking >= 1 pad/hour x2h, or severe lightheadedness with rapid pulse'],
      urgentSameDay: ['Rapidly worsening weakness over days with exertional shortness of breath or palpitations'],
      routinePrimaryCare: ['Persistent unexplained fatigue > 2–3 weeks for CBC, ferritin, thyroid, and sleep/lifestyle workup']
    },
    clinicalPearls: [
      'Pagophagia (craving and chewing ice) is a surprisingly specific clinical clue to iron deficiency anemia.',
      'Never assume fatigue is "just stress" without screening for heavy bleeding, thyroid dysfunction, sleep apnea, and medication side effects.'
    ],
    calculators: ['vitals_check'],
    references: ['ASH Iron Deficiency Anemia Guidance', 'NIH MedlinePlus: Anemia & Fatigue'],
    relatedIds: ['gerd-peptic-ulcer', 'palpitations-afib', 'dehydration-rehydration', 'panic-attack-anxiety']
  },
  {
    id: 'panic-attack-anxiety',
    title: 'Panic Attack & Acute Anxiety (vs. Cardiopulmonary Mimics)',
    category: 'systemic_care',
    acuityRange: 'Tier 1–5 (Exclude Medical Emergencies First)',
    defaultMaxTier: 4,
    icd10Hint: 'F41.0',
    aliases: ['panic attack', 'anxiety attack', 'hyperventilation', 'racing heart from anxiety', 'feeling overwhelmed'],
    summary:
      'A panic attack is a sudden surge of intense fear or discomfort peaking within ~10 minutes, causing pounding heart, sweating, trembling, shortness of breath, chest tightness, dizziness, and tingling around lips/fingers (from hyperventilation). Because panic closely mimics life-threatening heart, lung, and endocrine emergencies, first-time or atypical episodes MUST have medical causes excluded before attributing symptoms to anxiety.',
    primarySymptoms: ['sudden intense fear or dread', 'racing heart', 'shortness of breath', 'chest tightness', 'trembling', 'tingling fingers or lips'],
    associatedSymptoms: ['sweating', 'dizziness', 'nausea', 'feeling detached (derealization)', 'fear of losing control or dying'],
    redFlags: [
      'FIRST-EVER episode of chest pain/pressure or acute shortness of breath — NEVER self-diagnose as a panic attack (Call 911 / ER to rule out ACS or PE!)',
      'Chest pain radiating to arm/jaw/back, SpO2 < 92%, fainting, persistent heart rate > 140 bpm, or risk factors for heart disease/blood clots',
      'ANY thoughts of suicide, self-harm, or feeling unable to stay safe — Call or text 988 (Suicide & Crisis Lifeline) or 911 immediately!'
    ],
    historyQuestions: [
      'Medical Safety Screen FIRST: Have you had confirmed panic attacks before that felt identical to this, OR is this the first time you have had chest pain/shortness of breath? Any heart/clot risk factors?',
      'Crisis Safety Screen: Are you feeling physically safe right now, with no thoughts of hurting yourself?',
      'Timeline & Peak: Did symptoms surge suddenly and begin easing after 10–20 minutes, or is chest pain/dyspnea persisting steadily?'
    ],
    differentialDiagnoses: [
      { articleId: 'acute-coronary-syndrome', label: 'Acute Coronary Syndrome', distinguishingClue: 'Must be excluded in any first-time chest discomfort or cardiac risk profile.', mustNotMiss: true },
      { articleId: 'pulmonary-embolism', label: 'Pulmonary Embolism', distinguishingClue: 'Frequently misattributed to "anxiety" in younger adults — screen VTE risk factors, pleuritic pain, and hypoxia.', mustNotMiss: true },
      { articleId: 'palpitations-afib', label: 'SVT / Arrhythmia', distinguishingClue: 'Abrupt on/off switch of very rapid heart rate (> 150 bpm) can trigger secondary panic.', mustNotMiss: true },
      { articleId: 'asthma-exacerbation', label: 'Acute Asthma Attack', distinguishingClue: 'True expiratory wheezing and drop in oxygen/peak flow.', mustNotMiss: true }
    ],
    riskFactors: ['History of panic disorder or generalized anxiety', 'High acute stress or trauma', 'Excess caffeine, stimulants, nicotine, or alcohol withdrawal', 'Hyperthyroidism'],
    diagnosticWorkup: ['ECG, pulse oximetry, and basic medical exclusion (TSH, glucose) on initial presentation before diagnosing panic disorder'],
    medlinePlusId: 'mp-panic-disorder',
    causes: [
      'A panic attack reflects an abrupt misfiring of the brain’s threat-response circuitry (amygdala and locus coeruleus), unleashing a surge of adrenaline (epinephrine) and sympathetic nervous system activation even without immediate physical danger.',
      'Rapid shallow breathing (hyperventilation) during the surge drops arterial carbon dioxide (respiratory alkalosis), directly producing dizziness, chest tightness, lightheadedness, and tingling in the fingers and around the lips.',
      'Genetic predisposition, chronic stress or past trauma, sleep deprivation, excess caffeine/stimulants, substance withdrawal, and medical triggers (hyperthyroidism, hypoglycemia, arrhythmias, asthma) can lower the threshold for panic episodes.'
    ],
    atypicalPresentations: [
      'Up to 20–30% of panic episodes are "non-fearful panic attacks," dominated by alarming physical symptoms (chest tightness, shortness of breath, nausea, dizziness) without prominent subjective fear—making medical exclusion essential.',
      'Nocturnal panic attacks jolt people awake from non-REM sleep with a racing heart and air hunger, closely mimicking obstructive sleep apnea, GERD reflux aspiration, nocturnal asthma, or cardiac arrhythmias.',
      'Older adults and adolescents often describe panic as vague dizziness, abdominal distress, or dread rather than naming anxiety, while diagnostic overshadowing risks clinicians overlooking true pulmonary embolism or ACS in patients with known panic disorder.'
    ],
    clinicalTreatments: [
      'After medical emergencies (cardiac, pulmonary, endocrine) are appropriately ruled out, first-line long-term treatment for panic disorder is Cognitive Behavioral Therapy (CBT)—including interoceptive exposure and cognitive restructuring—which yields durable symptom reduction.',
      'Clinicians commonly discuss daily maintenance medications such as SSRIs or SNRIs (which take several weeks for full effect) to reduce panic frequency and anticipatory anxiety.',
      'Short-term, carefully supervised adjunctive therapies may occasionally be considered during acute severe crises while maintenance therapy takes hold, alongside treatment of coexisting sleep, thyroid, or substance triggers.',
      'If suicidal ideation or acute safety concerns coexist, immediate crisis stabilization (988 Suicide & Crisis Lifeline, mobile crisis teams, or emergency psychiatric care) takes top priority.'
    ],
    complicationsAndOutlook: [
      'Untreated recurrent panic attacks frequently lead to anticipatory fear ("fear of the next attack"), avoidance of public places (agoraphobia), disrupted work/school functioning, depression, and increased risk of alcohol or sedative misuse.',
      'Individual panic attacks are physically distressing but self-limited—typically peaking within ~10 minutes and subsiding within 20–30 minutes once the adrenaline surge clears.',
      'Panic disorder is one of the most treatable mental health conditions: a large majority of patients achieve substantial remission or full symptom control with evidence-based CBT, medication, or both.'
    ],
    prevention: [
      'Reduce or eliminate high-dose caffeine, energy drinks, nicotine, decongestant stimulants, and heavy alcohol use (which triggers rebound next-day anxiety and adrenaline spikes).',
      'Maintain regular aerobic physical activity, consistent sleep schedules, and daily stress-regulation practices (paced diaphragmatic breathing, mindfulness) to lower baseline sympathetic reactivity.',
      'Establish early care with a primary care clinician or licensed therapist when panic recurs—addressing triggers before avoidance patterns or agoraphobia become entrenched—and keep 988 saved for any mental health crisis.'
    ],
    selfCareAndManagement: [
      'ONLY if you have known medically cleared panic attacks AND zero cardiac/respiratory red flags: try paced breathing (inhale 4 sec, hold 2 sec, slow exhale 6–8 sec — slows hyperventilation), 5-4-3-2-1 sensory grounding, splashing cool water on your face, and reminding yourself the adrenaline peak typically subsides within 10–20 minutes.',
      'Limit caffeine/energy drinks and follow up with a primary care clinician or therapist (CBT and evidence-based treatments are highly effective).'
    ],
    contraindicationsAndCautions: [
      'NEVER dismiss new chest pain, hypoxia, or sudden dyspnea as "just anxiety" — even people with diagnosed panic disorder can still have real cardiac or PE emergencies.',
      'Do NOT breathe into a paper bag (can dangerously lower oxygen if symptoms are actually asthma, PE, or cardiac!).'
    ],
    whenToSeekCare: {
      emergency911: ['First-time severe chest pain/shortness of breath, fainting, bluish lips, or immediate self-harm danger (also 988 Lifeline)'],
      emergencyDeptNow: ['Symptoms behaving differently than prior cleared panic attacks, persistent tachycardia/dyspnea, or emotional crisis needing immediate safety'],
      urgentSameDay: ['Severe acute distress or escalating panic attacks interfering with basic functioning'],
      routinePrimaryCare: ['Recurrent anxiety/panic for medical thyroid/cardiac baseline check and evidence-based therapy/care plan']
    },
    clinicalPearls: [
      'Breathing into a paper bag is an outdated myth — if the patient actually has pulmonary embolism or asthma, rebreathing CO2 worsens hypoxia. Use slow paced exhalation instead.',
      'Diagnostic overshadowing (blaming physical red flags on a patient’s anxiety history) is one of the most common preventable triage errors.'
    ],
    calculators: ['vitals_check'],
    references: ['NIMH Panic Disorder Guidance', 'AHA / ACEP Chest Pain Evaluation', '988 Suicide & Crisis Lifeline'],
    relatedIds: ['acute-coronary-syndrome', 'pulmonary-embolism', 'palpitations-afib', 'asthma-exacerbation', 'hypertensive-crisis']
  },
  {
    id: 'allergic-rhinitis',
    title: 'Allergic Rhinitis (Seasonal & Environmental Allergies)',
    category: 'systemic_care',
    acuityRange: 'Tier 5 Home Care (Tier 4 PCP if persistent/disrupting sleep)',
    defaultMaxTier: 5,
    icd10Hint: 'J30.9',
    aliases: ['seasonal allergies', 'hay fever', 'allergies', 'itchy eyes and sneezing', 'pollen allergy'],
    summary:
      'Allergic rhinitis is an IgE-mediated nasal and ocular reaction to airborne allergens (pollen, dust mites, pet dander, mold). Classic symptoms are sneezing, clear watery runny nose, nasal congestion, and itchy watery eyes WITHOUT fever or body aches.',
    primarySymptoms: ['sneezing', 'clear watery runny nose', 'itchy watery eyes', 'nasal congestion', 'itchy throat or palate'],
    associatedSymptoms: ['post-nasal drip', 'dark under-eye circles', 'mild fatigue'],
    redFlags: [
      'Wheezing, chest tightness, throat/tongue swelling, hives, or dizziness (Call 911 — Anaphylaxis or Asthma Attack!)',
      'Fever, body aches, or thick unilateral facial pain/eye swelling (not simple allergies — evaluate for infection)'
    ],
    historyQuestions: [
      'Allergy vs Infection: Are your eyes/nose noticeably itchy with clear watery discharge and NO fever or body aches?',
      'Airway Screen: Any wheezing, chest tightness, throat swelling, or asthma flare?',
      'Triggers & Treatments: Are symptoms tied to pollen seasons, pets, or dust — and have you tried an intranasal steroid or non-drowsy antihistamine?'
    ],
    differentialDiagnoses: [
      { articleId: 'upper-respiratory-infection', label: 'Common Cold (Viral URI)', distinguishingClue: 'Short 7–10 day course with mild sore throat, fatigue, and minimal itching.', mustNotMiss: false },
      { articleId: 'acute-rhinosinusitis', label: 'Acute Sinusitis', distinguishingClue: 'Prominent facial pain/pressure and fever or prolonged > 10-day thick discharge.', mustNotMiss: false },
      { articleId: 'conjunctivitis-red-eye', label: 'Infectious Conjunctivitis / Red Eye', distinguishingClue: 'Pus-like discharge, unilateral onset, or eye pain/vision changes.', mustNotMiss: false },
      { articleId: 'asthma-exacerbation', label: 'Allergic Asthma Flare', distinguishingClue: 'Coughing, wheezing, or chest tightness alongside nasal allergies.', mustNotMiss: true }
    ],
    riskFactors: ['Family history of allergies/eczema/asthma', 'Seasonal pollen peaks', 'Indoor dust mites, mold, or pet exposure'],
    diagnosticWorkup: ['Clinical history; allergist skin-prick or specific IgE testing if severe/refractory'],
    medlinePlusId: 'mp-hay-fever',
    causes: [
      'Allergic rhinitis is a Type I IgE-mediated hypersensitivity reaction in which airborne allergens (tree/grass/weed pollen, dust-mite proteins, pet dander, cockroach allergens, or mold spores) cross-link IgE on nasal mast cells, releasing histamine and inflammatory leukotrienes.',
      'Early-phase histamine release causes immediate sneezing, itching, and clear watery rhinorrhea within minutes, while late-phase eosinophilic inflammation hours later drives persistent nasal blockage and post-nasal drip.',
      'Genetic predisposition to atopy (the "allergic triad" of allergic rhinitis, eczema, and asthma) plus indoor/outdoor allergen burden and air pollution amplify sensitivity.'
    ],
    atypicalPresentations: [
      'Young children often present predominantly with chronic mouth-breathing, snoring, throat-clearing, dark under-eye venous circles ("allergic shiners"), or a horizontal nasal crease from rubbing upward ("allergic salute") rather than reporting classic nasal itch.',
      'Older adults may experience predominantly watery post-nasal drip or non-allergic vasomotor rhinitis (triggered by cold air, perfumes, or eating) that mimics allergies but responds poorly to oral antihistamines.',
      'Patients with underlying allergic asthma frequently experience allergy flares as worsening nighttime cough, chest tightness, or reduced exercise tolerance alongside minimal sneezing.'
    ],
    clinicalTreatments: [
      'Guidelines identify daily intranasal corticosteroid sprays (e.g., fluticasone, triamcinolone, mometasone) as the most effective single maintenance therapy for moderate-to-severe nasal congestion and multi-symptom allergic rhinitis.',
      'Second-generation non-drowsy oral antihistamines (cetirizine, fexofenadine, loratadine), intranasal antihistamine sprays (azelastine), and targeted antihistamine/mast-cell-stabilizer eye drops are widely used for itching, sneezing, and watery eyes.',
      'For persistent or refractory allergies, allergists commonly discuss formal skin-prick or specific IgE testing and allergen immunotherapy—either allergy shots (SCIT) or FDA-approved sublingual tablets (SLIT)—which uniquely modifies the underlying immune response.',
      'Saline nasal irrigation (using strictly distilled, sterile, or previously boiled-and-cooled water) provides safe, drug-free adjunct mucus and allergen clearance.'
    ],
    complicationsAndOutlook: [
      'Poorly controlled allergic rhinitis impairs sleep quality, daytime concentration, and school/work productivity, and predisposes patients to secondary acute/chronic sinusitis, Eustachian tube dysfunction/ear fullness, and poorly controlled asthma flares.',
      'Symptoms are chronic or seasonally recurrent rather than life-threatening (unlike systemic anaphylaxis), and most patients achieve very good day-to-day control with consistent environmental steps and targeted OTC/prescription therapy.',
      'Allergen immunotherapy can provide multi-year lasting relief even after treatment completes and may reduce progression to asthma in sensitized children.'
    ],
    prevention: [
      'Track local daily pollen counts, keep home and car windows closed with clean HVAC/HEPA filtration during peak seasons, and shower/change clothes after spending time outdoors.',
      'Reduce indoor dust-mite and mold exposure using zippered allergen-proof mattress/pillow encasements, weekly hot-water (>= 130°F / 54°C) bedding washes, indoor humidity kept below 50%, and keeping pets out of bedrooms.',
      'Begin preventive daily intranasal steroid sprays 1–2 weeks before predictable seasonal pollen peaks if recommended by a clinician, and use strictly sterile/distilled water for sinus rinses to avoid rare waterborne nasal infections.'
    ],
    selfCareAndManagement: [
      'Environmental reduction: keep windows closed on high-pollen days, shower/change clothes after outdoor exposure, use HEPA filters and dust-mite pillow covers, and rinse nasal passages with sterile/distilled saline.',
      'Evidence-based OTC options (if safe for you): intranasal corticosteroid sprays (fluticasone/triamcinolone — most effective for congestion, aim slightly outward away from nasal septum) and second-generation non-drowsy oral antihistamines (cetirizine, fexofenadine, loratadine) or antihistamine eye drops (ketotifen/olopatadine).'
    ],
    contraindicationsAndCautions: [
      'Avoid first-generation sedating antihistamines (diphenhydramine/Benadryl) for routine daily allergies (cause drowsiness, impaired driving, and cognitive risks in adults >= 65).',
      'Do not use topical oxymetazoline (Afrin) spray > 3 days (causes severe rebound congestion).'
    ],
    whenToSeekCare: {
      emergency911: ['Throat/tongue swelling, wheezing, or severe shortness of breath'],
      emergencyDeptNow: ['Severe asthma flare or progressive facial/lip swelling'],
      urgentSameDay: ['Eye pain/vision change or new high fever + facial swelling'],
      routinePrimaryCare: ['Persistent symptoms disrupting sleep/daily life despite OTC care (discuss prescription sprays or immunotherapy)'],
      homeSelfCare: ['Classic seasonal or environmental sneezing, clear watery runny nose, and itchy eyes with ZERO fever, body aches, or wheezing — manage safely at home with allergen reduction and OTC saline, non-drowsy antihistamines, or intranasal steroid sprays']
    },
    clinicalPearls: [
      'Fever NEVER comes from allergic rhinitis — if a fever is present, look for an infectious cause.',
      'Intranasal steroids work best when used consistently daily and take 1–2 weeks for peak effect.'
    ],
    calculators: ['vitals_check'],
    references: ['AAAAI/ACAAI Allergic Rhinitis Practice Parameter', 'NIH MedlinePlus: Hay Fever'],
    relatedIds: ['upper-respiratory-infection', 'acute-rhinosinusitis', 'conjunctivitis-red-eye', 'asthma-exacerbation', 'urticaria-angioedema']
  },
  {
    id: 'otc-analgesics-safety',
    title: 'OTC Pain Relievers, Fever Reducers & Cold Med Safety Reference',
    category: 'systemic_care',
    acuityRange: 'Educational Safety Reference',
    defaultMaxTier: 5,
    icd10Hint: 'Z79',
    aliases: ['acetaminophen', 'tylenol', 'ibuprofen', 'advil', 'motrin', 'naproxen', 'aleve', 'aspirin', 'decongestant', 'OTC medication safety'],
    summary:
      'General public-domain educational safety reference for common over-the-counter symptom relievers — highlighting major organ contraindications, drug interactions (such as blood thinners), duplicate-ingredient traps, and pregnancy/pediatric rules. Always verify personal dosing with the product Drug Facts label, a pharmacist, or your clinician.',
    primarySymptoms: ['medication safety question', 'fever relief', 'pain relief', 'cold medication interaction'],
    associatedSymptoms: ['stomach upset from NSAIDs', 'blood thinner interaction check', 'pregnancy OTC safety'],
    redFlags: [
      'Suspected accidental or intentional overdose (especially acetaminophen > 4,000 mg/24h in adults or pediatric dosing mistake) — Call Poison Control IMMEDIATELY (US: 1-800-222-1222) or 911 if symptomatic!',
      'Allergic reaction after taking an OTC medication (hives, facial/throat swelling, wheezing — Call 911)',
      'Black tarry stools, vomiting blood, or severe stomach pain while using NSAIDs/aspirin (Emergency Dept)',
      'Yellowing skin/eyes (jaundice) or right upper abdominal pain after high acetaminophen intake'
    ],
    historyQuestions: [
      'Allergies & Organ Health: Do you have any medication allergies, liver disease, kidney disease, stomach ulcers, uncontrolled high blood pressure, heart failure, or asthma?',
      'Blood Thinners & Pregnancy: Are you taking ANY blood thinners/anticoagulants (warfarin, apixaban, rivaroxaban, clopidogrel) or are you pregnant?',
      'Hidden Duplicates: Are you already taking any multi-symptom cold/flu/sinus products (e.g., NyQuil, DayQuil, Theraflu, Excedrin) that already contain acetaminophen or NSAIDs?'
    ],
    differentialDiagnoses: [
      { articleId: 'gerd-peptic-ulcer', label: 'NSAID-Induced Gastritis / GI Bleed', distinguishingClue: 'Burning stomach pain, black stools, or nausea linked to ibuprofen/naproxen/aspirin.', mustNotMiss: true },
      { articleId: 'anaphylaxis', label: 'Medication Hypersensitivity / Anaphylaxis', distinguishingClue: 'Hives, lip/tongue swelling, or wheezing soon after dosing.', mustNotMiss: true },
      { articleId: 'hypertensive-crisis', label: 'Decongestant / NSAID Blood Pressure Spike', distinguishingClue: 'Elevated BP after pseudoephedrine, phenylephrine, or NSAID use.', mustNotMiss: false }
    ],
    riskFactors: ['Liver disease or >= 3 alcoholic drinks/day (acetaminophen liver toxicity)', 'Chronic kidney disease, dehydration, age >= 65, ulcers, or anticoagulants (NSAID bleeding/kidney risk)', 'Pregnancy (avoid NSAIDs especially >= 20 weeks)', 'Children < 18 with viral illness (NEVER aspirin — Reye syndrome)'],
    diagnosticWorkup: ['Poison Control consultation (1-800-222-1222 in US) or ED serum acetaminophen level if overdose suspected'],
    medlinePlusId: 'mp-pain-relievers',
    causes: [
      'Most serious OTC analgesic harms stem from narrow therapeutic safety margins or predictable organ effects: acetaminophen overdose saturates hepatic glutathione stores and forms toxic NAPQI metabolites that directly destroy liver cells.',
      'NSAIDs (ibuprofen, naproxen, aspirin) inhibit COX-1/COX-2 prostaglandin synthesis, which relieves inflammation and pain but simultaneously thins protective stomach mucus, reduces kidney blood flow (especially during dehydration), impairs platelet clotting, and raises blood pressure.',
      'Unintentional double-dosing—taking a standalone pain reliever alongside multi-symptom cold/flu, sinus, sleep, or migraine products containing hidden acetaminophen or NSAIDs—is a leading preventable cause of OTC toxicity.'
    ],
    atypicalPresentations: [
      'Early acetaminophen overdose (first 12–24 hours) classically causes no symptoms or only mild vague nausea—creating a dangerous false sense of security during the exact window when emergency antidote treatment works best.',
      'Older adults (>= 65) and chronic NSAID users can develop silent, painless peptic ulcers that present abruptly with black tarry stools, lightheadedness, or severe anemia without preceding heartburn.',
      'In young children, confusion between infant drops vs. children’s liquid concentrations or using household kitchen spoons instead of calibrated mL syringes causes subtle cumulative dosing errors; in pregnancy >= 20 weeks, maternal NSAID use causes silent fetal kidney/amniotic-fluid harm without maternal symptoms.'
    ],
    clinicalTreatments: [
      'For suspected acute acetaminophen overdose, emergency teams plot timed serum acetaminophen levels (4+ hours post-ingestion) on the Rumack-Matthew nomogram and administer the specific antidote N-acetylcysteine (NAC), which is nearly 100% effective at preventing severe liver failure when started within 8 hours.',
      'Clinicians manage NSAID-related gastrointestinal bleeding with IV acid suppression (proton pump inhibitors), fluid/blood resuscitation if needed, and urgent endoscopy, while NSAID-triggered acute kidney injury is treated by stopping the offending drug and restoring renal hydration.',
      'America’s Poison Centers (1-800-222-1222 in the U.S.) provide free, confidential 24/7 toxicology risk assessment for accidental OTC dosing mistakes, often determining immediately whether safe home observation or ED care is needed.',
      'For chronic pain or high-risk patients (anticoagulants, CKD, cirrhosis, pregnancy), clinicians discuss safer personalized alternatives—such as topical NSAIDs/lidocaine, physical therapy, or carefully bounded acetaminophen limits.'
    ],
    complicationsAndOutlook: [
      'Severe untreated acetaminophen toxicity is a leading cause of acute fulminant liver failure and liver transplantation in the U.S., while chronic inappropriate NSAID use causes GI hemorrhage/perforation, acute or chronic kidney injury, elevated blood pressure, and increased cardiovascular events.',
      'Aspirin given to children or adolescents (< 18) with viral illnesses carries a rare but potentially fatal risk of Reye syndrome (acute encephalopathy and liver failure).',
      'When taken strictly within labeled limits and matched to personal organ and medication safety profiles, OTC analgesics have an excellent safety record; early Poison Control / ED care after dosing errors results in full recovery in the vast majority of cases.'
    ],
    prevention: [
      'Read the "Active Ingredients" section of every Drug Facts label before taking any pain, fever, migraine, sleep, or cold/flu product, and never combine two products sharing acetaminophen or an NSAID.',
      'Track total 24-hour doses in writing (especially when caring for a sick child or alternating medicines), always measure pediatric liquids by weight in milliliters using the supplied dosing syringe/cup, and avoid alcohol when taking acetaminophen.',
      'Keep all OTC and prescription medications locked up high and out of reach of children, save Poison Control (1-800-222-1222) in your phone, and consult a pharmacist before choosing OTC meds if you take blood thinners, have liver/kidney/heart disease, or are pregnant.'
    ],
    selfCareAndManagement: [
      'Acetaminophen (Tylenol): Generally preferred for fever/pain in people with kidney disease, ulcers, blood thinners, or pregnancy (confirm with OB) — watch STRICT maximum daily total across ALL products (label max <= 3,000–4,000 mg/day for healthy adults; lower <= 2,000 mg/day or avoid in liver disease).',
      'NSAIDs (Ibuprofen / Naproxen): Effective anti-inflammatories for sprains/aches when safe — take with food, use lowest effective dose for shortest duration, and verify safety if you have HTN, kidney, stomach, heart, or bleeding risks.',
      'Pediatrics: Always dose children’s liquid meds by WEIGHT (not age alone) using the provided mL syringe (never kitchen spoons); NO ibuprofen under 6 months; NO aspirin under 18; NO honey under 12 months.'
    ],
    contraindicationsAndCautions: [
      'AVOID NSAIDs (ibuprofen, naproxen, aspirin) if on anticoagulants/blood thinners, in chronic kidney disease, active ulcers/GI bleed, severe dehydration, or pregnancy >= 20 weeks.',
      'AVOID oral decongestants (pseudoephedrine/phenylephrine) with uncontrolled hypertension, heart disease, or arrhythmias.',
      'AVOID combining multiple "multi-symptom" cold/flu meds — accidental double-dosing of acetaminophen is a leading cause of acute liver injury.'
    ],
    whenToSeekCare: {
      emergency911: ['Overdose with drowsiness/confusion/trouble breathing, vomiting blood, or severe allergic reaction'],
      emergencyDeptNow: ['Suspected significant overdose (even if feeling totally fine right now — acetaminophen liver toxicity is delayed 24–72h!) or GI bleeding'],
      urgentSameDay: ['Suspected mild dosing error — call Poison Control (1-800-222-1222 in US) immediately for free 24/7 toxicologist guidance'],
      routinePrimaryCare: ['Chronic pain requiring daily OTC analgesics > 10 days/month or pharmacist medication reconciliation']
    },
    clinicalPearls: [
      'Acetaminophen overdose often causes ZERO symptoms in the first 12–24 hours when the antidote (N-acetylcysteine) works best — always direct suspected overdose straight to Poison Control / ED.',
      'Checking the user’s Health Profile for blood thinners before mentioning NSAIDs is one of the highest-impact safety checks in TriageKit.'
    ],
    calculators: ['vitals_check'],
    references: ['FDA Acetaminophen & NSAID Drug Facts Safety Guidance', 'AAP Pediatric Fever & Medication Dosing Safety', 'America’s Poison Centers (1-800-222-1222)'],
    relatedIds: ['fever-evaluation', 'gerd-peptic-ulcer', 'anaphylaxis', 'hypertensive-crisis', 'tension-headache']
  }
];
