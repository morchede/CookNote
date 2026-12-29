import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Recipe, ShoppingItem } from '@/types';
import { scaleQuantity } from '@/utils/scaleQuantity';
import { storage } from './storage';

export type ShoppingState = {
  /** Liste de courses de chaque utilisateur (persisté). */
  itemsByUser: Record<string, ShoppingItem[]>;
};

export type ShoppingActions = {
  /**
   * Ajoute les ingrédients d'une recette, quantités ajustées au nombre de personnes choisi.
   * Si la recette est déjà dans la liste, sa section est remplacée (pas de doublon) : renvoie 'updated'.
   */
  addFromRecipe: (userId: string, recipe: Recipe, servings: number) => 'added' | 'updated';
  toggleItem: (userId: string, itemId: string) => void;
  /** Coche ou décoche plusieurs articles d'un coup (ligne fusionnée du bonus X2). */
  setItemsChecked: (userId: string, itemIds: readonly string[], checked: boolean) => void;
  /** Supprime les articles cochés. */
  removeChecked: (userId: string) => void;
  clearAll: (userId: string) => void;
  /** Supprime la liste d'un utilisateur (suppression de compte). */
  removeUserData: (userId: string) => void;
};

export type ShoppingStore = ShoppingState & ShoppingActions;

/** Référence stable pour un utilisateur sans liste (un `[]` neuf à chaque lecture provoquerait des rendus en boucle). */
export const EMPTY_ITEMS: readonly ShoppingItem[] = [];

export const useShoppingStore = create<ShoppingStore>()(
  persist(
    (set, get) => ({
      itemsByUser: {},

      addFromRecipe: (userId, recipe, servings) => {
        const current = get().itemsByUser[userId] ?? [];
        const alreadyThere = current.some((item) => item.recipeId === recipe.id);

        const added: ShoppingItem[] = recipe.ingredients.map((ingredient, index) => ({
          id: `${recipe.id}-${index}`,
          recipeId: recipe.id,
          recipeTitle: recipe.title,
          name: ingredient.name,
          quantity: scaleQuantity(ingredient.quantity, recipe.servings, servings),
          unit: ingredient.unit,
          checked: false,
        }));

        set((state) => ({
          itemsByUser: {
            ...state.itemsByUser,
            [userId]: [...(state.itemsByUser[userId] ?? []).filter((item) => item.recipeId !== recipe.id), ...added],
          },
        }));
        return alreadyThere ? 'updated' : 'added';
      },

      toggleItem: (userId, itemId) =>
        set((state) => ({
          itemsByUser: {
            ...state.itemsByUser,
            [userId]: (state.itemsByUser[userId] ?? []).map((item) =>
              item.id === itemId ? { ...item, checked: !item.checked } : item,
            ),
          },
        })),

      setItemsChecked: (userId, itemIds, checked) =>
        set((state) => ({
          itemsByUser: {
            ...state.itemsByUser,
            [userId]: (state.itemsByUser[userId] ?? []).map((item) => (itemIds.includes(item.id) ? { ...item, checked } : item)),
          },
        })),

      removeChecked: (userId) =>
        set((state) => ({
          itemsByUser: {
            ...state.itemsByUser,
            [userId]: (state.itemsByUser[userId] ?? []).filter((item) => !item.checked),
          },
        })),

      clearAll: (userId) =>
        set((state) => ({ itemsByUser: { ...state.itemsByUser, [userId]: [] } })),

      removeUserData: (userId) =>
        set((state) => {
          const others = { ...state.itemsByUser };
          delete others[userId];
          return { itemsByUser: others };
        }),
    }),
    {
      name: 'cooknote-shopping',
      storage,
      partialize: (state) => ({ itemsByUser: state.itemsByUser }),
    },
  ),
);

// --- Sélecteurs ---------------------------------------------------------------------------------

export const selectShoppingItems =
  (userId: string | null) =>
  (state: ShoppingStore): readonly ShoppingItem[] =>
    (userId !== null ? state.itemsByUser[userId] : undefined) ?? EMPTY_ITEMS;

/** Valeur dérivée : « x / y articles achetés ». Renvoie un objet neuf : à lire avec useShallow. */
export const selectPurchasedCount =
  (userId: string | null) =>
  (state: ShoppingStore): { done: number; total: number } => {
    const items = selectShoppingItems(userId)(state);
    return { done: items.filter((item) => item.checked).length, total: items.length };
  };
