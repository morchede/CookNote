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
// Latence simulée supprimée : seuls les minuteurs du debounce comptent dans ces tests.
jest.mock('@/utils/delay', () => ({ delay: async () => undefined, randomDelay: async () => undefined }));
jest.mock('@dr.pogodin/react-native-fs', () => ({
  DocumentDirectoryPath: '/documents',
  copyFile: jest.fn(),
  exists: jest.fn(),
  mkdir: jest.fn(),
  unlink: jest.fn(),
}));

import type { ReactElement } from 'react';
import { TextInput } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import CategoryTile from '@/components/molecules/CategoryTile';
import RecipeCard from '@/components/molecules/RecipeCard';
import StateMessage from '@/components/molecules/StateMessage';
import { recipeRepository } from '@/repositories/recipeRepository';
import CategoryScreen from '@/screens/CategoryScreen';
import DiscoverScreen from '@/screens/DiscoverScreen';
import { useRecipesStore } from '@/store/useRecipesStore';
import { ThemeProvider } from '@/theme/ThemeContext';
import type { Recipe } from '@/types';
import recipesJson from '../assets/data/recipes.json';

const recipes = recipesJson as unknown as Recipe[];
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

const cardIds = (tree: ReactTestRenderer) =>
  tree.root.findAllByType(RecipeCard).map((card) => (card.props as { recipe: Recipe }).recipe.id);

const type = (tree: ReactTestRenderer, text: string) =>
  act(() => {
    tree.root.findByType(TextInput).props.onChangeText(text);
  });

const advance = async (ms: number) =>
  act(async () => {
    jest.advanceTimersByTime(ms);
  });

const press = (tree: ReactTestRenderer, label: string) =>
  act(() => {
    tree.root.findByProps({ accessibilityLabel: label }).props.onPress();
  });

beforeEach(() => {
  jest.useFakeTimers();
  act(() => {
    useRecipesStore.setState({ catalog: recipes, status: 'success', error: null, dailyRecipe: recipes[0] ?? null });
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
  jest.useRealTimers();
});

describe('écran Découvrir', () => {
  it('affiche la recette du jour et les 5 catégories (2 colonnes) dérivées du catalogue', () => {
    const onOpenCategory = jest.fn();
    const tree = render(<DiscoverScreen onOpenRecipe={jest.fn()} onOpenCategory={onOpenCategory} />);
    expect(cardIds(tree)).toEqual([recipes[0]?.id]);
    expect(tree.root.findAllByType(CategoryTile)).toHaveLength(5);

    press(tree, 'Dessert, 5 recettes');
    expect(onOpenCategory).toHaveBeenCalledWith('dessert');
  });

  it('« Une autre recette » tire une nouvelle recette du jour', async () => {
    const tree = render(<DiscoverScreen onOpenRecipe={jest.fn()} onOpenCategory={jest.fn()} />);
    const before = useRecipesStore.getState().dailyRecipe?.id;
    press(tree, 'Une autre recette');
    await advance(0);
    expect(useRecipesStore.getState().dailyRecipe?.id).not.toBe(before);
  });

  it('la recherche ne se déclenche que 400 ms après la dernière frappe, une seule fois', async () => {
    const search = jest.spyOn(recipeRepository, 'search');
    const tree = render(<DiscoverScreen onOpenRecipe={jest.fn()} onOpenCategory={jest.fn()} />);

    type(tree, 't');
    await advance(200);
    type(tree, 'th');
    await advance(200);
    type(tree, 'tho');
    await advance(399);
    expect(search).not.toHaveBeenCalled();

    await advance(1);
    expect(search).toHaveBeenCalledTimes(1);
    expect(search).toHaveBeenCalledWith('tho');
    expect(cardIds(tree)).toContain('r-001');
  });

  it('changer un filtre ne relance aucune requête', async () => {
    const search = jest.spyOn(recipeRepository, 'search');
    const tree = render(<DiscoverScreen onOpenRecipe={jest.fn()} onOpenCategory={jest.fn()} />);

    type(tree, 'a');
    await advance(400);
    expect(search).toHaveBeenCalledTimes(1);
    const unfiltered = cardIds(tree);

    press(tree, 'Difficile');
    await advance(1000);
    expect(search).toHaveBeenCalledTimes(1);
    const filtered = cardIds(tree);
    expect(filtered.length).toBeLessThanOrEqual(unfiltered.length);
    for (const id of filtered) expect(recipes.find((r) => r.id === id)?.difficulty).toBe('difficile');
  });

  it('filtres seuls (sans mot-clé) : filtrent le catalogue sans requête', async () => {
    const search = jest.spyOn(recipeRepository, 'search');
    const tree = render(<DiscoverScreen onOpenRecipe={jest.fn()} onOpenCategory={jest.fn()} />);
    press(tree, '≤ 15 min');
    await advance(1000);
    expect(search).not.toHaveBeenCalled();
    const ids = cardIds(tree);
    expect(ids.length).toBeGreaterThan(0);
    for (const id of ids) expect(recipes.find((r) => r.id === id)?.durationMin).toBeLessThanOrEqual(15);
  });

  it('ignore la réponse d’une requête obsolète (drapeau cancelled)', async () => {
    const [first, second] = [recipes[0] as Recipe, recipes[1] as Recipe];
    let resolveA: (value: Recipe[]) => void = () => undefined;
    let resolveB: (value: Recipe[]) => void = () => undefined;
    jest
      .spyOn(recipeRepository, 'search')
      .mockImplementationOnce(() => new Promise<Recipe[]>((resolve) => (resolveA = resolve)))
      .mockImplementationOnce(() => new Promise<Recipe[]>((resolve) => (resolveB = resolve)));

    const tree = render(<DiscoverScreen onOpenRecipe={jest.fn()} onOpenCategory={jest.fn()} />);
    type(tree, 'a');
    await advance(400); // requête A partie
    type(tree, 'ab');
    await advance(400); // requête B partie, A devient obsolète

    await act(async () => resolveB([second]));
    await act(async () => resolveA([first])); // arrive en retard : doit être ignorée
    expect(cardIds(tree)).toEqual([second.id]);
  });

  it('erreur de recherche : message et bouton Réessayer qui relance la requête', async () => {
    const search = jest
      .spyOn(recipeRepository, 'search')
      .mockRejectedValueOnce(new Error('Panne simulée'));
    const tree = render(<DiscoverScreen onOpenRecipe={jest.fn()} onOpenCategory={jest.fn()} />);

    type(tree, 'thon');
    await advance(400);
    expect(JSON.stringify(tree.toJSON())).toContain('Panne simulée');

    press(tree, 'Réessayer');
    await advance(0);
    expect(search).toHaveBeenCalledTimes(2);
    expect(cardIds(tree)).toContain('r-001');
  });

  it('aucun résultat : état vide explicite', async () => {
    jest.spyOn(recipeRepository, 'search').mockResolvedValue([]);
    const tree = render(<DiscoverScreen onOpenRecipe={jest.fn()} onOpenCategory={jest.fn()} />);
    type(tree, 'zzzz');
    await advance(400);
    expect(tree.root.findByType(StateMessage).props).toMatchObject({ kind: 'empty', title: 'Aucune recette trouvée' });
  });

  it('catalogue pas encore chargé : chargement, puis erreur avec Réessayer', async () => {
    act(() => {
      useRecipesStore.setState({ catalog: [], status: 'loading', dailyRecipe: null });
    });
    const tree = render(<DiscoverScreen onOpenRecipe={jest.fn()} onOpenCategory={jest.fn()} />);
    expect(JSON.stringify(tree.toJSON())).toContain('Chargement des recettes');

    act(() => {
      useRecipesStore.setState({ status: 'error', error: 'Catalogue indisponible' });
    });
    expect(JSON.stringify(tree.toJSON())).toContain('Catalogue indisponible');
    expect(tree.root.findAllByProps({ accessibilityLabel: 'Réessayer' }).length).toBeGreaterThan(0);
  });
});

describe('écran Catégorie', () => {
  it('liste les recettes de la catégorie et seulement celles-là', () => {
    const tree = render(<CategoryScreen category="dessert" onOpenRecipe={jest.fn()} />);
    const ids = cardIds(tree);
    expect(ids).toHaveLength(5);
    for (const id of ids) expect(recipes.find((r) => r.id === id)?.category).toBe('dessert');
  });

  it('transmet l’identifiant de la recette touchée', () => {
    const onOpenRecipe = jest.fn();
    const tree = render(<CategoryScreen category="plat" onOpenRecipe={onOpenRecipe} />);
    act(() => {
      tree.root.findAllByType(RecipeCard)[0]?.props.onPress('r-001');
    });
    expect(onOpenRecipe).toHaveBeenCalledWith('r-001');
  });
});
