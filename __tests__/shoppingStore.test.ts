// Stockage MMKV remplacé par une mémoire.
jest.mock('@/store/storage', () => {
  const { createJSONStorage } = require('zustand/middleware');
  const memory = new Map<string, string>();
  return {
    storage: createJSONStorage(() => ({
      getItem: (name: string) => memory.get(name) ?? null,
      setItem: (name: string, value: string) => {
        memory.set(name, value);
      },
      removeItem: (name: string) => {
        memory.delete(name);
      },
    })),
    __memory: memory,
  };
});

import recipesJson from '../assets/data/recipes.json';
import { EMPTY_ITEMS, selectPurchasedCount, selectShoppingItems, useShoppingStore } from '@/store/useShoppingStore';
import type { Recipe } from '@/types';
import { buildSections } from '@/utils/shoppingSections';

const recipes = recipesJson as unknown as Recipe[];
const pasta = recipes.find((r) => r.id === 'r-001') as Recipe; // 2 personnes : 200 g de pâtes
const chili = recipes.find((r) => r.id === 'r-005') as Recipe;
const state = () => useShoppingStore.getState();

beforeEach(() => useShoppingStore.setState({ itemsByUser: {} }));

describe('useShoppingStore', () => {
  it('ajoute les ingrédients avec les quantités du nombre de personnes choisi', () => {
    expect(state().addFromRecipe('A', pasta, 4)).toBe('added');
    const items = selectShoppingItems('A')(state());
    expect(items).toHaveLength(pasta.ingredients.length);
    expect(items.find((i) => i.name === 'Pâtes')?.quantity).toBe(400); // 200 g pour 2 → 400 g pour 4
    expect(items.every((i) => i.recipeId === 'r-001' && i.recipeTitle === pasta.title && !i.checked)).toBe(true);
  });

  it('une recette déjà présente est mise à jour, sans doublon', () => {
    state().addFromRecipe('A', pasta, 2);
    const first = selectShoppingItems('A')(state()).find((i) => i.name === 'Pâtes');
    state().toggleItem('A', first?.id ?? '');
    expect(state().addFromRecipe('A', pasta, 6)).toBe('updated');
    const items = selectShoppingItems('A')(state());
    expect(items).toHaveLength(pasta.ingredients.length);
    expect(items.find((i) => i.name === 'Pâtes')?.quantity).toBe(600);
  });

  it('coche et décoche un article, et met à jour le compteur dérivé', () => {
    state().addFromRecipe('A', pasta, 2);
    const total = pasta.ingredients.length;
    expect(selectPurchasedCount('A')(state())).toEqual({ done: 0, total });

    const id = selectShoppingItems('A')(state())[0]?.id ?? '';
    state().toggleItem('A', id);
    expect(selectPurchasedCount('A')(state())).toEqual({ done: 1, total });
    state().toggleItem('A', id);
    expect(selectPurchasedCount('A')(state())).toEqual({ done: 0, total });
  });

  it('supprime seulement les articles cochés', () => {
    state().addFromRecipe('A', pasta, 2);
    const items = selectShoppingItems('A')(state());
    state().toggleItem('A', items[0]?.id ?? '');
    state().toggleItem('A', items[1]?.id ?? '');
    state().removeChecked('A');
    const remaining = selectShoppingItems('A')(state());
    expect(remaining).toHaveLength(items.length - 2);
    expect(remaining.every((i) => !i.checked)).toBe(true);
  });

  it('vide toute la liste', () => {
    state().addFromRecipe('A', pasta, 2);
    state().addFromRecipe('A', chili, 4);
    state().clearAll('A');
    expect(selectShoppingItems('A')(state())).toHaveLength(0);
    expect(selectPurchasedCount('A')(state())).toEqual({ done: 0, total: 0 });
  });

  it('les courses du compte A ne sont pas visibles dans le compte B', () => {
    state().addFromRecipe('A', pasta, 2);
    expect(selectShoppingItems('A')(state()).length).toBeGreaterThan(0);
    expect(selectShoppingItems('B')(state())).toBe(EMPTY_ITEMS);
    expect(selectShoppingItems(null)(state())).toBe(EMPTY_ITEMS);

    state().addFromRecipe('B', chili, 4);
    state().clearAll('B');
    expect(selectShoppingItems('A')(state()).length).toBeGreaterThan(0);
  });

  it('ne persiste que itemsByUser', () => {
    state().addFromRecipe('A', pasta, 2);
    const memory = (jest.requireMock('@/store/storage') as { __memory: Map<string, string> }).__memory;
    const saved = JSON.parse(String(memory.get('cooknote-shopping')));
    expect(Object.keys(saved.state)).toEqual(['itemsByUser']);
    expect(saved.state.itemsByUser.A).toHaveLength(pasta.ingredients.length);
  });
});

describe('buildSections', () => {
  it('regroupe par recette en gardant l’ordre d’ajout', () => {
    state().addFromRecipe('A', chili, 4);
    state().addFromRecipe('A', pasta, 2);
    const sections = buildSections(selectShoppingItems('A')(state()));
    expect(sections.map((s) => s.recipeId)).toEqual(['r-005', 'r-001']);
    expect(sections[0]?.title).toBe(chili.title);
    expect(sections[0]?.data).toHaveLength(chili.ingredients.length);
    expect(sections[1]?.data).toHaveLength(pasta.ingredients.length);
    expect(buildSections([])).toEqual([]);
  });
});
