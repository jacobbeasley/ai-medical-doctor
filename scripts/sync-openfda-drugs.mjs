#!/usr/bin/env node
/**
 * Reproducible build-time script to fetch U.S. Government Public-Domain FDA
 * Structured Product Labeling (SPL) safety data via OpenFDA Drug Label API
 * and compile a compact lazy-loaded JSON index at public/data/drug-safety.json.
 *
 * Source: U.S. Food and Drug Administration (openFDA / DailyMed — Public Domain).
 * Usage: node scripts/sync-openfda-drugs.mjs
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_PATH = path.resolve(__dirname, '../public/data/drug-safety.json');

const CURATED_DRUGS = [
  // Anticoagulants & Antiplatelets
  { generic: 'apixaban', brands: ['Eliquis'], category: 'Anticoagulant', highRisk: 'anticoagulant' },
  { generic: 'rivaroxaban', brands: ['Xarelto'], category: 'Anticoagulant', highRisk: 'anticoagulant' },
  { generic: 'warfarin sodium', aliases: ['warfarin'], brands: ['Coumadin', 'Jantoven'], category: 'Anticoagulant', highRisk: 'anticoagulant' },
  { generic: 'dabigatran etexilate mesylate', aliases: ['dabigatran'], brands: ['Pradaxa'], category: 'Anticoagulant', highRisk: 'anticoagulant' },
  { generic: 'enoxaparin sodium', aliases: ['enoxaparin'], brands: ['Lovenox'], category: 'Anticoagulant', highRisk: 'anticoagulant' },
  { generic: 'clopidogrel bisulfate', aliases: ['clopidogrel'], brands: ['Plavix'], category: 'Antiplatelet', highRisk: 'antiplatelet' },
  { generic: 'ticagrelor', brands: ['Brilinta'], category: 'Antiplatelet', highRisk: 'antiplatelet' },
  { generic: 'prasugrel', brands: ['Effient'], category: 'Antiplatelet', highRisk: 'antiplatelet' },
  { generic: 'aspirin', brands: ['Bayer', 'Ecotrin'], category: 'Analgesic / Antiplatelet', highRisk: 'antiplatelet' },

  // OTC Analgesics, NSAIDs, Fever, Allergy, Cold & GI
  { generic: 'acetaminophen', brands: ['Tylenol'], category: 'OTC Analgesic / Antipyretic', highRisk: 'none' },
  { generic: 'ibuprofen', brands: ['Advil', 'Motrin'], category: 'NSAID', highRisk: 'none' },
  { generic: 'naproxen', brands: ['Aleve', 'Naprosyn'], category: 'NSAID', highRisk: 'none' },
  { generic: 'celecoxib', brands: ['Celebrex'], category: 'NSAID', highRisk: 'none' },
  { generic: 'meloxicam', brands: ['Mobic'], category: 'NSAID', highRisk: 'none' },
  { generic: 'ketorolac tromethamine', aliases: ['ketorolac'], brands: ['Toradol'], category: 'NSAID', highRisk: 'none' },
  { generic: 'diclofenac sodium', aliases: ['diclofenac'], brands: ['Voltaren'], category: 'NSAID', highRisk: 'none' },
  { generic: 'dextromethorphan hydrobromide', aliases: ['dextromethorphan', 'dxm'], brands: ['Robitussin DM', 'Delsym'], category: 'OTC Cough / Serotonergic', highRisk: 'none' },
  { generic: 'diphenhydramine hydrochloride', aliases: ['diphenhydramine'], brands: ['Benadryl'], category: 'Antihistamine', highRisk: 'none' },
  { generic: 'cetirizine hydrochloride', aliases: ['cetirizine'], brands: ['Zyrtec'], category: 'Antihistamine', highRisk: 'none' },
  { generic: 'loratadine', brands: ['Claritin'], category: 'Antihistamine', highRisk: 'none' },
  { generic: 'fexofenadine hydrochloride', aliases: ['fexofenadine'], brands: ['Allegra'], category: 'Antihistamine', highRisk: 'none' },
  { generic: 'pseudoephedrine hydrochloride', aliases: ['pseudoephedrine'], brands: ['Sudafed'], category: 'Decongestant', highRisk: 'none' },
  { generic: 'guaifenesin', brands: ['Mucinex'], category: 'Expectorant', highRisk: 'none' },
  { generic: 'loperamide hydrochloride', aliases: ['loperamide'], brands: ['Imodium'], category: 'Antidiarrheal', highRisk: 'none' },
  { generic: 'bismuth subsalicylate', brands: ['Pepto-Bismol'], category: 'Antidiarrheal / Salicylate', highRisk: 'none' },
  { generic: 'omeprazole', brands: ['Prilosec'], category: 'GI / PPI', highRisk: 'none' },
  { generic: 'pantoprazole sodium', aliases: ['pantoprazole'], brands: ['Protonix'], category: 'GI / PPI', highRisk: 'none' },
  { generic: 'famotidine', brands: ['Pepcid'], category: 'GI / H2 Blocker', highRisk: 'none' },
  { generic: 'ondansetron', brands: ['Zofran'], category: 'Antiemetic / QT-Serotonergic', highRisk: 'none' },
  { generic: 'metoclopramide', brands: ['Reglan'], category: 'GI / Antiemetic', highRisk: 'none' },

  // Cardiovascular & Blood Pressure
  { generic: 'lisinopril', brands: ['Prinivil', 'Zestril'], category: 'ACE Inhibitor', highRisk: 'none' },
  { generic: 'enalapril maleate', aliases: ['enalapril'], brands: ['Vasotec'], category: 'ACE Inhibitor', highRisk: 'none' },
  { generic: 'ramipril', brands: ['Altace'], category: 'ACE Inhibitor', highRisk: 'none' },
  { generic: 'losartan potassium', aliases: ['losartan'], brands: ['Cozaar'], category: 'ARB', highRisk: 'none' },
  { generic: 'valsartan', brands: ['Diovan'], category: 'ARB', highRisk: 'none' },
  { generic: 'amlodipine besylate', aliases: ['amlodipine'], brands: ['Norvasc'], category: 'Calcium Channel Blocker', highRisk: 'none' },
  { generic: 'nifedipine', brands: ['Procardia', 'Adalat'], category: 'Calcium Channel Blocker', highRisk: 'none' },
  { generic: 'diltiazem hydrochloride', aliases: ['diltiazem'], brands: ['Cardizem'], category: 'Calcium Channel Blocker', highRisk: 'none' },
  { generic: 'verapamil hydrochloride', aliases: ['verapamil'], brands: ['Calan'], category: 'Calcium Channel Blocker', highRisk: 'none' },
  { generic: 'metoprolol succinate', aliases: ['metoprolol'], brands: ['Toprol XL', 'Lopressor'], category: 'Beta Blocker', highRisk: 'none' },
  { generic: 'atenolol', brands: ['Tenormin'], category: 'Beta Blocker', highRisk: 'none' },
  { generic: 'carvedilol', brands: ['Coreg'], category: 'Beta Blocker', highRisk: 'none' },
  { generic: 'propranolol hydrochloride', aliases: ['propranolol'], brands: ['Inderal'], category: 'Beta Blocker', highRisk: 'none' },
  { generic: 'labetalol hydrochloride', aliases: ['labetalol'], brands: ['Trandate'], category: 'Beta Blocker / OB BP', highRisk: 'none' },
  { generic: 'hydrochlorothiazide', aliases: ['hctz'], brands: ['Microzide'], category: 'Diuretic', highRisk: 'none' },
  { generic: 'furosemide', brands: ['Lasix'], category: 'Loop Diuretic', highRisk: 'none' },
  { generic: 'spironolactone', brands: ['Aldactone'], category: 'Potassium-Sparing Diuretic', highRisk: 'none' },
  { generic: 'atorvastatin calcium', aliases: ['atorvastatin'], brands: ['Lipitor'], category: 'Statin', highRisk: 'none' },
  { generic: 'rosuvastatin calcium', aliases: ['rosuvastatin'], brands: ['Crestor'], category: 'Statin', highRisk: 'none' },
  { generic: 'simvastatin', brands: ['Zocor'], category: 'Statin', highRisk: 'none' },
  { generic: 'nitroglycerin', brands: ['Nitrostat'], category: 'Nitrate / Cardiac', highRisk: 'none' },
  { generic: 'isosorbide mononitrate', brands: ['Imdur'], category: 'Nitrate / Cardiac', highRisk: 'none' },
  { generic: 'amiodarone hydrochloride', aliases: ['amiodarone'], brands: ['Pacerone', 'Cordarone'], category: 'Antiarrhythmic', highRisk: 'none' },
  { generic: 'digoxin', brands: ['Lanoxin'], category: 'Cardiac Glycoside', highRisk: 'none' },
  { generic: 'clonidine hydrochloride', aliases: ['clonidine'], brands: ['Catapres'], category: 'Antihypertensive', highRisk: 'none' },
  { generic: 'hydralazine hydrochloride', aliases: ['hydralazine'], brands: ['Apresoline'], category: 'Antihypertensive', highRisk: 'none' },
  { generic: 'sildenafil citrate', aliases: ['sildenafil'], brands: ['Viagra', 'Revatio'], category: 'PDE-5 Inhibitor', highRisk: 'none' },
  { generic: 'tadalafil', brands: ['Cialis'], category: 'PDE-5 Inhibitor', highRisk: 'none' },

  // Endocrine & Diabetes
  { generic: 'metformin hydrochloride', aliases: ['metformin'], brands: ['Glucophage'], category: 'Diabetes', highRisk: 'none' },
  { generic: 'insulin glargine', aliases: ['insulin'], brands: ['Lantus', 'Basaglar', 'Toujeo'], category: 'Insulin', highRisk: 'insulin_sulfonylurea' },
  { generic: 'insulin lispro', brands: ['Humalog'], category: 'Insulin', highRisk: 'insulin_sulfonylurea' },
  { generic: 'insulin aspart', brands: ['NovoLog'], category: 'Insulin', highRisk: 'insulin_sulfonylurea' },
  { generic: 'glipizide', brands: ['Glucotrol'], category: 'Sulfonylurea', highRisk: 'insulin_sulfonylurea' },
  { generic: 'glimepiride', brands: ['Amaryl'], category: 'Sulfonylurea', highRisk: 'insulin_sulfonylurea' },
  { generic: 'glyburide', brands: ['DiaBeta', 'Micronase'], category: 'Sulfonylurea', highRisk: 'insulin_sulfonylurea' },
  { generic: 'semaglutide', brands: ['Ozempic', 'Wegovy', 'Rybelsus'], category: 'GLP-1 Agonist', highRisk: 'none' },
  { generic: 'tirzepatide', brands: ['Mounjaro', 'Zepbound'], category: 'GIP/GLP-1 Agonist', highRisk: 'none' },
  { generic: 'empagliflozin', brands: ['Jardiance'], category: 'SGLT2 Inhibitor (Euglycemic DKA risk)', highRisk: 'none' },
  { generic: 'dapagliflozin', brands: ['Farxiga'], category: 'SGLT2 Inhibitor', highRisk: 'none' },
  { generic: 'levothyroxine sodium', aliases: ['levothyroxine'], brands: ['Synthroid', 'Levoxyl'], category: 'Thyroid Hormone', highRisk: 'none' },
  { generic: 'methimazole', brands: ['Tapazole'], category: 'Antithyroid', highRisk: 'none' },
  { generic: 'prednisone', brands: ['Deltasone'], category: 'Corticosteroid', highRisk: 'immunosuppressant' },
  { generic: 'methylprednisolone', brands: ['Medrol'], category: 'Corticosteroid', highRisk: 'immunosuppressant' },
  { generic: 'dexamethasone', brands: ['Decadron'], category: 'Corticosteroid', highRisk: 'immunosuppressant' },
  { generic: 'hydrocortisone', brands: ['Cortef'], category: 'Corticosteroid', highRisk: 'none' },

  // Neuro, Psych, Serotonergic & Severe Rash (SJS/TEN) Risk
  { generic: 'sertraline hydrochloride', aliases: ['sertraline'], brands: ['Zoloft'], category: 'SSRI (Serotonergic)', highRisk: 'none' },
  { generic: 'fluoxetine hydrochloride', aliases: ['fluoxetine'], brands: ['Prozac'], category: 'SSRI (Serotonergic)', highRisk: 'none' },
  { generic: 'escitalopram oxalate', aliases: ['escitalopram'], brands: ['Lexapro'], category: 'SSRI (Serotonergic)', highRisk: 'none' },
  { generic: 'citalopram hydrobromide', aliases: ['citalopram'], brands: ['Celexa'], category: 'SSRI (Serotonergic)', highRisk: 'none' },
  { generic: 'paroxetine hydrochloride', aliases: ['paroxetine'], brands: ['Paxil'], category: 'SSRI (Serotonergic)', highRisk: 'none' },
  { generic: 'venlafaxine hydrochloride', aliases: ['venlafaxine'], brands: ['Effexor XR'], category: 'SNRI (Serotonergic)', highRisk: 'none' },
  { generic: 'duloxetine hydrochloride', aliases: ['duloxetine'], brands: ['Cymbalta'], category: 'SNRI (Serotonergic)', highRisk: 'none' },
  { generic: 'bupropion hydrochloride', aliases: ['bupropion'], brands: ['Wellbutrin'], category: 'Antidepressant', highRisk: 'none' },
  { generic: 'trazodone hydrochloride', aliases: ['trazodone'], brands: ['Desyrel'], category: 'Antidepressant (Serotonergic)', highRisk: 'none' },
  { generic: 'mirtazapine', brands: ['Remeron'], category: 'Antidepressant', highRisk: 'none' },
  { generic: 'amitriptyline hydrochloride', aliases: ['amitriptyline'], brands: ['Elavil'], category: 'TCA (Serotonergic)', highRisk: 'none' },
  { generic: 'lithium carbonate', aliases: ['lithium'], brands: ['Lithobid'], category: 'Mood Stabilizer (Narrow Therapeutic Index)', highRisk: 'none' },
  { generic: 'quetiapine fumarate', aliases: ['quetiapine'], brands: ['Seroquel'], category: 'Antipsychotic (NMS risk)', highRisk: 'none' },
  { generic: 'olanzapine', brands: ['Zyprexa'], category: 'Antipsychotic (NMS risk)', highRisk: 'none' },
  { generic: 'risperidone', brands: ['Risperdal'], category: 'Antipsychotic (NMS risk)', highRisk: 'none' },
  { generic: 'aripiprazole', brands: ['Abilify'], category: 'Antipsychotic', highRisk: 'none' },
  { generic: 'haloperidol', brands: ['Haldol'], category: 'Antipsychotic (NMS / QT risk)', highRisk: 'none' },
  { generic: 'alprazolam', brands: ['Xanax'], category: 'Benzodiazepine', highRisk: 'none' },
  { generic: 'lorazepam', brands: ['Ativan'], category: 'Benzodiazepine', highRisk: 'none' },
  { generic: 'clonazepam', brands: ['Klonopin'], category: 'Benzodiazepine', highRisk: 'none' },
  { generic: 'diazepam', brands: ['Valium'], category: 'Benzodiazepine', highRisk: 'none' },
  { generic: 'zolpidem tartrate', aliases: ['zolpidem'], brands: ['Ambien'], category: 'Sedative-Hypnotic', highRisk: 'none' },
  { generic: 'lamotrigine', brands: ['Lamictal'], category: 'Anticonvulsant (SJS/TEN Boxed Warning)', highRisk: 'none' },
  { generic: 'carbamazepine', brands: ['Tegretol'], category: 'Anticonvulsant (SJS/TEN Boxed Warning)', highRisk: 'none' },
  { generic: 'phenytoin sodium', aliases: ['phenytoin'], brands: ['Dilantin'], category: 'Anticonvulsant (SJS/TEN risk)', highRisk: 'none' },
  { generic: 'divalproex sodium', aliases: ['valproic acid', 'valproate'], brands: ['Depakote'], category: 'Anticonvulsant', highRisk: 'none' },
  { generic: 'levetiracetam', brands: ['Keppra'], category: 'Anticonvulsant', highRisk: 'none' },
  { generic: 'gabapentin', brands: ['Neurontin'], category: 'Anticonvulsant / Neuropathic Pain', highRisk: 'none' },
  { generic: 'pregabalin', brands: ['Lyrica'], category: 'Anticonvulsant / Neuropathic Pain', highRisk: 'none' },
  { generic: 'topiramate', brands: ['Topamax'], category: 'Anticonvulsant / Migraine', highRisk: 'none' },
  { generic: 'sumatriptan succinate', aliases: ['sumatriptan'], brands: ['Imitrex'], category: 'Triptan (Serotonergic / Vasospasm)', highRisk: 'none' },
  { generic: 'methylphenidate hydrochloride', aliases: ['methylphenidate'], brands: ['Ritalin', 'Concerta'], category: 'Stimulant', highRisk: 'none' },
  { generic: 'amphetamine', aliases: ['dextroamphetamine'], brands: ['Adderall'], category: 'Stimulant', highRisk: 'none' },

  // Anti-Infectives & Antivirals
  { generic: 'amoxicillin', brands: ['Amoxil'], category: 'Antibiotic (Penicillin)', highRisk: 'none' },
  { generic: 'amoxicillin and clavulanate potassium', aliases: ['amoxicillin-clavulanate'], brands: ['Augmentin'], category: 'Antibiotic (Penicillin)', highRisk: 'none' },
  { generic: 'azithromycin', brands: ['Zithromax', 'Z-Pak'], category: 'Antibiotic (Macrolide / QT risk)', highRisk: 'none' },
  { generic: 'doxycycline hyclate', aliases: ['doxycycline'], brands: ['Vibramycin', 'Doryx'], category: 'Antibiotic (Tetracycline)', highRisk: 'none' },
  { generic: 'cephalexin', brands: ['Keflex'], category: 'Antibiotic (Cephalosporin)', highRisk: 'none' },
  { generic: 'ciprofloxacin', brands: ['Cipro'], category: 'Antibiotic (Fluoroquinolone Boxed Warning)', highRisk: 'none' },
  { generic: 'levofloxacin', brands: ['Levaquin'], category: 'Antibiotic (Fluoroquinolone Boxed Warning)', highRisk: 'none' },
  { generic: 'sulfamethoxazole and trimethoprim', aliases: ['tmp-smx', 'bactrim', 'trimethoprim-sulfamethoxazole'], brands: ['Bactrim', 'Septra'], category: 'Antibiotic (Sulfonamide / SJS / Hyperkalemia)', highRisk: 'none' },
  { generic: 'nitrofurantoin', brands: ['Macrobid', 'Macrodantin'], category: 'Antibiotic (Urinary)', highRisk: 'none' },
  { generic: 'metronidazole', brands: ['Flagyl'], category: 'Antibiotic / Antiprotozoal', highRisk: 'none' },
  { generic: 'clindamycin hydrochloride', aliases: ['clindamycin'], brands: ['Cleocin'], category: 'Antibiotic (C. diff risk)', highRisk: 'none' },
  { generic: 'linezolid', brands: ['Zyvox'], category: 'Antibiotic (MAOI / Serotonin Syndrome risk)', highRisk: 'none' },
  { generic: 'valacyclovir hydrochloride', aliases: ['valacyclovir'], brands: ['Valtrex'], category: 'Antiviral (Herpes / Shingles)', highRisk: 'none' },
  { generic: 'acyclovir', brands: ['Zovirax'], category: 'Antiviral', highRisk: 'none' },
  { generic: 'oseltamivir phosphate', aliases: ['oseltamivir'], brands: ['Tamiflu'], category: 'Antiviral (Influenza)', highRisk: 'none' },
  { generic: 'nirmatrelvir', aliases: ['ritonavir'], brands: ['Paxlovid'], category: 'Antiviral (COVID-19 · Major CYP3A4 Interactions)', highRisk: 'none' },
  { generic: 'fluconazole', brands: ['Diflucan'], category: 'Antifungal (QT / CYP interactions)', highRisk: 'none' },

  // Respiratory, Allergy & Emergency
  { generic: 'albuterol sulfate', aliases: ['albuterol'], brands: ['ProAir', 'Ventolin', 'Proventil'], category: 'Bronchodilator (Rescue Inhaler)', highRisk: 'none' },
  { generic: 'fluticasone propionate', aliases: ['fluticasone'], brands: ['Flonase', 'Flovent'], category: 'Inhaled / Nasal Corticosteroid', highRisk: 'none' },
  { generic: 'montelukast sodium', aliases: ['montelukast'], brands: ['Singulair'], category: 'Leukotriene Modifier (Neuropsychiatric Boxed Warning)', highRisk: 'none' },
  { generic: 'epinephrine', brands: ['EpiPen', 'Auvi-Q'], category: 'Emergency Anaphylaxis Auto-Injector', highRisk: 'none' },
  { generic: 'benzonatate', brands: ['Tessalon Perles'], category: 'Antitussive (Pediatric Overdose Toxicity)', highRisk: 'none' },

  // Opioids, Pain, Gout & Muscle Relaxants
  { generic: 'tramadol hydrochloride', aliases: ['tramadol'], brands: ['Ultram'], category: 'Opioid / Serotonergic (Seizure & Serotonin risk)', highRisk: 'none' },
  { generic: 'oxycodone hydrochloride', aliases: ['oxycodone'], brands: ['Roxicodone', 'OxyContin'], category: 'Opioid Analgesic', highRisk: 'none' },
  { generic: 'hydrocodone bitartrate and acetaminophen', aliases: ['hydrocodone'], brands: ['Norco', 'Vicodin'], category: 'Opioid / Acetaminophen Combo', highRisk: 'none' },
  { generic: 'morphine sulfate', aliases: ['morphine'], brands: ['MS Contin'], category: 'Opioid Analgesic', highRisk: 'none' },
  { generic: 'naloxone hydrochloride', aliases: ['naloxone'], brands: ['Narcan'], category: 'Opioid Overdose Reversal', highRisk: 'none' },
  { generic: 'cyclobenzaprine hydrochloride', aliases: ['cyclobenzaprine'], brands: ['Flexeril'], category: 'Muscle Relaxant (Serotonergic/Anticholinergic)', highRisk: 'none' },
  { generic: 'colchicine', brands: ['Colcrys'], category: 'Gout (Narrow Therapeutic Index)', highRisk: 'none' },
  { generic: 'allopurinol', brands: ['Zyloprim'], category: 'Gout (SJS/DRESS Hypersensitivity risk)', highRisk: 'none' },

  // Immunosuppressants & Rheumatology
  { generic: 'methotrexate', brands: ['Trexall', 'Otrexup'], category: 'Immunosuppressant / DMARD (Boxed Warning)', highRisk: 'immunosuppressant' },
  { generic: 'tacrolimus', brands: ['Prograf'], category: 'Immunosuppressant (Transplant)', highRisk: 'immunosuppressant' },
  { generic: 'mycophenolate mofetil', aliases: ['mycophenolate'], brands: ['CellCept'], category: 'Immunosuppressant (Transplant)', highRisk: 'immunosuppressant' },
  { generic: 'azathioprine', brands: ['Imuran'], category: 'Immunosuppressant', highRisk: 'immunosuppressant' },
  { generic: 'adalimumab', brands: ['Humira'], category: 'Biologic Immunosuppressant (Boxed Warning)', highRisk: 'immunosuppressant' },
  { generic: 'hydroxychloroquine sulfate', aliases: ['hydroxychloroquine'], brands: ['Plaquenil'], category: 'DMARD', highRisk: 'none' },

  // GU, OB & Electrolytes
  { generic: 'tamsulosin hydrochloride', aliases: ['tamsulosin'], brands: ['Flomax'], category: 'Alpha Blocker (Urology)', highRisk: 'none' },
  { generic: 'isotretinoin', brands: ['Accutane', 'Absorica'], category: 'Retinoid (Pregnancy Teratogen Boxed Warning)', highRisk: 'none' },
  { generic: 'potassium chloride', brands: ['Klor-Con'], category: 'Electrolyte', highRisk: 'none' },
  { generic: 'ferrous sulfate', aliases: ['iron'], brands: ['Feosol'], category: 'Iron Supplement (Pediatric Overdose Hazard)', highRisk: 'none' }
];

function slugify(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function cleanLabelSection(arr, maxChars = 2400) {
  if (!Array.isArray(arr) || arr.length === 0) return '';
  const raw = arr
    .join('\n')
    .replace(/\s+/g, ' ')
    .replace(/^\d+(?:\.\d+)?\s+(?:BOXED\s+WARNINGS?|WARNINGS?\s+AND\s+PRECAUTIONS|WARNINGS?|CONTRAINDICATIONS|DRUG\s+INTERACTIONS|USE\s+IN\s+SPECIFIC\s+POPULATIONS|PREGNANCY|ADVERSE\s+REACTIONS|INDICATIONS\s+AND\s+USAGE)\b[:\s-]*/i, '')
    .trim();
  if (!raw) return '';
  if (raw.length <= maxChars) return raw;
  const sliced = raw.slice(0, maxChars);
  const stop = sliced.lastIndexOf('. ');
  return stop > maxChars * 0.55 ? sliced.slice(0, stop + 1).trim() : `${sliced.trim()}…`;
}

async function fetchOpenFdaLabel(spec) {
  const candidates = [spec.generic, ...(spec.aliases || []), ...(spec.brands || [])];

  for (const term of candidates.slice(0, 2)) {
    const q = encodeURIComponent(`openfda.generic_name:"${term}"`);
    const url = `https://api.fda.gov/drug/label.json?search=${q}&limit=4`;

    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const res = await fetch(url, {
          headers: { 'User-Agent': 'TriageKit-OpenFDA-Sync/1.0 (Apache-2.0)' }
        });
        if (res.status === 429) {
          await new Promise((r) => setTimeout(r, 1200 * attempt));
          continue;
        }
        if (!res.ok) break;
        const json = await res.json();
        const results = Array.isArray(json.results) ? json.results : [];
        if (results.length === 0) break;

        // Pick the richest SPL label (prefer entries having boxed_warning + drug_interactions + contraindications)
        results.sort((a, b) => {
          const score = (x) =>
            (x.boxed_warning ? 4 : 0) +
            (x.contraindications ? 3 : 0) +
            (x.drug_interactions ? 3 : 0) +
            (x.warnings_and_cautions || x.warnings ? 2 : 0) +
            (x.pregnancy || x.use_in_specific_populations ? 1 : 0);
          return score(b) - score(a);
        });
        return results[0];
      } catch {
        await new Promise((r) => setTimeout(r, 600 * attempt));
      }
    }
  }
  return null;
}

async function main() {
  console.log(`Syncing ${CURATED_DRUGS.length} curated Rx/OTC medications from public-domain OpenFDA Drug Labeling API...`);
  const entries = [];
  let cursor = 0;
  let missed = [];

  async function worker() {
    while (true) {
      const idx = cursor++;
      if (idx >= CURATED_DRUGS.length) return;
      const spec = CURATED_DRUGS[idx];
      const label = await fetchOpenFdaLabel(spec);
      // Polite pacing to stay well within OpenFDA 240 req/min limit
      await new Promise((r) => setTimeout(r, 180));

      if (!label) {
        missed.push(spec.generic);
        continue;
      }

      const displayGeneric = spec.aliases?.[0]
        ? spec.aliases[0].replace(/\b\w/g, (c) => c.toUpperCase())
        : spec.generic.replace(/\b\w/g, (c) => c.toUpperCase());

      const apiBrands = Array.isArray(label.openfda?.brand_name)
        ? label.openfda.brand_name.map((b) => String(b).trim()).filter(Boolean)
        : [];
      const brandSet = new Set([...(spec.brands || [])]);
      for (const b of apiBrands) {
        if (brandSet.size < 6 && !brandSet.has(b) && b.toLowerCase() !== spec.generic.toLowerCase()) {
          brandSet.add(b);
        }
      }

      const pharmClass = Array.isArray(label.openfda?.pharm_class_epc)
        ? label.openfda.pharm_class_epc.slice(0, 3)
        : [];

      const setId = typeof label.set_id === 'string' ? label.set_id : '';
      const dailymedUrl = setId
        ? `https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=${encodeURIComponent(setId)}`
        : `https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=${encodeURIComponent(spec.generic)}`;

      entries.push({
        id: `drug-${slugify(spec.aliases?.[0] || spec.generic)}`,
        genericName: displayGeneric,
        fullGenericName: spec.generic,
        brandNames: Array.from(brandSet),
        aliases: spec.aliases || [],
        category: spec.category,
        pharmClass,
        highRiskFlag: spec.highRisk,
        boxedWarning: cleanLabelSection(label.boxed_warning, 2400),
        contraindications: cleanLabelSection(label.contraindications, 2000),
        drugInteractions: cleanLabelSection(label.drug_interactions, 2400),
        warnings: cleanLabelSection(label.warnings_and_cautions || label.warnings, 2200),
        pregnancyCaution: cleanLabelSection(label.pregnancy || label.use_in_specific_populations, 1400),
        adverseReactions: cleanLabelSection(label.adverse_reactions, 1400),
        indications: cleanLabelSection(label.indications_and_usage, 1000),
        dailymedUrl
      });
    }
  }

  await Promise.all(Array.from({ length: 4 }, () => worker()));

  entries.sort((a, b) => a.genericName.localeCompare(b.genericName));

  const dataset = {
    source: 'https://open.fda.gov/apis/drug/label/',
    attribution:
      'Source: U.S. Food and Drug Administration (openFDA / DailyMed SPL — U.S. Government Public Domain). Educational reference only; verify medication safety with a pharmacist or prescribing clinician.',
    dateGenerated: new Date().toISOString().slice(0, 10),
    count: entries.length,
    drugs: entries
  };

  await fs.mkdir(path.dirname(OUT_PATH), { recursive: true });
  await fs.writeFile(OUT_PATH, JSON.stringify(dataset), 'utf8');
  const stats = await fs.stat(OUT_PATH);
  console.log(
    `Success! Wrote ${dataset.count} public-domain FDA medication safety profiles (${(stats.size / 1024).toFixed(1)} KB) to ${OUT_PATH}`
  );
  if (missed.length > 0) {
    console.log(`Skipped (${missed.length}): ${missed.join(', ')}`);
  }
}

main().catch((err) => {
  console.error('OpenFDA sync failed:', err.message);
  process.exitCode = 1;
});
