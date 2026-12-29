import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { storage } from './storage';

export type FavoritesState = {
  /** Identifiants de recettes favorites, séparés par utilisateur. */
  favoritesByUser: Record<string, string[]>;
};

export type FavoritesActions = {
  toggleFavorite: (userId: string, recipeId: string) => void;
  /** Retire un favori s'il existe (utilisé à la suppression d'une recette créée). */
  removeFavorite: (userId: string, recipeId: string) => void;
  /** Supprime tous les favoris d'un utilisateur (suppression de compte). */
  removeUserData: (userId: string) => void;
};

export type FavoritesStore = FavoritesState & FavoritesActions;

/** Référence stable : renvoyer un `[]` neuf à chaque lecture provoquerait des rendus en boucle. */
export const EMPTY_IDS: readonly string[] = [];

export const useFavoritesStore = create<FavoritesStore>()(
  persist(
    (set) => ({
      favoritesByUser: {},

      toggleFavorite: (userId, recipeId) =>
        set((state) => {
          const current = state.favoritesByUser[userId] ?? [];
          const next = current.includes(recipeId)
            ? current.filter((id) => id !== recipeId)
            : [...current, recipeId];
          return { favoritesByUser: { ...state.favoritesByUser, [userId]: next } };
        }),

      removeFavorite: (userId, recipeId) =>
        set((state) => {
          const current = state.favoritesByUser[userId];
          if (!current?.includes(recipeId)) return state;
          return {
            favoritesByUser: { ...state.favoritesByUser, [userId]: current.filter((id) => id !== recipeId) },
          };
        }),

      removeUserData: (userId) =>
        set((state) => {
          const others = { ...state.favoritesByUser };
          delete others[userId];
          return { favoritesByUser: others };
        }),
    }),
    {
      name: 'cooknote-favorites',
      storage,
      partialize: (state) => ({ favoritesByUser: state.favoritesByUser }),
    },
  ),
);

// --- Sélecteurs ---------------------------------------------------------------------------------

export const selectIsFavorite =
  (userId: string | null, recipeId: string) =>
  (state: FavoritesStore): boolean =>
    userId !== null && (state.favoritesByUser[userId]?.includes(recipeId) ?? false);

export const selectFavoriteIds =
  (userId: string | null) =>
  (state: FavoritesStore): readonly string[] =>
    (userId !== null ? state.favoritesByUser[userId] : undefined) ?? EMPTY_IDS;
