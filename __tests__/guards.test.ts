import recipes from '../assets/data/recipes.json';
import { isCategory, isDifficulty, isIngredient, isRecipe } from '@/utils/guards';

describe('gardes de type', () => {
  it('accepte les 20 recettes du catalogue', () => {
    expect(recipes).toHaveLength(20);
    expect(recipes.every((recipe: unknown) => isRecipe(recipe))).toBe(true);
  });

  it('rejette une recette dont un champ est invalide', () => {
    const first: unknown = recipes[0];
    expect(isRecipe({ ...(first as object), category: 'boisson' })).toBe(false);
    expect(isRecipe({ ...(first as object), durationMin: -5 })).toBe(false);
    expect(isRecipe({ ...(first as object), ingredients: [] })).toBe(false);
    expect(isRecipe(null)).toBe(false);
    expect(isRecipe('r-001')).toBe(false);
  });

  it('ne se laisse pas tromper par les clés héritées d’Object', () => {
    expect(isCategory('toString')).toBe(false);
    expect(isDifficulty('constructor')).toBe(false);
    expect(isIngredient({ name: 'Sel', quantity: 0, unit: 'g' })).toBe(false);
  });
});
