import type { MedicalArticle, MedicalCategory } from '../types/medical';
import { emergencyArticles } from './articles/emergency';
import { cardiopulmonaryArticles } from './articles/cardiopulmonary';
import { gastroRenalArticles } from './articles/gastroRenal';
import { neuroHeentArticles } from './articles/neuroHeent';
import { mskDermArticles } from './articles/mskDerm';
import { systemicAndCareArticles } from './articles/systemicAndCare';

export const MEDICAL_ARTICLES: MedicalArticle[] = [
  ...emergencyArticles,
  ...cardiopulmonaryArticles,
  ...gastroRenalArticles,
  ...neuroHeentArticles,
  ...mskDermArticles,
  ...systemicAndCareArticles
];

export const ARTICLE_MAP: Map<string, MedicalArticle> = new Map(
  MEDICAL_ARTICLES.map((article) => [article.id, article])
);

export const CATEGORY_META: Record<
  MedicalCategory,
  { label: string; shortLabel: string; description: string }
> = {
  emergency: {
    label: 'Emergency & Life-Threat Red Flags',
    shortLabel: 'Emergency',
    description: 'Immediate 911 / Emergency Department presentations requiring rapid recognition.'
  },
  cardiopulmonary: {
    label: 'Cardiopulmonary & Respiratory',
    shortLabel: 'Heart & Lungs',
    description: 'Breathing, cough, chest, blood pressure, rhythm, and blood clot conditions.'
  },
  gastro_renal: {
    label: 'Gastrointestinal & Urinary',
    shortLabel: 'GI & Urinary',
    description: 'Abdominal pain, nausea/vomiting, reflux, biliary, kidney stones, and UTIs.'
  },
  neuro_heent: {
    label: 'Neurological & HEENT',
    shortLabel: 'Head, ENT & Eyes',
    description: 'Headaches, dizziness/vertigo, ears, sore throat, sinuses, and red-eye safety.'
  },
  msk_derm: {
    label: 'Musculoskeletal & Skin',
    shortLabel: 'Bones & Skin',
    description: 'Back pain red flags, joint sprains, skin infections, rashes, shingles, and wounds.'
  },
  systemic_care: {
    label: 'Systemic, Mental Health & OTC Safety',
    shortLabel: 'Systemic & OTC',
    description: 'Fever rules, hydration, fatigue, panic vs cardiac mimics, allergies, and OTC cautions.'
  }
};

export function getArticleById(id: string): MedicalArticle | undefined {
  return ARTICLE_MAP.get(id);
}

export function getArticlesByCategory(category?: MedicalCategory): MedicalArticle[] {
  if (!category) return MEDICAL_ARTICLES;
  return MEDICAL_ARTICLES.filter((a) => a.category === category);
}

export function getCategoryCounts(): Record<MedicalCategory, number> {
  const counts: Record<MedicalCategory, number> = {
    emergency: 0,
    cardiopulmonary: 0,
    gastro_renal: 0,
    neuro_heent: 0,
    msk_derm: 0,
    systemic_care: 0
  };
  for (const a of MEDICAL_ARTICLES) {
    counts[a.category]++;
  }
  return counts;
}
