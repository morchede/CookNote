import { create } from 'zustand';
import { RecipeNotFoundError } from '@/repositories/errors';
import { recipeRepository } from '@/repositories/recipeRepository';
import type { Recipe } from '@/types';

export type RecipesStatus = 'idle' | 'loading' | 'success' | 'error';

export type RecipeDetailError =
  | { kind: 'not-found'; recipeId: string }
  | { kind: 'failed'; message: string };

export type RecipesState = {
  catalog: Recipe[];
  dailyRecipe: Recipe | null;
  status: RecipesStatus;
  error: string | null;
  /** Recette affichée par l'écran de détail (état séparé du catalogue). */
  selectedRecipe: Recipe | null;
  detailStatus: RecipesStatus;
  detailError: RecipeDetailError | null;
};

export type RecipesActions = {
  loadCatalog: () => Promise<void>;
  /** Tire une recette du jour (différente de la précédente si possible). */
  loadDaily: () => Promise<void>;
  /** Relance le chargement après une erreur. */
  retry: () => Promise<void>;
  /** Charge une recette par identifiant pour l'écran de détail. */
  loadRecipe: (recipeId: string) => Promise<void>;
};

export type RecipesStore = RecipesState & RecipesActions;

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : 'Erreur inconnue.';
}

// Pour ignorer la réponse d'une requête de détail devenue obsolète (l'utilisateur a changé de recette).
let latestDetailRequest = 0;

// Le catalogue n'est pas persisté : il vient du JSON via le repository.
export const useRecipesStore = create<RecipesStore>()((set, get) => ({
  catalog: [],
  dailyRecipe: null,
  status: 'idle',
  error: null,
  selectedRecipe: null,
  detailStatus: 'idle',
  detailError: null,

  loadCatalog: async () => {
    set({ status: 'loading', error: null });
    try {
      const catalog = await recipeRepository.getAll();
      set({ catalog, status: 'success' });
    } catch (error) {
      set({ status: 'error', error: messageOf(error) });
    }
  },

  loadDaily: async () => {
    set({ status: 'loading', error: null });
    try {
      const dailyRecipe = await recipeRepository.getRandom(get().dailyRecipe?.id);
      set({ dailyRecipe, status: 'success' });
    } catch (error) {
      set({ status: 'error', error: messageOf(error) });
    }
  },

  retry: async () => {
    await get().loadCatalog();
    if (get().status === 'success') await get().loadDaily();
  },

  loadRecipe: async (recipeId) => {
    latestDetailRequest += 1;
    const requestId = latestDetailRequest;
    set({ selectedRecipe: null, detailStatus: 'loading', detailError: null });
    try {
      const recipe = await recipeRepository.getById(recipeId);
      if (requestId !== latestDetailRequest) return;
      set({ selectedRecipe: recipe, detailStatus: 'success' });
    } catch (error) {
      if (requestId !== latestDetailRequest) return;
      set({
        detailStatus: 'error',
        detailError:
          error instanceof RecipeNotFoundError
            ? { kind: 'not-found', recipeId: error.recipeId }
            : { kind: 'failed', message: messageOf(error) },
      });
    }
  },
}));
