import type { Category, Difficulty, Recipe } from '@/types';
import { CATEGORIES } from './categories';

export const DURATION_OPTIONS = [15, 30, 45, 60] as const;
export type MaxDuration = (typeof DURATION_OPTIONS)[number];

export type RecipeFilters = {
  difficulty: Difficulty | null;
  maxDuration: MaxDuration | null;
};

export const NO_FILTERS: RecipeFilters = { difficulty: null, maxDuration: null };

export function hasActiveFilters(filters: RecipeFilters): boolean {
  return filters.difficulty !== null || filters.maxDuration !== null;
}

/** Applique les filtres en mémoire : aucune nouvelle requête au repository. */
export function filterRecipes(recipes: readonly Recipe[], filters: RecipeFilters): Recipe[] {
  return recipes.filter(
    (recipe) =>
      (filters.difficulty === null || recipe.difficulty === filters.difficulty) &&
      (filters.maxDuration === null || recipe.durationMin <= filters.maxDuration),
  );
}

/** Nombre de recettes par catégorie (reduce). */
export function countByCategory(recipes: readonly Recipe[]): Partial<Record<Category, number>> {
  return recipes.reduce<Partial<Record<Category, number>>>(
    (counts, recipe) => ({ ...counts, [recipe.category]: (counts[recipe.category] ?? 0) + 1 }),
    {},
  );
}

export type CategoryTileData = { category: Category; count: number };

/** Catégories présentes dans le catalogue, avec leur nombre de recettes, dans l'ordre d'affichage. */
export function buildCategoryTiles(recipes: readonly Recipe[]): CategoryTileData[] {
  const counts = countByCategory(recipes);
  return CATEGORIES.flatMap((category) => {
    const count = counts[category] ?? 0;
    return count > 0 ? [{ category, count }] : [];
  });
}
