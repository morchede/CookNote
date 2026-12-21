import type { Category, Difficulty } from '@/types';

// Record<Category, string> : ajouter « boisson » à l'union Category fait signaler ce fichier.
export const CATEGORY_LABELS: Record<Category, string> = {
  entree: 'Entrée',
  plat: 'Plat',
  dessert: 'Dessert',
  'petit-dejeuner': 'Petit-déjeuner',
  snack: 'Snack',
};

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  facile: 'Facile',
  moyen: 'Moyen',
  difficile: 'Difficile',
};

export const CATEGORIES = Object.keys(CATEGORY_LABELS) as Category[];
export const DIFFICULTIES = Object.keys(DIFFICULTY_LABELS) as Difficulty[];
