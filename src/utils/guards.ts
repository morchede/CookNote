import type { Category, Difficulty, Ingredient, Recipe } from '@/types';

// Record<Category, true> : si on ajoute une catégorie (ex. « boisson ») dans l'union Category,
// TypeScript signale ici l'oubli, et isCategory reste synchronisée avec le type.
const CATEGORY_KEYS: Record<Category, true> = {
  entree: true,
  plat: true,
  dessert: true,
  'petit-dejeuner': true,
  snack: true,
};

const DIFFICULTY_KEYS: Record<Difficulty, true> = {
  facile: true,
  moyen: true,
  difficile: true,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function hasKey(map: object, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(map, key);
}

function isPositiveNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

export function isCategory(value: unknown): value is Category {
  return typeof value === 'string' && hasKey(CATEGORY_KEYS, value);
}

export function isDifficulty(value: unknown): value is Difficulty {
  return typeof value === 'string' && hasKey(DIFFICULTY_KEYS, value);
}

export function isIngredient(value: unknown): value is Ingredient {
  return (
    isRecord(value) &&
    typeof value.name === 'string' &&
    value.name.length > 0 &&
    isPositiveNumber(value.quantity) &&
    typeof value.unit === 'string'
  );
}

export function isRecipe(value: unknown): value is Recipe {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    value.id.length > 0 &&
    typeof value.title === 'string' &&
    value.title.length > 0 &&
    isCategory(value.category) &&
    isDifficulty(value.difficulty) &&
    isPositiveNumber(value.durationMin) &&
    isPositiveNumber(value.servings) &&
    typeof value.image === 'string' &&
    Array.isArray(value.ingredients) &&
    value.ingredients.length > 0 &&
    value.ingredients.every(isIngredient) &&
    Array.isArray(value.steps) &&
    value.steps.length > 0 &&
    value.steps.every((step) => typeof step === 'string')
  );
}
