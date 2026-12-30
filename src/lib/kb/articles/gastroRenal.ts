import type { MedicalArticle } from '../../types/medical';

export const gastroRenalArticles: MedicalArticle[] = [
  {
    id: 'acute-gastroenteritis',
    title: 'Acute Gastroenteritis (Viral & Foodborne GI Illness)',
    category: 'gastro_renal',
    acuityRange: 'Tier 2–5 (Hydration-Dependent)',
    defaultMaxTier: 5,
    icd10Hint: 'A09 / K52.9',
    aliases: ['stomach flu', 'stomach bug', 'food poisoning', 'norovirus', 'vomiting and diarrhea'],
    summary:
      'Acute gastroenteritis is inflammation of the stomach and intestines causing watery diarrhea, nausea, vomiting, and cramping — most often viral (norovirus, rotavirus) or bacterial/toxin foodborne illness. Most healthy people recover in 1–3 days; preventing dehydration and recognizing surgical or invasive red flags are the central triage priorities.',
    primarySymptoms: ['diarrhea', 'vomiting', 'nausea', 'abdominal cramps'],
    associatedSymptoms: ['low-grade fever', 'body aches', 'fatigue', 'decreased appetite'],
    redFlags: [
      'Bloody diarrhea, black tarry stools, or vomiting blood / dark green bile',
      'Signs of moderate-to-severe dehydration: no urination > 8–12 hours, dizziness on standing, confusion, sunken eyes, or crying without tears in children',
      'Severe constant or localized right-lower or right-upper abdominal pain (rule out appendicitis/cholecystitis)',
      'High fever (> 102°F), inability to keep small sips down > 24 hours (or > 8–12 hours in young children), or severe illness in infants, elderly, or immunocompromised'
    ],
    historyQuestions: [
      'Hydration Check: Are you able to keep down small sips of liquid, and when did you last urinate (and what color was it)?',
      'Red-Flag Screen: Is there any blood in the stool or vomit, high fever (> 102°F), or severe constant localized abdominal pain?',
      'Context & Comorbidities: Any recent travel, suspect food, antibiotic use in the past 2 months (C. diff risk), pregnancy, or diabetes?'
    ],
    differentialDiagnoses: [
      { articleId: 'acute-appendicitis', label: 'Acute Appendicitis', distinguishingClue: 'Pain localizing to right lower quadrant with worsening movement tenderness; diarrhea is usually mild or absent.', mustNotMiss: true },
      { articleId: 'diabetic-emergencies', label: 'Diabetic Ketoacidosis (DKA)', distinguishingClue: 'Vomiting and abdominal pain in a person with diabetes — check blood sugar and ketones.', mustNotMiss: true },
      { articleId: 'acute-abdomen-ectopic', label: 'Acute Abdomen / Ectopic Pregnancy', distinguishingClue: 'Severe pain, rigid abdomen, fainting, or possible pregnancy.', mustNotMiss: true },
      { articleId: 'dehydration-rehydration', label: 'Dehydration', distinguishingClue: 'Primary complication requiring structured oral rehydration or IV fluids.', mustNotMiss: false }
    ],
    riskFactors: ['Contaminated food/water or sick contacts', 'Infants, older adults, pregnancy, immunosuppression', 'Recent antibiotics (C. difficile colitis)', 'Diabetes or chronic kidney disease'],
    diagnosticWorkup: ['Usually clinical in mild short-lived cases', 'Stool testing / electrolytes only if bloody, febrile, prolonged (> 7 days), recent antibiotics, or severe dehydration'],
    selfCareAndManagement: [
      'Prioritize Oral Rehydration Solution (ORS — e.g., Pedialyte or WHO-formula electrolyte packets): take tiny frequent sips (1 teaspoon to 1 tablespoon every 5 minutes) after vomiting.',
      'Advance gradually to bland, easily digested foods as appetite returns; wash hands thoroughly with soap and water (hand sanitizer alone is less effective against norovirus).'
    ],
    contraindicationsAndCautions: [
      'Do NOT take anti-diarrheal medications (loperamide / Imodium) if you have bloody stools or high fever (can worsen invasive bacterial infections).',
      'Avoid NSAIDs (ibuprofen/naproxen) when dehydrated (risk of acute kidney injury) or with stomach irritation.'
    ],
    whenToSeekCare: {
      emergency911: ['Unresponsive, fainting, vomiting large amounts of blood, or rigid severe abdominal pain'],
      emergencyDeptNow: ['Severe dehydration (no urine, confusion, dry mouth, rapid pulse), persistent inability to hold liquids down, bloody vomit, or diabetic with vomiting'],
      urgentSameDay: ['Bloody diarrhea, fever > 101.5–102°F, moderate dehydration, or symptoms worsening past 48–72 hours'],
      routinePrimaryCare: ['Mild watery diarrhea persisting > 5–7 days without red flags']
    },
    clinicalPearls: [
      'Small frequent sips of oral rehydration solution (every 3–5 minutes) are vastly better tolerated than drinking a full glass at once.',
      'In patients with diabetes, vomiting requires checking blood glucose and ketones early to catch DKA.'
    ],
    calculators: ['dehydration', 'vitals_check'],
    references: ['IDSA Infectious Diarrhea Guidelines', 'CDC Norovirus & Oral Rehydration Guidance', 'NIH MedlinePlus: Gastroenteritis'],
    relatedIds: ['dehydration-rehydration', 'acute-appendicitis', 'diabetic-emergencies', 'acute-abdomen-ectopic', 'constipation-bowel-obstruction']
  },
  {
    id: 'gerd-peptic-ulcer',
    title: 'GERD, Acid Reflux & Peptic Ulcer Disease',
    category: 'gastro_renal',
    acuityRange: 'Tier 1–5 (Rule Out Cardiac / Bleed)',
    defaultMaxTier: 4,
    icd10Hint: 'K21 / K27',
    aliases: ['acid reflux', 'heartburn', 'indigestion', 'gastritis', 'stomach ulcer', 'dyspepsia'],
    summary:
      'Gastroesophageal reflux disease (GERD) and peptic ulcer disease (PUD) cause burning substernal chest discomfort or gnawing upper abdominal pain, often linked to meals, lying flat, or NSAID use. The critical triage rule is NEVER to assume new substernal chest burning in at-risk adults is simple reflux without screening for cardiac ischemia, and always screen for GI bleeding or perforation.',
    primarySymptoms: ['heartburn', 'burning upper abdominal pain', 'acid regurgitation', 'indigestion'],
    associatedSymptoms: ['bloating', 'nausea', 'belching', 'chronic cough', 'hoarseness'],
    redFlags: [
      'Chest pressure/burning radiating to jaw/arm/back, or accompanied by shortness of breath, sweating, or exertional onset (Call 911 — possible ACS)',
      'Vomiting blood (bright red or "coffee-ground" material) or passing black, tarry stools (melena)',
      'Sudden severe excruciating upper abdominal pain with rigid belly (possible perforated ulcer)',
      'Difficulty swallowing (dysphagia), food sticking, unintentional weight loss, or persistent vomiting'
    ],
    historyQuestions: [
      'Cardiac Screen FIRST: Does the discomfort worsen with walking/exertion, feel like pressure/squeezing, or come with sweating or shortness of breath?',
      'GI Bleeding & Alarm Signs: Any black tarry stools, vomiting blood/dark flecks, trouble swallowing, or unintended weight loss?',
      'NSAID & Meal Pattern: Do you regularly take ibuprofen, naproxen, aspirin, or blood thinners, and does it flare after large/spicy meals or lying flat?'
    ],
    differentialDiagnoses: [
      { articleId: 'acute-coronary-syndrome', label: 'Acute Coronary Syndrome', distinguishingClue: 'Inferior MI frequently mimics "bad heartburn" — always screen cardiac red flags first.', mustNotMiss: true },
      { articleId: 'cholecystitis-biliary-colic', label: 'Biliary Colic / Cholecystitis', distinguishingClue: 'Right upper quadrant or epigastric pain radiating to right back/shoulder, especially after fatty meals.', mustNotMiss: true },
      { articleId: 'acute-abdomen-ectopic', label: 'Perforated Ulcer / Acute Abdomen', distinguishingClue: 'Sudden severe diffuse rigid abdominal pain.', mustNotMiss: true },
      { articleId: 'anemia-persistent-fatigue', label: 'Occult GI Blood Loss / Anemia', distinguishingClue: 'Chronic slow ulcer bleeding causing progressive fatigue or shortness of breath.', mustNotMiss: false }
    ],
    riskFactors: ['Regular NSAID or aspirin use', 'H. pylori infection', 'Smoking and heavy alcohol', 'Obesity or pregnancy', 'Large late-night meals'],
    diagnosticWorkup: ['Clinical evaluation; H. pylori breath/stool test for dyspepsia', 'Upper endoscopy (EGD) if alarm symptoms, age >= 60 with new dyspepsia, or refractory GERD', 'ECG/troponin if any chest pain ambiguity'],
    selfCareAndManagement: [
      'For classic mild post-meal heartburn with NO cardiac or bleeding red flags: eat smaller meals, stay upright 2–3 hours after eating, elevate the head of the bed 6 inches, and limit trigger foods (caffeine, alcohol, spicy/fatty foods).',
      'Short-term OTC antacids or H2 blockers (famotidine) can ease mild episodic heartburn if medically safe for you; discuss frequent use (> 2 weeks) with a clinician.'
    ],
    contraindicationsAndCautions: [
      'Never use relief from antacids ("GI cocktail effect") to rule out a heart attack.',
      'Avoid NSAIDs (ibuprofen, naproxen, aspirin) if you suspect gastritis or a stomach ulcer.'
    ],
    whenToSeekCare: {
      emergency911: ['Chest burning/pressure with sweating, shortness of breath, radiation to jaw/arm, or vomiting blood / fainting'],
      emergencyDeptNow: ['Black tarry stools, coffee-ground emesis, sudden severe rigid belly pain, or food completely stuck in throat'],
      urgentSameDay: ['Severe persistent upper abdominal pain not responding to basic measures, or persistent vomiting'],
      routinePrimaryCare: ['Heartburn > 2 times/week, dysphagia, new dyspepsia at age >= 60, or need for ongoing acid suppression']
    },
    clinicalPearls: [
      'Up to 15–20% of patients having an acute myocardial infarction initially attribute their symptoms to "indigestion" or "acid reflux."',
      'Always ask about hidden NSAID use (OTC pain relievers, combination cold meds, aspirin).'
    ],
    calculators: ['vitals_check'],
    references: ['ACG Clinical Guidelines for GERD & Dyspepsia', 'NIH MedlinePlus: GERD & Peptic Ulcer'],
    relatedIds: ['acute-coronary-syndrome', 'cholecystitis-biliary-colic', 'acute-abdomen-ectopic', 'otc-analgesics-safety', 'anemia-persistent-fatigue']
  },
  {
    id: 'acute-appendicitis',
    title: 'Acute Appendicitis',
    category: 'gastro_renal',
    acuityRange: 'Tier 2 (Emergency Dept Now)',
    defaultMaxTier: 2,
    icd10Hint: 'K35',
    aliases: ['appendicitis', 'appendix pain', 'right lower belly pain', 'RLQ pain'],
    summary:
      'Appendicitis is acute inflammation of the appendix, classically beginning as vague pain around the belly button that migrates over 12–24 hours to sharp, worsening pain in the right lower quadrant (RLQ), often with loss of appetite, nausea, and low-grade fever. Timely ED evaluation prevents perforation and peritonitis.',
    primarySymptoms: ['right lower abdominal pain', 'periumbilical pain migrating right', 'loss of appetite', 'nausea', 'pain worse with movement or coughing'],
    associatedSymptoms: ['low-grade fever', 'vomiting', 'pain going over speed bumps', 'mild diarrhea or constipation'],
    redFlags: [
      'Progressive right lower abdominal pain worsening over hours, especially hurting sharply when walking, jumping, coughing, or riding over bumps',
      'Sudden spike in fever (> 101.5°F) with rigid, diffusely tender belly (concern for perforated appendix)',
      'Right lower abdominal/pelvic pain in anyone who could be pregnant (must rule out ectopic pregnancy or ovarian torsion)',
      'Severe pain with fainting, rapid heart rate, or persistent vomiting'
    ],
    historyQuestions: [
      'Migration & Movement: Did the pain start near your belly button and move to the lower right side? Does coughing, walking, or gently tapping your right lower belly sharply worsen it?',
      'Appetite & Fever: Have you lost your appetite completely, vomited, or developed a fever?',
      'Pregnancy / Pelvic Check: If applicable, is there any chance of pregnancy or sudden one-sided pelvic pain (ovarian torsion/cyst)?'
    ],
    differentialDiagnoses: [
      { articleId: 'acute-abdomen-ectopic', label: 'Ectopic Pregnancy / Ovarian Torsion', distinguishingClue: 'Essential rule-out in all patients of childbearing potential with RLQ/pelvic pain.', mustNotMiss: true },
      { articleId: 'acute-gastroenteritis', label: 'Acute Gastroenteritis', distinguishingClue: 'Profuse watery diarrhea and cramping without sharp localized RLQ rebound/guarding.', mustNotMiss: false },
      { articleId: 'kidney-stones', label: 'Right Ureteral Kidney Stone', distinguishingClue: 'Colicky flank-to-groin waves with restlessness and microscopic/visible blood in urine.', mustNotMiss: false },
      { articleId: 'uti-pyelonephritis', label: 'UTI / Pyelonephritis', distinguishingClue: 'Burning urination, frequency, or right flank tenderness.', mustNotMiss: false }
    ],
    riskFactors: ['Peak incidence ages 10–30 (can occur at any age)', 'Older adults and pregnant patients often have atypical/delayed presentations'],
    diagnosticWorkup: ['Physical exam + CBC + urine pregnancy test (if applicable) + urinalysis', 'Abdominal/pelvic CT or graded-compression ultrasound (preferred first in children and pregnancy)'],
    selfCareAndManagement: [
      'Suspected appendicitis requires same-day Emergency Department evaluation — do NOT wait overnight hoping it will pass.',
      'Do NOT eat, drink, or take laxatives/enemas while heading to the ED (keeps stomach empty if surgery is needed and avoids rupture risk).'
    ],
    contraindicationsAndCautions: [
      'Never use heating pads, laxatives, or enemas on suspected appendicitis.',
      'Temporary brief drop in pain followed by severe diffuse pain and high fever can signal appendix perforation.'
    ],
    whenToSeekCare: {
      emergency911: ['Severe diffuse rigid belly, fainting, high fever with confusion, or extreme distress'],
      emergencyDeptNow: ['Any suspected appendicitis — progressive RLQ pain, pain worse with movement/bumps, fever + RLQ tenderness'],
      urgentSameDay: ['Not recommended if appendicitis is suspected (ED has CT/ultrasound and surgical team)'],
      routinePrimaryCare: ['Only for mild non-progressive chronic lower abdominal discomfort already cleared of acute causes']
    },
    clinicalPearls: [
      'Pain aggravated by hitting speed bumps on the drive to the hospital ("bump sign") correlates strongly with peritoneal irritation.',
      'In pregnancy, the enlarging uterus pushes the appendix upward, so pain may present higher on the right side.'
    ],
    calculators: ['vitals_check', 'qsofa'],
    references: ['WSES Jerusalem Guidelines for Acute Appendicitis', 'ACEP Clinical Policy on Appendicitis', 'NIH MedlinePlus: Appendicitis'],
    relatedIds: ['acute-abdomen-ectopic', 'acute-gastroenteritis', 'kidney-stones', 'uti-pyelonephritis', 'constipation-bowel-obstruction']
  },
  {
    id: 'cholecystitis-biliary-colic',
    title: 'Gallstones, Biliary Colic & Acute Cholecystitis',
    category: 'gastro_renal',
    acuityRange: 'Tier 2–4 (ER if Febrile/Persistent)',
    defaultMaxTier: 2,
    icd10Hint: 'K80 / K81',
    aliases: ['gallbladder attack', 'gallstones', 'biliary colic', 'RUQ pain', 'right upper belly pain'],
    summary:
      'Gallstone pain (biliary colic) presents as steady, severe right upper quadrant (RUQ) or upper central abdominal pain — often starting 1–2 hours after a fatty meal and radiating to the right shoulder blade. If pain persists > 4–6 hours or is joined by fever, chills, or yellowing skin/eyes (jaundice), acute cholecystitis or ascending cholangitis requires emergency care.',
    primarySymptoms: ['right upper abdominal pain', 'epigastric pain', 'pain after fatty meals', 'nausea', 'pain radiating to right shoulder blade'],
    associatedSymptoms: ['vomiting', 'fever', 'chills', 'yellow eyes or skin (jaundice)', 'dark urine or pale stools'],
    redFlags: [
      'RUQ pain PLUS fever, shaking chills, or yellowing of eyes/skin (jaundice) — emergency concern for acute cholecystitis or ascending cholangitis',
      'Severe continuous RUQ/epigastric pain lasting > 4–6 hours or pain with deep inhalation',
      'RUQ pain in pregnancy (>= 20 weeks) or postpartum — MUST rule out preeclampsia/HELLP syndrome',
      'Severe pain radiating straight through to the mid-back with relentless vomiting (possible acute pancreatitis)'
    ],
    historyQuestions: [
      'Fever & Jaundice Check: Do you have a fever, chills, yellowing of your eyes/skin, dark tea-colored urine, or pale clay-colored stools?',
      'Duration & Meal Trigger: Did this start after eating a rich/fatty meal, and has it lasted longer than 4–6 hours?',
      'Pregnancy / Cardiac Check: Could you be pregnant (>= 20 weeks)? Any chest pressure or shortness of breath?'
    ],
    differentialDiagnoses: [
      { articleId: 'gerd-peptic-ulcer', label: 'Peptic Ulcer / Gastritis', distinguishingClue: 'Burning central upper pain often linked to NSAIDs or empty stomach rather than post-fatty-meal RUQ waves.', mustNotMiss: false },
      { articleId: 'acute-coronary-syndrome', label: 'Acute Coronary Syndrome', distinguishingClue: 'Epigastric discomfort can be cardiac — screen exertion, diaphoresis, and dyspnea.', mustNotMiss: true },
      { articleId: 'hypertensive-crisis', label: 'Preeclampsia / HELLP Syndrome', distinguishingClue: 'RUQ pain in late pregnancy or postpartum with elevated blood pressure or headache.', mustNotMiss: true },
      { articleId: 'acute-abdomen-ectopic', label: 'Acute Pancreatitis / Perforation', distinguishingClue: 'Severe constant upper central pain radiating straight to back with persistent vomiting.', mustNotMiss: true }
    ],
    riskFactors: ['History of gallstones', 'Female sex / estrogen / pregnancy', 'Age > 40', 'Rapid weight loss or obesity', 'Family history'],
    diagnosticWorkup: ['Right upper quadrant ultrasound', 'Liver function tests (bilirubin, ALP, AST/ALT), lipase, CBC', 'IV fluids, analgesia, antibiotics/surgical evaluation if cholecystitis'],
    selfCareAndManagement: [
      'If pain is persistent (> 4–6 hours), severe, or accompanied by fever/jaundice: go to the Emergency Department and avoid eating/drinking.',
      'For brief resolved classic biliary colic (< 3–4 hours, no fever/jaundice): eat small low-fat meals and schedule prompt primary care evaluation for ultrasound.'
    ],
    contraindicationsAndCautions: [
      'Do not attempt unverified "gallbladder flush" oil/juice cleanses — they can trigger severe attacks or pancreatitis.'
    ],
    whenToSeekCare: {
      emergency911: ['Severe pain with fainting, high fever + confusion + jaundice (Charcot/Reynolds cholangitis), or chest pain/dyspnea'],
      emergencyDeptNow: ['RUQ pain lasting > 4–6 hours, fever/chills, jaundice, relentless vomiting, or RUQ pain during pregnancy'],
      urgentSameDay: ['Moderate recurrent RUQ pain interfering with eating without fever or jaundice'],
      routinePrimaryCare: ['Resolved brief episodic post-meal RUQ pain for outpatient ultrasound and surgical referral']
    },
    clinicalPearls: [
      'Fever + RUQ pain + jaundice (Charcot triad) signals ascending cholangitis — a true biliary sepsis emergency.',
      'Despite the name "colic," biliary pain is typically steady and plateauing rather than rhythmic 2-minute cramps.'
    ],
    calculators: ['vitals_check', 'qsofa'],
    references: ['Tokyo Guidelines for Acute Cholecystitis & Cholangitis', 'NIH MedlinePlus: Gallstones & Cholecystitis'],
    relatedIds: ['gerd-peptic-ulcer', 'acute-abdomen-ectopic', 'acute-appendicitis', 'hypertensive-crisis', 'acute-coronary-syndrome']
  },
  {
    id: 'kidney-stones',
    title: 'Kidney Stones (Nephrolithiasis / Renal Colic)',
    category: 'gastro_renal',
    acuityRange: 'Tier 2–3 (ER if Fever/Obstructed)',
    defaultMaxTier: 2,
    icd10Hint: 'N20',
    aliases: ['kidney stone', 'renal colic', 'flank pain', 'passing a stone'],
    summary:
      'Kidney stones cause abrupt, severe waves of flank (side/back) pain radiating toward the lower abdomen or groin, often accompanied by nausea and pink/red urine (hematuria). Most small uncomplicated stones pass with hydration and pain control, BUT a kidney stone WITH fever or chills is an obstructed infected kidney — a urologic emergency.',
    primarySymptoms: ['severe flank pain', 'pain radiating to groin', 'pink or bloody urine', 'nausea', 'restlessness'],
    associatedSymptoms: ['vomiting', 'urinary urgency', 'burning urination', 'sweating from pain'],
    redFlags: [
      'Flank/stone pain PLUS fever (>= 100.4°F) or shaking chills (obstructed infected kidney — emergency sepsis risk)',
      'Complete inability to urinate, or suspected stone in someone with ONLY ONE kidney or kidney transplant',
      'Uncontrollable pain or persistent vomiting preventing oral fluids',
      'First-ever severe flank/back pain in adults > 50–60 with vascular risk (MUST rule out leaking abdominal aortic aneurysm)'
    ],
    historyQuestions: [
      'Infection Check (CRITICAL): Do you have ANY fever, chills, or feeling feverish along with the flank pain?',
      'Kidney & Urine Check: Are you able to pass urine normally, do you have both kidneys, and is there blood in the urine?',
      'History & Age: Have you had confirmed kidney stones before, and can you keep fluids down?'
    ],
    differentialDiagnoses: [
      { articleId: 'uti-pyelonephritis', label: 'Pyelonephritis (Kidney Infection)', distinguishingClue: 'Flank pain with fever, chills, and urinary burning — can coexist with an obstructing stone.', mustNotMiss: true },
      { articleId: 'acute-abdomen-ectopic', label: 'Abdominal Aortic Aneurysm / Ectopic Pregnancy', distinguishingClue: 'AAA in older adults can closely mimic first-time left flank renal colic.', mustNotMiss: true },
      { articleId: 'acute-appendicitis', label: 'Acute Appendicitis', distinguishingClue: 'Constant progressive RLQ pain worse with movement rather than pacing flank-to-groin waves.', mustNotMiss: true },
      { articleId: 'low-back-pain-cauda-equina', label: 'Musculoskeletal Back Strain', distinguishingClue: 'Pain changes directly with spinal bending/twisting without groin radiation or hematuria.', mustNotMiss: false }
    ],
    riskFactors: ['Prior kidney stones', 'Chronic low fluid intake / dehydration', 'High-sodium or high-oxalate diet', 'Family history', 'Gout or hyperparathyroidism'],
    diagnosticWorkup: ['Urinalysis & urine culture (check hematuria and infection)', 'Renal function (creatinine) & pregnancy test if applicable', 'Low-dose non-contrast CT or renal ultrasound'],
    selfCareAndManagement: [
      'If NO fever, NO vomiting, prior known stone history, and pain is manageable: hydrate steadily with water and arrange prompt same-day medical evaluation (clinicians often check urinalysis/imaging and prescribe targeted pain/passage meds).',
      'Strain urine if advised by a clinician so a passed stone can be analyzed.'
    ],
    contraindicationsAndCautions: [
      'NEVER try to ride out a suspected kidney stone at home if you develop fever or chills — an infected blocked kidney can progress to septic shock within hours.',
      'Avoid NSAIDs if you have chronic kidney disease, severe dehydration, ulcer history, or take blood thinners.'
    ],
    whenToSeekCare: {
      emergency911: ['Severe flank/back pain with fainting, dizziness, or tearing pain in adults > 50'],
      emergencyDeptNow: ['Flank pain WITH fever/chills, inability to urinate, single/transplanted kidney, intractable pain/vomiting, or pregnancy'],
      urgentSameDay: ['Suspected uncomplicated kidney stone with manageable pain and no fever/vomiting for urinalysis and imaging plan'],
      routinePrimaryCare: ['Stone analysis and metabolic prevention plan after passing a stone']
    },
    clinicalPearls: [
      'Fever + obstructing kidney stone = emergent urologic decompression (stent or nephrostomy) + IV antibiotics.',
      'Unlike peritonitis patients who lie motionless, renal colic patients characteristically writhe and cannot find a comfortable position.'
    ],
    calculators: ['vitals_check', 'qsofa'],
    references: ['AUA Kidney Stone Management Guidelines', 'NIH MedlinePlus: Kidney Stones'],
    relatedIds: ['uti-pyelonephritis', 'acute-abdomen-ectopic', 'acute-appendicitis', 'dehydration-rehydration', 'otc-analgesics-safety']
  },
  {
    id: 'uti-pyelonephritis',
    title: 'Urinary Tract Infection (UTI) & Pyelonephritis',
    category: 'gastro_renal',
    acuityRange: 'Tier 2–3 (ER if Pyelo/Sepsis · Urgent for UTI)',
    defaultMaxTier: 3,
    icd10Hint: 'N39.0 / N10',
    aliases: ['UTI', 'bladder infection', 'cystitis', 'kidney infection', 'pyelonephritis', 'burning urination'],
    summary:
      'Lower urinary tract infections (cystitis) cause burning with urination, urgency, frequency, and suprapubic discomfort without systemic symptoms. When infection ascends to the kidneys (pyelonephritis), fever, chills, flank/back pain, and nausea/vomiting develop and require urgent or emergency antibiotic therapy.',
    primarySymptoms: ['burning urination', 'urinary frequency', 'urinary urgency', 'lower pelvic pressure', 'cloudy or strong-smelling urine'],
    associatedSymptoms: ['flank pain', 'fever', 'chills', 'nausea', 'blood in urine', 'new confusion in older adults'],
    redFlags: [
      'Fever (>= 100.4°F), shaking chills, flank/mid-back pain, or vomiting (possible kidney infection / pyelonephritis)',
      'New confusion, dizziness, rapid breathing, or hypotension (possible urosepsis — common in older adults)',
      'UTI symptoms during pregnancy (requires prompt clinician testing and pregnancy-safe antibiotics)',
      'Inability to pass urine or severe one-sided groin/testicular pain'
    ],
    historyQuestions: [
      'Upper Tract Screen: Do you have ANY fever, chills, back/flank pain, or nausea/vomiting?',
      'High-Risk Context: Are you pregnant, male (complicated UTI workup), diabetic, immunocompromised, or do you have a urinary catheter?',
      'Symptom Clarifier: Any vaginal discharge/irritation (suggests vaginitis/STI rather than simple UTI) or visible blood in urine?'
    ],
    differentialDiagnoses: [
      { articleId: 'kidney-stones', label: 'Kidney Stone', distinguishingClue: 'Severe colicky waves of flank-to-groin pain; can coexist with UTI.', mustNotMiss: true },
      { articleId: 'sepsis', label: 'Urosepsis', distinguishingClue: 'Systemic signs — confusion, hypotension, tachypnea, rigors.', mustNotMiss: true },
      { articleId: 'acute-abdomen-ectopic', label: 'Pelvic Infection / Ectopic Pregnancy', distinguishingClue: 'Pelvic pain with pregnancy possibility, abnormal bleeding, or vaginal discharge.', mustNotMiss: true }
    ],
    riskFactors: ['Female anatomy', 'Sexual activity', 'Pregnancy', 'Diabetes or urinary obstruction (BPH/stones)', 'Postmenopausal estrogen deficiency', 'Urinary catheterization'],
    diagnosticWorkup: ['Urinalysis (leukocyte esterase, nitrites) and urine culture (essential in pregnancy, males, recurrent UTI, or suspected pyelonephritis)'],
    selfCareAndManagement: [
      'Bacterial UTIs require clinician-prescribed targeted antibiotics — drink plenty of water to stay hydrated while arranging prompt evaluation.',
      'OTC phenazopyridine (AZO) temporarily numbs urinary burning (turns urine bright orange) ONLY as a short bridge — it does NOT cure the infection and can interfere with urine dipsticks if not mentioned.'
    ],
    contraindicationsAndCautions: [
      'Do not take leftover antibiotics from prior prescriptions (wrong coverage or partial course risks pyelonephritis and resistance).',
      'Cranberry juice/supplements do NOT treat an active UTI.'
    ],
    whenToSeekCare: {
      emergency911: ['UTI/kidney symptoms with confusion, fainting, severe breathing trouble, or shock'],
      emergencyDeptNow: ['Suspected pyelonephritis with vomiting (unable to keep oral antibiotics down), high fever + rigors, pregnancy + fever/flank pain, or inability to urinate'],
      urgentSameDay: ['Uncomplicated burning/frequency needing urine test & prescription, pregnancy with mild urinary symptoms, or mild flank tenderness without vomiting'],
      routinePrimaryCare: ['Prevention strategy for recurrent UTIs (>= 2 in 6 months or >= 3 in a year)']
    },
    clinicalPearls: [
      'In older adults, acute confusion or a sudden fall can be the primary presenting clue to urosepsis even without classic burning urination.',
      'Always screen for pregnancy in any childbearing-age patient with urinary symptoms, as asymptomatic or mild bacteriuria in pregnancy increases pyelonephritis and preterm labor risk.'
    ],
    calculators: ['qsofa', 'vitals_check'],
    references: ['IDSA Uncomplicated Cystitis & Pyelonephritis Guidelines', 'CDC UTI Guidance', 'NIH MedlinePlus: Urinary Tract Infections'],
    relatedIds: ['kidney-stones', 'sepsis', 'fever-evaluation', 'acute-abdomen-ectopic']
  },
  {
    id: 'constipation-bowel-obstruction',
    title: 'Constipation & Bowel Obstruction Red Flags',
    category: 'gastro_renal',
    acuityRange: 'Tier 2–5 (ER if Obstruction)',
    defaultMaxTier: 5,
    icd10Hint: 'K59.0 / K56',
    aliases: ['constipation', 'blocked bowel', 'bowel obstruction', 'hard stools', 'cannot pass gas'],
    summary:
      'Simple functional constipation involves infrequent, hard, or difficult bowel movements without severe pain or vomiting, responding to hydration, fiber, and gentle OTC laxatives. By contrast, mechanical bowel obstruction presents with severe crampy abdominal pain, progressive bloating, vomiting, and inability to pass gas or stool — requiring emergency hospital care.',
    primarySymptoms: ['infrequent bowel movements', 'hard stools', 'straining', 'abdominal bloating'],
    associatedSymptoms: ['crampy abdominal pain', 'nausea', 'vomiting', 'inability to pass gas'],
    redFlags: [
      'Inability to pass ANY gas (flatus) or stool accompanied by worsening abdominal swelling, severe cramping, and vomiting (possible bowel obstruction)',
      'Severe localized abdominal pain, fever, or rigid abdomen',
      'Rectal bleeding, black tarry stools, or unintentional weight loss',
      'New constipation paired with low back pain and saddle numbness or leg weakness (cauda equina syndrome)'
    ],
    historyQuestions: [
      'Obstruction Screen: Are you still passing gas normally, and are you experiencing vomiting or severe worsening abdominal swelling/pain?',
      'Surgical & Med History: Have you ever had abdominal surgery or a hernia (obstruction risk), or recently started opioids, iron, or anticholinergic meds?',
      'Alarm Features: Any blood in the stool, unintentional weight loss, or new onset after age 45–50?'
    ],
    differentialDiagnoses: [
      { articleId: 'acute-abdomen-ectopic', label: 'Acute Abdomen / Strangulated Hernia', distinguishingClue: 'Firm tender groin/abdominal bulge that won’t push back in, severe constant pain, or fever.', mustNotMiss: true },
      { articleId: 'acute-appendicitis', label: 'Acute Appendicitis', distinguishingClue: 'Progressive RLQ tenderness with fever and anorexia.', mustNotMiss: true },
      { articleId: 'low-back-pain-cauda-equina', label: 'Cauda Equina Syndrome', distinguishingClue: 'New bowel/bladder dysfunction paired with severe back pain and numbness in groin/saddle region.', mustNotMiss: true }
    ],
    riskFactors: ['Low fluid/fiber intake', 'Opioid pain medications, iron, calcium channel blockers', 'Prior abdominal surgeries (adhesions — #1 cause of small bowel obstruction)', 'Abdominal/groin hernias', 'Immobility or hypothyroidism'],
    diagnosticWorkup: ['Clinical history for mild constipation', 'Abdominal X-ray / CT scan and electrolytes if obstruction is suspected'],
    selfCareAndManagement: [
      'For uncomplicated mild constipation (passing gas normally, no severe pain/vomiting): increase water intake, dietary fiber gradually, and gentle daily walking.',
      'Evidence-based gentle OTC options (if no obstruction symptoms) include osmotic agents like polyethylene glycol (MiraLAX) or fiber supplements; check with a pharmacist if you have kidney/heart disease.'
    ],
    contraindicationsAndCautions: [
      'NEVER take stimulant laxatives, bulk fiber, or enemas if bowel obstruction is suspected (severe pain, vomiting, no gas) — they can worsen pressure or cause perforation.',
      'Avoid magnesium- or phosphate-containing laxatives in patients with chronic kidney disease.'
    ],
    whenToSeekCare: {
      emergency911: ['Severe abdominal pain with fainting, vomiting dark/fecal material, or rigid belly'],
      emergencyDeptNow: ['Inability to pass gas + vomiting + distended painful belly, or a painful irreducible hernia bulge'],
      urgentSameDay: ['Severe impaction pain or constipation with fever/vomiting'],
      routinePrimaryCare: ['Chronic constipation > 2–3 weeks, rectal bleeding, weight loss, or new onset after age 45–50']
    },
    clinicalPearls: [
      'Asking "Are you still able to pass gas?" is one of the highest-yield telehealth questions to distinguish simple constipation from complete bowel obstruction.'
    ],
    calculators: ['vitals_check'],
    references: ['AGA Constipation Clinical Practice Guidelines', 'NIH MedlinePlus: Constipation & Intestinal Obstruction'],
    relatedIds: ['acute-abdomen-ectopic', 'acute-appendicitis', 'acute-gastroenteritis', 'low-back-pain-cauda-equina']
  }
];
