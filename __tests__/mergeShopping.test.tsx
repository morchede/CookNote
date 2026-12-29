jest.mock('@/store/storage', () => {
  const { createJSONStorage } = require('zustand/middleware');
  const memory = new Map<string, string>();
  const mmkvStorage = {
    getItem: (name: string) => memory.get(name) ?? null,
    setItem: (name: string, value: string) => {
      memory.set(name, value);
    },
    removeItem: (name: string) => {
      memory.delete(name);
    },
  };
  return { mmkvStorage, storage: createJSONStorage(() => mmkvStorage) };
});
jest.mock('@/utils/passwordHash', () => ({ generateSalt: () => 'sel', hashPassword: (p: string, s: string) => s + p }));
jest.mock('@dr.pogodin/react-native-fs', () => ({
  DocumentDirectoryPath: '/documents',
  copyFile: jest.fn(),
  exists: jest.fn(),
  mkdir: jest.fn(),
  unlink: jest.fn(),
}));

import type { ReactElement } from 'react';
import { SectionList } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import ShoppingScreen from '@/screens/ShoppingScreen';
import { useAuthStore } from '@/store/useAuthStore';
import { selectPurchasedCount, selectShoppingItems, useShoppingStore } from '@/store/useShoppingStore';
import { ThemeProvider } from '@/theme/ThemeContext';
import type { Recipe, ShoppingItem } from '@/types';
import { mergeIdenticalItems } from '@/utils/mergeShoppingItems';
import { recipeImageSource } from '@/utils/recipeImage';
import recipesJson from '../assets/data/recipes.json';

const recipes = recipesJson as unknown as Recipe[];
const pasta = recipes.find((r) => r.id === 'r-001') as Recipe; // 200 g de tomates concassées, 1 oignon (2 pers.)
const chili = recipes.find((r) => r.id === 'r-005') as Recipe; // 400 g de tomates concassées, 1 oignon (4 pers.)

const item = (over: Partial<ShoppingItem>): ShoppingItem => ({
  id: 'x',
  recipeId: 'r',
  recipeTitle: 'R',
  name: 'Farine',
  quantity: 1,
  unit: 'g',
  checked: false,
  ...over,
});

describe('mergeIdenticalItems (bonus X2)', () => {
  it('additionne les quantités d’un même ingrédient et garde l’ordre d’apparition', () => {
    const merged = mergeIdenticalItems([
      item({ id: 'a', name: 'Tomates concassées', quantity: 200, recipeTitle: 'Pâtes' }),
      item({ id: 'b', name: 'Oignon', quantity: 1, unit: 'pièce', recipeTitle: 'Pâtes' }),
      item({ id: 'c', name: 'tomates concassees', quantity: 400.5, recipeTitle: 'Chili' }),
    ]);
    expect(merged.map((m) => m.name)).toEqual(['Tomates concassées', 'Oignon']);
    expect(merged[0]).toMatchObject({ quantity: 600.5, itemIds: ['a', 'c'], recipeTitles: ['Pâtes', 'Chili'] });
  });

  it('ne fusionne pas deux unités différentes', () => {
    const merged = mergeIdenticalItems([item({ id: 'a', unit: 'g' }), item({ id: 'b', unit: 'kg' })]);
    expect(merged).toHaveLength(2);
  });

  it('une ligne n’est cochée que si tous ses articles le sont', () => {
    const lines = (a: boolean, b: boolean) => mergeIdenticalItems([item({ id: 'a', checked: a }), item({ id: 'b', checked: b })]);
    expect(lines(true, true)[0]?.checked).toBe(true);
    expect(lines(true, false)[0]?.checked).toBe(false);
    expect(mergeIdenticalItems([])).toEqual([]);
  });

  it('arrondit la somme à 2 décimales', () => {
    expect(mergeIdenticalItems([item({ id: 'a', quantity: 0.1 }), item({ id: 'b', quantity: 0.2 })])[0]?.quantity).toBe(0.3);
  });
});

describe('liste de courses fusionnée', () => {
  const metrics = { frame: { x: 0, y: 0, width: 360, height: 640 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } };
  const mounted: ReactTestRenderer[] = [];
  const render = (element: ReactElement): ReactTestRenderer => {
    let tree!: ReactTestRenderer;
    act(() => {
      tree = create(
        <SafeAreaProvider initialMetrics={metrics}>
          <ThemeProvider>{element}</ThemeProvider>
        </SafeAreaProvider>,
      );
    });
    mounted.push(tree);
    return tree;
  };
  const sections = (tree: ReactTestRenderer) =>
    tree.root.findByType(SectionList).props.sections as { title: string; data: ShoppingItem[] }[];

  beforeEach(() => {
    act(() => {
      useAuthStore.setState({ currentUserId: 'A' });
      useShoppingStore.setState({ itemsByUser: {} });
      useShoppingStore.getState().addFromRecipe('A', pasta, 2);
      useShoppingStore.getState().addFromRecipe('A', chili, 4);
    });
  });

  afterEach(() => {
    while (mounted.length > 0) {
      const tree = mounted.pop();
      if (tree) {
        act(() => {
          tree.unmount();
        });
      }
    }
  });

  it('l’interrupteur remplace les sections par recette par une liste d’ingrédients fusionnés', () => {
    const tree = render(<ShoppingScreen />);
    expect(sections(tree).map((s) => s.title)).toEqual([pasta.title, chili.title]);

    act(() => {
      tree.root.findByProps({ accessibilityLabel: 'Fusionner les ingrédients identiques' }).props.onValueChange(true);
    });
    const [all] = sections(tree);
    expect(all?.title).toBe('Tous les ingrédients');
    const tomatoes = all?.data.find((line) => line.name === 'Tomates concassées');
    expect(tomatoes?.quantity).toBe(600); // 200 g + 400 g
    expect(all?.data.filter((line) => line.name === 'Oignon')).toHaveLength(1);
    const totalLines = new Set([...pasta.ingredients, ...chili.ingredients].map((i) => `${i.name}|${i.unit}`)).size;
    expect(all?.data).toHaveLength(totalLines);
  });

  it('cocher une ligne fusionnée coche tous les articles regroupés, et la décoche de même', () => {
    const tree = render(<ShoppingScreen />);
    act(() => {
      tree.root.findByProps({ accessibilityLabel: 'Fusionner les ingrédients identiques' }).props.onValueChange(true);
    });
    const tomatoLine = sections(tree)[0]?.data.find((line) => line.name === 'Tomates concassées') as ShoppingItem;

    act(() => {
      tree.root.findByProps({ accessibilityLabel: '600 g Tomates concassées' }).props.onPress();
    });
    const checkedNames = selectShoppingItems('A')(useShoppingStore.getState())
      .filter((i) => i.checked)
      .map((i) => `${i.recipeId}:${i.name}`);
    expect(checkedNames.sort()).toEqual(['r-001:Tomates concassées', 'r-005:Tomates concassées']);
    expect(selectPurchasedCount('A')(useShoppingStore.getState()).done).toBe(2);
    expect(sections(tree)[0]?.data.find((line) => line.id === tomatoLine.id)?.checked).toBe(true);

    act(() => {
      tree.root.findByProps({ accessibilityLabel: '600 g Tomates concassées' }).props.onPress();
    });
    expect(selectPurchasedCount('A')(useShoppingStore.getState()).done).toBe(0);
  });
});

describe('image des recettes', () => {
  it('image par défaut pour le catalogue, photo de l’utilisateur sinon', () => {
    expect(recipeImageSource('pates-thon.jpg')).not.toHaveProperty('uri');
    expect(recipeImageSource('')).not.toHaveProperty('uri');
    expect(recipeImageSource('photo-1-2.jpg')).toEqual({ uri: expect.stringContaining('/photos/photo-1-2.jpg') });
    expect(recipeImageSource('file:///cache/x.jpg')).toEqual({ uri: 'file:///cache/x.jpg' });
  });
});
