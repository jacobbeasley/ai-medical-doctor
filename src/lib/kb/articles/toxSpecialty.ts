import type { MedicalArticle } from '../../types/medical';

export const toxSpecialtyArticles: MedicalArticle[] = [
  {
    id: 'thoracic-aortic-dissection',
    title: 'Thoracic Aortic Dissection (Vascular Catastrophe)',
    category: 'tox_specialty',
    acuityRange: 'Tier 1 (Call 911 Immediately — DO NOT Give Aspirin)',
    defaultMaxTier: 1,
    icd10Hint: 'I71.0',
    aliases: ['aortic dissection', 'torn aorta', 'ripping chest pain', 'tearing back pain', 'dissecting aneurysm'],
    summary:
      'Thoracic aortic dissection occurs when a tear in the inner wall of the body’s main artery (aorta) lets high-pressure blood split the arterial layers apart. It classically causes abrupt, instantaneous maximal-intensity "ripping" or "tearing" chest or upper-back pain between the shoulder blades and may cause stroke signs, fainting, or a large blood-pressure difference between arms. It is a surgical emergency where giving aspirin or blood thinners can be fatal.',
    primarySymptoms: ['abrupt instantaneous 10/10 ripping or tearing chest pain', 'pain shooting between shoulder blades', 'large blood pressure difference between arms'],
    associatedSymptoms: ['profuse sweating', 'sudden stroke-like weakness or numbness', 'fainting/syncope', 'severe hypertension or sudden shock', 'cold pale leg'],
    redFlags: [
      'Instantaneous peak-severity ripping, tearing, or stabbing chest/upper-back pain ("felt like something tore inside")',
      'Chest or back pain paired with stroke signs, fainting, pulse/BP gap >= 20 mmHg between arms, or sudden leg numbness/coldness',
      'Any sudden severe chest/back pain in someone with Marfan/Loeys-Dietz/Ehlers-Danlos syndrome, bicuspid aortic valve, or severe uncontrolled hypertension'
    ],
    historyQuestions: [
      'Onset & Quality: Did the pain hit 10/10 intensity in a single second (abrupt tearing/ripping) and shoot straight into the back between the shoulder blades?',
      'Neuro / Perfusion: Is there any sudden weakness, slurred speech, fainting, or large BP difference between left and right arms?',
      'Risk History: Is there long-standing uncontrolled high blood pressure, known aortic aneurysm, or connective tissue disorder?'
    ],
    differentialDiagnoses: [
      { articleId: 'acute-coronary-syndrome', label: 'Acute Coronary Syndrome (Heart Attack)', distinguishingClue: 'ACS usually builds over minutes as squeezing pressure; crucially, aspirin/anticoagulants help ACS but can be catastrophic in aortic dissection.', mustNotMiss: true },
      { articleId: 'pulmonary-embolism', label: 'Pulmonary Embolism', distinguishingClue: 'Pleuritic pain and dyspnea with VTE risk factors rather than tearing interscapular pain.', mustNotMiss: true },
      { articleId: 'acute-pancreatitis', label: 'Acute Pancreatitis / Perforated Ulcer', distinguishingClue: 'Epigastric-to-back boring pain with vomiting, though sudden tearing pain demands aortic CT first.', mustNotMiss: true }
    ],
    riskFactors: ['Long-standing uncontrolled hypertension (#1 risk factor)', 'Marfan, Loeys-Dietz, or vascular Ehlers-Danlos syndrome', 'Bicuspid aortic valve or known aortic aneurysm', 'Cocaine/amphetamine use', 'Pregnancy (third trimester / postpartum)'],
    diagnosticWorkup: ['Stat CT angiography (CTA) of chest/abdomen/pelvis', 'Immediate IV impulse-control (beta-blocker first, then vasodilator)', 'Emergent cardiothoracic surgery consult for Type A dissection'],
    selfCareAndManagement: [
      'CALL 911 IMMEDIATELY — do NOT drive to the hospital.',
      'DO NOT give aspirin, ibuprofen, or extra blood thinners — unlike a routine heart attack, antiplatelets/anticoagulants can worsen fatal aortic bleeding.',
      'Keep the person completely still, calm, and resting while waiting for paramedics.'
    ],
    contraindicationsAndCautions: [
      'CRITICAL PITFALL: Never automatically advise chewing aspirin for ripping/tearing chest-to-back pain or inter-arm BP asymmetry!'
    ],
    whenToSeekCare: {
      emergency911: ['ANY suspected ripping/tearing chest or upper-back pain, inter-arm BP gap, or chest pain with neuro deficit/syncope'],
      emergencyDeptNow: ['Not safe for self-transport — call 911 EMS'],
      urgentSameDay: ['Not appropriate — immediate 911 emergency'],
      routinePrimaryCare: ['Strict lifelong blood pressure control and surveillance imaging ONLY after specialist management']
    },
    clinicalPearls: [
      'Pain maximal at the EXACT instant of onset ("like a lightning bolt or zipper tearing") distinguishes dissection from typical crescendo ACS pain.',
      'A systolic blood pressure difference >= 20 mmHg between right and left arms strongly elevates dissection suspicion.'
    ],
    calculators: ['vitals_check'],
    references: ['ACC/AHA Guideline for the Diagnosis and Management of Aortic Disease', 'NIH MedlinePlus: Aortic Aneurysm'],
    relatedIds: ['acute-coronary-syndrome', 'hypertensive-crisis', 'stroke-tia']
  },
  {
    id: 'giant-cell-arteritis-pmr',
    title: 'Giant Cell (Temporal) Arteritis & Polymyalgia Rheumatica',
    category: 'tox_specialty',
    acuityRange: 'Tier 2 (ED Now for GCA / Vision Risk) vs. Tier 4 (PCP for Isolated PMR Without GCA Flags)',
    defaultMaxTier: 2,
    icd10Hint: 'M31.6',
    aliases: ['giant cell arteritis', 'temporal arteritis', 'gca', 'polymyalgia rheumatica', 'pmr', 'jaw claudication'],
    summary:
      'Giant Cell Arteritis (GCA) is an inflammatory blood-vessel emergency in adults over age 50 causing new temple headache, scalp tenderness when brushing hair, jaw fatigue/pain when chewing, and transient or sudden monocular vision loss — requiring immediate ED evaluation and high-dose steroids TODAY to prevent permanent irreversible blindness. Polymyalgia Rheumatica (PMR) is a closely related condition causing symmetric bilateral shoulder and hip morning stiffness (> 45–60 min); if ALL GCA red flags are strictly absent, isolated PMR is appropriately evaluated at Primary Care (Tier 4).',
    primarySymptoms: ['new one-sided temple headache in adult > 50', 'jaw pain or fatigue while chewing', 'scalp tenderness brushing hair', 'transient blurry or grayed-out vision', 'symmetric bilateral shoulder and hip morning stiffness (PMR)'],
    associatedSymptoms: ['low-grade fever', 'unexplained weight loss', 'fatigue', 'tender thickened temporal artery'],
    redFlags: [
      'ANY transient gray/blurry vision, double vision, or partial vision loss (amaurosis fugax) in an adult >= 50 -> immediate sight-saving ED emergency!',
      'New temporal headache + jaw claudication (jaw aches halfway through chewing) or painful scalp tenderness in adult >= 50 -> Tier 2 ED today',
      'New GCA symptoms emerging in a patient already diagnosed with Polymyalgia Rheumatica (15–20% of PMR patients develop GCA!)'
    ],
    historyQuestions: [
      'Vision Check: Have you had ANY brief graying out, blurring, curtain over vision, or double vision in either eye — even if it lasted only a few minutes?',
      'Cranial GCA Screen: Do you have a new headache over one temple, scalp soreness brushing your hair, or jaw aching/tiring while chewing food?',
      'PMR Pattern: Is the main problem symmetrical aching and > 45-minute morning stiffness in both shoulders and hips without any head, jaw, or vision symptoms?'
    ],
    differentialDiagnoses: [
      { articleId: 'stroke-tia', label: 'TIA / Retinal Artery Occlusion / Stroke', distinguishingClue: 'Transient monocular vision loss requires urgent neurovascular AND inflammatory (ESR/CRP) evaluation in the ED.', mustNotMiss: true },
      { articleId: 'secondary-thunderclap-headache', label: 'Secondary Headache Red Flags (SNOOP10)', distinguishingClue: 'New headache onset after age 50 is a mandatory SNOOP10 red flag.', mustNotMiss: true },
      { articleId: 'tension-headache', label: 'Tension-Type Headache', distinguishingClue: 'Bilateral band-like mild ache without temple tenderness, jaw claudication, or vision changes.', mustNotMiss: false }
    ],
    riskFactors: ['Age > 50 (peak ages 70–80)', 'Existing Polymyalgia Rheumatica', 'Female sex (2–3x higher)'],
    diagnosticWorkup: ['Stat ESR, CRP, and CBC (platelets)', 'Immediate high-dose corticosteroids in ED for suspected GCA (never wait for biopsy if vision is threatened!)', 'Temporal artery ultrasound / biopsy'],
    selfCareAndManagement: [
      'If GCA clues (temple headache, jaw pain chewing, scalp tenderness, or ANY visual change) are present: go immediately to the Emergency Department today (do not drive yourself if vision flickered).',
      'If isolated bilateral shoulder/hip morning stiffness (PMR) with ALL GCA signs explicitly absent: schedule a prompt Primary Care visit (24–72h) for ESR/CRP labs and return immediately to the ED if any headache, jaw pain, or vision change starts.'
    ],
    contraindicationsAndCautions: [
      'Never delay ED evaluation for suspected GCA by waiting 1–2 weeks for a routine doctor visit — vision loss in one eye can become permanent and spread to the second eye within days.'
    ],
    whenToSeekCare: {
      emergency911: ['Active sudden complete blindness, ongoing stroke signs, or fainting/chest pain'],
      emergencyDeptNow: ['Age >= 50 with new temple headache + jaw claudication, scalp tenderness, or ANY transient/persistent visual blur or double vision (GCA)'],
      urgentSameDay: ['New unexplained temple headache in adult >= 50 without vision loss (same-day ESR/CRP & exam)'],
      routinePrimaryCare: ['Subacute symmetrical shoulder & hip morning stiffness (PMR) ONLY when temple headache, scalp tenderness, jaw claudication, and vision symptoms are all absent']
    },
    clinicalPearls: [
      'GCA vs. PMR triage boundary: GCA with cranial/visual features = Tier 2 ER Now (sight-saving steroids); isolated PMR with GCA flags explicitly negative = Tier 4 Primary Care + strict GCA return precautions.',
      'Once vision is lost in GCA it rarely recovers — treatment prevents involvement of the remaining eye.'
    ],
    references: ['ACR/Vasculitis Foundation Guideline for Giant Cell Arteritis', 'EULAR/ACR Polymyalgia Rheumatica Guidelines', 'NIH MedlinePlus: Giant Cell Arteritis & Polymyalgia Rheumatica'],
    relatedIds: ['secondary-thunderclap-headache', 'stroke-tia', 'acute-eye-emergencies-vs-benign']
  },
  {
    id: 'guillain-barre-ascending-weakness',
    title: 'Guillain-Barré Syndrome & Acute Ascending Weakness',
    category: 'tox_specialty',
    acuityRange: 'Tier 1–2 (Tier 2 ED Now; Call 911 if Trouble Breathing, Choking, or Rapid Collapse)',
    defaultMaxTier: 1,
    icd10Hint: 'G61.0',
    aliases: ['guillain-barre', 'guillain barre', 'gbs', 'ascending paralysis', 'ascending leg weakness'],
    summary:
      'Guillain-Barré Syndrome (GBS) is a rare, rapidly progressive autoimmune attack on peripheral nerves, often triggered 1–4 weeks after a diarrheal (Campylobacter) or viral respiratory infection. It classically starts with symmetrical tingling/numbness in both feet and legs that climbs upward with progressive leg weakness — and can rapidly impair breathing muscles, swallowing, or blood pressure/heart rate, requiring immediate hospital monitoring.',
    primarySymptoms: ['symmetrical tingling or numbness starting in both feet', 'progressive bilateral leg weakness climbing upward', 'difficulty climbing stairs or standing from a chair'],
    associatedSymptoms: ['recent stomach bug or viral illness 1–4 weeks prior', 'mild shortness of breath lying flat', 'back or leg aching', 'facial weakness or trouble swallowing'],
    redFlags: [
      'ANY shortness of breath, weak cough, soft voice, trouble swallowing liquids, or inability to count to 20 in one breath (impending respiratory failure — Tier 1!)',
      'Progressive symmetrical weakness climbing from feet to knees/thighs/arms over hours to days -> Tier 2 ED Now (NEVER wait for a routine neurology visit!)',
      'Wide swings in heart rate/blood pressure or dizziness standing (autonomic instability)'
    ],
    historyQuestions: [
      'Breathing & Swallowing: Are you short of breath (especially lying flat), having trouble swallowing, or finding your voice weaker?',
      'Progression Speed: Over how many days has the tingling/weakness climbed, and can you still stand up from a chair or climb stairs safely?',
      'Preceding Trigger & Back Check: Did you have a diarrheal or respiratory infection 1–4 weeks ago, and do you have any groin/saddle numbness or trouble urinating (cauda equina)?'
    ],
    differentialDiagnoses: [
      { articleId: 'low-back-pain-cauda-equina', label: 'Cauda Equina / Spinal Cord Compression', distinguishingClue: 'Severe back pain, saddle anesthesia, urinary retention, or sharp sensory level on trunk.', mustNotMiss: true },
      { articleId: 'stroke-tia', label: 'Brainstem Stroke', distinguishingClue: 'Sudden-onset focal/asymmetric neuro deficits rather than subacute symmetric ascending leg weakness.', mustNotMiss: true },
      { articleId: 'adrenal-thyroid-emergencies', label: 'Severe Hypokalemia / Electrolyte Paralysis', distinguishingClue: 'Profound acute muscle weakness from critically low potassium (needs stat lab panel in ED).', mustNotMiss: true }
    ],
    riskFactors: ['Recent Campylobacter gastroenteritis, viral URI, influenza, Zika, or surgery (1–4 weeks prior)'],
    diagnosticWorkup: ['Immediate bedside respiratory monitoring (Negative Inspiratory Force / Forced Vital Capacity)', 'Neurologic exam (reduced/absent deep tendon reflexes), lumbar puncture, and IVIG or plasmapheresis'],
    selfCareAndManagement: [
      'Go immediately to the Emergency Department today — have someone drive you (call 911 if breathing feels labored, swallowing is difficult, or walking is unsafe).',
      'Do NOT wait weeks for an outpatient neurology appointment; ~20–30% of GBS patients require ventilator support if progression continues.'
    ],
    contraindicationsAndCautions: [
      'Normal oxygen saturation (SpO2 98%) can stay deceptively normal until late in neuromuscular respiratory failure — breathlessness lying flat or weak cough is an early warning sign!'
    ],
    whenToSeekCare: {
      emergency911: ['Shortness of breath at rest, choking/trouble swallowing, rapid progression unable to walk, or fainting'],
      emergencyDeptNow: ['Progressive bilateral ascending foot/leg tingling and weakness over hours to days (especially post-infection or with orthopnea)'],
      urgentSameDay: ['Not appropriate for progressive ascending weakness — go directly to the ED'],
      routinePrimaryCare: ['Chronic stable months-long diabetic peripheral neuropathy without acute progression']
    },
    clinicalPearls: [
      'GBS progression occurs over days (unlike stroke, which hits in seconds) and is symmetrically ascending (both feet -> legs -> trunk/arms).',
      'Shortness of breath when lying flat (orthopnea) in ascending weakness is an early sign of diaphragm weakness.'
    ],
    calculators: ['befast', 'vitals_check'],
    references: ['NINDS Guillain-Barré Syndrome Fact Sheet', 'EAN/PNS GBS Diagnostic Guidelines', 'NIH MedlinePlus: Guillain-Barre Syndrome'],
    relatedIds: ['low-back-pain-cauda-equina', 'stroke-tia', 'adrenal-thyroid-emergencies']
  },
  {
    id: 'bells-palsy-vs-stroke',
    title: 'Bell’s Palsy vs. Central Stroke Facial Weakness',
    category: 'tox_specialty',
    acuityRange: 'Tier 1–3 (Call 911 if ANY Stroke Signs / Forehead Spared; Tier 2/3 Prompt Same-Day Steroids for Classic Bell’s Palsy)',
    defaultMaxTier: 1,
    icd10Hint: 'G51.0',
    aliases: ['bells palsy', 'bell palsy', 'facial paralysis', 'facial droop', 'cn vii palsy'],
    summary:
      'Bell’s palsy is an acute, temporary inflammation of the 7th cranial nerve causing one-sided facial weakness that affects BOTH the upper face (inability to wrinkle the forehead or fully close the eyelid) AND lower face, typically developing over 24–72 hours. Because stroke also causes facial droop, ANY sudden onset, arm/leg weakness, speech/vision trouble, or forehead-sparing droop MUST be treated as a Tier 1 911 stroke emergency first. Confirmed Bell’s palsy benefits strongly from oral steroids started within 72 hours and careful eye-lubrication protection.',
    primarySymptoms: ['one-sided facial weakness involving forehead AND mouth', 'inability to fully close one eyelid', 'altered taste or ear hypersensitivity', 'ache behind the ear'],
    associatedSymptoms: ['tearing or dry eye', 'drooling from corner of mouth', 'gradual progression over 24–48 hours'],
    redFlags: [
      'Sudden onset (seconds/minutes) OR inability to raise one arm, slurred speech, vision loss, severe vertigo/ataxia, or severe headache (STROKE — Call 911 immediately!)',
      'Forehead muscles STILL wrinkle normally on the drooping side ("forehead-sparing" = classic central stroke pattern — Call 911!)',
      'Painful blisters inside the ear canal or outer ear with facial palsy (Ramsay Hunt syndrome / herpes zoster oticus — urgent antivirals + steroids)',
      'Bilateral facial weakness (screen Lyme disease, Guillain-Barré, sarcoidosis)'
    ],
    historyQuestions: [
      'BE-FAST Stroke Exclusion FIRST: Can they lift both arms evenly, speak clearly without slurring, see normally, and walk steadily?',
      'Forehead Test: When trying to raise BOTH eyebrows in a mirror, is the forehead completely smooth on the weak side too (peripheral) or can they still wrinkle the forehead (central stroke)?',
      'Ear & Timeline: Did this evolve over 24–48 hours, are there blisters in/around the ear, or any recent tick bite?'
    ],
    differentialDiagnoses: [
      { articleId: 'stroke-tia', label: 'Acute Ischemic / Hemorrhagic Stroke', distinguishingClue: 'Sudden onset, forehead usually spared, or ANY arm/leg/speech/vision/balance deficit -> Tier 1 Call 911.', mustNotMiss: true },
      { articleId: 'herpes-zoster-shingles', label: 'Ramsay Hunt Syndrome (Ear Shingles)', distinguishingClue: 'Severe ear pain + vesicles in ear canal/auricle + facial palsy.', mustNotMiss: true },
      { articleId: 'lyme-tick-borne-illness', label: 'Lyme Neuroborreliosis', distinguishingClue: 'Recent tick exposure/bullseye rash or bilateral facial palsy.', mustNotMiss: false }
    ],
    riskFactors: ['Pregnancy (third trimester / early postpartum)', 'Diabetes', 'Recent viral URI or HSV reactivation'],
    diagnosticWorkup: ['Full neurologic exam (cranial nerves, limbs, gait, ear canal inspection)', 'Brain imaging ONLY if atypical/central/stroke features exist', 'Oral corticosteroid course within 72 hours + eye protection'],
    selfCareAndManagement: [
      'Protect the affected eye immediately if the eyelid cannot close fully: use preservative-free artificial tears during the day and lubricating ointment + gentle eye patch/tape at night to prevent corneal ulceration.',
      'Seek same-day in-person medical evaluation (Tier 2 ED if ANY stroke uncertainty or acute onset; Tier 3 Urgent Care/Clinic within 24h if classic isolated peripheral palsy already cleared for stroke) to start steroids within the 72-hour window.'
    ],
    contraindicationsAndCautions: [
      'NEVER self-diagnose Bell’s palsy over the phone/chat when sudden facial droop starts — when in any doubt, call 911 for stroke rule-out.'
    ],
    whenToSeekCare: {
      emergency911: ['Sudden facial droop, forehead-sparing droop, ANY arm/leg weakness, slurred speech, vision loss, or severe balance trouble'],
      emergencyDeptNow: ['New acute facial paralysis of uncertain onset/cause needing immediate stroke exclusion'],
      urgentSameDay: ['Gradual (24–48h) isolated peripheral facial weakness including inability to wrinkle forehead/close eye with ALL BE-FAST limb/speech/vision/balance checks normal (needs steroids <= 72h & ear check)'],
      routinePrimaryCare: ['Follow-up eye checks and recovery tracking after initial diagnosis (refer if no improvement after 3–4 weeks)']
    },
    clinicalPearls: [
      'Upper + lower face weak (cannot wrinkle forehead) = peripheral CN VII (Bell’s/Ramsay Hunt/Lyme); lower face weak + forehead wrinkles normally = central stroke!',
      'Corneal protection is often forgotten — an exposed dry eye can develop a sight-threatening corneal ulcer within days.'
    ],
    calculators: ['befast'],
    references: ['AAO-HNSF Clinical Practice Guideline: Bell’s Palsy', 'AHA/ASA Stroke Guidelines', 'NIH MedlinePlus: Bell’s Palsy'],
    relatedIds: ['stroke-tia', 'herpes-zoster-shingles', 'lyme-tick-borne-illness']
  },
  {
    id: 'acute-eye-emergencies-vs-benign',
    title: 'Eye Emergencies (Angle-Closure Glaucoma, Retinal Detachment) vs. Benign Subconjunctival Hemorrhage',
    category: 'tox_specialty',
    acuityRange: 'Tier 1–5 (Tier 1/2 for Pain/Halos/Vision Loss/Chemical Burn; Tier 5 for Painless Subconjunctival Hemorrhage)',
    defaultMaxTier: 1,
    icd10Hint: 'H40.2',
    aliases: ['angle-closure glaucoma', 'acute glaucoma', 'subconjunctival hemorrhage', 'broken blood vessel in eye', 'retinal detachment', 'corneal abrasion', 'eye emergency'],
    summary:
      'Red eyes range from dramatic-looking but completely harmless Subconjunctival Hemorrhage (a painless bright blood-red patch on the white of the eye after coughing/straining, with 100% normal vision and normal BP -> Tier 5 Home Care) to sight-threatening emergencies like Acute Angle-Closure Glaucoma (sudden severe eye pain + rainbow halos + blurred vision + nausea/vomiting -> Tier 2 ED Now) and Retinal Detachment (sudden flashes, shower of floaters, or dark curtain across vision -> Tier 2 ED Now).',
    primarySymptoms: ['sudden severe eye pain with halos and vomiting (glaucoma)', 'flashes of light and curtain over vision (retinal detachment)', 'painless bright solid red patch on white of eye (subconjunctival hemorrhage)'],
    associatedSymptoms: ['mid-dilated fixed pupil', 'headache', 'light sensitivity (photophobia)', 'foreign-body scratchy sensation'],
    redFlags: [
      'Chemical splash into eye -> Irrigate continuously with clean water for 15–30 minutes and call 911 / go to ED immediately!',
      'Severe eye pain + blurred vision + rainbow halos around lights + headache/nausea/vomiting (Acute Angle-Closure Glaucoma — Tier 2 ED Now)',
      'Sudden new shower of floaters, flashing lights, or dark shadow/curtain across vision (Retinal Detachment — Tier 2 ED Now)',
      'Sudden painless monocular vision loss (Central Retinal Artery Occlusion / Stroke / GCA — Tier 1/2 Emergency)',
      'Eye pain + redness in a contact-lens wearer (Pseudomonas corneal ulcer risk — urgent same-day/ED eye exam!)'
    ],
    historyQuestions: [
      'Vision & Pain Screen: Is your vision 100% sharp and normal, and do you have ANY eye pain, light sensitivity, halos around lights, or flashes/curtain?',
      'Context: Did this follow a hard cough/sneeze/straining (subconjunctival hemorrhage), sitting in a dark theater (angle-closure glaucoma), eye trauma, or contact lens wear?',
      'Blood Pressure & Meds: Do you take blood thinners, or have you checked your blood pressure?'
    ],
    differentialDiagnoses: [
      { articleId: 'conjunctivitis-red-eye', label: 'Viral / Bacterial / Allergic Conjunctivitis', distinguishingClue: 'Gritty discharge/itchiness with normal vision and no severe deep pain or halos.', mustNotMiss: false },
      { articleId: 'giant-cell-arteritis-pmr', label: 'Giant Cell Arteritis (Visual Loss)', distinguishingClue: 'Age > 50 with transient monocular vision loss, temporal headache, or jaw pain chewing.', mustNotMiss: true },
      { articleId: 'herpes-zoster-shingles', label: 'Herpes Zoster Ophthalmicus', distinguishingClue: 'Painful blisters on forehead, eyelid, or tip of nose -> urgent ophthalmology.', mustNotMiss: true }
    ],
    riskFactors: ['Farsightedness & older age (angle-closure glaucoma)', 'High myopia or eye surgery (retinal detachment)', 'Coughing/straining/hypertension (subconjunctival hemorrhage)'],
    diagnosticWorkup: ['Visual acuity check, intraocular pressure (tonometry), slit-lamp fluorescein exam, dilated retinal exam'],
    selfCareAndManagement: [
      'For classic painless Subconjunctival Hemorrhage (normal vision, ZERO pain/photophobia/trauma, normal BP, not on blood thinners): no treatment is needed — like a skin bruise, it clears naturally over 1–2 weeks; preservative-free artificial tears ease mild scratchiness.',
      'For suspected chemical burn: flush immediately with copious lukewarm water for >= 15 minutes before/during emergency transport.',
      'Never rub an injured eye or re-insert contact lenses into a red, painful eye.'
    ],
    contraindicationsAndCautions: [
      'Never use leftover steroid eye drops or numb drops without an ophthalmologist exam (can rapidly worsen corneal ulcers/perforation).'
    ],
    whenToSeekCare: {
      emergency911: ['Chemical splash, penetrating globe trauma, or sudden complete painless vision loss (ocular stroke)'],
      emergencyDeptNow: ['Severe eye pain + halos/blur/vomiting (angle-closure glaucoma), sudden curtain/flashes/shower of floaters (retinal detachment), blunt trauma with blood inside colored iris (hyphema), or eye shingles'],
      urgentSameDay: ['Contact lens wearer with red painful eye, suspected corneal scratch/foreign body, or subconjunctival hemorrhage in someone on anticoagulants / with high BP'],
      routinePrimaryCare: ['Isolated painless subconjunctival hemorrhage with normal vision & normal BP that does not fade after 2 weeks (or recurs frequently)']
    },
    clinicalPearls: [
      'Classic mimic contrast: Subconjunctival hemorrhage looks terrifying (bright blood-red sclera) yet is Tier 5 Home Care when vision is sharp, pain is ZERO, BP is normal, and no trauma/blood thinner is involved.',
      'Angle-closure glaucoma often triggers in dim light (movie theater) when pupil dilation blocks aqueous fluid drainage.'
    ],
    references: ['AAO Preferred Practice Patterns: Primary Angle-Closure & Retinal Detachment', 'NIH MedlinePlus: Eye Emergencies & Glaucoma'],
    relatedIds: ['conjunctivitis-red-eye', 'giant-cell-arteritis-pmr', 'herpes-zoster-shingles']
  },
  {
    id: 'carbon-monoxide-inhalational',
    title: 'Carbon Monoxide (CO) & Inhalational Poisoning',
    category: 'tox_specialty',
    acuityRange: 'Tier 1 (EVACUATE TO FRESH AIR IMMEDIATELY + Call 911)',
    defaultMaxTier: 1,
    icd10Hint: 'T58',
    aliases: ['carbon monoxide', 'co poisoning', 'gas heater poisoning', 'fumes', 'smoke inhalation'],
    summary:
      'Carbon monoxide is an odorless, colorless, lethal gas produced by indoor fuel-burning heaters, generators, furnaces, grills, or idling cars. It mimics the flu — causing headache, dizziness, nausea, weakness, and confusion WITHOUT fever — and classically affects multiple people (and pets!) inside the same building simultaneously. Immediate evacuation into fresh air and calling 911 from outside saves lives.',
    primarySymptoms: ['simultaneous headache and nausea in multiple household members', 'dizziness or confusion indoors with fuel heater/generator', 'flu-like illness WITHOUT fever that improves outdoors'],
    associatedSymptoms: ['sluggish or sick family pets', 'shortness of breath', 'chest pain', 'fainting/loss of consciousness', 'carbon monoxide alarm sounding'],
    redFlags: [
      'Indoor space heater, gas generator, faulty furnace, garage exhaust, or fire smoke with headache, nausea, dizziness, or confusion -> EVACUATE EVERYONE & PETS TO FRESH AIR IMMEDIATELY + CALL 911!',
      'Pregnant individuals or infants exposed to CO (fetal hemoglobin binds CO much tighter than adult hemoglobin — urgent hospital/hyperbaric evaluation!)',
      'Chest pain, confusion, fainting, or syncope during suspected CO exposure'
    ],
    historyQuestions: [
      'Immediate Safety FIRST: Are you and everyone (including pets) OUTSIDE in fresh air right now?',
      'Source & Cluster: Are any fuel-burning heaters, generators, stoves, or furnaces running, and do others (or pets) feel sick at the same time?',
      'High-Risk Exposures: Is anyone pregnant, confused, dizzy, having chest pain, or fainted?'
    ],
    differentialDiagnoses: [
      { articleId: 'influenza-covid19', label: 'Influenza / Viral Illness', distinguishingClue: 'CO poisoning causes NO fever, hits multiple household members at the exact same hour, and affects pets.', mustNotMiss: false },
      { articleId: 'acute-gastroenteritis', label: 'Food Poisoning', distinguishingClue: 'Shared nausea/vomiting without indoor combustion source or dizziness/confusion.', mustNotMiss: false }
    ],
    riskFactors: ['Winter power outages using indoor generators/space heaters', 'Unvented gas appliances or blocked chimney', 'Attached garages'],
    diagnosticWorkup: ['Co-oximetry carboxyhemoglobin (COHb) blood test (standard finger pulse oximeters CANNOT detect CO and falsely read 99–100%!)', '100% high-flow oxygen / hyperbaric oxygen evaluation in hospital'],
    selfCareAndManagement: [
      '1. GET EVERYONE AND PETS OUTSIDE INTO FRESH AIR IMMEDIATELY — do not stop to pack or search for the leak.',
      '2. CALL 911 FROM OUTSIDE (and Poison Control 1-800-222-1222 if needed).',
      '3. DO NOT re-enter the home until fire/utility responders clear the air.'
    ],
    contraindicationsAndCautions: [
      'CRITICAL PITFALL: A home finger pulse oximeter reading 99% SpO2 does NOT rule out fatal carbon monoxide poisoning (standard SpO2 sensors mistake carboxyhemoglobin for normal oxygen!).'
    ],
    whenToSeekCare: {
      emergency911: ['ANY symptomatic suspected CO exposure, CO alarm with symptoms, confusion, fainting, chest pain, or pregnancy exposure'],
      emergencyDeptNow: ['All exposed individuals after evacuating to fresh air for co-oximetry testing and 100% oxygen'],
      urgentSameDay: ['Not safe to wait — evacuate and seek emergency evaluation immediately'],
      routinePrimaryCare: ['Follow-up neurocognitive check weeks after moderate/severe CO poisoning']
    },
    clinicalPearls: [
      'Simultaneous "flu without fever" in multiple family members + lethargic pets in winter = Carbon Monoxide until proven otherwise.',
      'Standard pulse oximeters read falsely normal in CO poisoning — never reassure based on SpO2!'
    ],
    references: ['CDC Carbon Monoxide Poisoning Clinical Guidance', 'ACEP Clinical Policy: Carbon Monoxide Poisoning', 'NIH MedlinePlus: Carbon Monoxide Poisoning'],
    relatedIds: ['secondary-thunderclap-headache', 'influenza-covid19', 'acute-coronary-syndrome']
  },
  {
    id: 'serotonin-syndrome-nms',
    title: 'Serotonin Syndrome & Neuroleptic Malignant Syndrome (NMS)',
    category: 'tox_specialty',
    acuityRange: 'Tier 1–2 (Call 911 / Emergency Department Immediately)',
    defaultMaxTier: 1,
    icd10Hint: 'T43.2',
    aliases: ['serotonin syndrome', 'serotonin toxicity', 'neuroleptic malignant syndrome', 'nms', 'drug toxicity fever'],
    summary:
      'Serotonin syndrome is a potentially fatal drug reaction caused by excess serotonin — classically triggered when combining serotonergic drugs (e.g., SSRI/SNRI + linezolid antibiotic, MAOI, tramadol, dextromethorphan cough syrup, triptans, or St. John’s wort). It causes rapid-onset agitation, profuse sweating, fever, racing heart, high BP, and rhythmic involuntary muscle twitching/jerking (clonus) in the ankles/legs. Neuroleptic Malignant Syndrome (NMS) occurs with antipsychotics and presents with high fever, severe "lead-pipe" muscle rigidity, and altered mental status over days.',
    primarySymptoms: ['agitation or confusion after starting/combining medications', 'involuntary rhythmic ankle/leg jerking (clonus) or tremor', 'muscle rigidity', 'fever with profuse sweating and racing heart'],
    associatedSymptoms: ['shivering', 'dilated pupils', 'high blood pressure', 'diarrhea', 'overactive reflexes'],
    redFlags: [
      'ANY combination of SSRI/SNRI + linezolid, MAOI, tramadol, dextromethorphan (DXM), fentanyl, or triptan with agitation, fever, sweating, racing heart, rigidity, or rhythmic ankle/leg twitching -> Tier 1 Call 911 / ED immediately!',
      'Antipsychotic medication (haloperidol, risperidone, olanzapine, quetiapine) + high fever + severe lead-pipe muscle stiffness + confusion -> NMS emergency!',
      'Temperature >= 102–104°F, severe tachycardia, or rigid muscles (rhabdomyolysis / multi-organ failure risk)'
    ],
    historyQuestions: [
      'Medication Audit: List EVERY prescription AND over-the-counter medicine (including cough syrups with DXM, antibiotics like linezolid, pain meds like tramadol, or herbal supplements) started or dose-changed in the last 1–14 days.',
      'Neuromuscular Signs: Are there rhythmic involuntary ankle/leg twitches/jerks, shivering, or stiff rigid muscles?',
      'Vitals & Mental Status: What are the temperature, heart rate, blood pressure, and level of agitation/confusion?'
    ],
    differentialDiagnoses: [
      { articleId: 'sepsis', label: 'Sepsis / Meningitis', distinguishingClue: 'Infection source with fever/confusion, lacking serotonergic drug trigger and ankle clonus.', mustNotMiss: true },
      { articleId: 'heat-stroke-hypothermia', label: 'Exertional / Classic Heat Stroke', distinguishingClue: 'Extreme environmental heat exposure.', mustNotMiss: true },
      { articleId: 'adrenal-thyroid-emergencies', label: 'Thyroid Storm', distinguishingClue: 'History of hyperthyroidism/Graves disease with extreme tachycardia and agitation.', mustNotMiss: true }
    ],
    riskFactors: ['Combining SSRIs/SNRIs with linezolid (an MAOI antibiotic!), tramadol, DXM cough medicine, MAOIs, or MDMA', 'Dose escalations of serotonergic or antipsychotic drugs'],
    diagnosticWorkup: ['Hunter Serotonin Toxicity Criteria clinical evaluation', 'CK (creatine kinase), CMP, ECG, continuous cooling & IV benzodiazepines / cyproheptadine in hospital'],
    selfCareAndManagement: [
      'Call 911 or go immediately to the Emergency Department — bring EVERY prescription bottle and OTC cough/supplement package.',
      'Call Poison Control (1-800-222-1222) while arranging emergency transport if symptoms are mild/uncertain; do NOT give additional doses of suspected triggering OTC meds.'
    ],
    contraindicationsAndCautions: [
      'Antipyretics (acetaminophen/ibuprofen) do NOT effectively lower serotonin-syndrome or NMS hyperthermia because the fever is driven by muscular hyperactivity, not hypothalamic set-point changes — hospital cooling and sedation are required.'
    ],
    whenToSeekCare: {
      emergency911: ['Fever + agitation/confusion + rigidity or rhythmic leg/ankle jerking (clonus), racing heart, or unstable BP'],
      emergencyDeptNow: ['Any suspected serotonin syndrome or NMS — even early tremor/sweating/agitation after combining high-risk drugs can escalate rapidly'],
      urgentSameDay: ['Not appropriate for active autonomic/neuromuscular toxicity — use ED'],
      routinePrimaryCare: ['Medication reconciliation with pharmacist/prescriber BEFORE combining new prescriptions with antidepressants']
    },
    clinicalPearls: [
      'Hunter Criteria hallmark: spontaneous or inducible ankle clonus + agitation/sweating/hyperthermia in a patient on serotonergic agents.',
      'Linezolid is an antibiotic with potent MAOI activity — combining it with an SSRI (sertraline, fluoxetine, etc.) is a classic, dangerous trap!'
    ],
    calculators: ['vitals_check'],
    references: ['Hunter Serotonin Toxicity Criteria (Dunkley et al.)', 'FDA Drug Safety Communications (Linezolid & Serotonergic Drugs)', 'NIH MedlinePlus: Drug Reactions'],
    relatedIds: ['stevens-johnson-syndrome-ten', 'fever-evaluation', 'sepsis']
  },
  {
    id: 'stevens-johnson-syndrome-ten',
    title: 'Stevens-Johnson Syndrome (SJS) & Toxic Epidermal Necrolysis (TEN)',
    category: 'tox_specialty',
    acuityRange: 'Tier 2 (Emergency Department Now; Call 911 if Airway Swelling or Unstable)',
    defaultMaxTier: 2,
    icd10Hint: 'L51.1',
    aliases: ['stevens-johnson syndrome', 'sjs', 'toxic epidermal necrolysis', 'ten', 'blistering drug rash', 'peeling skin rash'],
    summary:
      'Stevens-Johnson Syndrome (SJS) and Toxic Epidermal Necrolysis (TEN) are life-threatening severe cutaneous adverse reactions (usually triggered 1–4 weeks after starting a new medication such as lamotrigine, sulfa antibiotics, allopurinol, carbamazepine, phenytoin, or NSAIDs). They start with flu-like fever and sore burning eyes, followed rapidly by a painful dusky purple-red spreading rash, raw blisters/sores inside the mouth, lips, eyes, or genitals, and fragile skin that peels when rubbed.',
    primarySymptoms: ['painful dusky purple-red spreading rash', 'raw painful sores or blisters in mouth, lips, or eyes', 'blistered skin peeling easily when touched', 'fever after starting a new medication (1–4 weeks ago)'],
    associatedSymptoms: ['burning red eyes / photophobia', 'painful swallowing', 'flu-like body aches 1–3 days before rash'],
    redFlags: [
      'ANY spreading painful rash with mouth/lip/eye/genital sores or blistering/peeling skin -> Tier 2 Emergency Department immediately (NEVER treat as routine allergy with hydrocortisone!)',
      'New high-risk drug (lamotrigine, Bactrim/TMP-SMX, allopurinol, carbamazepine, phenytoin) started 4 days to 4 weeks ago followed by fever + tender rash',
      'Difficulty breathing, throat swelling, or hypotension -> Tier 1 Call 911'
    ],
    historyQuestions: [
      'Mucosal Check: Do you have ANY painful sores, blisters, or crusting inside your mouth, on your lips, in your eyes, or genital area?',
      'Skin Pain & Peeling: Does the rash itself feel tender/painful (not just itchy), or are blisters peeling off easily?',
      'Medication Timeline: What new prescriptions or OTC drugs were started within the last 4–8 weeks?'
    ],
    differentialDiagnoses: [
      { articleId: 'urticaria-angioedema', label: 'Simple Drug Hives / Urticaria', distinguishingClue: 'Itchy migrating pink welts WITHOUT mucosal ulcers, skin pain, blistering, or epidermal peeling.', mustNotMiss: false },
      { articleId: 'contact-dermatitis-eczema', label: 'Contact Dermatitis', distinguishingClue: 'Localized intensely itchy rash at skin contact site without fever or oral/eye mucosal involvement.', mustNotMiss: false },
      { articleId: 'kawasaki-disease-misc', label: 'Kawasaki Disease', distinguishingClue: 'Child < 5 with >= 5d fever, strawberry tongue, and extremity swelling rather than painful peeling bullae.', mustNotMiss: true }
    ],
    riskFactors: ['Recent initiation (1–4 weeks) of lamotrigine, sulfonamides (Bactrim), allopurinol, carbamazepine, phenytoin, nevirapine, or oxicam NSAIDs', 'Mycoplasma pneumoniae infection'],
    diagnosticWorkup: ['Immediate ED dermatology/ophthalmology/burn-unit evaluation', 'Prompt clinician discontinuation of offending drug, fluid/electrolyte & specialized wound/eye care'],
    selfCareAndManagement: [
      'Go IMMEDIATELY to the Emergency Department today — bring a complete list and start dates of every medication taken in the past 8 weeks.',
      'Do NOT pop blisters or apply unapproved OTC creams; protect fragile skin gently.'
    ],
    contraindicationsAndCautions: [
      'Never dismiss a painful drug rash with eye/mouth sores as "normal allergic rash" — early burn-unit/ophthalmology care prevents fatal sepsis and blindness.'
    ],
    whenToSeekCare: {
      emergency911: ['Airway/throat swelling, trouble breathing, dizziness/shock, or extensive rapidly sloughing skin'],
      emergencyDeptNow: ['ANY suspected SJS/TEN: fever + painful dusky rash + mouth/lip/eye sores or blistering/peeling skin (especially after starting a new medication)'],
      urgentSameDay: ['New non-painful, non-blistering drug rash WITHOUT fever or mucosal sores (prompt clinician review — especially if taking lamotrigine!)'],
      routinePrimaryCare: ['Allergy documentation and safe future medication planning after specialist clearance']
    },
    clinicalPearls: [
      'Two bedside red flags separate SJS/TEN from routine drug rashes: (1) Skin PAIN/tenderness (not just itch), and (2) MUCOSAL involvement (mouth, lips, eyes).',
      'FDA carries a Boxed Warning for SJS/TEN on lamotrigine and carbamazepine.'
    ],
    references: ['UK Guidelines for Management of SJS/TEN', 'FDA Lamotrigine & Carbamazepine Boxed Warnings', 'NIH MedlinePlus: Drug Reactions'],
    relatedIds: ['urticaria-angioedema', 'serotonin-syndrome-nms', 'kawasaki-disease-misc']
  },
  {
    id: 'heat-stroke-hypothermia',
    title: 'Heat Stroke, Heat Exhaustion & Hypothermia',
    category: 'tox_specialty',
    acuityRange: 'Tier 1–5 (Call 911 Immediately for Confusion / Temp >= 104°F / Hypothermia Shivering Stops)',
    defaultMaxTier: 1,
    icd10Hint: 'T67.0',
    aliases: ['heat stroke', 'heat exhaustion', 'sunstroke', 'hypothermia', 'freezing', 'hyperthermia'],
    summary:
      'Heat exhaustion causes heavy sweating, weakness, nausea, and dizziness in high heat while mental status remains clear — recoverable with shade, cooling, and electrolyte fluids. The moment confusion, slurred speech, staggering, seizure, or collapse appears (Heat Stroke, core temp often >= 104°F), it is a Tier 1 life-threatening emergency requiring immediate rapid cooling AND 911. Conversely, Hypothermia (core temp <= 95°F / 35°C) progresses from vigorous shivering to slurred speech, clumsiness, stopped shivering, and cardiac arrest.',
    primarySymptoms: ['core temp >= 104°F with confusion or collapse (heat stroke)', 'heavy sweating dizziness and nausea in heat (heat exhaustion)', 'core temp <= 95°F with shivering clumsiness or confusion (hypothermia)'],
    associatedSymptoms: ['hot flushed or clammy skin', 'rapid pulse', 'muscle cramps', 'slurred speech', 'paradoxical drowsiness when shivering stops'],
    redFlags: [
      'Heat exposure + ANY confusion, slurred speech, agitation, fainting, seizure, or temp >= 104°F -> HEAT STROKE: Call 911 AND start aggressive cold-water cooling immediately!',
      'Cold exposure + stopped shivering, slurred speech, confusion, stiff muscles, or temp <= 95°F -> HYPOTHERMIA: Call 911 and handle gently (rough movement can trigger cardiac arrhythmia!)'
    ],
    historyQuestions: [
      'Mental Status FIRST: Is the person 100% alert, oriented, and speaking clearly right now?',
      'Exposure & Vitals: What was the heat/cold exposure duration, are they still sweating/shivering, and is there a measured temperature?',
      'Oral Intake: Can they safely sip cool/warm fluids without vomiting or drowsiness?'
    ],
    differentialDiagnoses: [
      { articleId: 'serotonin-syndrome-nms', label: 'Serotonin Syndrome / NMS', distinguishingClue: 'Severe hyperthermia from medications rather than environmental heat.', mustNotMiss: true },
      { articleId: 'sepsis', label: 'Sepsis (Hyperthermia or Hypothermia)', distinguishingClue: 'Temperature <= 95.5°F or >= 104°F without environmental exposure often signals severe sepsis!', mustNotMiss: true },
      { articleId: 'dehydration-rehydration', label: 'Simple Dehydration', distinguishingClue: 'Fluid loss without extreme core temperature disruption or encephalopathy.', mustNotMiss: false }
    ],
    riskFactors: ['Older adults, infants, outdoor workers/athletes', 'Diuretics, anticholinergics, beta-blockers, alcohol, or stimulants'],
    diagnosticWorkup: ['Core rectal/esophageal temperature, electrolytes, CK, kidney/liver panel, ECG', 'Ice-water immersion cooling (heat stroke) or active core rewarming (hypothermia)'],
    selfCareAndManagement: [
      'Heat Stroke (Tier 1): Call 911 AND cool FIRST — move to shade, remove excess clothing, immerse in cold water or apply continuous cold wet towels/ice packs to neck, armpits, and groin. Do NOT force fluids into a confused person.',
      'Heat Exhaustion (alert, normal mental status): Move to AC/shade, loosen clothes, apply cool wet cloths, sip cool electrolyte water; escalate to ED if not improving within 30–60 min or vomiting.',
      'Hypothermia: Call 911 if moderate/severe; move out of wind/wetness, remove wet clothes gently, wrap in dry blankets focusing on chest/head/neck, and avoid rough jolting.'
    ],
    contraindicationsAndCautions: [
      'NEVER give acetaminophen/ibuprofen for heat stroke (ineffective and risks liver/kidney injury).',
      'In severe hypothermia, avoid massaging limbs or placing directly into hot water (can cause "afterdrop" shock/arrhythmia).'
    ],
    whenToSeekCare: {
      emergency911: ['Heat exposure with ANY confusion/fainting/seizure/temp >= 104°F, OR cold exposure with confusion/stopped shivering/temp <= 95°F'],
      emergencyDeptNow: ['Heat exhaustion with persistent vomiting, tachycardia, or failure to cool/improve within 30–60 minutes, or frostbite with pale/waxy numb tissue'],
      urgentSameDay: ['Mild heat exhaustion or mild cold exposure recovering slowly in older adults or high-risk patients'],
      routinePrimaryCare: ['Mild heat cramps resolved cleanly with shade and electrolytes']
    },
    clinicalPearls: [
      'Exertional heat stroke patients CAN still be sweating heavily — never rule out heat stroke just because skin isn’t dry!',
      'Altered mental status is the clinical dividing line between heat exhaustion and lethal heat stroke.'
    ],
    calculators: ['vitals_check', 'dehydration'],
    references: ['Wilderness Medical Society Heat Illness & Hypothermia Guidelines', 'CDC Extreme Heat & Cold Guidance', 'NIH MedlinePlus: Heat Illness & Hypothermia'],
    relatedIds: ['dehydration-rehydration', 'serotonin-syndrome-nms', 'sepsis']
  },
  {
    id: 'lyme-tick-borne-illness',
    title: 'Lyme Disease (Erythema Migrans) & Tick-Borne Illness',
    category: 'tox_specialty',
    acuityRange: 'Tier 2–3 (Tier 3 Same-Day Clinic for Erythema Migrans; Tier 1/2 for Meningitis, Heart Block, or Severe Illness)',
    defaultMaxTier: 2,
    icd10Hint: 'A69.2',
    aliases: ['lyme disease', 'erythema migrans', 'bullseye rash', 'tick bite', 'rocky mountain spotted fever'],
    summary:
      'Early localized Lyme disease classically appears 3–30 days after a blacklegged (deer) tick bite as an expanding flat red circular rash (>= 2 inches / 5 cm wide, sometimes with central clearing like a bullseye — Erythema Migrans), often with mild fatigue, body aches, or low-grade fever. Early antibiotic treatment is highly curative and does NOT require waiting for blood tests (early Lyme tests are often falsely negative!). Escalate immediately to the ED if stiff neck, facial palsy, dizziness/fainting/slow pulse (Lyme carditis), or petechial palm/sole rash (RMSF) appear.',
    primarySymptoms: ['expanding circular red rash after tick bite (erythema migrans)', 'bullseye target rash', 'mild flu-like fatigue and aches 3–30 days after outdoor/tick exposure'],
    associatedSymptoms: ['low-grade fever', 'joint aches', 'swollen lymph nodes', 'mild headache'],
    redFlags: [
      'Dizziness, fainting, chest pain, palpitations, or very slow pulse (<= 50 bpm) after tick exposure/rash (Lyme carditis / heart block — Tier 1/2!)',
      'Severe headache, stiff neck, confusion, or facial weakness (Lyme meningitis / neuroborreliosis — Tier 2 ED)',
      'High fever + severe headache + spotted/petechial rash on wrists, ankles, palms, or soles after tick bite (Rocky Mountain Spotted Fever — Tier 2 ED emergency!)'
    ],
    historyQuestions: [
      'Rash & Size: Has the red area steadily expanded over several days to > 2 inches (5 cm) across (distinguishing erythema migrans from a small 24-hour local bite reaction)?',
      'Disseminated Screen: Have you had ANY stiff neck, severe headache, facial droop, dizziness/fainting, chest pain, or slow/racing heartbeat?',
      'Tick Timing & Geography: Where were you hiking/outdoors, and roughly how long was the tick attached?'
    ],
    differentialDiagnoses: [
      { articleId: 'cellulitis-skin-abscess', label: 'Bacterial Cellulitis', distinguishingClue: 'Rapidly spreading hot, very tender, swollen redness over 24–48h rather than painless/mildly warm slowly expanding ring.', mustNotMiss: false },
      { articleId: 'contact-dermatitis-eczema', label: 'Local Tick-Bite Irritation / Ringworm', distinguishingClue: 'Small (< 2 inch) itchy bump appearing within 24–48h of bite that fades quickly; ringworm has scaly raised itchy border.', mustNotMiss: false },
      { articleId: 'bells-palsy-vs-stroke', label: 'Lyme Facial Palsy', distinguishingClue: 'Unilateral or bilateral facial paralysis weeks after tick exposure.', mustNotMiss: true }
    ],
    riskFactors: ['Wooded/grassy trails in Northeast, Mid-Atlantic, Upper Midwest, or Northern California/Europe', 'Tick attached >= 36 hours'],
    diagnosticWorkup: ['Clinical diagnosis for classic Erythema Migrans (do NOT delay treatment waiting for serology!)', 'Two-tier Lyme serology only for later/disseminated stages; ECG if cardiac symptoms'],
    selfCareAndManagement: [
      'Remove an attached tick promptly using fine-tipped tweezers grasped close to the skin, pulling straight upward steadily; wash with soap/water and note the date.',
      'Photograph any expanding rash next to a coin/ruler and seek prompt clinic/urgent care evaluation (Tier 3) for timely prescription antibiotics — hydrocortisone cream will NOT cure Lyme disease!'
    ],
    contraindicationsAndCautions: [
      'Never burn a tick or coat it with petroleum jelly/nail polish (can cause tick regurgitation).',
      'Never assume a negative blood test in the first 2–3 weeks rules out early Lyme when a classic expanding Erythema Migrans rash is present.'
    ],
    whenToSeekCare: {
      emergency911: ['Fainting, chest pain, severe shortness of breath, or stroke-like deficits'],
      emergencyDeptNow: ['Tick exposure/rash with stiff neck, severe headache, dizziness/slow pulse (carditis), facial palsy, or high fever + spotted wrist/ankle rash (RMSF)'],
      urgentSameDay: ['Expanding circular/bullseye rash >= 2 inches after tick exposure without systemic red flags (Tier 3 prompt antibiotic start), OR high-risk engorged deer tick removed <= 72h ago (prophylaxis discussion)'],
      routinePrimaryCare: ['Small non-expanding itchy bite mark < 2 inches within 24–48 hours of bite, or persistent joint swelling weeks later']
    },
    clinicalPearls: [
      'Classic Erythema Migrans is diagnosed clinically — early antibody tests take 2–4 weeks to turn positive.',
      'Only ~20–30% of Erythema Migrans rashes have a textbook bullseye ring; many are uniformly expanding red ovals.'
    ],
    references: ['IDSA/AAN/ACR Lyme Disease Guidelines', 'CDC Tickborne Diseases Reference Manual', 'NIH MedlinePlus: Lyme Disease'],
    relatedIds: ['cellulitis-skin-abscess', 'bells-palsy-vs-stroke', 'bacterial-meningitis']
  },
  {
    id: 'acute-gout-vs-septic-arthritis',
    title: 'Acute Gout vs. Septic Arthritis (Hot Swollen Joint)',
    category: 'tox_specialty',
    acuityRange: 'Tier 2 (ED Now for Suspected Septic Arthritis) vs. Tier 3 (Same-Day Clinic for Classic Known Gout)',
    defaultMaxTier: 2,
    icd10Hint: 'M10.9',
    aliases: ['gout', 'podagra', 'septic arthritis', 'infected joint', 'hot swollen joint', 'pseudogout'],
    summary:
      'A single acutely hot, red, exquisitely painful swollen joint (monoarthritis) has two key competing causes: crystal arthritis like Gout (classically waking up with intense big-toe base pain "podagra" that peaks in 12–24 hours -> Tier 3 same-day clinic) vs. Septic Arthritis (bacterial joint infection, especially in a knee/hip/prosthetic joint or paired with fever/chills -> Tier 2 Emergency Department immediately to prevent rapid permanent cartilage destruction and sepsis).',
    primarySymptoms: ['single acutely hot red swollen painful joint', 'exquisite big toe base pain (podagra)', 'inability to move joint or bear weight'],
    associatedSymptoms: ['fever or chills (major septic arthritis flag!)', 'recent alcohol/red meat/dehydration/diuretic trigger', 'recent skin cut or prosthetic joint'],
    redFlags: [
      'Hot swollen single joint (especially knee, hip, shoulder, or artificial joint!) WITH fever, shaking chills, or systemic illness -> Tier 2 ED Now for urgent joint fluid tap (arthrocentesis)!',
      'First-ever acutely swollen knee/hip/ankle unable to bear weight or bend even slightly without severe pain -> ED to rule out septic arthritis',
      'Hot swollen joint in an immunocompromised patient, IV drug user, or person with a nearby skin wound/cellulitis'
    ],
    historyQuestions: [
      'Fever & Joint Type: Which exact joint is swollen (big toe vs. knee/hip/artificial joint), and do you have any fever or chills?',
      'History: Have you ever been diagnosed with gout before, and does this feel identical to past flares?',
      'Range of Motion: Can you bend the joint slightly or bear any weight, or is even the tiniest movement excruciating?'
    ],
    differentialDiagnoses: [
      { articleId: 'cellulitis-skin-abscess', label: 'Overlying Cellulitis / Bursitis', distinguishingClue: 'Skin redness/warmth with preserved painless gentle joint range of motion.', mustNotMiss: false },
      { articleId: 'deep-vein-thrombosis', label: 'Deep Vein Thrombosis (DVT)', distinguishingClue: 'Diffuse calf/leg swelling rather than isolated hot intra-articular joint effusion.', mustNotMiss: true },
      { articleId: 'lyme-tick-borne-illness', label: 'Lyme Arthritis', distinguishingClue: 'Large swollen knee (often less acutely fiery/painful than bacterial septic joint) weeks-months after tick exposure.', mustNotMiss: false }
    ],
    riskFactors: ['Prosthetic joint, diabetes, immunocompromise, skin infection (septic arthritis)', 'High uric acid, kidney disease, diuretics, alcohol/purine-rich meals (gout)'],
    diagnosticWorkup: ['Joint fluid aspiration (arthrocentesis: Gram stain, culture, WBC count, crystal microscopy) — the ONLY definitive way to distinguish septic arthritis from gout!'],
    selfCareAndManagement: [
      'For a classic recurrent big-toe gout flare with NO fever and NO systemic illness: rest, elevate, apply ice packs, hydrate well, and seek same-day clinic care (Tier 3) for targeted anti-inflammatory therapy.',
      'For ANY febrile hot swollen joint, prosthetic joint pain, or first-time severe knee/hip swelling: go to the Emergency Department today (Tier 2).'
    ],
    contraindicationsAndCautions: [
      'Never start NSAIDs for gout without checking kidney disease, blood thinners, stomach ulcers, or heart failure (see [[kb:otc-analgesics-safety]]).',
      'Having a history of gout does NOT prevent bacterial septic arthritis — both can even coexist!'
    ],
    whenToSeekCare: {
      emergency911: ['Hot swollen joint with confusion, hypotension, or severe sepsis signs'],
      emergencyDeptNow: ['Hot swollen joint WITH fever/chills, ANY prosthetic joint swelling/pain, or acute severe knee/hip monoarthritis unable to bend/bear weight'],
      urgentSameDay: ['Classic afebrile big-toe gout flare (especially in known gout patient) for prompt anti-inflammatory prescription'],
      routinePrimaryCare: ['Long-term uric acid-lowering management after an acute gout flare resolves']
    },
    clinicalPearls: [
      'Clinical rule: "A single hot, swollen joint is septic arthritis until proven otherwise" — especially in knees, hips, prosthetic joints, or when fever is present.',
      'A normal serum uric acid level during an acute flare does NOT rule out gout.'
    ],
    references: ['ACR Guideline for the Management of Gout', 'IDSA Prosthetic Joint & Septic Arthritis Guidelines', 'NIH MedlinePlus: Gout'],
    relatedIds: ['cellulitis-skin-abscess', 'sepsis', 'otc-analgesics-safety']
  },
  {
    id: 'acute-pancreatitis',
    title: 'Acute Pancreatitis',
    category: 'tox_specialty',
    acuityRange: 'Tier 2 (Emergency Department Now; Call 911 if Shock, Confusion, or Severe Distress)',
    defaultMaxTier: 2,
    icd10Hint: 'K85',
    aliases: ['pancreatitis', 'acute pancreatitis', 'epigastric pain radiating to back', 'pancreas pain'],
    summary:
      'Acute pancreatitis is sudden inflammation of the pancreas — most often triggered by gallstones or heavy alcohol use (and occasionally high triglycerides or medications). It classically causes severe, constant deep upper-middle abdominal (epigastric) pain that bores straight through to the mid-back, paired with persistent nausea and vomiting, and requires immediate Emergency Department IV fluid resuscitation and lab/imaging evaluation.',
    primarySymptoms: ['severe steady upper-middle abdominal pain', 'pain boring straight through to mid-back', 'persistent nausea and vomiting'],
    associatedSymptoms: ['pain slightly eased by leaning forward', 'abdominal tenderness and bloating', 'rapid heartbeat', 'fever or jaundice (gallstone pancreatitis)'],
    redFlags: [
      'Severe constant upper-belly-to-back pain with persistent vomiting -> Tier 2 ED Now for lipase, IV fluids, and gallstone check!',
      'Dizziness/hypotension (SBP <= 90), confusion, shortness of breath, or yellowing skin/eyes + high fever (ascending cholangitis / necrotizing pancreatitis — Tier 1!)',
      'Abrupt instantaneous 10/10 ripping chest/back pain (exclude aortic dissection / perforated ulcer — Tier 1!)'
    ],
    historyQuestions: [
      'Location & Radiation: Is the pain deep in the upper center of your stomach boring straight through to your back, and does leaning forward slightly ease it?',
      'Oral Intake & Triggers: Are you able to keep any liquids down, and do you have a history of gallstones, recent heavy alcohol use, or very high triglycerides?',
      'Systemic Signs: Are you having fever, yellowing eyes/skin, dizziness, or shortness of breath?'
    ],
    differentialDiagnoses: [
      { articleId: 'cholecystitis-biliary-colic', label: 'Acute Cholecystitis / Gallstones', distinguishingClue: 'Right upper quadrant pain + Murphy sign; gallstones also trigger pancreatitis.', mustNotMiss: true },
      { articleId: 'thoracic-aortic-dissection', label: 'Aortic Dissection / Ruptured AAA', distinguishingClue: 'Instantaneous ripping pain or hypotension -> Tier 1 911.', mustNotMiss: true },
      { articleId: 'gerd-peptic-ulcer', label: 'Perforated Peptic Ulcer / Severe GERD', distinguishingClue: 'Sudden board-like abdominal rigidity (perforation = Tier 1/2) vs. mild post-meal heartburn.', mustNotMiss: true }
    ],
    riskFactors: ['Gallstones (#1 cause)', 'Heavy alcohol use (#2 cause)', 'Triglycerides > 1000 mg/dL', 'Certain medications (e.g., valproate, azathioprine, GLP-1 warning)'],
    diagnosticWorkup: ['Serum lipase (>= 3x upper limit of normal), liver enzymes, triglycerides, CBC, renal panel', 'Right upper quadrant ultrasound (for gallstones)', 'Early IV crystalloid fluids & pain/nausea control in hospital'],
    selfCareAndManagement: [
      'Go promptly to the Emergency Department (Tier 2) — stop eating and drinking while heading in, as food stimulates painful pancreatic enzymes and vomiting.',
      'Do NOT try to manage severe constant epigastric-to-back vomiting at home.'
    ],
    contraindicationsAndCautions: [
      'Avoid alcohol completely and avoid NSAIDs if dehydrated or ulcer perforation has not been excluded.'
    ],
    whenToSeekCare: {
      emergency911: ['Severe epigastric/back pain with fainting, hypotension, confusion, shortness of breath, or board-like rigid belly'],
      emergencyDeptNow: ['Severe persistent upper-abdominal pain radiating to the back with nausea/vomiting, fever, or jaundice'],
      urgentSameDay: ['Not appropriate for suspected acute pancreatitis — requires ED lipase & IV fluids'],
      routinePrimaryCare: ['Triglyceride, alcohol, or gallstone follow-up ONLY after hospital recovery']
    },
    clinicalPearls: [
      'Leaning forward in a seated position often slightly relieves pancreatic pain (unlike lying flat, which worsens it).',
      'Always evaluate for gallstones + cholangitis (fever + jaundice + RUQ/epigastric pain = Charcot triad emergency).'
    ],
    calculators: ['vitals_check', 'qsofa'],
    references: ['ACG Clinical Guideline: Management of Acute Pancreatitis', 'NIH MedlinePlus: Pancreatitis'],
    relatedIds: ['cholecystitis-biliary-colic', 'gerd-peptic-ulcer', 'thoracic-aortic-dissection']
  },
  {
    id: 'adrenal-thyroid-emergencies',
    title: 'Thyroid Storm, Adrenal Crisis & Severe Electrolyte Red Flags',
    category: 'tox_specialty',
    acuityRange: 'Tier 1–2 (Call 911 / Emergency Department Immediately)',
    defaultMaxTier: 1,
    icd10Hint: 'E05.5',
    aliases: ['thyroid storm', 'adrenal crisis', 'addisonian crisis', 'severe hyperkalemia', 'severe hyponatremia', 'critical potassium'],
    summary:
      'Endocrine and electrolyte emergencies can escalate from vague fatigue or palpitations to fatal arrhythmia or shock within hours. Thyroid Storm causes extreme tachycardia (HR > 130–140), high fever, agitation/delirium, and diarrhea in hyperthyroidism. Adrenal Crisis strikes patients with adrenal insufficiency (or abrupt steroid withdrawal) during illness/stress with profound weakness, vomiting, abdominal pain, and dangerously low BP (SBP <= 90). Critical lab electrolytes (Potassium >= 6.0 or <= 2.5 mEq/L, Sodium <= 120 mEq/L) require immediate Emergency Department ECG and IV stabilization.',
    primarySymptoms: ['extreme rapid heart rate with high fever and agitation (thyroid storm)', 'profound weakness vomiting and low blood pressure on steroids/Addison disease (adrenal crisis)', 'critical potassium or sodium lab result with muscle weakness or palpitations'],
    associatedSymptoms: ['confusion or delirium', 'profuse sweating', 'diarrhea', 'fainting/orthostatic collapse', 'palpitations or chest flutter'],
    redFlags: [
      'Known hyperthyroidism + HR >= 130–140 bpm + fever + agitation/confusion or heart failure symptoms (Thyroid Storm — Tier 1 Call 911!)',
      'Known Addison’s / adrenal insufficiency (or chronic steroid user!) with vomiting, severe belly pain, dizziness, or SBP <= 90 mmHg (Adrenal Crisis — use emergency injectable hydrocortisone if prescribed and Call 911!)',
      'Lab report showing CRITICAL Potassium (>= 6.0 or <= 2.5 mEq/L) or Sodium (<= 120 mEq/L), especially with weakness, palpitations, or confusion -> Immediate ED ECG & treatment!'
    ],
    historyQuestions: [
      'Endocrine History: Do you have a thyroid condition, Addison’s/adrenal insufficiency, kidney disease, or take chronic steroids (prednisone/hydrocortisone) that were recently missed?',
      'Vitals & Neuro: What are your current blood pressure, heart rate, temperature, and are you feeling dizzy, confused, or having palpitations?',
      'Lab Values: If reviewing a lab report, what are the exact Potassium, Sodium, Calcium, or TSH values and flags?'
    ],
    differentialDiagnoses: [
      { articleId: 'serotonin-syndrome-nms', label: 'Serotonin Syndrome', distinguishingClue: 'Recent serotonergic drug combo with ankle clonus/rigidity.', mustNotMiss: true },
      { articleId: 'sepsis', label: 'Septic Shock', distinguishingClue: 'Infection can both mimic AND trigger thyroid storm or adrenal crisis!', mustNotMiss: true },
      { articleId: 'diabetic-emergencies', label: 'Diabetic Ketoacidosis (DKA)', distinguishingClue: 'High blood sugar, fruity breath, vomiting, rapid deep breathing.', mustNotMiss: true }
    ],
    riskFactors: ['Untreated hyperthyroidism or stopped antithyroid meds', 'Adrenal insufficiency or abrupt cessation of chronic prednisone + acute infection/vomiting', 'Chronic kidney disease + ACEi/ARB/spironolactone/Bactrim (hyperkalemia)'],
    diagnosticWorkup: ['Immediate 12-lead ECG (peaked T waves in hyperkalemia!), stat BMP/electrolytes, TSH/free T4, cortisol', 'IV hydrocortisone + saline (adrenal crisis), beta-blocker/PTU/iodine (thyroid storm), IV calcium/insulin-dextrose (critical hyperkalemia)'],
    selfCareAndManagement: [
      'Call 911 immediately for collapse, confusion, chest pain, SBP <= 90, or HR >= 140 with fever/agitation.',
      'If you have adrenal insufficiency and carry an emergency Solu-Cortef (hydrocortisone) injection kit, administer it per your endocrinologist’s emergency action plan and call 911.'
    ],
    contraindicationsAndCautions: [
      'NEVER wait for a routine weekday call-back if a patient portal posts a CRITICAL potassium (>= 6.0 mEq/L) or sodium (<= 120 mEq/L) — go immediately to the ED for an ECG.'
    ],
    whenToSeekCare: {
      emergency911: ['Thyroid storm signs, adrenal crisis with dizziness/SBP <= 90/vomiting, or critical electrolyte lab with palpitations/confusion/weakness'],
      emergencyDeptNow: ['Any CRITICAL lab flag (K+ >= 6.0 or <= 2.5, Na+ <= 120), or Addison’s patient unable to keep oral stress-dose steroids down'],
      urgentSameDay: ['Moderately abnormal outpatient labs (e.g., K+ 5.4–5.9 without symptoms) — contact ordering clinician same day for repeat/guidance'],
      routinePrimaryCare: ['Mild stable hypothyroidism/hyperthyroidism or mild electrolyte monitoring']
    },
    clinicalPearls: [
      'Patients with adrenal insufficiency who are vomiting CANNOT absorb oral hydrocortisone — they need injectable/IV steroids in the ED immediately.',
      'An ECG is the fastest bedside test to assess immediate cardiac danger from severe hyperkalemia.'
    ],
    calculators: ['vitals_check', 'qsofa'],
    references: ['Endocrine Society Primary Adrenal Insufficiency Guideline', 'ATA Hyperthyroidism & Thyroid Storm Guidelines', 'NIH MedlinePlus: Thyroid Diseases & Addison Disease'],
    relatedIds: ['diabetic-emergencies', 'sepsis', 'palpitations-afib']
  }
];
