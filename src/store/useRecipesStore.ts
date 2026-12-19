import { create } from 'zustand';
import { recipeRepository } from '@/repositories/recipeRepository';
import type { Recipe } from '@/types';

export type RecipesStatus = 'idle' | 'loading' | 'success' | 'error';

export type RecipesState = {
  catalog: Recipe[];
  dailyRecipe: Recipe | null;
  status: RecipesStatus;
  error: string | null;
};

export type RecipesActions = {
  loadCatalog: () => Promise<void>;
  /** Tire une recette du jour (différente de la précédente si possible). */
  loadDaily: () => Promise<void>;
  /** Relance le chargement après une erreur. */
  retry: () => Promise<void>;
};

export type RecipesStore = RecipesState & RecipesActions;

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : 'Erreur inconnue.';
}

// Le catalogue n'est pas persisté : il vient du JSON via le repository.
export const useRecipesStore = create<RecipesStore>()((set, get) => ({
  catalog: [],
  dailyRecipe: null,
  status: 'idle',
  error: null,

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
}));
