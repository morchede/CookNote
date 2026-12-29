import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { RecipeNotFoundError } from '@/repositories/errors';
import { recipeRepository } from '@/repositories/recipeRepository';
import type { Recipe, RecipeInput } from '@/types';
import { storage } from './storage';

export type RecipesStatus = 'idle' | 'loading' | 'success' | 'error';

/** Résultat d'une recherche par identifiant (scan de QR code) : jamais d'exception à gérer côté écran. */
export type RecipeLookup =
  | { status: 'found'; recipe: Recipe }
  | { status: 'not-found'; recipeId: string }
  | { status: 'error'; message: string };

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
  /** Recettes créées par chaque utilisateur (persisté). */
  customRecipes: Record<string, Recipe[]>;
};

export type RecipesActions = {
  loadCatalog: () => Promise<void>;
  /** Tire une recette du jour (différente de la précédente si possible). */
  loadDaily: () => Promise<void>;
  /** Relance le chargement après une erreur. */
  retry: () => Promise<void>;
  /**
   * Recherche (titre et ingrédients) via le repository. Ne modifie pas le store : l'écran garde les
   * résultats et ignore les réponses devenues obsolètes.
   */
  searchRecipes: (query: string) => Promise<Recipe[]>;
  /**
   * Charge une recette pour l'écran de détail. Avec userId, cherche d'abord parmi
   * les recettes créées par cet utilisateur, puis dans le catalogue.
   */
  loadRecipe: (recipeId: string, userId?: string | null) => Promise<void>;
  /**
   * Cherche une recette par identifiant (recettes de l'utilisateur d'abord, puis catalogue) sans toucher
   * à l'état du détail. Utilisé par le scan de QR code.
   */
  lookupRecipe: (recipeId: string, userId: string | null) => Promise<RecipeLookup>;
  /** Crée une recette personnelle et renvoie son identifiant (u-<timestamp>). */
  addCustomRecipe: (userId: string, input: RecipeInput) => string;
  updateCustomRecipe: (userId: string, recipeId: string, input: RecipeInput) => void;
  deleteCustomRecipe: (userId: string, recipeId: string) => void;
  /** Supprime toutes les recettes créées par un utilisateur (suppression de compte). */
  removeUserData: (userId: string) => void;
};

export type RecipesStore = RecipesState & RecipesActions;

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : 'Erreur inconnue.';
}

/** Référence stable pour un utilisateur sans recette créée. */
export const EMPTY_RECIPES: readonly Recipe[] = [];

export const selectCustomRecipes =
  (userId: string | null) =>
  (state: RecipesStore): readonly Recipe[] =>
    (userId !== null ? state.customRecipes[userId] : undefined) ?? EMPTY_RECIPES;

/** Identifiant u-<timestamp>, décalé d'une milliseconde tant qu'il existe déjà (tous utilisateurs confondus). */
function generateCustomId(customRecipes: Record<string, Recipe[]>): string {
  const used = new Set(Object.values(customRecipes).flatMap((list) => list.map((r) => r.id)));
  let timestamp = Date.now();
  while (used.has(`u-${timestamp}`)) timestamp += 1;
  return `u-${timestamp}`;
}

// Pour ignorer la réponse d'une requête de détail devenue obsolète (l'utilisateur a changé de recette).
let latestDetailRequest = 0;

// Seules les recettes créées sont persistées ; le catalogue vient du JSON via le repository.
export const useRecipesStore = create<RecipesStore>()(
  persist(
    (set, get) => ({
      catalog: [],
      dailyRecipe: null,
      status: 'idle',
      error: null,
      selectedRecipe: null,
      detailStatus: 'idle',
      detailError: null,
      customRecipes: {},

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

      searchRecipes: (query) => recipeRepository.search(query),

      loadRecipe: async (recipeId, userId) => {
        latestDetailRequest += 1;
        const requestId = latestDetailRequest;

        const own = userId ? get().customRecipes[userId]?.find((r) => r.id === recipeId) : undefined;
        if (own) {
          set({ selectedRecipe: own, detailStatus: 'success', detailError: null });
          return;
        }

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

      lookupRecipe: async (recipeId, userId) => {
        const own = userId ? get().customRecipes[userId]?.find((r) => r.id === recipeId) : undefined;
        if (own) return { status: 'found', recipe: own };
        try {
          return { status: 'found', recipe: await recipeRepository.getById(recipeId) };
        } catch (error) {
          return error instanceof RecipeNotFoundError
            ? { status: 'not-found', recipeId: error.recipeId }
            : { status: 'error', message: messageOf(error) };
        }
      },

      addCustomRecipe: (userId, input) => {
        const recipe: Recipe = { ...input, id: generateCustomId(get().customRecipes) };
        set((state) => ({
          customRecipes: {
            ...state.customRecipes,
            [userId]: [...(state.customRecipes[userId] ?? []), recipe],
          },
        }));
        return recipe.id;
      },

      updateCustomRecipe: (userId, recipeId, input) =>
        set((state) => ({
          customRecipes: {
            ...state.customRecipes,
            [userId]: (state.customRecipes[userId] ?? []).map((r) =>
              r.id === recipeId ? { ...input, id: recipeId } : r,
            ),
          },
        })),

      deleteCustomRecipe: (userId, recipeId) =>
        set((state) => ({
          customRecipes: {
            ...state.customRecipes,
            [userId]: (state.customRecipes[userId] ?? []).filter((r) => r.id !== recipeId),
          },
        })),

      removeUserData: (userId) =>
        set((state) => {
          const others = { ...state.customRecipes };
          delete others[userId];
          return { customRecipes: others };
        }),
    }),
    {
      name: 'cooknote-recipes',
      storage,
      partialize: (state) => ({ customRecipes: state.customRecipes }),
    },
  ),
);
