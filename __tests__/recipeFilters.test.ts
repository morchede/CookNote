import recipesJson from '../assets/data/recipes.json';
import type { Recipe } from '@/types';
import { buildCategoryTiles, countByCategory, filterRecipes, hasActiveFilters, NO_FILTERS } from '@/utils/recipeFilters';

const recipes = recipesJson as unknown as Recipe[];

describe('filtres de recettes', () => {
  it('ne filtre rien sans filtre actif', () => {
    expect(hasActiveFilters(NO_FILTERS)).toBe(false);
    expect(filterRecipes(recipes, NO_FILTERS)).toHaveLength(recipes.length);
  });

  it('filtre par difficulté', () => {
    const easy = filterRecipes(recipes, { ...NO_FILTERS, difficulty: 'facile' });
    expect(easy.length).toBeGreaterThan(0);
    expect(easy.every((r) => r.difficulty === 'facile')).toBe(true);
  });

  it('filtre par durée maximale (inclusive)', () => {
    const quick = filterRecipes(recipes, { ...NO_FILTERS, maxDuration: 15 });
    expect(quick.length).toBeGreaterThan(0);
    expect(quick.every((r) => r.durationMin <= 15)).toBe(true);
    expect(quick.some((r) => r.durationMin === 15)).toBe(true);
  });

  it('combine difficulté et durée', () => {
    const both = filterRecipes(recipes, { difficulty: 'moyen', maxDuration: 30 });
    expect(both.every((r) => r.difficulty === 'moyen' && r.durationMin <= 30)).toBe(true);
  });
});

describe('catégories dérivées du catalogue', () => {
  it('compte les recettes par catégorie (le total correspond au catalogue)', () => {
    const counts = countByCategory(recipes);
    const total = Object.values(counts).reduce((sum, n) => sum + (n ?? 0), 0);
    expect(total).toBe(recipes.length);
    expect(counts.dessert).toBe(5);
  });

  it('construit les 5 tuiles dans l’ordre d’affichage, sans catégorie vide', () => {
    const tiles = buildCategoryTiles(recipes);
    expect(tiles.map((t) => t.category)).toEqual(['entree', 'plat', 'dessert', 'petit-dejeuner', 'snack']);
    const withoutDesserts = buildCategoryTiles(recipes.filter((r) => r.category !== 'dessert'));
    expect(withoutDesserts.map((t) => t.category)).not.toContain('dessert');
    expect(buildCategoryTiles([])).toEqual([]);
  });
});
