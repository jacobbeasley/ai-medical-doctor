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
  { generic: 'ferrous sulfate', aliases: ['iron'], brands: ['Feosol'], category: 'Iron Supplement (Pediatric Overdose Hazard)', highRisk: 'none' },

  // --- Expanded High-Yield Rx & OTC Coverage (Tier C Expansion: 350+ Drugs) ---
  // Additional Hematology / Anticoagulants / Antiplatelets
  { generic: 'heparin sodium', aliases: ['heparin'], brands: ['Hep-Lock'], category: 'Anticoagulant', highRisk: 'anticoagulant' },
  { generic: 'edoxaban tosylate', aliases: ['edoxaban'], brands: ['Savaysa'], category: 'Anticoagulant', highRisk: 'anticoagulant' },
  { generic: 'cilostazol', brands: ['Pletal'], category: 'Antiplatelet / PAD (Heart Failure Boxed Warning)', highRisk: 'antiplatelet' },
  { generic: 'dipyridamole', brands: ['Persantine'], category: 'Antiplatelet', highRisk: 'antiplatelet' },
  { generic: 'tranexamic acid', brands: ['Lysteda', 'Cyklokapron'], category: 'Antifibrinolytic', highRisk: 'none' },
  { generic: 'desmopressin acetate', aliases: ['desmopressin'], brands: ['DDAVP'], category: 'Antidiuretic / Hemostatic (Hyponatremia risk)', highRisk: 'none' },
  { generic: 'cyanocobalamin', aliases: ['vitamin b12'], brands: ['Nascobal'], category: 'Vitamin / Hematology', highRisk: 'none' },
  { generic: 'folic acid', aliases: ['folate'], brands: [], category: 'Vitamin / Hematology', highRisk: 'none' },

  // Additional Cardiovascular, Arrhythmia & Lipids
  { generic: 'benazepril hydrochloride', aliases: ['benazepril'], brands: ['Lotensin'], category: 'ACE Inhibitor', highRisk: 'none' },
  { generic: 'captopril', brands: ['Capoten'], category: 'ACE Inhibitor', highRisk: 'none' },
  { generic: 'quinapril hydrochloride', aliases: ['quinapril'], brands: ['Accupril'], category: 'ACE Inhibitor', highRisk: 'none' },
  { generic: 'irbesartan', brands: ['Avapro'], category: 'ARB', highRisk: 'none' },
  { generic: 'olmesartan medoxomil', aliases: ['olmesartan'], brands: ['Benicar'], category: 'ARB', highRisk: 'none' },
  { generic: 'telmisartan', brands: ['Micardis'], category: 'ARB', highRisk: 'none' },
  { generic: 'candesartan cilexetil', aliases: ['candesartan'], brands: ['Atacand'], category: 'ARB', highRisk: 'none' },
  { generic: 'sacubitril and valsartan', aliases: ['sacubitril-valsartan'], brands: ['Entresto'], category: 'ARNI (Heart Failure · Angioedema risk)', highRisk: 'none' },
  { generic: 'bisoprolol fumarate', aliases: ['bisoprolol'], brands: ['Zebeta'], category: 'Beta Blocker', highRisk: 'none' },
  { generic: 'nebivolol hydrochloride', aliases: ['nebivolol'], brands: ['Bystolic'], category: 'Beta Blocker', highRisk: 'none' },
  { generic: 'nadolol', brands: ['Corgard'], category: 'Beta Blocker', highRisk: 'none' },
  { generic: 'sotalol hydrochloride', aliases: ['sotalol'], brands: ['Betapace'], category: 'Antiarrhythmic (QT / Torsades Boxed Warning)', highRisk: 'none' },
  { generic: 'flecainide acetate', aliases: ['flecainide'], brands: ['Tambocor'], category: 'Antiarrhythmic (Boxed Warning)', highRisk: 'none' },
  { generic: 'propafenone hydrochloride', aliases: ['propafenone'], brands: ['Rythmol'], category: 'Antiarrhythmic', highRisk: 'none' },
  { generic: 'dofetilide', brands: ['Tikosyn'], category: 'Antiarrhythmic (QT Boxed Warning)', highRisk: 'none' },
  { generic: 'dronedarone hydrochloride', aliases: ['dronedarone'], brands: ['Multaq'], category: 'Antiarrhythmic (Boxed Warning)', highRisk: 'none' },
  { generic: 'ivabradine hydrochloride', aliases: ['ivabradine'], brands: ['Corlanor'], category: 'Heart Failure / Sinus Node Inhibitor', highRisk: 'none' },
  { generic: 'ranolazine', brands: ['Ranexa'], category: 'Antianginal (QT / CYP3A4 risk)', highRisk: 'none' },
  { generic: 'isosorbide dinitrate', brands: ['Isordil'], category: 'Nitrate / Cardiac', highRisk: 'none' },
  { generic: 'chlorthalidone', brands: ['Thalitone'], category: 'Thiazide-Like Diuretic', highRisk: 'none' },
  { generic: 'indapamide', brands: ['Lozol'], category: 'Thiazide-Like Diuretic', highRisk: 'none' },
  { generic: 'torsemide', brands: ['Demadex'], category: 'Loop Diuretic', highRisk: 'none' },
  { generic: 'bumetanide', brands: ['Bumex'], category: 'Loop Diuretic', highRisk: 'none' },
  { generic: 'metolazone', brands: ['Zaroxolyn'], category: 'Diuretic', highRisk: 'none' },
  { generic: 'eplerenone', brands: ['Inspra'], category: 'Potassium-Sparing Diuretic', highRisk: 'none' },
  { generic: 'triamterene and hydrochlorothiazide', aliases: ['triamterene'], brands: ['Maxzide', 'Dyazide'], category: 'Diuretic Combo', highRisk: 'none' },
  { generic: 'pravastatin sodium', aliases: ['pravastatin'], brands: ['Pravachol'], category: 'Statin', highRisk: 'none' },
  { generic: 'lovastatin', brands: ['Mevacor'], category: 'Statin', highRisk: 'none' },
  { generic: 'pitavastatin calcium', aliases: ['pitavastatin'], brands: ['Livalo'], category: 'Statin', highRisk: 'none' },
  { generic: 'ezetimibe', brands: ['Zetia'], category: 'Cholesterol Absorption Inhibitor', highRisk: 'none' },
  { generic: 'fenofibrate', brands: ['Tricor'], category: 'Fibrate / Lipids', highRisk: 'none' },
  { generic: 'gemfibrozil', brands: ['Lopid'], category: 'Fibrate / Lipids', highRisk: 'none' },
  { generic: 'icosapent ethyl', brands: ['Vascepa'], category: 'Omega-3 / Lipids', highRisk: 'none' },
  { generic: 'evolocumab', brands: ['Repatha'], category: 'PCSK9 Inhibitor', highRisk: 'none' },
  { generic: 'doxazosin mesylate', aliases: ['doxazosin'], brands: ['Cardura'], category: 'Alpha Blocker', highRisk: 'none' },
  { generic: 'prazosin hydrochloride', aliases: ['prazosin'], brands: ['Minipress'], category: 'Alpha Blocker (Orthostatic Hypotension)', highRisk: 'none' },
  { generic: 'terazosin hydrochloride', aliases: ['terazosin'], brands: ['Hytrin'], category: 'Alpha Blocker', highRisk: 'none' },
  { generic: 'minoxidil', brands: ['Loniten', 'Rogaine'], category: 'Vasodilator / Hair Loss', highRisk: 'none' },
  { generic: 'midodrine hydrochloride', aliases: ['midodrine'], brands: ['ProAmatine'], category: 'Vasopressor (Supine Hypertension Boxed Warning)', highRisk: 'none' },
  { generic: 'fludrocortisone acetate', aliases: ['fludrocortisone'], brands: ['Florinef'], category: 'Mineralocorticoid', highRisk: 'none' },
  { generic: 'vardenafil hydrochloride', aliases: ['vardenafil'], brands: ['Levitra'], category: 'PDE-5 Inhibitor', highRisk: 'none' },

  // Additional Endocrine, Diabetes, Bone & Reproductive
  { generic: 'pioglitazone hydrochloride', aliases: ['pioglitazone'], brands: ['Actos'], category: 'Diabetes (Heart Failure Boxed Warning)', highRisk: 'none' },
  { generic: 'sitagliptin phosphate', aliases: ['sitagliptin'], brands: ['Januvia'], category: 'DPP-4 Inhibitor (Diabetes)', highRisk: 'none' },
  { generic: 'linagliptin', brands: ['Tradjenta'], category: 'DPP-4 Inhibitor (Diabetes)', highRisk: 'none' },
  { generic: 'canagliflozin', brands: ['Invokana'], category: 'SGLT2 Inhibitor (Euglycemic DKA risk)', highRisk: 'none' },
  { generic: 'liraglutide', brands: ['Victoza', 'Saxenda'], category: 'GLP-1 Agonist', highRisk: 'none' },
  { generic: 'dulaglutide', brands: ['Trulicity'], category: 'GLP-1 Agonist', highRisk: 'none' },
  { generic: 'insulin detemir', brands: ['Levemir'], category: 'Insulin', highRisk: 'insulin_sulfonylurea' },
  { generic: 'insulin degludec', brands: ['Tresiba'], category: 'Insulin', highRisk: 'insulin_sulfonylurea' },
  { generic: 'insulin human', aliases: ['regular insulin'], brands: ['Humulin R', 'Novolin R'], category: 'Insulin', highRisk: 'insulin_sulfonylurea' },
  { generic: 'glucagon', brands: ['Baqsimi', 'Gvoke'], category: 'Emergency Hypoglycemia Rescue', highRisk: 'none' },
  { generic: 'acarbose', brands: ['Precose'], category: 'Diabetes', highRisk: 'none' },
  { generic: 'liothyronine sodium', aliases: ['liothyronine'], brands: ['Cytomel'], category: 'Thyroid Hormone', highRisk: 'none' },
  { generic: 'propylthiouracil', aliases: ['ptu'], brands: [], category: 'Antithyroid (Hepatotoxicity Boxed Warning)', highRisk: 'none' },
  { generic: 'calcitriol', brands: ['Rocaltrol'], category: 'Vitamin D Analog', highRisk: 'none' },
  { generic: 'ergocalciferol', aliases: ['vitamin d2'], brands: ['Drisdol'], category: 'Vitamin D', highRisk: 'none' },
  { generic: 'alendronate sodium', aliases: ['alendronate'], brands: ['Fosamax'], category: 'Bisphosphonate (Esophagitis risk)', highRisk: 'none' },
  { generic: 'risedronate sodium', aliases: ['risedronate'], brands: ['Actonel'], category: 'Bisphosphonate', highRisk: 'none' },
  { generic: 'zoledronic acid', brands: ['Reclast', 'Zometa'], category: 'Bisphosphonate', highRisk: 'none' },
  { generic: 'denosumab', brands: ['Prolia', 'Xgeva'], category: 'Bone / Osteoporosis', highRisk: 'none' },
  { generic: 'raloxifene hydrochloride', aliases: ['raloxifene'], brands: ['Evista'], category: 'SERM (VTE Boxed Warning)', highRisk: 'none' },
  { generic: 'cinacalcet hydrochloride', aliases: ['cinacalcet'], brands: ['Sensipar'], category: 'Calcimimetic', highRisk: 'none' },
  { generic: 'cabergoline', brands: ['Dostinex'], category: 'Dopamine Agonist', highRisk: 'none' },
  { generic: 'testosterone', brands: ['AndroGel', 'Depo-Testosterone'], category: 'Androgen Hormone', highRisk: 'none' },
  { generic: 'estradiol', brands: ['Estrace', 'Vivelle-Dot'], category: 'Estrogen (VTE Boxed Warning)', highRisk: 'none' },
  { generic: 'medroxyprogesterone acetate', aliases: ['medroxyprogesterone'], brands: ['Provera', 'Depo-Provera'], category: 'Progestin', highRisk: 'none' },
  { generic: 'norethindrone', brands: ['Aygestin', 'Camila'], category: 'Progestin', highRisk: 'none' },
  { generic: 'levonorgestrel', brands: ['Plan B', 'Mirena'], category: 'Progestin / Contraceptive', highRisk: 'none' },
  { generic: 'progesterone', brands: ['Prometrium'], category: 'Progestin', highRisk: 'none' },
  { generic: 'misoprostol', brands: ['Cytotec'], category: 'Prostaglandin (Pregnancy Boxed Warning)', highRisk: 'none' },
  { generic: 'tamoxifen citrate', aliases: ['tamoxifen'], brands: ['Soltamox'], category: 'SERM / Oncology (VTE Boxed Warning)', highRisk: 'none' },
  { generic: 'letrozole', brands: ['Femara'], category: 'Aromatase Inhibitor', highRisk: 'none' },
  { generic: 'anastrozole', brands: ['Arimidex'], category: 'Aromatase Inhibitor', highRisk: 'none' },
  { generic: 'finasteride', brands: ['Proscar', 'Propecia'], category: '5-Alpha Reductase Inhibitor', highRisk: 'none' },
  { generic: 'dutasteride', brands: ['Avodart'], category: '5-Alpha Reductase Inhibitor', highRisk: 'none' },

  // Additional Neuro, Psych, Migraine, Sleep & Substance Use
  { generic: 'desvenlafaxine succinate', aliases: ['desvenlafaxine'], brands: ['Pristiq'], category: 'SNRI (Serotonergic)', highRisk: 'none' },
  { generic: 'vortioxetine hydrobromide', aliases: ['vortioxetine'], brands: ['Trintellix'], category: 'Antidepressant (Serotonergic)', highRisk: 'none' },
  { generic: 'vilazodone hydrochloride', aliases: ['vilazodone'], brands: ['Viibryd'], category: 'Antidepressant (Serotonergic)', highRisk: 'none' },
  { generic: 'fluvoxamine maleate', aliases: ['fluvoxamine'], brands: ['Luvox'], category: 'SSRI (Serotonergic / Strong CYP Inhibitor)', highRisk: 'none' },
  { generic: 'nortriptyline hydrochloride', aliases: ['nortriptyline'], brands: ['Pamelor'], category: 'TCA (Serotonergic / Cardiac risk)', highRisk: 'none' },
  { generic: 'doxepin hydrochloride', aliases: ['doxepin'], brands: ['Silenor'], category: 'TCA (Serotonergic / Anticholinergic)', highRisk: 'none' },
  { generic: 'imipramine hydrochloride', aliases: ['imipramine'], brands: ['Tofranil'], category: 'TCA (Serotonergic)', highRisk: 'none' },
  { generic: 'clomipramine hydrochloride', aliases: ['clomipramine'], brands: ['Anafranil'], category: 'TCA (Serotonergic)', highRisk: 'none' },
  { generic: 'phenelzine sulfate', aliases: ['phenelzine'], brands: ['Nardil'], category: 'MAOI (Serotonin / Hypertensive Crisis)', highRisk: 'none' },
  { generic: 'tranylcypromine sulfate', aliases: ['tranylcypromine'], brands: ['Parnate'], category: 'MAOI (Serotonin / Hypertensive Crisis)', highRisk: 'none' },
  { generic: 'selegiline hydrochloride', aliases: ['selegiline'], brands: ['Emsam', 'Eldepryl'], category: 'MAOI-B (Serotonergic)', highRisk: 'none' },
  { generic: 'buspirone hydrochloride', aliases: ['buspirone'], brands: ['Buspar'], category: 'Anxiolytic (Serotonergic)', highRisk: 'none' },
  { generic: 'hydroxyzine hydrochloride', aliases: ['hydroxyzine'], brands: ['Vistaril', 'Atarax'], category: 'Antihistamine / Anxiolytic (QT risk)', highRisk: 'none' },
  { generic: 'clozapine', brands: ['Clozaril'], category: 'Antipsychotic (Agranulocytosis / Myocarditis Boxed Warning)', highRisk: 'none' },
  { generic: 'ziprasidone hydrochloride', aliases: ['ziprasidone'], brands: ['Geodon'], category: 'Antipsychotic (NMS / QT risk)', highRisk: 'none' },
  { generic: 'paliperidone', brands: ['Invega'], category: 'Antipsychotic (NMS risk)', highRisk: 'none' },
  { generic: 'lurasidone hydrochloride', aliases: ['lurasidone'], brands: ['Latuda'], category: 'Antipsychotic (NMS risk)', highRisk: 'none' },
  { generic: 'brexpiprazole', brands: ['Rexulti'], category: 'Antipsychotic', highRisk: 'none' },
  { generic: 'cariprazine hydrochloride', aliases: ['cariprazine'], brands: ['Vraylar'], category: 'Antipsychotic', highRisk: 'none' },
  { generic: 'chlorpromazine hydrochloride', aliases: ['chlorpromazine'], brands: ['Thorazine'], category: 'Antipsychotic (NMS / QT risk)', highRisk: 'none' },
  { generic: 'temazepam', brands: ['Restoril'], category: 'Benzodiazepine', highRisk: 'none' },
  { generic: 'chlordiazepoxide hydrochloride', aliases: ['chlordiazepoxide'], brands: ['Librium'], category: 'Benzodiazepine', highRisk: 'none' },
  { generic: 'oxazepam', brands: ['Serax'], category: 'Benzodiazepine', highRisk: 'none' },
  { generic: 'eszopiclone', brands: ['Lunesta'], category: 'Sedative-Hypnotic', highRisk: 'none' },
  { generic: 'zaleplon', brands: ['Sonata'], category: 'Sedative-Hypnotic', highRisk: 'none' },
  { generic: 'ramelteon', brands: ['Rozerem'], category: 'Sleep / Melatonin Agonist', highRisk: 'none' },
  { generic: 'suvorexant', brands: ['Belsomra'], category: 'Sleep / Orexin Antagonist', highRisk: 'none' },
  { generic: 'atomoxetine hydrochloride', aliases: ['atomoxetine'], brands: ['Strattera'], category: 'ADHD (Non-Stimulant)', highRisk: 'none' },
  { generic: 'guanfacine hydrochloride', aliases: ['guanfacine'], brands: ['Intuniv', 'Tenex'], category: 'ADHD / Alpha-2 Agonist', highRisk: 'none' },
  { generic: 'dexmethylphenidate hydrochloride', aliases: ['dexmethylphenidate'], brands: ['Focalin'], category: 'Stimulant', highRisk: 'none' },
  { generic: 'lisdexamfetamine dimesylate', aliases: ['lisdexamfetamine'], brands: ['Vyvanse'], category: 'Stimulant', highRisk: 'none' },
  { generic: 'modafinil', brands: ['Provigil'], category: 'Wakefulness Agent (SJS risk)', highRisk: 'none' },
  { generic: 'armodafinil', brands: ['Nuvigil'], category: 'Wakefulness Agent (SJS risk)', highRisk: 'none' },
  { generic: 'oxcarbazepine', brands: ['Trileptal'], category: 'Anticonvulsant (Hyponatremia / SJS risk)', highRisk: 'none' },
  { generic: 'zonisamide', brands: ['Zonegran'], category: 'Anticonvulsant (Sulfonamide / SJS risk)', highRisk: 'none' },
  { generic: 'lacosamide', brands: ['Vimpat'], category: 'Anticonvulsant', highRisk: 'none' },
  { generic: 'ethosuximide', brands: ['Zarontin'], category: 'Anticonvulsant', highRisk: 'none' },
  { generic: 'phenobarbital', brands: ['Luminal'], category: 'Barbiturate / Anticonvulsant', highRisk: 'none' },
  { generic: 'primidone', brands: ['Mysoline'], category: 'Anticonvulsant / Tremor', highRisk: 'none' },
  { generic: 'clobazam', brands: ['Onfi'], category: 'Benzodiazepine / Anticonvulsant (SJS risk)', highRisk: 'none' },
  { generic: 'rizatriptan benzoate', aliases: ['rizatriptan'], brands: ['Maxalt'], category: 'Triptan (Serotonergic / Vasospasm)', highRisk: 'none' },
  { generic: 'zolmitriptan', brands: ['Zomig'], category: 'Triptan (Serotonergic)', highRisk: 'none' },
  { generic: 'eletriptan hydrobromide', aliases: ['eletriptan'], brands: ['Relpax'], category: 'Triptan (Serotonergic)', highRisk: 'none' },
  { generic: 'ubrogepant', brands: ['Ubrelvy'], category: 'CGRP Migraine Acute', highRisk: 'none' },
  { generic: 'rimegepant sulfate', aliases: ['rimegepant'], brands: ['Nurtec ODT'], category: 'CGRP Migraine', highRisk: 'none' },
  { generic: 'erenumab-aooe', aliases: ['erenumab'], brands: ['Aimovig'], category: 'CGRP Migraine Prevention', highRisk: 'none' },
  { generic: 'donepezil hydrochloride', aliases: ['donepezil'], brands: ['Aricept'], category: 'Dementia / Cholinesterase Inhibitor', highRisk: 'none' },
  { generic: 'rivastigmine tartrate', aliases: ['rivastigmine'], brands: ['Exelon'], category: 'Dementia / Cholinesterase Inhibitor', highRisk: 'none' },
  { generic: 'memantine hydrochloride', aliases: ['memantine'], brands: ['Namenda'], category: 'Dementia / NMDA Antagonist', highRisk: 'none' },
  { generic: 'carbidopa and levodopa', aliases: ['levodopa'], brands: ['Sinemet', 'Rytary'], category: 'Parkinson Disease', highRisk: 'none' },
  { generic: 'pramipexole dihydrochloride', aliases: ['pramipexole'], brands: ['Mirapex'], category: 'Dopamine Agonist', highRisk: 'none' },
  { generic: 'ropinirole hydrochloride', aliases: ['ropinirole'], brands: ['Requip'], category: 'Dopamine Agonist', highRisk: 'none' },
  { generic: 'amantadine hydrochloride', aliases: ['amantadine'], brands: ['Gocovri'], category: 'Parkinson / Antiviral', highRisk: 'none' },
  { generic: 'benztropine mesylate', aliases: ['benztropine'], brands: ['Cogentin'], category: 'Anticholinergic', highRisk: 'none' },
  { generic: 'baclofen', brands: ['Lioresal'], category: 'Muscle Relaxant (Withdrawal risk)', highRisk: 'none' },
  { generic: 'tizanidine hydrochloride', aliases: ['tizanidine'], brands: ['Zanaflex'], category: 'Muscle Relaxant (CYP1A2 / Hypotension)', highRisk: 'none' },
  { generic: 'methocarbamol', brands: ['Robaxin'], category: 'Muscle Relaxant', highRisk: 'none' },
  { generic: 'metaxalone', brands: ['Skelaxin'], category: 'Muscle Relaxant', highRisk: 'none' },
  { generic: 'carisoprodol', brands: ['Soma'], category: 'Muscle Relaxant (Sedation / Abuse risk)', highRisk: 'none' },
  { generic: 'naltrexone hydrochloride', aliases: ['naltrexone'], brands: ['Vivitrol', 'Revia'], category: 'Opioid / Alcohol Dependence', highRisk: 'none' },
  { generic: 'buprenorphine hydrochloride', aliases: ['buprenorphine'], brands: ['Suboxone', 'Subutex'], category: 'Opioid Partial Agonist', highRisk: 'none' },
  { generic: 'methadone hydrochloride', aliases: ['methadone'], brands: ['Dolophine'], category: 'Opioid (QT / Respiratory Boxed Warning)', highRisk: 'none' },
  { generic: 'acamprosate calcium', aliases: ['acamprosate'], brands: ['Campral'], category: 'Alcohol Use Disorder', highRisk: 'none' },
  { generic: 'disulfiram', brands: ['Antabuse'], category: 'Alcohol Deterrent', highRisk: 'none' },
  { generic: 'varenicline tartrate', aliases: ['varenicline'], brands: ['Chantix'], category: 'Smoking Cessation', highRisk: 'none' },
  { generic: 'hydromorphone hydrochloride', aliases: ['hydromorphone'], brands: ['Dilaudid'], category: 'Opioid Analgesic', highRisk: 'none' },
  { generic: 'fentanyl', brands: ['Duragesic'], category: 'Opioid Analgesic (Boxed Warning)', highRisk: 'none' },
  { generic: 'codeine sulfate', aliases: ['codeine'], brands: [], category: 'Opioid Analgesic (Pediatric Boxed Warning)', highRisk: 'none' },
  { generic: 'tapentadol hydrochloride', aliases: ['tapentadol'], brands: ['Nucynta'], category: 'Opioid / Serotonergic', highRisk: 'none' },
  { generic: 'indomethacin', brands: ['Indocin'], category: 'NSAID / Gout', highRisk: 'none' },
  { generic: 'piroxicam', brands: ['Feldene'], category: 'NSAID (SJS / GI Bleed risk)', highRisk: 'none' },
  { generic: 'nabumetone', brands: ['Relafen'], category: 'NSAID', highRisk: 'none' },
  { generic: 'etodolac', brands: ['Lodine'], category: 'NSAID', highRisk: 'none' },
  { generic: 'sulindac', brands: ['Clinoril'], category: 'NSAID', highRisk: 'none' },
  { generic: 'lidocaine', brands: ['Lidoderm'], category: 'Local Anesthetic', highRisk: 'none' },
  { generic: 'febuxostat', brands: ['Uloric'], category: 'Gout (CV Death Boxed Warning)', highRisk: 'none' },
  { generic: 'probenecid', brands: ['Probalan'], category: 'Gout / Uricosuric', highRisk: 'none' },

  // Additional Anti-Infectives, Antifungals, Antivirals & Antiparasitics
  { generic: 'penicillin v potassium', aliases: ['penicillin vk'], brands: ['Veetids'], category: 'Antibiotic (Penicillin)', highRisk: 'none' },
  { generic: 'ampicillin', brands: [], category: 'Antibiotic (Penicillin)', highRisk: 'none' },
  { generic: 'dicloxacillin sodium', aliases: ['dicloxacillin'], brands: [], category: 'Antibiotic (Penicillin)', highRisk: 'none' },
  { generic: 'piperacillin and tazobactam', aliases: ['zosyn'], brands: ['Zosyn'], category: 'Antibiotic (IV Beta-Lactam)', highRisk: 'none' },
  { generic: 'cefdinir', brands: ['Omnicef'], category: 'Antibiotic (Cephalosporin)', highRisk: 'none' },
  { generic: 'cefuroxime axetil', aliases: ['cefuroxime'], brands: ['Ceftin'], category: 'Antibiotic (Cephalosporin)', highRisk: 'none' },
  { generic: 'cefpodoxime proxetil', aliases: ['cefpodoxime'], brands: ['Vantin'], category: 'Antibiotic (Cephalosporin)', highRisk: 'none' },
  { generic: 'cefixime', brands: ['Suprax'], category: 'Antibiotic (Cephalosporin)', highRisk: 'none' },
  { generic: 'cefadroxil', brands: ['Duricef'], category: 'Antibiotic (Cephalosporin)', highRisk: 'none' },
  { generic: 'ceftriaxone sodium', aliases: ['ceftriaxone'], brands: ['Rocephin'], category: 'Antibiotic (Cephalosporin)', highRisk: 'none' },
  { generic: 'clarithromycin', brands: ['Biaxin'], category: 'Antibiotic (Macrolide / QT / CYP3A4)', highRisk: 'none' },
  { generic: 'erythromycin', brands: ['Ery-Tab'], category: 'Antibiotic (Macrolide / QT)', highRisk: 'none' },
  { generic: 'fidaxomicin', brands: ['Dificid'], category: 'Antibiotic (C. diff)', highRisk: 'none' },
  { generic: 'minocycline hydrochloride', aliases: ['minocycline'], brands: ['Minocin'], category: 'Antibiotic (Tetracycline)', highRisk: 'none' },
  { generic: 'tetracycline hydrochloride', aliases: ['tetracycline'], brands: [], category: 'Antibiotic (Tetracycline)', highRisk: 'none' },
  { generic: 'moxifloxacin hydrochloride', aliases: ['moxifloxacin'], brands: ['Avelox'], category: 'Antibiotic (Fluoroquinolone Boxed Warning)', highRisk: 'none' },
  { generic: 'ofloxacin', brands: ['Floxin'], category: 'Antibiotic (Fluoroquinolone)', highRisk: 'none' },
  { generic: 'vancomycin hydrochloride', aliases: ['vancomycin'], brands: ['Vancocin'], category: 'Antibiotic (Glycopeptide)', highRisk: 'none' },
  { generic: 'fosfomycin tromethamine', aliases: ['fosfomycin'], brands: ['Monurol'], category: 'Antibiotic (Urinary)', highRisk: 'none' },
  { generic: 'rifampin', brands: ['Rifadin'], category: 'Antimycobacterial (Strong CYP Inducer)', highRisk: 'none' },
  { generic: 'isoniazid', brands: ['Nydrazid'], category: 'Antimycobacterial (Hepatotoxicity Boxed Warning)', highRisk: 'none' },
  { generic: 'ethambutol hydrochloride', aliases: ['ethambutol'], brands: ['Myambutol'], category: 'Antimycobacterial (Optic Neuritis risk)', highRisk: 'none' },
  { generic: 'dapsone', brands: ['Aczone'], category: 'Sulfone (Hemolysis / Methemoglobinemia)', highRisk: 'none' },
  { generic: 'terbinafine hydrochloride', aliases: ['terbinafine'], brands: ['Lamisil'], category: 'Antifungal (Liver injury risk)', highRisk: 'none' },
  { generic: 'itraconazole', brands: ['Sporanox'], category: 'Antifungal (Heart Failure Boxed Warning)', highRisk: 'none' },
  { generic: 'voriconazole', brands: ['Vfend'], category: 'Antifungal (QT / Visual / CYP)', highRisk: 'none' },
  { generic: 'ketoconazole', brands: ['Nizoral'], category: 'Antifungal (Hepatotoxicity Boxed Warning)', highRisk: 'none' },
  { generic: 'nystatin', brands: ['Mycostatin'], category: 'Antifungal', highRisk: 'none' },
  { generic: 'clotrimazole', brands: ['Lotrimin'], category: 'Antifungal', highRisk: 'none' },
  { generic: 'miconazole nitrate', aliases: ['miconazole'], brands: ['Monistat'], category: 'Antifungal (Warfarin interaction)', highRisk: 'none' },
  { generic: 'famciclovir', brands: ['Famvir'], category: 'Antiviral (Herpes / Shingles)', highRisk: 'none' },
  { generic: 'valganciclovir hydrochloride', aliases: ['valganciclovir'], brands: ['Valcyte'], category: 'Antiviral (CMV · Boxed Warning)', highRisk: 'none' },
  { generic: 'entecavir', brands: ['Baraclude'], category: 'Antiviral (Hepatitis B)', highRisk: 'none' },
  { generic: 'emtricitabine and tenofovir disoproxil fumarate', aliases: ['truvada', 'tenofovir'], brands: ['Truvada'], category: 'Antiviral (HIV / PrEP)', highRisk: 'none' },
  { generic: 'dolutegravir', brands: ['Tivicay'], category: 'Antiviral (HIV)', highRisk: 'none' },
  { generic: 'permethrin', brands: ['Elimite', 'Nix'], category: 'Antiparasitic (Scabies / Lice)', highRisk: 'none' },
  { generic: 'ivermectin', brands: ['Stromectol'], category: 'Antiparasitic', highRisk: 'none' },
  { generic: 'albendazole', brands: ['Albenza'], category: 'Antiparasitic', highRisk: 'none' },

  // Additional Respiratory, ENT, Allergy & GI
  { generic: 'budesonide', brands: ['Pulmicort', 'Entocort'], category: 'Corticosteroid (Inhaled / GI)', highRisk: 'none' },
  { generic: 'beclomethasone dipropionate', aliases: ['beclomethasone'], brands: ['QVAR'], category: 'Inhaled Corticosteroid', highRisk: 'none' },
  { generic: 'mometasone furoate', aliases: ['mometasone'], brands: ['Nasonex', 'Asmanex'], category: 'Corticosteroid', highRisk: 'none' },
  { generic: 'budesonide and formoterol fumarate dihydrate', aliases: ['symbicort'], brands: ['Symbicort'], category: 'ICS/LABA Inhaler', highRisk: 'none' },
  { generic: 'fluticasone propionate and salmeterol', aliases: ['advair'], brands: ['Advair'], category: 'ICS/LABA Inhaler', highRisk: 'none' },
  { generic: 'tiotropium bromide', aliases: ['tiotropium'], brands: ['Spiriva'], category: 'LAMA Inhaler (COPD / Asthma)', highRisk: 'none' },
  { generic: 'ipratropium bromide', aliases: ['ipratropium'], brands: ['Atrovent'], category: 'Anticholinergic Inhaler', highRisk: 'none' },
  { generic: 'theophylline', brands: ['Theo-24'], category: 'Bronchodilator (Narrow Therapeutic Index)', highRisk: 'none' },
  { generic: 'roflumilast', brands: ['Daliresp'], category: 'COPD PDE-4 Inhibitor', highRisk: 'none' },
  { generic: 'dupilumab', brands: ['Dupixent'], category: 'Biologic (Asthma / Eczema)', highRisk: 'none' },
  { generic: 'omalizumab', brands: ['Xolair'], category: 'Biologic (Anaphylaxis Boxed Warning)', highRisk: 'none' },
  { generic: 'levocetirizine dihydrochloride', aliases: ['levocetirizine'], brands: ['Xyzal'], category: 'Antihistamine', highRisk: 'none' },
  { generic: 'desloratadine', brands: ['Clarinex'], category: 'Antihistamine', highRisk: 'none' },
  { generic: 'chlorpheniramine maleate', aliases: ['chlorpheniramine'], brands: ['Chlor-Trimeton'], category: 'Antihistamine (Sedating)', highRisk: 'none' },
  { generic: 'azelastine hydrochloride', aliases: ['azelastine'], brands: ['Astepro', 'Astelin'], category: 'Nasal Antihistamine', highRisk: 'none' },
  { generic: 'olopatadine hydrochloride', aliases: ['olopatadine'], brands: ['Pataday'], category: 'Ophthalmic Antihistamine', highRisk: 'none' },
  { generic: 'oxymetazoline hydrochloride', aliases: ['oxymetazoline'], brands: ['Afrin'], category: 'Topical Nasal Decongestant (Rebound Congestion)', highRisk: 'none' },
  { generic: 'phenylephrine hydrochloride', aliases: ['phenylephrine'], brands: ['Sudafed PE'], category: 'Decongestant', highRisk: 'none' },
  { generic: 'promethazine hydrochloride', aliases: ['promethazine'], brands: ['Phenergan'], category: 'Antiemetic (Pediatric Respiratory Boxed Warning)', highRisk: 'none' },
  { generic: 'prochlorperazine maleate', aliases: ['prochlorperazine'], brands: ['Compazine'], category: 'Antiemetic / Dopamine Blocker', highRisk: 'none' },
  { generic: 'meclizine hydrochloride', aliases: ['meclizine'], brands: ['Antivert', 'Bonine'], category: 'Antivertigo / Antihistamine', highRisk: 'none' },
  { generic: 'dimenhydrinate', brands: ['Dramamine'], category: 'Motion Sickness / Antihistamine', highRisk: 'none' },
  { generic: 'scopolamine', brands: ['Transderm Scop'], category: 'Anticholinergic Patch', highRisk: 'none' },
  { generic: 'esomeprazole magnesium', aliases: ['esomeprazole'], brands: ['Nexium'], category: 'GI / PPI', highRisk: 'none' },
  { generic: 'lansoprazole', brands: ['Prevacid'], category: 'GI / PPI', highRisk: 'none' },
  { generic: 'rabeprazole sodium', aliases: ['rabeprazole'], brands: ['AcipHex'], category: 'GI / PPI', highRisk: 'none' },
  { generic: 'cimetidine', brands: ['Tagamet'], category: 'GI / H2 Blocker (CYP Interactions)', highRisk: 'none' },
  { generic: 'sucralfate', brands: ['Carafate'], category: 'GI Mucosal Protectant', highRisk: 'none' },
  { generic: 'mesalamine', brands: ['Lialda', 'Asacol'], category: 'GI / IBD Anti-Inflammatory', highRisk: 'none' },
  { generic: 'sulfasalazine', brands: ['Azulfidine'], category: 'GI / DMARD (Sulfonamide / SJS risk)', highRisk: 'none' },
  { generic: 'polyethylene glycol 3350', aliases: ['miralax', 'peg 3350'], brands: ['MiraLAX'], category: 'Osmotic Laxative', highRisk: 'none' },
  { generic: 'lactulose', brands: ['Enulose'], category: 'GI / Hepatic Encephalopathy', highRisk: 'none' },
  { generic: 'docusate sodium', aliases: ['docusate'], brands: ['Colace'], category: 'Stool Softener', highRisk: 'none' },
  { generic: 'sennosides', aliases: ['senna'], brands: ['Senokot'], category: 'Stimulant Laxative', highRisk: 'none' },
  { generic: 'bisacodyl', brands: ['Dulcolax'], category: 'Stimulant Laxative', highRisk: 'none' },
  { generic: 'linaclotide', brands: ['Linzess'], category: 'GI / IBS-C (Pediatric Boxed Warning)', highRisk: 'none' },
  { generic: 'rifaximin', brands: ['Xifaxan'], category: 'GI Antibiotic (IBS-D / HE)', highRisk: 'none' },
  { generic: 'dicyclomine hydrochloride', aliases: ['dicyclomine'], brands: ['Bentyl'], category: 'GI Antispasmodic', highRisk: 'none' },
  { generic: 'hyoscyamine sulfate', aliases: ['hyoscyamine'], brands: ['Levsin'], category: 'GI Antispasmodic / Anticholinergic', highRisk: 'none' },
  { generic: 'ursodiol', brands: ['Actigall', 'URSO'], category: 'Biliary / Gallstones', highRisk: 'none' },
  { generic: 'cholestyramine', brands: ['Questran'], category: 'Bile Acid Sequestrant', highRisk: 'none' },
  { generic: 'pancrelipase', brands: ['Creon', 'Zenpep'], category: 'Pancreatic Enzymes', highRisk: 'none' },

  // Additional Immunosuppressants, Rheumatology, Oncology, Derm, Urology & Ophthalmic
  { generic: 'etanercept', brands: ['Enbrel'], category: 'Biologic Immunosuppressant (Boxed Warning)', highRisk: 'immunosuppressant' },
  { generic: 'infliximab', brands: ['Remicade'], category: 'Biologic Immunosuppressant (Boxed Warning)', highRisk: 'immunosuppressant' },
  { generic: 'ustekinumab', brands: ['Stelara'], category: 'Biologic Immunosuppressant', highRisk: 'immunosuppressant' },
  { generic: 'secukinumab', brands: ['Cosentyx'], category: 'Biologic Immunosuppressant', highRisk: 'immunosuppressant' },
  { generic: 'tofacitinib citrate', aliases: ['tofacitinib'], brands: ['Xeljanz'], category: 'JAK Inhibitor Immunosuppressant (Boxed Warning)', highRisk: 'immunosuppressant' },
  { generic: 'upadacitinib', brands: ['Rinvoq'], category: 'JAK Inhibitor Immunosuppressant (Boxed Warning)', highRisk: 'immunosuppressant' },
  { generic: 'apremilast', brands: ['Otezla'], category: 'PDE-4 Inhibitor / Psoriasis', highRisk: 'none' },
  { generic: 'cyclosporine', brands: ['Neoral', 'Sandimmune', 'Restasis'], category: 'Immunosuppressant (Boxed Warning)', highRisk: 'immunosuppressant' },
  { generic: 'sirolimus', brands: ['Rapamune'], category: 'Immunosuppressant (Transplant)', highRisk: 'immunosuppressant' },
  { generic: 'leflunomide', brands: ['Arava'], category: 'DMARD Immunosuppressant (Teratogen Boxed Warning)', highRisk: 'immunosuppressant' },
  { generic: 'cyclophosphamide', brands: ['Cytoxan'], category: 'Chemotherapy / Immunosuppressant', highRisk: 'immunosuppressant' },
  { generic: 'mercaptopurine', brands: ['Purinethol'], category: 'Immunosuppressant / Oncology', highRisk: 'immunosuppressant' },
  { generic: 'capecitabine', brands: ['Xeloda'], category: 'Oral Chemotherapy (Warfarin Boxed Warning)', highRisk: 'immunosuppressant' },
  { generic: 'imatinib mesylate', aliases: ['imatinib'], brands: ['Gleevec'], category: 'Targeted Oncology (TKI)', highRisk: 'immunosuppressant' },
  { generic: 'lenalidomide', brands: ['Revlimid'], category: 'Immunomodulator / Oncology (Boxed Warning)', highRisk: 'immunosuppressant' },
  { generic: 'triamcinolone acetonide', aliases: ['triamcinolone'], brands: ['Kenalog'], category: 'Topical / Systemic Corticosteroid', highRisk: 'none' },
  { generic: 'clobetasol propionate', aliases: ['clobetasol'], brands: ['Temovate'], category: 'High-Potency Topical Corticosteroid', highRisk: 'none' },
  { generic: 'betamethasone dipropionate', aliases: ['betamethasone'], brands: ['Diprolene'], category: 'Topical Corticosteroid', highRisk: 'none' },
  { generic: 'fluocinonide', brands: ['Vanos'], category: 'Topical Corticosteroid', highRisk: 'none' },
  { generic: 'mupirocin', brands: ['Bactroban'], category: 'Topical Antibiotic', highRisk: 'none' },
  { generic: 'silver sulfadiazine', brands: ['Silvadene'], category: 'Topical Burn Antimicrobial (Sulfonamide)', highRisk: 'none' },
  { generic: 'tretinoin', brands: ['Retin-A'], category: 'Topical Retinoid', highRisk: 'none' },
  { generic: 'adapalene', brands: ['Differin'], category: 'Topical Retinoid', highRisk: 'none' },
  { generic: 'benzoyl peroxide', brands: ['PanOxyl'], category: 'Topical Acne', highRisk: 'none' },
  { generic: 'pimecrolimus', brands: ['Elidel'], category: 'Topical Calcineurin Inhibitor (Boxed Warning)', highRisk: 'none' },
  { generic: 'oxybutynin chloride', aliases: ['oxybutynin'], brands: ['Ditropan'], category: 'Urology / Anticholinergic', highRisk: 'none' },
  { generic: 'tolterodine tartrate', aliases: ['tolterodine'], brands: ['Detrol'], category: 'Urology / Anticholinergic', highRisk: 'none' },
  { generic: 'solifenacin succinate', aliases: ['solifenacin'], brands: ['Vesicare'], category: 'Urology / Anticholinergic', highRisk: 'none' },
  { generic: 'mirabegron', brands: ['Myrbetriq'], category: 'Urology / Beta-3 Agonist', highRisk: 'none' },
  { generic: 'phenazopyridine hydrochloride', aliases: ['phenazopyridine'], brands: ['AZO', 'Pyridium'], category: 'Urinary Analgesic (Methemoglobinemia / G6PD)', highRisk: 'none' },
  { generic: 'alfuzosin hydrochloride', aliases: ['alfuzosin'], brands: ['Uroxatral'], category: 'Alpha Blocker (Urology)', highRisk: 'none' },
  { generic: 'latanoprost', brands: ['Xalatan'], category: 'Ophthalmic (Glaucoma)', highRisk: 'none' },
  { generic: 'timolol maleate', aliases: ['timolol'], brands: ['Timoptic'], category: 'Ophthalmic Beta Blocker (Glaucoma)', highRisk: 'none' },
  { generic: 'brimonidine tartrate', aliases: ['brimonidine'], brands: ['Alphagan'], category: 'Ophthalmic Alpha Agonist (Pediatric CNS risk)', highRisk: 'none' },
  { generic: 'dorzolamide hydrochloride', aliases: ['dorzolamide'], brands: ['Trusopt'], category: 'Ophthalmic Carbonic Anhydrase Inhibitor', highRisk: 'none' },
  { generic: 'sodium bicarbonate', brands: ['Baking Soda'], category: 'Alkalinizing Agent / Electrolyte', highRisk: 'none' },
  { generic: 'potassium citrate', brands: ['Urocit-K'], category: 'Kidney Stones / Electrolyte', highRisk: 'none' },
  { generic: 'sodium zirconium cyclosilicate', aliases: ['lokelma'], brands: ['Lokelma'], category: 'Hyperkalemia Potassium Binder', highRisk: 'none' },
  { generic: 'patiromer', brands: ['Veltassa'], category: 'Hyperkalemia Potassium Binder', highRisk: 'none' },
  { generic: 'acetazolamide', brands: ['Diamox'], category: 'Carbonic Anhydrase Inhibitor (Altitude / Glaucoma)', highRisk: 'none' },
  { generic: 'calcium carbonate', brands: ['Tums', 'Caltrate'], category: 'Antacid / Calcium Supplement', highRisk: 'none' },
  { generic: 'magnesium oxide', aliases: ['magnesium'], brands: ['Mag-Ox'], category: 'Electrolyte / Migraine / Laxative', highRisk: 'none' }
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
  const queries = [
    ...new Set([spec.generic, ...(spec.aliases || [])])
  ]
    .slice(0, 2)
    .map((term) => `openfda.generic_name:"${term}"`);
  if (spec.brands?.[0]) {
    queries.push(`openfda.brand_name:"${spec.brands[0]}"`);
  }

  for (const rawQuery of queries) {
    const q = encodeURIComponent(rawQuery);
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

  // Deduplicate by ID before sorting
  const dedupedMap = new Map();
  for (const e of entries) {
    if (!dedupedMap.has(e.id)) dedupedMap.set(e.id, e);
  }
  const finalEntries = Array.from(dedupedMap.values()).sort((a, b) =>
    a.genericName.localeCompare(b.genericName)
  );

  const dataset = {
    source: 'https://open.fda.gov/apis/drug/label/',
    attribution:
      'Source: U.S. Food and Drug Administration (openFDA / DailyMed SPL — U.S. Government Public Domain). Educational reference only; verify medication safety with a pharmacist or prescribing clinician.',
    dateGenerated: new Date().toISOString().slice(0, 10),
    count: finalEntries.length,
    drugs: finalEntries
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
