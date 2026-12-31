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
    causes: [
      'Viral pathogens are the leading cause — most notably norovirus (common in outbreaks, households, and food service) and rotavirus or adenovirus in children, which damage intestinal villi and impair fluid absorption.',
      'Bacterial and foodborne toxin causes include Salmonella, Campylobacter, E. coli, Staphylococcus aureus or Bacillus cereus enterotoxins (rapid vomiting within hours of contaminated food), and Clostridioides difficile following recent antibiotic use.',
      'Parasitic infections (such as Giardia or Cryptosporidium from untreated water or travel) more often produce prolonged watery diarrhea lasting more than 7–14 days.'
    ],
    atypicalPresentations: [
      'Infants and young children may show subtle early dehydration before obvious sunken eyes — such as fewer wet diapers, irritability or lethargy, dry tongue, and crying without tears.',
      'Older adults and immunocompromised patients can present with minimal fever yet progress quickly to acute confusion, orthostatic dizziness, falls, or acute kidney injury from modest fluid losses.',
      'In people with diabetes or pregnancy, vomiting and poor intake can rapidly precipitate diabetic ketoacidosis (DKA), hypoglycemia, or preterm contractions and hyperemesis complications.'
    ],
    clinicalTreatments: [
      'Outpatient care centers on structured oral rehydration therapy (balanced glucose-electrolyte solutions) rather than plain water alone, as sodium-glucose cotransport restores fluid absorption.',
      'For persistent vomiting that blocks oral rehydration, clinicians commonly consider a single-dose or short-course prescription antiemetic (such as ondansetron) to enable oral fluid intake.',
      'Emergency and hospital management for moderate-to-severe dehydration includes intravenous isotonic fluids and electrolyte replacement (especially potassium and bicarbonate).',
      'Antibiotics are generally avoided for uncomplicated viral or mild bacterial cases; clinicians reserve targeted antimicrobials for specific confirmed infections (such as C. difficile, severe invasive bacterial colitis, parasitic disease, or high-risk immunocompromised patients).'
    ],
    complicationsAndOutlook: [
      'Most healthy adults and children recover fully from viral gastroenteritis within 1–3 days (though mild fatigue or loose stools can linger up to a week).',
      'Untreated severe fluid loss can lead to hypovolemic shock, dangerous electrolyte disturbances, metabolic acidosis, and acute kidney injury.',
      'Certain bacterial infections (such as Shiga toxin-producing E. coli or Campylobacter) rarely trigger hemolytic uremic syndrome (HUS), reactive arthritis, or post-infectious irritable bowel syndrome.'
    ],
    prevention: [
      'Wash hands thoroughly with soap and water for at least 20 seconds after restroom use, diaper changes, and before preparing food — alcohol-based sanitizers do not reliably inactivate norovirus.',
      'Follow CDC food safety practices: refrigerate perishable foods promptly, cook meats and poultry to safe internal temperatures, separate raw meats from produce, and avoid unpasteurized dairy or untreated surface water.',
      'Ensure infants receive the recommended routine rotavirus vaccination series per CDC immunization schedules, and disinfect soiled surfaces with a dilute bleach solution during household outbreaks.'
    ],
    medlinePlusId: 'mp-gastroenteritis',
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
      routinePrimaryCare: ['Mild watery diarrhea persisting > 5–7 days without red flags'],
      homeSelfCare: ['Mild 1–2 day viral gastroenteritis in an alert person keeping down small frequent sips of ORS, urinating normally, and with ZERO blood in stool/vomit, high fever, severe localized pain, or diabetes/high-risk flags — manage safely at home with structured oral rehydration']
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
    causes: [
      'GERD develops when transient relaxations or weakness of the lower esophageal sphincter (often aggravated by hiatal hernia, increased abdominal pressure, or delayed stomach emptying) allow stomach acid and pepsin to irritate the esophageal lining.',
      'Peptic ulcer disease (gastric or duodenal ulcers) occurs when mucosal defenses break down — predominantly due to Helicobacter pylori bacterial infection or regular use of NSAIDs (ibuprofen, naproxen, aspirin), which inhibit protective prostaglandins.',
      'Common symptom triggers include large or high-fat meals, eating close to bedtime, smoking, alcohol, caffeine, chocolate, peppermint, and acidic or spicy foods.'
    ],
    atypicalPresentations: [
      'Older adults frequently develop silent or minimally painful NSAID-related peptic ulcers whose first manifestation is sudden painless GI bleeding (black tarry stools, anemia, or dizziness) or perforation.',
      'Extra-esophageal GERD can present without classic heartburn — appearing instead as chronic dry cough, morning hoarseness, throat clearing, globus (lump-in-throat sensation), or worsened asthma symptoms.',
      'In women, older adults, and people with diabetes, acute coronary syndrome (heart attack) frequently presents as epigastric burning or indigestion rather than crushing chest pain; pregnancy also worsens reflux due to progesterone-mediated sphincter relaxation and uterine pressure.'
    ],
    clinicalTreatments: [
      'Clinicians typically discuss stepwise acid-suppression therapy — ranging from antacids and H2-receptor antagonists (e.g., famotidine) for mild intermittent reflux to a time-limited course of proton pump inhibitors (PPIs) for erosive esophagitis or active ulcers.',
      'When H. pylori infection is confirmed on breath, stool antigen, or biopsy testing, physicians prescribe multi-drug eradication regimens (combination antibiotics plus acid suppression) followed by a test of cure.',
      'For NSAID-associated ulcers, management centers on stopping or substituting the offending NSAID when safe, healing the mucosa with acid suppression, and discussing gastroprotection if antiplatelet or anti-inflammatory therapy remains essential.',
      'Complicated bleeding ulcers or refractory severe GERD may require urgent therapeutic upper endoscopy (to stop bleeding or evaluate strictures/Barrett esophagus) and, selectively, anti-reflux surgical or endoscopic procedures.'
    ],
    complicationsAndOutlook: [
      'Uncomplicated GERD and H. pylori or NSAID ulcers generally improve within weeks of targeted therapy and trigger modification, though chronic GERD often requires ongoing lifestyle maintenance.',
      'Untreated severe peptic ulcers can progress to life-threatening upper GI hemorrhage, hollow-viscus perforation with peritonitis, or gastric outlet obstruction.',
      'Long-standing severe GERD can lead to erosive esophagitis, esophageal strictures causing swallowing difficulty, and Barrett esophagus (a precancerous lining change requiring endoscopic surveillance).'
    ],
    prevention: [
      'Use the lowest effective NSAID dose for the shortest necessary duration, avoid combining multiple NSAIDs, and review safer pain alternatives or stomach protection with a clinician if long-term therapy is needed.',
      'Maintain a healthy weight, avoid tobacco and excess alcohol, finish meals at least 2–3 hours before lying down, and elevate the head of the bed for nighttime reflux.',
      'Complete full H. pylori eradication courses and follow-up testing when diagnosed to prevent ulcer recurrence and reduce long-term gastric cancer risk.'
    ],
    medlinePlusId: 'mp-gerd',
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
    causes: [
      'Acute appendicitis typically begins with obstruction of the narrow appendiceal lumen — commonly by a hardened fecal deposit (fecalith), swollen lymphoid tissue after a viral or GI infection, or less commonly a parasite or mass.',
      'Obstruction traps mucus and raises pressure inside the appendix, impairing venous outflow and arterial blood supply, which allows normal gut bacteria to invade the ischemic wall.',
      'Progressive inflammation irritates the adjacent parietal peritoneum (explaining the classic shift from vague central pain to sharp right lower quadrant pain) and can culminate in necrosis and rupture.'
    ],
    atypicalPresentations: [
      'In pregnancy (especially the second and third trimesters), the enlarging uterus displaces the appendix upward and laterally, so tenderness may appear in the right mid-abdomen or right upper quadrant and mimic gallbladder or urinary disease.',
      'Young children (< 5 years) often cannot localize pain and may present primarily with irritability, lethargy, vomiting, diarrhea, or diffuse abdominal distension — carrying a higher rate of perforation at diagnosis.',
      'Older adults and immunocompromised patients frequently exhibit blunted pain, minimal fever, or normal white blood cell counts despite advanced or already perforated appendicitis.'
    ],
    clinicalTreatments: [
      'Standard hospital management begins with IV fluids, keeping the patient NPO (nothing by mouth), appropriate pain control (which does not mask surgical diagnosis), and broad-spectrum IV antibiotics covering gut flora.',
      'Laparoscopic appendectomy (minimally invasive surgical removal of the appendix) remains the definitive standard treatment for most acute appendicitis cases.',
      'In carefully selected adults with imaging-confirmed uncomplicated (non-perforated, non-fecalith) appendicitis, clinicians may discuss an antibiotics-first non-operative pathway, though recurrence occurs in a substantial minority within 1–5 years; perforated cases with contained abscesses sometimes undergo image-guided drainage plus IV antibiotics prior to delayed interval evaluation.'
    ],
    complicationsAndOutlook: [
      'With timely treatment of uncomplicated appendicitis, most patients leave the hospital within 24 hours after laparoscopic surgery and return to normal routines within 1–2 weeks.',
      'Delayed care risks appendiceal perforation (commonly increasing after 24–48 hours of symptoms), leading to localized abscess formation, diffuse peritonitis, sepsis, or bowel obstruction.',
      'Post-perforation recovery typically requires longer IV/oral antibiotics, extended hospitalization, and carries higher risk of wound infection or intra-abdominal fluid collections.'
    ],
    prevention: [
      'There is no proven way to completely prevent acute appendicitis, as luminal obstruction is largely unpredictable; diets higher in fiber are associated with slightly lower population risk.',
      'The most effective secondary prevention against severe morbidity is early Emergency Department evaluation for progressive right lower abdominal pain rather than delaying care or taking laxatives.'
    ],
    medlinePlusId: 'mp-appendicitis',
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
    causes: [
      'Gallstones (cholelithiasis) form when bile becomes supersaturated with cholesterol (the most common type) or excess bilirubin (pigment stones, seen in hemolytic disorders or cirrhosis) alongside sluggish gallbladder emptying.',
      'Biliary colic occurs when a stone temporarily lodges in the cystic duct during meal-stimulated gallbladder contraction, causing steady pressure pain that eases once the stone falls back.',
      'Persistent cystic duct blockage triggers acute cholecystitis (gallbladder wall inflammation and secondary bacterial infection), while stone migration into the common bile duct can cause biliary obstruction, ascending cholangitis, or gallstone pancreatitis.'
    ],
    atypicalPresentations: [
      'Older adults and people with diabetes may develop severe gangrenous or emphysematous cholecystitis with muted abdominal tenderness, presenting instead with vague nausea, confusion, or unexplained sepsis.',
      'During pregnancy and postpartum, elevated estrogen and progesterone promote stone formation and biliary sludge, while right upper quadrant pain after 20 weeks must always be distinguished from preeclampsia/HELLP syndrome.',
      'Acalculous cholecystitis (gallbladder inflammation without stones) can arise in critically ill, hospitalized, fasting, or severely dehydrated patients.'
    ],
    clinicalTreatments: [
      'Emergency inpatient care for acute cholecystitis involves bowel rest (NPO), IV fluids, targeted analgesia/antiemetics, and empiric IV antibiotics targeting enteric bacteria.',
      'Early laparoscopic cholecystectomy (gallbladder removal — often during the same admission for acute cholecystitis or electively after recurrent biliary colic) is the standard definitive treatment.',
      'When a stone blocks the common bile duct (choledocholithiasis) or causes ascending cholangitis, clinicians commonly use ERCP (endoscopic retrograde cholangiopancreatography) to clear the duct and restore bile drainage.',
      'For critically ill patients unfit for immediate surgery, interventional radiology may place a temporary percutaneous cholecystostomy drainage tube while infection stabilizes.'
    ],
    complicationsAndOutlook: [
      'Uncomplicated biliary colic resolves between attacks, though recurrent attacks are common until the gallbladder is removed; most patients recover within 1–2 weeks after laparoscopic cholecystectomy and digest normal diets well.',
      'Untreated acute cholecystitis can progress to gallbladder gangrene, perforation, peritonitis, or sepsis.',
      'Stones migrating into the common bile duct can trigger life-threatening ascending cholangitis (biliary sepsis) or acute gallstone pancreatitis.'
    ],
    prevention: [
      'Maintain a healthy weight through gradual, sustainable weight loss (roughly 1–2 pounds per week) — crash dieting, prolonged fasting, and rapid weight loss markedly increase cholesterol stone formation.',
      'Favor a balanced diet rich in dietary fiber, fruits, vegetables, and healthy unsaturated fats while limiting refined carbohydrates and heavy saturated fats.',
      'Engage in regular physical activity, and discuss symptom management early with a clinician if recurrent post-meal RUQ attacks develop before an emergency complication occurs.'
    ],
    medlinePlusId: 'mp-gallstones',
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
    causes: [
      'Kidney stones crystallize when urine becomes overly concentrated with stone-forming minerals (calcium oxalate — the most common — plus calcium phosphate, uric acid, struvite, or cystine) relative to natural crystal inhibitors like citrate.',
      'Low fluid intake and chronic dehydration are the primary modifiable drivers, reducing urine volume and raising mineral supersaturation.',
      'Dietary excesses (high sodium, excess animal protein, high-oxalate foods), recurrent urea-splitting UTIs (struvite stones), gout, inflammatory bowel disease, bariatric surgery, and hyperparathyroidism also promote stone formation.'
    ],
    atypicalPresentations: [
      'Children and adolescents often present with non-specific abdominal pain, nausea, or painless hematuria rather than classic adult flank-to-groin renal colic.',
      'During pregnancy, stone pain may mimic preterm labor, appendicitis, or hydronephrosis of pregnancy, and clinicians prioritize ultrasound over CT to avoid fetal radiation.',
      'Older adults and people with diabetes are at heightened risk for subtle obstructive urosepsis — presenting with fever, chills, or acute confusion alongside relatively modest flank discomfort.'
    ],
    clinicalTreatments: [
      'Acute outpatient and ED management typically combines targeted pain control (often NSAIDs when kidney function is normal, or opioids if contraindicated/severe), antiemetics, and balanced hydration.',
      'For uncomplicated distal ureteral stones roughly 5–10 mm, clinicians often discuss medical expulsive therapy (such as an alpha-blocker like tamsulosin) to relax the ureter and aid spontaneous passage.',
      'Obstructing stones accompanied by infection/fever, acute kidney injury, or a solitary kidney require emergent urologic decompression (ureteral stent or percutaneous nephrostomy tube) plus IV antibiotics before definitive stone removal.',
      'Larger, impacted, or non-passing stones are typically treated by urologists with shock wave lithotripsy (SWL), ureteroscopy with laser fragmentation, or percutaneous nephrolithotomy (PCNL).'
    ],
    complicationsAndOutlook: [
      'Most small stones (< 5 mm) pass spontaneously within 1–4 weeks with conservative management, though recurrence reaches roughly 30–50% within 5–10 years without preventive measures.',
      'An obstructing stone combined with urinary infection can rapidly progress to pyonephrosis and life-threatening septic shock.',
      'Prolonged high-grade urinary obstruction can cause hydronephrosis and progressive loss of kidney function if left unrelieved.'
    ],
    prevention: [
      'Increase daily fluid intake (primarily water) enough to produce at least 2 to 2.5 liters of pale, dilute urine per day — the single most effective step to prevent recurrence.',
      'Limit dietary sodium (excess salt increases urinary calcium excretion) and moderate animal protein; maintain normal dietary calcium intake with meals (rather than severe calcium restriction, which paradoxically increases oxalate absorption) and add citrus/lemon water for natural citrate.',
      'Complete stone composition analysis and, for recurrent stones, a 24-hour urine metabolic workup with a clinician so targeted dietary changes or preventive medications (e.g., potassium citrate, thiazides, or allopurinol) can be tailored to the stone type.'
    ],
    medlinePlusId: 'mp-kidney-stones',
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
    causes: [
      'Most UTIs arise when enteric bacteria — predominantly uropathogenic Escherichia coli (75–90% of uncomplicated cases), along with Klebsiella, Proteus, or Staphylococcus saprophyticus — ascend from the perineal area through the urethra into the bladder.',
      'Pyelonephritis develops when bacterial infection ascends further up the ureters into the renal pelvis and kidney tissue, or occasionally seeds the kidneys through the bloodstream.',
      'Factors that impair complete bladder emptying or alter normal protective flora — including sexual intercourse, spermicides/diaphragms, postmenopausal estrogen decline, urinary catheters, enlarged prostate (BPH), kidney stones, or poorly controlled diabetes — increase susceptibility.'
    ],
    atypicalPresentations: [
      'Older adults frequently lack classic dysuria or fever and may present primarily with acute confusion (delirium), sudden falls, generalized weakness, or new urinary incontinence — though asymptomatic bacteriuria alone without symptoms is common and generally not treated.',
      'Infants and young children may show unexplained fever, irritability, poor feeding, vomiting, or strong-smelling urine without complaining of painful urination.',
      'Pregnant patients can harbor asymptomatic bacteriuria that silently progresses to acute pyelonephritis if unscreened, while people with diabetes or spinal cord injury may have blunted urinary sensation and progress rapidly to severe kidney infection.'
    ],
    clinicalTreatments: [
      'For uncomplicated lower bladder infection (cystitis), clinicians typically prescribe a short, targeted oral antibiotic course guided by local resistance patterns (commonly nitrofurantoin, trimethoprim-sulfamethoxazole, or fosfomycin).',
      'Outpatient acute pyelonephritis generally requires a urine culture to confirm susceptibility and a longer course of systemic oral antibiotics (with an optional initial IV/IM dose in clinic or ED).',
      'Hospital admission with IV antibiotics, IV fluids, and renal imaging (to exclude obstructing stones or abscess) is standard for pyelonephritis with vomiting, pregnancy, sepsis, immunocompromise, or failure to improve within 48–72 hours.'
    ],
    complicationsAndOutlook: [
      'Uncomplicated cystitis symptoms usually begin improving within 24–48 hours of starting appropriate antibiotics, with complete resolution over 3–7 days.',
      'Untreated or inadequately treated UTIs can ascend to pyelonephritis, renal abscess, acute kidney injury, and life-threatening urosepsis.',
      'During pregnancy, untreated bacteriuria or pyelonephritis increases risks of preterm labor, low birth weight, and maternal sepsis.'
    ],
    prevention: [
      'Stay well hydrated to promote regular bladder emptying, avoid prolonged urine holding, and wipe front-to-back after using the restroom.',
      'Urinate promptly after sexual intercourse and consider avoiding spermicides or diaphragms if prone to recurrent UTIs.',
      'Postmenopausal women with recurrent UTIs can discuss local vaginal estrogen therapy with their clinician to restore protective Lactobacillus flora.',
      'Minimize indwelling catheter duration when medically feasible, manage blood sugar in diabetes, and obtain routine prenatal urine screening during pregnancy.'
    ],
    medlinePlusId: 'mp-urinary-tract-infections',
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
    causes: [
      'Functional constipation stems from slowed colonic transit, inadequate water/fiber intake, physical inactivity, pelvic floor dyssynergia, or constipating medications (opioids, iron supplements, anticholinergics, calcium channel blockers, and certain antacids).',
      'Mechanical small bowel obstruction is most commonly caused by intra-abdominal scar tissue (adhesions) from prior surgery, followed by incarcerated hernias and tumors; large bowel obstruction is more often linked to colorectal malignancy, volvulus (twisted bowel), or diverticular strictures.',
      'Metabolic and neurologic conditions — including hypothyroidism, hypercalcemia, diabetes, Parkinson disease, and spinal cord compression — can also markedly slow bowel motility.'
    ],
    atypicalPresentations: [
      'Older adults and institutionalized patients can develop fecal impaction that causes paradoxical "overflow diarrhea" (liquid stool leaking around a hard rectal mass) or acute delirium.',
      'Young children often exhibit stool withholding behavior (crossing legs, hiding, straining upright) after a single painful bowel movement, sometimes leading to involuntary stool soiling (encopresis).',
      'Patients on chronic opioids or with diabetic gastroparesis/autonomic neuropathy may experience insidious severe constipation or pseudo-obstruction with less intense early cramping.'
    ],
    clinicalTreatments: [
      'For chronic or persistent functional constipation, clinicians typically discuss stepwise pharmacologic therapy starting with osmotic laxatives (such as polyethylene glycol) or fiber, escalating to stimulant laxatives, secretagogues, or peripherally acting opioid antagonists (for opioid-induced constipation).',
      'Patients with pelvic floor dysfunction often benefit from specialized anorectal manometry and pelvic floor biofeedback physical therapy.',
      'Suspected mechanical bowel obstruction requires inpatient hospital care: strict bowel rest (NPO), IV fluid and electrolyte resuscitation, and nasogastric (NG) tube decompression to relieve proximal pressure and vomiting.',
      'While many partial adhesive small bowel obstructions resolve with non-operative hospital decompression within 24–72 hours, complete obstruction, strangulated hernia, volvulus, or suspected bowel ischemia requires urgent surgical intervention.'
    ],
    complicationsAndOutlook: [
      'Uncomplicated functional constipation usually improves steadily over days to weeks with hydration, dietary changes, and appropriate maintenance regimens.',
      'Chronic severe straining and constipation can contribute to hemorrhoids, painful anal fissures, rectal prolapse, and severe fecal impaction.',
      'Untreated mechanical bowel obstruction risks progressive bowel wall ischemia, necrosis, perforation, septic shock, and severe electrolyte derangements.'
    ],
    prevention: [
      'Build daily fiber intake gradually (targeting roughly 25–35 g/day from vegetables, fruits, legumes, and whole grains) paired with consistent hydration and regular physical movement.',
      'Respond promptly to natural bowel urges (especially after meals via the gastrocolic reflex) and use a footstool to raise the knees while seated to straighten the anorectal angle.',
      'When starting opioid medications, discuss a proactive prophylactic bowel regimen with the prescribing clinician, and stay up to date on recommended colorectal cancer screening (starting at age 45 for average-risk adults) while seeking prompt repair evaluation for symptomatic hernias.'
    ],
    medlinePlusId: 'mp-constipation',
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
