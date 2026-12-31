import type { MedicalArticle } from '../../types/medical';

export const mskDermArticles: MedicalArticle[] = [
  {
    id: 'low-back-pain-cauda-equina',
    title: 'Acute Low Back Pain & Cauda Equina Red Flags',
    category: 'msk_derm',
    acuityRange: 'Tier 1–5 (Rule Out Cauda Equina / AAA)',
    defaultMaxTier: 5,
    icd10Hint: 'M54.5 / G83.4',
    aliases: ['back pain', 'sciatica', 'pulled back', 'slipped disc', 'cauda equina', 'lumbar strain'],
    summary:
      'Over 85–90% of acute low back pain is benign mechanical lumbar strain or uncomplicated disc irritation that improves within 2–6 weeks with gentle movement and conservative care. Systematic triage immediately excludes Cauda Equina Syndrome (spinal nerve compression emergency), spinal infection/fracture, and vascular mimics (abdominal aortic aneurysm).',
    primarySymptoms: ['lower back pain', 'muscle spasm', 'stiffness', 'shooting pain down one leg (sciatica)'],
    associatedSymptoms: ['pain worse with bending or lifting', 'mild buttock ache', 'limited range of motion'],
    redFlags: [
      'NEW inability to urinate (urinary retention), sudden loss of bladder or bowel control, or numbness/tingling in the groin/buttocks ("saddle anesthesia") — Cauda Equina Syndrome emergency (ER IMMEDIATELY)',
      'Progressive or new weakness in a foot or leg (e.g., foot drop, tripping, buckling knee)',
      'Back pain WITH fever/chills, recent IV drug use, or spinal procedure (concern for spinal epidural abscess)',
      'Sudden tearing back/abdominal pain with dizziness in adults > 50–60 or vascular risk (possible AAA — Call 911)',
      'Back pain after major trauma (fall/car crash) OR minor fall in osteoporosis/long-term steroid use, or history of cancer with severe nocturnal/unrelenting pain'
    ],
    historyQuestions: [
      'Cauda Equina Screen (CRITICAL): Have you had ANY new trouble urinating, accidental bladder/bowel leakage, numbness in your groin/inner thighs ("saddle area"), or new leg/foot weakness?',
      'Systemic & Trauma Check: Any fever/chills, history of cancer, osteoporosis, major fall, or sudden tearing pain with dizziness?',
      'Pattern & Radiation: Does the pain stay in the lower back, or shoot down past your knee with pins-and-needles?'
    ],
    differentialDiagnoses: [
      { articleId: 'kidney-stones', label: 'Kidney Stone (Renal Colic)', distinguishingClue: 'Waves of unilateral flank-to-groin pain not changed by spinal flexion, often with hematuria.', mustNotMiss: false },
      { articleId: 'uti-pyelonephritis', label: 'Pyelonephritis (Kidney Infection)', distinguishingClue: 'Flank/upper-lumbar tenderness with fever, chills, and urinary symptoms.', mustNotMiss: true },
      { articleId: 'acute-abdomen-ectopic', label: 'Abdominal Aortic Aneurysm (AAA)', distinguishingClue: 'Sudden severe tearing back/belly pain with faintness in adults > 50–60.', mustNotMiss: true },
      { articleId: 'herpes-zoster-shingles', label: 'Early Shingles (Pre-Rash)', distinguishingClue: 'Burning/tingling band-like pain on one side of the torso before vesicles erupt.', mustNotMiss: false }
    ],
    riskFactors: ['Heavy lifting or sudden twisting', 'Prolonged sitting / deconditioning', 'Prior disc herniation', 'Osteoporosis or steroid use (fracture risk)', 'History of malignancy'],
    diagnosticWorkup: ['No routine X-ray/MRI needed in first 4–6 weeks if zero red flags', 'STAT lumbar MRI if cauda equina syndrome, progressive motor deficit, or suspected spinal infection'],
    causes: [
      'Mechanical lumbar muscle strain, ligament sprain, or age-related facet joint arthritis accounts for the vast majority of acute low back pain episodes.',
      'Intervertebral disc herniation or spinal stenosis can compress exiting lumbar nerve roots (radiculopathy/sciatica) or, rarely, the central cauda equina nerve bundle.',
      'Serious non-mechanical etiologies include vertebral compression fractures (trauma or osteoporosis), spinal epidural infection (abscess/discitis), malignancy, or referred pain from an abdominal aortic aneurysm.'
    ],
    atypicalPresentations: [
      'Older adults (> 65) and patients on chronic corticosteroids may suffer osteoporotic vertebral compression fractures after minimal or unnoticed trauma (such as coughing or stepping off a curb).',
      'Early cauda equina syndrome can present initially with subtle urinary hesitancy, painless overflow dribbling, or bilateral tingling in the inner thighs before full paralysis appears.',
      'People with diabetes, immunosuppression, or injection drug use may develop a spinal epidural abscess with minimal or absent fever, presenting primarily with progressive focal spine tenderness.'
    ],
    clinicalTreatments: [
      'First-line nonpharmacologic therapies commonly recommended by clinicians include staying active, superficial heat, structured physical therapy, spinal manipulation, and massage.',
      'Short-term anti-inflammatory medications (NSAIDs) or skeletal muscle relaxants are frequently discussed for acute mechanical pain when medically appropriate.',
      'For persistent radicular leg pain (sciatica), clinicians may evaluate neuropathic pain modulators, targeted epidural steroid injections, or specialist referral.',
      'Confirmed cauda equina syndrome, progressive motor deficit, or spinal abscess requires urgent hospital neurosurgical or orthopedic decompression and, for infection, IV antibiotics.'
    ],
    complicationsAndOutlook: [
      'Most uncomplicated acute mechanical low back pain improves significantly within 2 to 6 weeks, though mild recurrences are common over the first year.',
      'Delayed surgical decompression of cauda equina syndrome risks permanent bladder or bowel incontinence, sexual dysfunction, and lasting lower-limb weakness.',
      'Untreated spinal infections or unstable fractures can progress to sepsis, spinal cord compression, or chronic disabling pain.'
    ],
    prevention: [
      'Regular core-strengthening, flexibility, and low-impact aerobic exercise (such as walking or swimming) is the strongest evidence-based strategy to prevent recurrence.',
      'Use ergonomic lifting mechanics (hinging at the hips/knees, keeping loads close to the torso) and take frequent posture breaks during prolonged sitting.',
      'Maintain bone health (adequate calcium, vitamin D, and osteoporosis screening when indicated) and avoid smoking, which accelerates intervertebral disc degeneration.'
    ],
    medlinePlusId: 'mp-back-pain',
    selfCareAndManagement: [
      'If zero red flags: stay gently active (short walks, avoid strict bed rest which slows recovery!), apply local heat or ice as comfortable, and use gentle posture support.',
      'Short-term OTC NSAIDs (ibuprofen/naproxen) or acetaminophen if medically safe for you; consider physical therapy if persisting > 2–4 weeks.'
    ],
    contraindicationsAndCautions: [
      'Avoid prolonged bed rest (> 1–2 days) — gentle movement accelerates recovery.',
      'Do not delay Emergency Department evaluation if saddle numbness, urinary retention, or foot drop develops.'
    ],
    whenToSeekCare: {
      emergency911: ['Sudden tearing back/abdominal pain with fainting or dizziness (possible AAA), or severe spine trauma'],
      emergencyDeptNow: ['ANY saddle numbness, new urinary retention or bowel/bladder incontinence, new leg/foot weakness, or back pain + fever/chills'],
      urgentSameDay: ['Severe pain after a fall in older adults/osteoporosis, or history of cancer with new worsening back pain'],
      routinePrimaryCare: ['Mechanical low back pain or mild sciatica without red flags lasting > 2–4 weeks'],
      homeSelfCare: ['Recent uncomplicated mechanical lower back muscle strain with ZERO cauda equina signs (normal bladder/bowel/groin sensation), normal leg strength, and no fever, cancer history, or major trauma — manage safely at home with gentle walking, heat/ice, and short-term safe OTC relief']
    },
    clinicalPearls: [
      'Cauda Equina Syndrome requires urgent surgical decompression (ideally within 24–48 hours) to prevent permanent paralysis and incontinence — always ask explicitly about bladder, bowel, and groin numbness.',
      'Routine MRI within the first month of uncomplicated low back pain rarely changes management and often finds incidental age-related disc bulges.'
    ],
    calculators: ['vitals_check'],
    references: ['ACP Noninvasive Treatments for Low Back Pain Guideline', 'NICE Low Back Pain & Sciatica Guidance', 'NIH MedlinePlus: Back Pain'],
    relatedIds: ['kidney-stones', 'uti-pyelonephritis', 'acute-abdomen-ectopic', 'constipation-bowel-obstruction', 'otc-analgesics-safety']
  },
  {
    id: 'ankle-joint-sprains',
    title: 'Ankle & Joint Sprains (Ottawa Ankle Rules)',
    category: 'msk_derm',
    acuityRange: 'Tier 3–5 (Fracture Screen → RICE)',
    defaultMaxTier: 5,
    icd10Hint: 'S93.4',
    aliases: ['twisted ankle', 'sprained ankle', 'rolled ankle', 'broken ankle', 'joint sprain'],
    summary:
      'Acute ankle and joint sprains involve stretched or torn ligaments after twisting or rolling an ankle/joint. The validated Ottawa Ankle Rules help determine whether X-ray evaluation is needed to rule out a fracture versus safe home conservative management.',
    primarySymptoms: ['joint pain after twisting', 'ankle swelling', 'bruising', 'pain bearing weight'],
    associatedSymptoms: ['stiffness', 'tenderness over outer ankle ligaments'],
    redFlags: [
      'Visible joint deformity, bone protruding through skin (open fracture), or pale/cold/numb toes (neurovascular compromise — Call 911 / ER IMMEDIATELY)',
      'Complete inability to take 4 weight-bearing steps (even limping) immediately after injury and now (Ottawa positive — needs X-ray)',
      'Direct bony tenderness along the posterior edge/tip of the inner or outer ankle bone (malleoli), the navicular (mid-inner foot), or base of the 5th metatarsal (outer mid-foot)',
      'Sudden loud "pop" at the back of the heel with inability to stand on tiptoes (possible Achilles tendon rupture)'
    ],
    historyQuestions: [
      'Neurovascular & Deformity Check: Does the ankle/foot look visibly crooked, and are your toes warm, pink, with normal feeling?',
      'Ottawa Ankle Check: Can you take 4 steps on the foot (even limping)? Is it tender right on the hard ankle bones or outer mid-foot bone, or only over the soft swollen area in front of the bone?',
      'Mechanism: Did you roll the ankle inward, hear a snap at the back of the heel, or fall from height?'
    ],
    differentialDiagnoses: [
      { articleId: 'deep-vein-thrombosis', label: 'Deep Vein Thrombosis (DVT)', distinguishingClue: 'Spontaneous unilateral calf swelling/pain without a clear twisting injury, or after cast immobilization.', mustNotMiss: true },
      { articleId: 'cellulitis-skin-abscess', label: 'Cellulitis / Septic Joint', distinguishingClue: 'Spreading hot skin redness, fever, or severely swollen hot joint WITHOUT trauma.', mustNotMiss: true }
    ],
    riskFactors: ['Basketball, soccer, trail running, uneven surfaces', 'Prior ankle sprains (chronic instability)', 'Osteoporosis (higher fracture risk)'],
    diagnosticWorkup: ['Ottawa Ankle & Foot Rules to decide on plain X-rays', 'Physical exam for ligament stability and Achilles integrity'],
    causes: [
      'Inversion injuries (rolling the foot inward) stretch or tear the lateral ankle ligaments—most commonly the anterior talofibular ligament (ATFL)—accounting for ~85% of ankle sprains.',
      'Eversion or external-rotation trauma can injure the medial deltoid ligament or the high-ankle syndesmosis between the tibia and fibula, which heals much more slowly.',
      'Higher-energy twists, landings, or falls can avulse bone at the malleoli, navicular, or 5th metatarsal base, or rupture the Achilles tendon.'
    ],
    atypicalPresentations: [
      'Children and adolescents with open growth plates (physes) often sustain Salter-Harris growth plate fractures rather than simple ligament sprains because their ligaments are stronger than the adjacent physis—even when initial X-rays appear normal.',
      'Older adults and individuals with osteoporosis can experience significant malleolar or midfoot fractures from low-energy twisting injuries.',
      'People with diabetic peripheral neuropathy may feel surprisingly little pain despite severe ankle fracture, dislocation, or developing Charcot arthropathy.'
    ],
    clinicalTreatments: [
      'Clinicians typically recommend functional rehabilitation (semi-rigid lace-up ankle brace or air stirrup) rather than prolonged rigid casting for uncomplicated Grade I–II sprains.',
      'Guided physical therapy focusing on early range of motion, peroneal strengthening, and balance/proprioception retraining helps restore stability.',
      'Displaced fractures, unstable high-ankle syndesmotic tears, or complete Achilles tendon ruptures are evaluated by orthopedics for immobilization or surgical repair.'
    ],
    complicationsAndOutlook: [
      'Mild Grade I sprains typically improve over 1–3 weeks, while moderate-to-severe Grade II–III or high-ankle sprains can take 6–12+ weeks for full return to sports.',
      'Inadequate rehabilitation commonly leads to chronic ankle instability, recurrent sprains, persistent swelling, or post-traumatic osteoarthritis.',
      'Missed fractures, Achilles ruptures, or prolonged immobilization without movement can result in malunion, chronic weakness, or deep vein thrombosis.'
    ],
    prevention: [
      'Complete progressive balance and ankle-strengthening exercises (such as single-leg stance and resistance-band training) after any prior sprain to rebuild joint proprioception.',
      'Use supportive, well-fitting athletic footwear appropriate for the surface and consider a lace-up ankle brace during high-risk cutting sports if you have a history of recurrent sprains.',
      'Warm up dynamically before exercise and watch for uneven terrain, wet surfaces, or poor lighting.'
    ],
    medlinePlusId: 'mp-sprains-and-strains',
    selfCareAndManagement: [
      'If Ottawa rules are negative (can walk 4 steps, no bony tenderness, no deformity/numbness): follow PEACE & LOVE / RICE — Rest from painful impact, Ice 15–20 min wrapped in cloth every 2–3 hrs, gentle Compression wrap (snug, NOT tight enough to cause numbness/blue toes), and Elevation above heart level.',
      'Safe OTC pain relievers if medically appropriate; begin gentle pain-free ankle range-of-motion exercises after 48–72 hours to prevent stiffness.'
    ],
    contraindicationsAndCautions: [
      'Never wrap an elastic bandage so tightly that toes feel numb, tingly, cold, or discolored.',
      'Do not put ice directly on bare skin (risk of frostbite).'
    ],
    whenToSeekCare: {
      emergency911: ['Open fracture (bone through skin), severe bleeding, or pulseless/cold/white foot'],
      emergencyDeptNow: ['Visible deformity, numbness/tingling in foot/toes, or severe high-energy trauma'],
      urgentSameDay: ['Ottawa Ankle Rules positive (cannot bear weight for 4 steps or bony tenderness over ankle/mid-foot bones) or suspected Achilles rupture — needs X-ray'],
      routinePrimaryCare: ['Mild sprain not steadily improving after 5–7 days or recurrent ankle instability (physical therapy referral)'],
      homeSelfCare: ['Ottawa-negative mild ankle sprain (able to walk >= 4 steps, zero bony tenderness over ankle/mid-foot bones, no deformity/numbness) — manage safely at home with RICE / PEACE & LOVE and gradual pain-free motion']
    },
    clinicalPearls: [
      'Ottawa Ankle Rules have ~98–99% sensitivity for clinically significant ankle/mid-foot fractures — making them one of the best telehealth triage screens for X-ray necessity.',
      'Bruising tracking down toward the heel/toes over days 2–4 is normal gravity drainage of blood and does not by itself prove a fracture.'
    ],
    calculators: ['vitals_check'],
    references: ['Stiell et al. Ottawa Ankle Rules Validation', 'British Journal of Sports Medicine PEACE & LOVE Sprain Framework', 'NIH MedlinePlus: Sprains and Strains'],
    relatedIds: ['deep-vein-thrombosis', 'cellulitis-skin-abscess', 'otc-analgesics-safety', 'minor-burns-wound-care']
  },
  {
    id: 'cellulitis-skin-abscess',
    title: 'Cellulitis & Cutaneous Skin Abscess',
    category: 'msk_derm',
    acuityRange: 'Tier 1–3 (ER if Rapid/Systemic · Urgent for Antibiotics)',
    defaultMaxTier: 3,
    icd10Hint: 'L03 / L02',
    aliases: ['skin infection', 'cellulitis', 'boil', 'abscess', 'infected cut', 'spreading redness', 'MRSA'],
    summary:
      'Cellulitis is a bacterial infection of the deeper skin layers causing expanding redness, warmth, swelling, and tenderness; a cutaneous abscess is a localized, painful pus-filled pocket ("boil"). Both require timely clinician evaluation (antibiotics for cellulitis; safe incision & drainage for abscesses), and rapid progression or systemic toxicity signals a surgical emergency.',
    primarySymptoms: ['expanding skin redness', 'warm tender skin', 'localized swelling', 'painful pus-filled bump'],
    associatedSymptoms: ['fever', 'chills', 'red streaks tracking up limb', 'pus drainage', 'swollen nearby lymph nodes'],
    redFlags: [
      'Rapidly spreading redness (over hours), severe pain OUT OF PROPORTION to how the skin looks, purplish/black skin patches, skin blisters/bullae, or crackling under skin (concern for necrotizing fasciitis — Call 911 / ER IMMEDIATELY)',
      'Fever (>= 100.4°F), chills, confusion, rapid heart rate, or dizziness (possible sepsis)',
      'Redness/swelling involving the EYE/eyelids, central face, hands/joints, groin, or in someone with diabetes, poor circulation, or immunosuppression',
      'Animal or human bite wound becoming red/swollen/warm (needs prompt specialized antibiotic coverage)'
    ],
    historyQuestions: [
      'Speed & Systemic Check: How fast is the redness spreading (mark the border gently with a pen and note the time!), and do you have fever, chills, or severe disproportionate pain?',
      'Location & Fluctuance: Is it on the face/near an eye/over a joint, and is there a soft, squishy pus pocket versus flat spreading redness?',
      'Risk Factors: Do you have diabetes, poor leg circulation, lymphedema, immunosuppression, or was this caused by an animal/human bite?'
    ],
    differentialDiagnoses: [
      { articleId: 'deep-vein-thrombosis', label: 'Deep Vein Thrombosis (DVT)', distinguishingClue: 'Unilateral swollen tender calf with subtle or absent bright surface erythema.', mustNotMiss: true },
      { articleId: 'sepsis', label: 'Sepsis / Necrotizing Soft Tissue Infection', distinguishingClue: 'Fever, hypotension, tachycardia, confusion, skin discoloration, or extreme pain.', mustNotMiss: true },
      { articleId: 'contact-dermatitis-eczema', label: 'Contact Dermatitis / Stasis Dermatitis', distinguishingClue: 'Intensely itchy rash (often bilateral on lower legs in stasis dermatitis) WITHOUT fever or severe tenderness.', mustNotMiss: false },
      { articleId: 'herpes-zoster-shingles', label: 'Herpes Zoster (Shingles)', distinguishingClue: 'Clustered clear blisters strictly along one side of a single nerve band with burning pain.', mustNotMiss: false }
    ],
    riskFactors: ['Skin breaks, cuts, bug bites, athlete’s foot cracks', 'Diabetes or peripheral vascular disease', 'Lymphedema or chronic leg swelling', 'Immunosuppression', 'Prior MRSA colonization'],
    diagnosticWorkup: ['Clinical exam +/- bedside ultrasound to differentiate abscess from cellulitis', 'Blood cultures/labs only if systemic illness, severe infection, or immunocompromised'],
    causes: [
      'Non-purulent cellulitis is most often caused by beta-hemolytic Streptococcus species (such as Group A Strep) or Staphylococcus aureus entering the dermis and subcutaneous tissue through microscopic skin breaks.',
      'Cutaneous abscesses (boils/furuncles) are most commonly caused by Staphylococcus aureus, including community-associated MRSA, forming a localized walled-off collection of pus.',
      'Entry portals frequently include interdigital athlete’s foot (tinea pedis) fissures, minor cuts, insect bites, venous stasis skin cracking, injection sites, or animal/human bites (e.g., Pasteurella).'
    ],
    atypicalPresentations: [
      'On darker skin tones (Fitzpatrick IV–VI), classic bright pink or red erythema may be subtle or appear violaceous, dark brown, or dusky—making skin warmth, swelling, induration, and tenderness essential primary clues.',
      'People with diabetes or peripheral neuropathy may develop severe limb-threatening foot cellulitis or deep-space infection with minimal pain and without a fever.',
      'Older adults and immunocompromised patients can present with early sepsis, confusion, or rapid soft-tissue spread before prominent surface redness develops.'
    ],
    clinicalTreatments: [
      'Uncomplicated non-purulent cellulitis is typically treated with clinician-prescribed oral antibiotics targeting streptococci (with added MRSA coverage if purulent, bite-related, or high-risk).',
      'Cutaneous abscesses require sterile in-office incision and drainage (I&D) as the definitive treatment, with oral antibiotics added when there is surrounding cellulitis, systemic illness, or immunocompromise.',
      'Severe, rapidly progressive, facial/orbital, or systemic infections require inpatient IV antibiotics and close monitoring.',
      'Suspected necrotizing soft-tissue infection demands immediate emergency surgical debridement alongside broad-spectrum IV antibiotics.'
    ],
    complicationsAndOutlook: [
      'Uncomplicated cellulitis typically stabilizes within 24–48 hours of starting appropriate antibiotics (mild transient spreading on day 1 can occur from inflammatory release) and resolves over 7–14 days.',
      'Untreated skin infections can progress to deep abscess, bacteremia/sepsis, osteomyelitis (bone infection), septic arthritis, or necrotizing fasciitis.',
      'Repeated episodes of lower-extremity cellulitis can damage lymphatic vessels, creating a cycle of chronic lymphedema and recurrent infections.'
    ],
    prevention: [
      'Wash minor cuts, scrapes, and bites promptly with soap and clean running water, and keep wounds moisturized and covered until healed.',
      'Treat underlying skin barrier breaks—especially athlete’s foot (cracks between toes), eczema, and dry fissured skin—to eliminate bacterial entry points.',
      'Manage chronic leg swelling (compression therapy if cleared by a clinician) and optimize blood glucose control in diabetes, including daily foot checks.',
      'Prevent MRSA spread by avoiding shared towels, razors, or athletic gear and washing hands thoroughly after touching any draining wound.'
    ],
    medlinePlusId: 'mp-cellulitis',
    selfCareAndManagement: [
      'Draw a light pen line along the current outer edge of the redness with the time — this gives the clinician objective proof of spread speed.',
      'Elevate an affected arm/leg to reduce swelling, keep wounds clean/covered, and arrange same-day medical evaluation (oral antibiotics or drainage cannot be substituted with OTC creams alone).',
      'For a small early localized boil without red flags, warm moist compresses 10–15 min 3–4x/day may help comfort — NEVER squeeze or cut open an abscess at home.'
    ],
    contraindicationsAndCautions: [
      'NEVER squeeze, pop, or lance a boil/abscess at home (especially on the face/nose) — doing so pushes bacteria deeper into the bloodstream.',
      'OTC triple antibiotic ointment does NOT treat established cellulitis below the skin surface.'
    ],
    whenToSeekCare: {
      emergency911: ['Severe disproportionate pain, black/purple skin patches, blisters, crackling under skin, or fever + confusion/fainting'],
      emergencyDeptNow: ['Rapidly expanding redness over hours, fever/chills, facial/orbital involvement, diabetic foot infection, or immunocompromised patient'],
      urgentSameDay: ['Suspected uncomplicated cellulitis (expanding warm tender redness), painful pus-filled abscess, or infected animal/human bite'],
      routinePrimaryCare: ['Follow-up wound check after antibiotics/drainage or treating underlying athlete’s foot to prevent recurrence']
    },
    clinicalPearls: [
      'Bilateral symmetric lower-leg redness and itching without fever is almost always venous stasis dermatitis, NOT bilateral cellulitis (true bilateral leg cellulitis is exceedingly rare).',
      'Pen-marking the erythema margin with a timestamp is an iconic nursing triage tip that clinicians love.'
    ],
    calculators: ['qsofa', 'vitals_check'],
    references: ['IDSA Skin and Soft Tissue Infection Guidelines', 'CDC MRSA & Skin Infections', 'NIH MedlinePlus: Cellulitis'],
    relatedIds: ['sepsis', 'deep-vein-thrombosis', 'minor-burns-wound-care', 'contact-dermatitis-eczema', 'herpes-zoster-shingles']
  },
  {
    id: 'contact-dermatitis-eczema',
    title: 'Contact Dermatitis & Eczema Flare',
    category: 'msk_derm',
    acuityRange: 'Tier 5 Home Care (Tier 3/4 if severe, > 20% BSA, or infected)',
    defaultMaxTier: 5,
    icd10Hint: 'L25 / L20',
    aliases: ['poison ivy', 'skin rash', 'itchy rash', 'eczema', 'allergic skin rash', 'contact dermatitis'],
    summary:
      'Contact dermatitis (e.g., poison ivy, nickel, fragrances, harsh soaps) and atopic dermatitis (eczema) cause red, intensely itchy, dry, scaly, or blistered localized skin patches without systemic illness. Confirming the absence of anaphylaxis, secondary bacterial infection, or severe drug-reaction red flags allows safe conservative care.',
    primarySymptoms: ['itchy red rash', 'dry scaly patches', 'localized small blisters (e.g., linear streaks in poison ivy)', 'skin irritation'],
    associatedSymptoms: ['burning or stinging skin', 'mild localized swelling', 'cracked dry skin'],
    redFlags: [
      'Rash accompanied by lip/tongue/throat swelling, wheezing, or dizziness (Call 911 — Anaphylaxis)',
      'Painful widespread skin blistering, peeling/sloughing skin, or sores inside the mouth, eyes, or genitals after starting a NEW medication (possible Stevens-Johnson Syndrome — Emergency Dept IMMEDIATELY)',
      'High fever with purple/red non-blanching pinpoint spots (petechiae — Call 911 / ER)',
      'Signs of secondary infection: spreading warmth, honey-colored crusting/pus, severe tenderness, or red streaks'
    ],
    historyQuestions: [
      'Systemic & Drug Reaction Screen: Do you have ANY fever, mouth/eye sores, blistering/peeling skin, breathing trouble, or did you start a new prescription medication in the last 1–6 weeks?',
      'Exposure Clues: Any recent hiking/brush contact (poison ivy), new detergent, lotion, jewelry, adhesive, or history of eczema?',
      'Location & Extent: Is the rash limited to one area, or involving the face, eyes, genitals, or > 20% of the body?'
    ],
    differentialDiagnoses: [
      { articleId: 'urticaria-angioedema', label: 'Urticaria (Hives)', distinguishingClue: 'Raised smooth migratory welts that fade and reappear in new spots within 24 hours.', mustNotMiss: false },
      { articleId: 'herpes-zoster-shingles', label: 'Herpes Zoster (Shingles)', distinguishingClue: 'Painful/burning grouped blisters strictly confined to ONE side of the body in a band.', mustNotMiss: false },
      { articleId: 'cellulitis-skin-abscess', label: 'Cellulitis / Secondary Infection', distinguishingClue: 'Hot, increasingly painful spreading redness or pus.', mustNotMiss: true },
      { articleId: 'anaphylaxis', label: 'Anaphylaxis / Severe Drug Reaction', distinguishingClue: 'Airway/breathing symptoms or mucosal sores + fever.', mustNotMiss: true }
    ],
    riskFactors: ['History of eczema, asthma, or seasonal allergies', 'Outdoor plant exposures (urushiol in poison ivy/oak/sumac)', 'Frequent handwashing or irritant chemicals', 'Fragrances, nickel, topical neomycin'],
    diagnosticWorkup: ['Clinical visual pattern; patch testing by dermatologist if chronic/recurrent'],
    causes: [
      'Irritant contact dermatitis (~80% of contact cases) occurs from direct chemical or physical disruption of the skin barrier by soaps, solvents, detergents, friction, or frequent handwashing.',
      'Allergic contact dermatitis is a delayed (Type IV) cell-mediated hypersensitivity reaction—typically erupting 24–72 hours after exposure to triggers like urushiol (poison ivy/oak/sumac), nickel, fragrances, preservatives, or topical neomycin.',
      'Atopic dermatitis (eczema) stems from a combination of genetic skin-barrier dysfunction (such as filaggrin deficiency), immune dysregulation, environmental dryness, and skin microbiome shifts.'
    ],
    atypicalPresentations: [
      'On medium-to-dark skin tones, eczema and contact dermatitis often appear violet, ashen gray, or dark brown rather than bright red, and frequently leave post-inflammatory hyper- or hypopigmentation.',
      'Infants with eczema classically develop red, weeping, or crusted patches on the cheeks, scalp, and outer arms/legs (usually sparing the diaper area), whereas older children and adults show dry, thickened plaques in elbow and knee creases.',
      'Older adults may present with widespread dry "winter itch" (asteatotic eczema) or lower-leg venous stasis dermatitis that mimics bacterial cellulitis.'
    ],
    clinicalTreatments: [
      'Clinicians commonly prescribe potency-matched topical corticosteroids (lower potency for face/folds, higher potency for thick trunk/limb plaques) to calm acute inflammation.',
      'For sensitive skin areas (eyelids, face, groin) or frequent eczema maintenance, steroid-sparing topical calcineurin inhibitors, PDE4 inhibitors, or topical JAK inhibitors may be discussed.',
      'Severe allergic contact dermatitis (such as extensive poison ivy involving > 20% body surface, face, or genitals) often requires a multi-week prescription oral steroid taper (typically 14–21 days to prevent rebound flaring).',
      'Moderate-to-severe chronic atopic dermatitis unresponsive to topicals may be evaluated by dermatology for phototherapy or targeted systemic biologic/immunomodulatory therapies.'
    ],
    complicationsAndOutlook: [
      'Once the trigger is removed, mild contact dermatitis generally clears within 2–4 weeks; atopic dermatitis is a chronic relapsing-remitting condition that often improves with age and consistent barrier care.',
      'Repeated scratching breaks the skin barrier and can lead to secondary bacterial infection (impetigo or cellulitis) or widespread viral superinfection (eczema herpeticum).',
      'Chronic untreated itch disrupts sleep, impairs quality of life, and causes skin thickening (lichenification) or prolonged pigment changes.'
    ],
    prevention: [
      'Restore and protect the skin barrier daily with thick, fragrance-free, dye-free ointments or ceramide creams immediately after brief lukewarm showers ("soak and seal").',
      'Wear protective gloves for wet work or chemicals, choose fragrance-free gentle cleansers and laundry detergents, and learn to identify and avoid poison ivy/oak/sumac outdoors.',
      'For recurrent unexplained contact flares, dermatologist-guided patch testing can pinpoint specific chemical or metal allergens to avoid long term.'
    ],
    medlinePlusId: 'mp-eczema',
    selfCareAndManagement: [
      'Identify and wash off triggers promptly (soap and cool water for poison ivy oils, plus wash clothing/pet fur).',
      'Apply cool wet compresses, fragrance-free thick emollient ointments/creams (petroleum jelly, ceramide creams), colloidal oatmeal baths, and short-term OTC 1% hydrocortisone cream (avoiding thin facial/eyelid/groin skin unless advised).',
      'Oral non-drowsy OTC antihistamines may help itch (though topical steroids/emollients are primary for contact dermatitis).'
    ],
    contraindicationsAndCautions: [
      'Avoid topical diphenhydramine (Benadryl cream) or topical benzocaine/neomycin on rashes — they frequently cause secondary allergic sensitization.',
      'Do NOT pop poison ivy blisters (the fluid inside does NOT spread poison ivy, and intact blister roofs prevent bacterial infection).'
    ],
    whenToSeekCare: {
      emergency911: ['Any throat/tongue swelling, wheezing, or non-blanching purple rash + fever'],
      emergencyDeptNow: ['Mouth/eye/genital sores with painful blistering rash after a new medication (possible SJS/TEN) or facial swelling closing an eye'],
      urgentSameDay: ['Severe poison ivy involving face/eyes/genitals or > 20% body surface (often needs clinician-prescribed oral steroid taper), or signs of bacterial infection'],
      routinePrimaryCare: ['Persistent itchy rash not improving after 1–2 weeks of gentle skin care or frequent eczema flares'],
      homeSelfCare: ['Localized mild poison ivy or mild eczema flare (< 20% body surface, sparing face/eyes/genitals) with ZERO fever, mouth/eye sores, breathing trouble, or infection signs — manage safely at home with cool compresses, fragrance-free emollients, and short-term OTC 1% hydrocortisone']
    },
    clinicalPearls: [
      'Always ask about NEW medications started within the past 1–8 weeks (antibiotics, sulfa drugs, anticonvulsants, allopurinol, NSAIDs) whenever triaging an unexplained widespread rash.',
      'Poison ivy blister fluid is NOT contagious — new patches appearing over days reflect delayed reactions to slower-absorbing urushiol on thicker skin or unwashed gear.'
    ],
    calculators: ['vitals_check'],
    references: ['AAD Contact Dermatitis & Atopic Dermatitis Guidelines', 'NIH MedlinePlus: Contact Dermatitis & Eczema'],
    relatedIds: ['urticaria-angioedema', 'herpes-zoster-shingles', 'cellulitis-skin-abscess', 'anaphylaxis', 'allergic-rhinitis']
  },
  {
    id: 'herpes-zoster-shingles',
    title: 'Herpes Zoster (Shingles)',
    category: 'msk_derm',
    acuityRange: 'Tier 2–3 (ER if Near Eye · Urgent <= 72h Antivirals)',
    defaultMaxTier: 3,
    icd10Hint: 'B02',
    aliases: ['shingles', 'zoster', 'painful one-sided blisters', 'burning nerve rash'],
    summary:
      'Shingles is reactivation of the chickenpox virus (varicella-zoster) along a single sensory nerve root (dermatome), causing burning, tingling, or sharp nerve pain followed 1–5 days later by clustered fluid-filled blisters strictly on ONE side of the body (not crossing the midline). Starting clinician-prescribed antivirals within 72 hours of rash onset significantly speeds healing and lowers long-term nerve pain (postherpetic neuralgia).',
    primarySymptoms: ['one-sided burning or tingling pain', 'clustered fluid-filled blisters on one side', 'band-like red rash not crossing midline'],
    associatedSymptoms: ['skin hypersensitivity to light touch', 'fatigue', 'mild headache', 'low-grade fever'],
    redFlags: [
      'Rash or blisters on the FOREHEAD, EYELID, around the EYE, or TIP OF THE NOSE (Hutchinson sign) — sight-threatening Herpes Zoster Ophthalmicus (Emergency Dept / Urgent Ophthalmology IMMEDIATELY)',
      'Ear pain with blisters in/around the ear canal and same-sided facial droop/weakness or severe vertigo (Ramsay Hunt syndrome — ER / Urgent)',
      'Widespread blisters scattered across multiple body regions (> 20 lesions outside main band), severe headache/confusion, or occurring in an immunocompromised / chemotherapy patient'
    ],
    historyQuestions: [
      'Eye, Ear & Midline Check (CRITICAL): Where exactly is the rash located — is ANY part near your eye, forehead, nose tip, or ear? Does it stay strictly on one side of your body?',
      'Exact Rash Timing: How many hours/days ago did the FIRST blister appear? (Oral antivirals work best within 72 hours of rash onset)',
      'Immune Status & Contacts: Are you immunocompromised, pregnant, or in close contact with pregnant people, newborns, or anyone who hasn’t had chickenpox/vaccine?'
    ],
    differentialDiagnoses: [
      { articleId: 'contact-dermatitis-eczema', label: 'Contact Dermatitis (Poison Ivy)', distinguishingClue: 'Intensely itchy rather than deep burning nerve pain; follows exposure pattern rather than strict unilateral dermatome.', mustNotMiss: false },
      { articleId: 'cellulitis-skin-abscess', label: 'Cellulitis', distinguishingClue: 'Diffuse warm tender erythema without grouped clear vesicles along a dermatome (can superinfect open shingles lesions).', mustNotMiss: true },
      { articleId: 'conjunctivitis-red-eye', label: 'Herpes Zoster Ophthalmicus', distinguishingClue: 'Eye redness, pain, or nose-tip/forehead vesicles requiring immediate eye evaluation.', mustNotMiss: true }
    ],
    riskFactors: ['Prior chickenpox infection', 'Age >= 50', 'Immunosuppression, cancer therapy, or chronic steroids', 'Physical/emotional stress or severe illness'],
    diagnosticWorkup: ['Usually clinical based on classic unilateral dermatomal vesicles; PCR swab if atypical'],
    causes: [
      'Herpes zoster is caused by reactivation of latent varicella-zoster virus (VZV), the same virus responsible for primary chickenpox, which remains dormant in sensory dorsal root or cranial nerve ganglia for decades.',
      'Reactivation occurs when VZV-specific cell-mediated immunity declines—most commonly with advancing age (>= 50 years), immunosuppressive medications, malignancy, or physiologic stress.',
      'The reactivated virus travels down a single unilateral sensory nerve to the skin, producing localized nerve inflammation (neuritis) and grouped dermatomal blisters.'
    ],
    atypicalPresentations: [
      'Prodromal nerve pain (burning, stabbing, or hypersensitivity) often precedes the rash by 1–5 days and can mimic heart attack, kidney stone, gallbladder pain, or sciatica depending on the affected nerve.',
      'On darker skin tones, early erythematous plaques beneath zoster vesicles can look purplish, dark brown, or subtle, delaying visual recognition until blisters emerge.',
      'Immunocompromised patients and older adults may develop disseminated shingles across multiple dermatomes, internal organ involvement, or "zoster sine herpete" (dermatomal nerve pain with minimal or no visible rash).'
    ],
    clinicalTreatments: [
      'Clinicians typically prescribe oral antiviral medications (such as valacyclovir, famciclovir, or acyclovir)—most effective when started within 72 hours of rash onset—to shorten viral shedding, speed healing, and lower nerve-pain risk.',
      'Severe disseminated zoster, ophthalmic/CNS involvement, or shingles in heavily immunocompromised patients often requires inpatient IV acyclovir and specialist ophthalmology or infectious disease co-management.',
      'For acute severe neuropathic pain or persistent postherpetic neuralgia, physicians may discuss neuropathic agents (such as gabapentinoids or tricyclic antidepressants) or prescription topical lidocaine patches once lesions heal.',
      'Secondary bacterial skin superinfection of open lesions is evaluated for targeted oral antibiotics.'
    ],
    complicationsAndOutlook: [
      'Uncomplicated shingles blisters typically crust over within 7–10 days and skin heals over 2–4 weeks.',
      'Postherpetic neuralgia (PHN)—chronic burning nerve pain lasting >= 3 months after the rash clears—affects ~10–18% of patients overall and rises sharply with age.',
      'Cranial nerve involvement can cause vision loss from corneal scarring (herpes zoster ophthalmicus), facial paralysis/hearing loss (Ramsay Hunt syndrome), or rarely encephalitis and post-zoster stroke risk.'
    ],
    prevention: [
      'CDC recommends the 2-dose recombinant zoster vaccine (Shingrix) for all immunocompetent adults aged >= 50 years (even if they previously had shingles or received the older Zostavax vaccine) and for immunocompromised adults aged >= 19 years.',
      'Routine childhood varicella (chickenpox) vaccination reduces primary wild-type VZV infection and lifetime zoster burden.',
      'Keep active shingles blisters covered and wash hands frequently until all lesions have fully crusted to prevent transmitting chickenpox to non-immune pregnant people, newborns, and immunocompromised contacts.'
    ],
    medlinePlusId: 'mp-shingles',
    selfCareAndManagement: [
      'Seek prompt same-day clinician evaluation (ideally within 72 hours of rash appearance) for prescription antiviral evaluation.',
      'Keep the rash clean, loosely covered (prevents transmitting chickenpox virus to non-immune contacts), use cool damp compresses, and manage pain with safe OTC analgesics while awaiting care.'
    ],
    contraindicationsAndCautions: [
      'Until ALL blisters have completely crusted over, avoid close contact with pregnant people who never had chickenpox, premature/newborn infants, and immunocompromised individuals.',
      'Never put antibiotic ointments or heavy irritants on intact blisters unless advised by a clinician.'
    ],
    whenToSeekCare: {
      emergency911: ['Confusion, severe headache + stiff neck, or severe breathing distress'],
      emergencyDeptNow: ['Blisters on forehead, eyelid, eye, or tip of nose; facial weakness + ear blisters; widespread disseminated blisters; or severely immunocompromised'],
      urgentSameDay: ['Uncomplicated shingles on the trunk, chest, back, or limbs within 72 hours of rash onset (Tier 3 Urgent Care / Same-Day Clinic for oral antivirals — NOT Tier 2 ER unless eye/forehead/nose tip, ear + facial droop, dissemination, or immunocompromise is present)'],
      routinePrimaryCare: ['Shingrix vaccination planning (recommended for adults >= 50 and immunocompromised adults >= 19) after recovery']
    },
    clinicalPearls: [
      'The 72-hour antiviral window makes suspected shingles a clear Tier 3 (Same-Day / Within 24h) priority even when uncomplicated.',
      'Blisters on the tip of the nose (nasociliary nerve — Hutchinson sign) mandate immediate eye evaluation because the same nerve supplies the cornea.'
    ],
    calculators: ['vitals_check'],
    references: ['CDC Shingles (Herpes Zoster) Clinical Overview', 'IDSA / AAD Herpes Zoster Management', 'NIH MedlinePlus: Shingles'],
    relatedIds: ['conjunctivitis-red-eye', 'otitis-media-externa', 'contact-dermatitis-eczema', 'cellulitis-skin-abscess', 'otc-analgesics-safety']
  },
  {
    id: 'urticaria-angioedema',
    title: 'Urticaria (Hives) & Angioedema',
    category: 'msk_derm',
    acuityRange: 'Tier 1–5 (Rule Out Anaphylaxis First)',
    defaultMaxTier: 4,
    icd10Hint: 'L50 / T78.3',
    aliases: ['hives', 'welts', 'angioedema', 'swollen lips', 'allergic hives'],
    summary:
      'Acute urticaria (hives) consists of raised, itchy, red or skin-colored welts that blanch when pressed and migrate (each individual welt fades within 24 hours while new ones appear). Viral infections, foods, medications, or stress commonly trigger acute hives. The critical triage step is ALWAYS excluding anaphylaxis or airway angioedema.',
    primarySymptoms: ['itchy raised welts', 'hives that move around', 'localized lip or eyelid swelling'],
    associatedSymptoms: ['flushing', 'stinging or burning welts', 'recent viral illness or new food/med'],
    redFlags: [
      'ANY throat tightness, tongue swelling, hoarse voice, trouble swallowing, wheezing, shortness of breath, or dizziness/fainting (Call 911 — Anaphylaxis!)',
      'Hives accompanied by abdominal cramping or vomiting after a food/sting/medication exposure (multi-system anaphylaxis — Call 911)',
      'Progressive lip/facial/tongue swelling in someone taking an ACE inhibitor blood pressure pill (e.g., lisinopril, enalapril, benazepril — bradykinin angioedema does NOT respond to antihistamines and can threaten the airway -> ER IMMEDIATELY)',
      'Individual welts lasting > 24 hours leaving dark bruises, or accompanied by high fever and joint swelling (possible urticarial vasculitis)'
    ],
    historyQuestions: [
      'Anaphylaxis Screen FIRST: Are you having ANY throat/tongue swelling, hoarse voice, wheezing, shortness of breath, stomach cramps/vomiting, or dizziness?',
      'Medication & Trigger Check: Have you started a new medication, eaten a new food, been stung, had a recent viral cold, OR do you take an ACE inhibitor (lisinopril, ramipril, enalapril)?',
      'Behavior of Welts: Do individual welts disappear within 24 hours without bruising, and have you tried an OTC non-drowsy antihistamine?'
    ],
    differentialDiagnoses: [
      { articleId: 'anaphylaxis', label: 'Anaphylaxis', distinguishingClue: 'Multi-system involvement (airway, breathing, GI, or hypotension) — immediate epinephrine + 911.', mustNotMiss: true },
      { articleId: 'contact-dermatitis-eczema', label: 'Contact Dermatitis', distinguishingClue: 'Fixed red scaly/blistered patches staying in one exact spot for days rather than migratory welts.', mustNotMiss: false },
      { articleId: 'allergic-rhinitis', label: 'Allergic Reaction / Rhinitis', distinguishingClue: 'Coexisting nasal/eye allergy symptoms.', mustNotMiss: false }
    ],
    riskFactors: ['Viral infections (#1 cause of acute hives in children)', 'Medication reactions (antibiotics, NSAIDs, ACE inhibitors)', 'Food or insect allergies', 'Physical triggers (heat, cold, pressure, stress)'],
    diagnosticWorkup: ['Clinical history and airway check; extensive allergy lab panels are rarely helpful for a single uncomplicated acute viral hive episode'],
    causes: [
      'Hives (urticaria) result from mast cell and basophil degranulation in the superficial dermis releasing histamine and inflammatory mediators, causing transient plasma leakage and itchy raised wheals.',
      'Acute urticaria (< 6 weeks) is most frequently triggered by viral respiratory/GI infections (especially in children), foods, medications (beta-lactam antibiotics, NSAIDs), insect stings, or physical stimuli (pressure, cold, heat, exercise); many episodes remain idiopathic.',
      'Angioedema involves deeper subcutaneous or submucosal swelling—either histamine-mediated (allergic/urticarial) or bradykinin-mediated (most commonly from ACE inhibitors like lisinopril, or rare hereditary C1-esterase inhibitor deficiency).'
    ],
    atypicalPresentations: [
      'On darker skin tones, urticarial wheals often appear skin-colored, slightly lighter, or darker/violaceous rather than bright red, making palpable raised borders and intense itch key features.',
      'ACE-inhibitor-induced angioedema characteristically causes painless or tight lip, tongue, or throat swelling WITHOUT itchy hives, can occur after months or years of stable use, and occurs at higher rates in Black adults.',
      'In infants and young children, acute viral hives can look dramatic and ring-shaped (urticaria multiforme) with mild hand/foot swelling, mimicking erythema multiforme or serum sickness while the child remains comfortable and afebrile.'
    ],
    clinicalTreatments: [
      'First-line medical therapy for skin-limited hives is non-sedating second-generation H1 antihistamines; for refractory hives, clinicians may discuss titrated dosing or adding an H2 blocker under medical guidance.',
      'For severe acute allergic flares without anaphylaxis, clinicians occasionally consider a short course of oral corticosteroids.',
      'Any anaphylaxis or airway compromise is treated immediately with intramuscular epinephrine and emergency airway/fluid support.',
      'Bradykinin-mediated angioedema (ACE-inhibitor or hereditary) does NOT respond reliably to antihistamines or steroids—clinicians focus on emergency airway protection, permanently discontinuing the ACE inhibitor, and targeted bradykinin therapies for hereditary cases.'
    ],
    complicationsAndOutlook: [
      'Most acute hives resolve completely within days to 2–6 weeks without scarring or long-term sequelae.',
      'Life-threatening complications include progression to systemic anaphylaxis or rapid upper-airway obstruction from tongue/laryngeal angioedema.',
      'Hives persisting > 6 weeks are classified as chronic spontaneous or inducible urticaria, which can significantly impact sleep and quality of life and benefits from allergist or dermatologist evaluation.'
    ],
    prevention: [
      'Strictly avoid confirmed food, insect, or drug allergens—including permanently avoiding all ACE inhibitors after an episode of ACE-inhibitor angioedema (and documenting the reaction in medical records).',
      'Patients with prior systemic allergic reactions or airway swelling should carry clinician-prescribed epinephrine auto-injectors and maintain a written allergy action plan.',
      'For recurrent inducible hives, minimize known physical triggers (extreme cold, tight friction, excessive heat, or NSAID triggers) and keep a symptom-exposure diary to share with a clinician.'
    ],
    medlinePlusId: 'mp-hives',
    selfCareAndManagement: [
      'ONLY if 100% skin-limited (normal breathing, voice, swallowing, stomach, and alertness): cool compresses/lukewarm showers, loose clothing, avoid scratching/hot showers, and second-generation non-drowsy OTC antihistamines (cetirizine, loratadine, fexofenadine) if safe for you.',
      'Stop any newly started non-essential OTC trigger and inform your prescribing clinician promptly if a prescription drug is suspected.'
    ],
    contraindicationsAndCautions: [
      'Never rely on antihistamines if throat/tongue swelling, wheezing, or dizziness occurs — those require epinephrine and 911.',
      'ACE-inhibitor angioedema (swollen tongue/lips WITHOUT itchy hives) can occur even after YEARS of taking lisinopril and requires immediate Emergency Department airway evaluation.'
    ],
    whenToSeekCare: {
      emergency911: ['Any throat/tongue swelling, wheezing, voice change, vomiting/cramps with hives, or dizziness/collapse'],
      emergencyDeptNow: ['Lip or facial swelling in someone on an ACE inhibitor (lisinopril, etc.), or rapidly spreading facial angioedema'],
      urgentSameDay: ['Severe widespread hives not relieved by OTC antihistamines or accompanied by high fever/joint pain'],
      routinePrimaryCare: ['Hives recurring for > 6 weeks (chronic urticaria) or follow-up allergy evaluation']
    },
    clinicalPearls: [
      'Checking the medication list for ACE inhibitors (-pril drugs) during any lip/tongue swelling call is a high-yield nursing safety catch.',
      'True urticaria lesions migrate — each individual welt fades in < 24 hours with zero bruising left behind.'
    ],
    calculators: ['vitals_check'],
    references: ['AAAAI/ACAAI Acute & Chronic Urticaria Guidelines', 'NIH MedlinePlus: Hives & Angioedema'],
    relatedIds: ['anaphylaxis', 'contact-dermatitis-eczema', 'allergic-rhinitis', 'otc-analgesics-safety']
  },
  {
    id: 'minor-burns-wound-care',
    title: 'Minor Burns, Cuts & Wound Care Triage',
    category: 'msk_derm',
    acuityRange: 'Tier 1–5 (Depth, Location & Bleeding Dependent)',
    defaultMaxTier: 5,
    icd10Hint: 'T30 / T14.1',
    aliases: ['burn', 'scald', 'cut', 'laceration', 'scrape', 'stitches', 'tetanus', 'bleeding cut'],
    summary:
      'Minor superficial (first-degree) and small superficial partial-thickness (second-degree) burns, as well as clean shallow cuts, heal well with gentle cooling/cleaning and moist ointment dressings. Systematic triage screens for severe bleeding, deep/large/high-risk-location burns, stitches-eligible lacerations, bite wounds, and tetanus status.',
    primarySymptoms: ['red painful burn', 'small burn blister', 'skin cut or scrape', 'minor bleeding'],
    associatedSymptoms: ['mild swelling', 'tenderness around wound'],
    redFlags: [
      'Uncontrolled heavy or spurting arterial bleeding that does not stop after 10–15 minutes of firm direct continuous pressure (Call 911)',
      'Burns involving the FACE, EYES, AIRWAY (singed nose hairs/soot/hoarse voice), HANDS, FEET, GENITALS, or MAJOR JOINTS, or encircling a limb',
      'Large burns (> ~3 inches / palm-sized), white/charred/leathery painless burns (full-thickness 3rd degree), electrical burns, or chemical burns (Emergency Dept)',
      'Deep gaping cuts, exposed fat/tendon/bone, numbness/inability to move fingers/toes beyond a cut, or animal/human bites'
    ],
    historyQuestions: [
      'Severity & Location: How large is the burn/cut, what caused it (heat, chemical, electrical, metal, animal bite), and is it on the face, hands, feet, groin, or over a joint?',
      'Bleeding & Function: Has bleeding stopped with firm pressure, and can you move and feel fingers/toes normally past the injury?',
      'Tetanus & Health Risks: When was your last tetanus booster (needed if > 5 years for dirty/deep wounds or > 10 years for clean wounds)? Do you have diabetes or take blood thinners?'
    ],
    differentialDiagnoses: [
      { articleId: 'cellulitis-skin-abscess', label: 'Secondary Wound Infection / Cellulitis', distinguishingClue: 'Worsening redness, warmth, pus, red streaks, or fever developing 24–72+ hours after injury.', mustNotMiss: true },
      { articleId: 'sepsis', label: 'Systemic Wound Sepsis', distinguishingClue: 'Fever, chills, rapid pulse, or confusion following a wound or burn.', mustNotMiss: true }
    ],
    riskFactors: ['Diabetes or poor peripheral circulation (higher foot/wound complications)', 'Blood thinners (prolonged bleeding)', 'Outdated tetanus vaccination', 'Animal/human bites or puncture wounds through shoes'],
    diagnosticWorkup: ['In-person wound exploration for tendon/nerve/foreign-body injury; closure (sutures/glue/staples) ideally within 6–12 hours for eligible clean lacerations'],
    causes: [
      'Thermal burns arise from scalding liquids (most common in young children), hot cooking surfaces, steam, flames, or sun exposure (UV radiation); chemical and electrical burns can inflict deep hidden tissue destruction.',
      'Superficial (1st-degree) burns involve only the epidermis, partial-thickness (2nd-degree) burns damage the dermis and cause painful blisters, and full-thickness (3rd-degree) burns destroy all skin layers and nerve endings.',
      'Acute lacerations, abrasions, puncture wounds, and bites breach the skin’s protective barrier, risking underlying tendon/nerve injury, retained foreign bodies, tetanus, and polymicrobial bacterial infection.'
    ],
    atypicalPresentations: [
      'On darker skin tones, superficial burn redness and early wound-edge erythema can be less visibly red, making warmth, skin tightness, swelling, blistering, and tenderness critical for assessing depth and infection.',
      'People with diabetes or peripheral neuropathy can sustain severe burns (e.g., from heating pads or hot bathwater) or deep foot wounds without sensing pain, dramatically increasing infection and amputation risk.',
      'Electrical burns often show deceptively small surface entry/exit marks despite extensive internal muscle, nerve, or cardiac injury, and young children/older adults have thinner skin that burns more deeply at lower temperatures.'
    ],
    clinicalTreatments: [
      'For eligible clean lacerations presenting within the closure window, clinicians perform local anesthesia, high-volume sterile irrigation, wound exploration, and repair using sutures, skin adhesive, or staples.',
      'Partial-thickness burns and complex wounds may be treated with specialized non-adherent dressings, prescription topical antimicrobial dressings (avoiding routine silver sulfadiazine on the face or sulfa allergies), and tetanus prophylaxis (Tdap/Td) when due.',
      'High-risk wounds—including animal/human bites, deep puncture wounds, contaminated wounds, or diabetic foot injuries—are commonly evaluated for prophylactic oral antibiotics and delayed closure rather than tight suturing.',
      'Major, circumferential, electrical, chemical, or face/hand/foot/genital burns are transferred to specialized burn centers for fluid resuscitation, pain control, and surgical grafting if needed.'
    ],
    complicationsAndOutlook: [
      'Superficial burns heal in 3–6 days without scarring; small superficial partial-thickness burns and uncomplicated clean cuts generally heal in 1–3 weeks.',
      'Untreated or improperly managed wounds risk secondary cellulitis, abscess, tetanus, hypertrophic scarring/contractures over joints, or missed tendon/nerve/foreign-body damage.',
      'Extensive or deep burns can lead to severe fluid loss/shock, systemic infection (sepsis), and functional disability without specialized care.'
    ],
    prevention: [
      'Set home water heaters to <= 120°F (49°C), turn pot handles toward the back of the stove, keep hot drinks away from toddlers, and maintain working smoke and carbon monoxide alarms.',
      'Keep tetanus immunization up to date (routine Tdap/Td booster every 10 years, or within 5 years for dirty/deep wounds) per CDC guidance.',
      'Wear protective footwear, cut-resistant gloves, and eye protection during kitchen prep, yard work, and home DIY projects; test bathwater temperature before immersion, especially with neuropathy or infants.',
      'Protect healing burns and scars from UV sunlight (broad-spectrum SPF >= 30 or clothing) for at least 6–12 months to reduce permanent discoloration.'
    ],
    medlinePlusId: 'mp-burns',
    selfCareAndManagement: [
      'Minor thermal burns (small, red, no high-risk area): run COOL (NOT ice-cold) tap water over the burn for 10–20 minutes, remove tight rings/watches early before swelling, apply plain petroleum jelly (Vaseline) or aloe, and cover loosely with non-stick sterile gauze.',
      'Minor shallow cuts: hold firm continuous pressure with clean cloth for 10 minutes; rinse gently with plenty of clean running tap water (avoid harsh hydrogen peroxide/rubbing alcohol inside open wounds, which damage healing tissue); apply plain petroleum jelly and a clean bandage.'
    ],
    contraindicationsAndCautions: [
      'NEVER put butter, toothpaste, oil, or ice directly on a burn (traps heat or deepens tissue injury).',
      'Do NOT pop intact small burn blisters — intact blister skin is a natural sterile biological dressing.',
      'Avoid closing dirty wounds, puncture wounds, or animal bites tightly with home glue/strips (traps bacteria).'
    ],
    whenToSeekCare: {
      emergency911: ['Uncontrolled spurting bleeding, airway/inhalation burn (smoke/soot/hoarse voice), electrical shock, or very large burns'],
      emergencyDeptNow: ['Burns on face/hands/feet/genitals/joints, white/charred burns, chemical burns, deep cuts with numbness/tendon exposure, or uncontrolled bleeding on blood thinners'],
      urgentSameDay: ['Gaping cut likely needing stitches (ideally within 6–12 hours), animal/human bite, embedded glass/debris, or dirty wound needing a tetanus booster'],
      routinePrimaryCare: ['Follow-up suture removal or slow-healing minor wound in a diabetic patient'],
      homeSelfCare: ['Small superficial (1st-degree) or tiny intact-blister burn away from face/hands/feet/genitals/joints, or clean shallow cut whose bleeding stops promptly with pressure and tetanus is up to date — manage safely at home with cool water, plain petroleum jelly, and a clean dressing']
    },
    clinicalPearls: [
      'Plain tap water irrigation + plain petroleum jelly equals or outperforms topical antibiotic ointments (like neomycin) for clean minor cuts while avoiding contact allergy.',
      'Always ask about rings, bracelets, or watches near any hand/wrist burn — remove them immediately before swelling traps them.'
    ],
    calculators: ['vitals_check'],
    references: ['American Burn Association Referral Criteria', 'AHA/Red Cross First Aid Guidelines', 'NIH MedlinePlus: Burns & Wounds'],
    relatedIds: ['cellulitis-skin-abscess', 'sepsis', 'contact-dermatitis-eczema', 'otc-analgesics-safety']
  }
];
