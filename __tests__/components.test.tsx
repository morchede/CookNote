// Stockage MMKV remplacé par une mémoire.
jest.mock('@/store/storage', () => {
  const memory = new Map<string, string>();
  return {
    mmkvStorage: {
      getItem: (name: string) => memory.get(name) ?? null,
      setItem: (name: string, value: string) => {
        memory.set(name, value);
      },
      removeItem: (name: string) => {
        memory.delete(name);
      },
    },
    __memory: memory,
  };
});

// Module natif de fichiers (utilisé par photoStorage via RecipeCard) : coquille vide.
jest.mock('@dr.pogodin/react-native-fs', () => ({
  DocumentDirectoryPath: '/documents',
  copyFile: jest.fn(),
  exists: jest.fn(),
  mkdir: jest.fn(),
  unlink: jest.fn(),
}));

import type { ReactElement } from 'react';
import { ActivityIndicator, TextInput } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import Header from '@/components/organisms/Header';
import RecipeList from '@/components/organisms/RecipeList';
import RatingStars from '@/components/molecules/RatingStars';
import RecipeCard from '@/components/molecules/RecipeCard';
import SearchBar from '@/components/molecules/SearchBar';
import ServingsStepper from '@/components/molecules/ServingsStepper';
import StateMessage from '@/components/molecules/StateMessage';
import AppLayout from '@/components/templates/AppLayout';
import { ThemeProvider } from '@/theme/ThemeContext';
import type { Recipe } from '@/types';
import recipesJson from '../assets/data/recipes.json';

const memory = (jest.requireMock('@/store/storage') as { __memory: Map<string, string> }).__memory;
const recipes = recipesJson as unknown as Recipe[];
const recipe = recipes[0] as Recipe;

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

const json = (tree: ReactTestRenderer) => JSON.stringify(tree.toJSON());
const press = (tree: ReactTestRenderer, label: string) =>
  act(() => {
    tree.root.findByProps({ accessibilityLabel: label }).props.onPress();
  });

beforeEach(() => memory.clear());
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

describe('molécules', () => {
  it('SearchBar : contrôlée, avec bouton d’effacement seulement quand il y a du texte', () => {
    const onChange = jest.fn();
    const empty = render(<SearchBar value="" onChangeText={onChange} />);
    expect(empty.root.findAllByProps({ accessibilityLabel: 'Effacer la recherche' })).toHaveLength(0);

    const filled = render(<SearchBar value="thon" onChangeText={onChange} />);
    expect(filled.root.findByType(TextInput).props.value).toBe('thon');
    press(filled, 'Effacer la recherche');
    expect(onChange).toHaveBeenCalledWith('');
  });

  it('ServingsStepper : bornes 1 à 8', () => {
    const onChange = jest.fn();
    const tree = render(<ServingsStepper value={4} onChange={onChange} />);
    press(tree, 'Une personne de plus');
    press(tree, 'Une personne de moins');
    expect(onChange).toHaveBeenNthCalledWith(1, 5);
    expect(onChange).toHaveBeenNthCalledWith(2, 3);

    const min = render(<ServingsStepper value={1} onChange={onChange} />);
    expect(min.root.findByProps({ accessibilityLabel: 'Une personne de moins' }).props.disabled).toBe(true);
    const max = render(<ServingsStepper value={8} onChange={onChange} />);
    expect(max.root.findByProps({ accessibilityLabel: 'Une personne de plus' }).props.disabled).toBe(true);
  });

  it('RatingStars : lecture seule sans onChange, interactive avec', () => {
    const readOnly = render(<RatingStars value={3} />);
    expect(readOnly.root.findAllByProps({ accessibilityRole: 'button' })).toHaveLength(0);
    expect(json(readOnly)).toContain('Note : 3 sur 5');

    const onChange = jest.fn();
    const interactive = render(<RatingStars value={2} onChange={onChange} />);
    press(interactive, '4 étoiles');
    expect(onChange).toHaveBeenCalledWith(4);
  });

  it('RecipeCard : titre, badges et appui avec l’identifiant', () => {
    const onPress = jest.fn();
    const tree = render(<RecipeCard recipe={recipe} onPress={onPress} />);
    expect(json(tree)).toContain(recipe.title);
    expect(json(tree)).toContain(`${recipe.durationMin} min`);
    act(() => {
      tree.root.findByProps({ accessibilityRole: 'button' }).props.onPress();
    });
    expect(onPress).toHaveBeenCalledWith(recipe.id);
  });

  it('StateMessage : chargement, vide et erreur avec Réessayer', () => {
    const loading = render(<StateMessage kind="loading" />);
    expect(loading.root.findAllByType(ActivityIndicator)).toHaveLength(1);

    const empty = render(<StateMessage kind="empty" title="Rien ici" />);
    expect(json(empty)).toContain('Rien ici');

    const onRetry = jest.fn();
    const error = render(<StateMessage kind="error" message="Oups" onRetry={onRetry} />);
    expect(json(error)).toContain('Oups');
    press(error, 'Réessayer');
    expect(onRetry).toHaveBeenCalledTimes(1);

    const noRetry = render(<StateMessage kind="error" />);
    expect(noRetry.root.findAllByProps({ accessibilityLabel: 'Réessayer' })).toHaveLength(0);
  });
});

describe('organismes', () => {
  it('Header : titre, retour et profil facultatifs', () => {
    const onBack = jest.fn();
    const onProfile = jest.fn();
    const tree = render(<Header title="Carnet" onBack={onBack} onProfilePress={onProfile} />);
    expect(json(tree)).toContain('Carnet');
    press(tree, 'Retour');
    press(tree, 'Ouvrir le profil');
    expect(onBack).toHaveBeenCalledTimes(1);
    expect(onProfile).toHaveBeenCalledTimes(1);

    const bare = render(<Header title="Seul" />);
    expect(bare.root.findAllByProps({ accessibilityRole: 'button' })).toHaveLength(0);
  });

  it('RecipeList : chargement, erreur avec Réessayer, vide, puis liste', () => {
    const onPressRecipe = jest.fn();
    const onRetry = jest.fn();

    const loading = render(<RecipeList recipes={[]} status="loading" onPressRecipe={onPressRecipe} />);
    expect(loading.root.findAllByType(ActivityIndicator)).toHaveLength(1);

    const failed = render(<RecipeList recipes={[]} status="error" error="Panne" onRetry={onRetry} onPressRecipe={onPressRecipe} />);
    expect(json(failed)).toContain('Panne');
    press(failed, 'Réessayer');
    expect(onRetry).toHaveBeenCalledTimes(1);

    const empty = render(<RecipeList recipes={[]} status="success" emptyTitle="Aucun résultat" onPressRecipe={onPressRecipe} />);
    expect(empty.root.findByType(StateMessage).props).toMatchObject({ kind: 'empty', title: 'Aucun résultat' });

    const shown = recipes.slice(0, 3);
    const list = render(<RecipeList recipes={shown} status="success" onPressRecipe={onPressRecipe} />);
    const cards = list.root.findAllByType(RecipeCard);
    expect(cards.map((card) => (card.props as { recipe: Recipe }).recipe.id)).toEqual(shown.map((r) => r.id));
  });
});

describe('template AppLayout', () => {
  it('affiche le header, le contenu, et relaie retour et profil', () => {
    const onBack = jest.fn();
    const tree = render(
      <AppLayout title="Mon écran" onBack={onBack} onProfilePress={() => undefined} scroll keyboardAvoiding={false}>
        <StateMessage kind="empty" title="Contenu de test" />
      </AppLayout>,
    );
    expect(json(tree)).toContain('Mon écran');
    expect(json(tree)).toContain('Contenu de test');
    press(tree, 'Retour');
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it('sans title : pas de header', () => {
    const tree = render(<AppLayout>{null}</AppLayout>);
    expect(tree.root.findAllByProps({ accessibilityRole: 'header' })).toHaveLength(0);
  });
});
