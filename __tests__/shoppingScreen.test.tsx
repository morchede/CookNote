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
jest.mock('@/utils/delay', () => ({ delay: async () => undefined, randomDelay: async () => undefined }));
jest.mock('@dr.pogodin/react-native-fs', () => ({
  DocumentDirectoryPath: '/documents',
  copyFile: jest.fn(),
  exists: jest.fn(),
  mkdir: jest.fn(),
  unlink: jest.fn(),
}));

import type { ReactElement } from 'react';
import { Alert, SectionList } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import ShoppingRow from '@/components/molecules/ShoppingRow';
import StateMessage from '@/components/molecules/StateMessage';
import RecipeDetailScreen from '@/screens/RecipeDetailScreen';
import ShoppingScreen from '@/screens/ShoppingScreen';
import { useAuthStore } from '@/store/useAuthStore';
import { selectShoppingItems, useShoppingStore } from '@/store/useShoppingStore';
import { ThemeProvider } from '@/theme/ThemeContext';
import type { Recipe } from '@/types';
import recipesJson from '../assets/data/recipes.json';

const recipes = recipesJson as unknown as Recipe[];
const pasta = recipes.find((r) => r.id === 'r-001') as Recipe;
const chili = recipes.find((r) => r.id === 'r-005') as Recipe;
const metrics = { frame: { x: 0, y: 0, width: 360, height: 640 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } };
const mounted: ReactTestRenderer[] = [];

function render(element: ReactElement): ReactTestRenderer {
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
}

const press = (tree: ReactTestRenderer, label: string) =>
  act(() => {
    tree.root.findByProps({ accessibilityLabel: label }).props.onPress();
  });

const texts = (tree: ReactTestRenderer): string => {
  const collect = (node: unknown): string[] => {
    if (typeof node === 'string') return [node];
    if (node && typeof node === 'object' && 'children' in node && Array.isArray((node as { children: unknown[] }).children)) {
      return (node as { children: unknown[] }).children.flatMap(collect);
    }
    return [];
  };
  const root = tree.toJSON();
  return (Array.isArray(root) ? root : [root]).flatMap(collect).join(' ');
};

beforeEach(() => {
  act(() => {
    useAuthStore.setState({ currentUserId: 'A' });
    useShoppingStore.setState({ itemsByUser: {} });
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
  jest.restoreAllMocks();
});

describe('écran Courses', () => {
  it('liste vide : état vide explicite', () => {
    const tree = render(<ShoppingScreen />);
    expect(tree.root.findByType(StateMessage).props).toMatchObject({ kind: 'empty', title: 'Votre liste de courses est vide' });
  });

  it('une section par recette, avec le compteur « 0 / y articles achetés »', () => {
    act(() => {
      useShoppingStore.getState().addFromRecipe('A', pasta, 2);
      useShoppingStore.getState().addFromRecipe('A', chili, 4);
    });
    const tree = render(<ShoppingScreen />);
    const sections = tree.root.findByType(SectionList).props.sections as { title: string; data: unknown[] }[];
    expect(sections.map((s) => s.title)).toEqual([pasta.title, chili.title]);
    expect(texts(tree)).toContain(`0 / ${pasta.ingredients.length + chili.ingredients.length} articles achetés`);
  });

  it('cocher un article met à jour « x / y » immédiatement', () => {
    act(() => {
      useShoppingStore.getState().addFromRecipe('A', pasta, 2);
    });
    const tree = render(<ShoppingScreen />);
    const total = pasta.ingredients.length;
    expect(texts(tree)).toContain(`0 / ${total} articles achetés`);

    act(() => {
      tree.root.findAllByType(ShoppingRow)[0]?.props.onToggle(selectShoppingItems('A')(useShoppingStore.getState())[0]?.id);
    });
    expect(texts(tree)).toContain(`1 / ${total} articles achetés`);
  });

  it('« Supprimer les cochés » est inactif tant que rien n’est coché, puis retire les cochés', () => {
    act(() => {
      useShoppingStore.getState().addFromRecipe('A', pasta, 2);
    });
    const tree = render(<ShoppingScreen />);
    expect(tree.root.findByProps({ accessibilityLabel: 'Supprimer les cochés' }).props.disabled).toBe(true);

    act(() => {
      useShoppingStore.getState().toggleItem('A', selectShoppingItems('A')(useShoppingStore.getState())[0]?.id ?? '');
    });
    expect(tree.root.findByProps({ accessibilityLabel: 'Supprimer les cochés' }).props.disabled).toBe(false);
    press(tree, 'Supprimer les cochés');
    expect(selectShoppingItems('A')(useShoppingStore.getState())).toHaveLength(pasta.ingredients.length - 1);
  });

  it('« Tout vider » demande confirmation avant de supprimer', () => {
    act(() => {
      useShoppingStore.getState().addFromRecipe('A', pasta, 2);
    });
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
    const tree = render(<ShoppingScreen />);

    press(tree, 'Tout vider');
    expect(alert).toHaveBeenCalledTimes(1);
    expect(selectShoppingItems('A')(useShoppingStore.getState()).length).toBeGreaterThan(0); // pas encore

    const buttons = alert.mock.calls[0]?.[2] ?? [];
    const confirm = buttons.find((b) => b.style === 'destructive');
    act(() => {
      confirm?.onPress?.();
    });
    expect(selectShoppingItems('A')(useShoppingStore.getState())).toHaveLength(0);
    expect(tree.root.findByType(StateMessage).props.kind).toBe('empty');
  });

  it('le compte B ne voit pas la liste du compte A', () => {
    act(() => {
      useShoppingStore.getState().addFromRecipe('A', pasta, 2);
      useAuthStore.setState({ currentUserId: 'B' });
    });
    const tree = render(<ShoppingScreen />);
    expect(tree.root.findByType(StateMessage).props.kind).toBe('empty');
  });
});

describe('détail de recette → liste de courses', () => {
  it('« Ajouter à ma liste de courses » ajoute les quantités du nombre de personnes choisi', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
    const tree = render(<RecipeDetailScreen recipeId="r-001" />);
    await act(async () => undefined); // charge la recette (repository simulé)

    press(tree, 'Une personne de plus'); // 2 → 3
    press(tree, 'Une personne de plus'); // 3 → 4
    press(tree, 'Ajouter à ma liste de courses');

    const items = selectShoppingItems('A')(useShoppingStore.getState());
    expect(items.find((i) => i.name === 'Pâtes')?.quantity).toBe(400);
    expect(items.every((i) => i.recipeId === 'r-001')).toBe(true);
    expect(alert).toHaveBeenCalledWith('Liste de courses', expect.stringContaining('ajoutés'));

    // une seconde fois : mise à jour de la section, pas de doublon
    press(tree, 'Ajouter à ma liste de courses');
    expect(selectShoppingItems('A')(useShoppingStore.getState())).toHaveLength(pasta.ingredients.length);
    expect(alert).toHaveBeenLastCalledWith('Liste de courses', expect.stringContaining('mise à jour'));
  });
});
