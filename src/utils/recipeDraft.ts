import type { Category, Difficulty, Recipe, RecipeInput } from '@/types';
import {
  parsePositiveNumber,
  validateDuration,
  validateIngredientCount,
  validateIngredientName,
  validateQuantity,
  validateRecipeTitle,
  validateServings,
  validateStepCount,
  validateStepText,
} from './validators';

// Le formulaire manipule des chaînes (saisies) ; on les convertit en RecipeInput = Omit<Recipe, 'id'> à la fin.

export type IngredientDraft = { key: string; name: string; quantity: string; unit: string };
export type StepDraft = { key: string; text: string };

export type RecipeDraft = {
  title: string;
  category: Category;
  difficulty: Difficulty;
  durationMin: string;
  servings: string;
  /** URI ou nom de fichier de la photo ; chaîne vide = pas de photo. */
  image: string;
  ingredients: IngredientDraft[];
  steps: StepDraft[];
};

export type IngredientRowErrors = { name: string | null; quantity: string | null };

export type RecipeDraftErrors = {
  title: string | null;
  durationMin: string | null;
  servings: string | null;
  ingredients: string | null;
  ingredientRows: Record<string, IngredientRowErrors>;
  steps: string | null;
  stepRows: Record<string, string | null>;
};

let keyCounter = 0;
export function newKey(): string {
  keyCounter += 1;
  return `k${keyCounter}`;
}

export const newIngredientDraft = (): IngredientDraft => ({ key: newKey(), name: '', quantity: '', unit: '' });
export const newStepDraft = (): StepDraft => ({ key: newKey(), text: '' });

export function emptyDraft(): RecipeDraft {
  return {
    title: '',
    category: 'plat',
    difficulty: 'facile',
    durationMin: '',
    servings: '2',
    image: '',
    ingredients: [newIngredientDraft()],
    steps: [newStepDraft()],
  };
}

export function draftFromRecipe(recipe: Recipe): RecipeDraft {
  return {
    title: recipe.title,
    category: recipe.category,
    difficulty: recipe.difficulty,
    durationMin: String(recipe.durationMin),
    servings: String(recipe.servings),
    image: recipe.image,
    ingredients: recipe.ingredients.map((i) => ({
      key: newKey(),
      name: i.name,
      quantity: String(i.quantity),
      unit: i.unit,
    })),
    steps: recipe.steps.map((text) => ({ key: newKey(), text })),
  };
}

export type DraftValidation = {
  errors: RecipeDraftErrors;
  /** Renseigné seulement si le brouillon est entièrement valide. */
  input: RecipeInput | null;
};

export function validateDraft(draft: RecipeDraft): DraftValidation {
  const ingredientRows: Record<string, IngredientRowErrors> = {};
  for (const row of draft.ingredients) {
    ingredientRows[row.key] = {
      name: validateIngredientName(row.name),
      quantity: validateQuantity(row.quantity),
    };
  }
  const stepRows: Record<string, string | null> = {};
  for (const row of draft.steps) {
    stepRows[row.key] = validateStepText(row.text);
  }

  const errors: RecipeDraftErrors = {
    title: validateRecipeTitle(draft.title),
    durationMin: validateDuration(draft.durationMin),
    servings: validateServings(draft.servings),
    ingredients: validateIngredientCount(draft.ingredients.length),
    ingredientRows,
    steps: validateStepCount(draft.steps.length),
    stepRows,
  };

  const hasError =
    errors.title !== null ||
    errors.durationMin !== null ||
    errors.servings !== null ||
    errors.ingredients !== null ||
    errors.steps !== null ||
    Object.values(ingredientRows).some((r) => r.name !== null || r.quantity !== null) ||
    Object.values(stepRows).some((e) => e !== null);

  if (hasError) return { errors, input: null };

  const durationMin = parsePositiveNumber(draft.durationMin);
  const servings = parsePositiveNumber(draft.servings);
  if (durationMin === null || servings === null) return { errors, input: null };

  const ingredients: RecipeInput['ingredients'] = [];
  for (const row of draft.ingredients) {
    const quantity = parsePositiveNumber(row.quantity);
    if (quantity === null) return { errors, input: null };
    ingredients.push({ name: row.name.trim(), quantity, unit: row.unit.trim() });
  }

  return {
    errors,
    input: {
      title: draft.title.trim(),
      category: draft.category,
      difficulty: draft.difficulty,
      durationMin,
      servings,
      image: draft.image,
      ingredients,
      steps: draft.steps.map((s) => s.text.trim()),
    },
  };
}
