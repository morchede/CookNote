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
  copyFile: jest.fn(async () => undefined),
  exists: jest.fn(async () => true),
  mkdir: jest.fn(async () => undefined),
  unlink: jest.fn(async () => undefined),
}));
jest.mock('react-native-image-picker', () => ({ launchImageLibrary: jest.fn() }));
jest.mock('react-native-vision-camera', () => ({
  Camera: () => null,
  usePhotoOutput: () => ({}),
  useCameraPermission: () => ({ hasPermission: false, canRequestPermission: true, requestPermission: jest.fn() }),
}));

import type { ReactElement } from 'react';
import { Alert, FlatList } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import JournalEntryCard from '@/components/molecules/JournalEntryCard';
import StateMessage from '@/components/molecules/StateMessage';
import RecipePickerModal from '@/components/organisms/RecipePickerModal';
import EntryDetailScreen from '@/screens/EntryDetailScreen';
import JournalScreen from '@/screens/JournalScreen';
import NewEntryScreen from '@/screens/NewEntryScreen';
import { useAuthStore } from '@/store/useAuthStore';
import { selectJournalEntries, useJournalStore } from '@/store/useJournalStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { ThemeProvider } from '@/theme/ThemeContext';
import type { Recipe } from '@/types';
import { todayIso } from '@/utils/dates';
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

const press = (tree: ReactTestRenderer, label: string) =>
  act(() => {
    tree.root.findByProps({ accessibilityLabel: label }).props.onPress();
  });

const entries = () => selectJournalEntries('A')(useJournalStore.getState());

const text = (tree: ReactTestRenderer): string => {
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
    useJournalStore.setState({ entriesByUser: {} });
    useRecipesStore.setState({ catalog: recipes, status: 'success', customRecipes: {} });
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

describe('écran Carnet', () => {
  it('carnet vide : état vide explicite', () => {
    const tree = render(<JournalScreen onOpenEntry={jest.fn()} onNewEntry={jest.fn()} />);
    expect(tree.root.findByType(StateMessage).props).toMatchObject({ kind: 'empty', title: 'Votre carnet est vide' });
  });

  it('liste les entrées du plus récent au plus ancien, avec la note moyenne', () => {
    act(() => {
      const { addEntry } = useJournalStore.getState();
      addEntry('A', { recipeId: 'r-001', recipeTitle: 'Pâtes au thon', date: '2026-11-01', rating: 5, comment: '' });
      addEntry('A', { recipeId: 'r-005', recipeTitle: 'Chili con carne', date: '2026-12-10', rating: 4, comment: '' });
    });
    const tree = render(<JournalScreen onOpenEntry={jest.fn()} onNewEntry={jest.fn()} />);
    const shown = (tree.root.findByType(FlatList).props.data as { recipeTitle: string }[]).map((e) => e.recipeTitle);
    expect(shown).toEqual(['Chili con carne', 'Pâtes au thon']);
    expect(text(tree)).toContain('Note moyenne : 4,5 / 5 · 2 plats réalisés');
  });

  it('transmet l’entrée touchée et le bouton « Nouvelle entrée »', () => {
    act(() => {
      useJournalStore.getState().addEntry('A', { recipeId: 'r-001', recipeTitle: 'Pâtes au thon', date: '2026-11-01', rating: 5, comment: '' });
    });
    const onOpenEntry = jest.fn();
    const onNewEntry = jest.fn();
    const tree = render(<JournalScreen onOpenEntry={onOpenEntry} onNewEntry={onNewEntry} />);
    act(() => {
      tree.root.findAllByType(JournalEntryCard)[0]?.props.onPress(entries()[0]?.id);
    });
    expect(onOpenEntry).toHaveBeenCalledWith(entries()[0]?.id);
    press(tree, '+ Nouvelle entrée');
    expect(onNewEntry).toHaveBeenCalledTimes(1);
  });

  it('le compte B ne voit pas le carnet de A', () => {
    act(() => {
      useJournalStore.getState().addEntry('A', { recipeId: 'r-001', recipeTitle: 'Pâtes au thon', date: '2026-11-01', rating: 5, comment: '' });
      useAuthStore.setState({ currentUserId: 'B' });
    });
    const tree = render(<JournalScreen onOpenEntry={jest.fn()} onNewEntry={jest.fn()} />);
    expect(tree.root.findByType(StateMessage).props.kind).toBe('empty');
  });
});

describe('nouvelle entrée', () => {
  it('refuse l’envoi sans recette ni note, avec des messages', () => {
    const onDone = jest.fn();
    const tree = render(<NewEntryScreen onDone={onDone} />);
    press(tree, "Enregistrer l'entrée");
    expect(text(tree)).toContain('Choisissez la recette');
    expect(text(tree)).toContain('Donnez une note de 1 à 5.');
    expect(onDone).not.toHaveBeenCalled();
    expect(entries()).toHaveLength(0);
  });

  it('enregistre une entrée : recette choisie dans la liste, note, commentaire, date du jour', async () => {
    const onDone = jest.fn();
    const tree = render(<NewEntryScreen onDone={onDone} />);

    press(tree, 'Choisir une recette');
    press(tree, 'Choisir Pâtes au thon');
    press(tree, '4 étoiles');
    act(() => {
      tree.root.findByProps({ accessibilityLabel: 'Commentaire (facultatif)' }).props.onChangeText('Délicieux');
    });
    press(tree, "Enregistrer l'entrée");
    await act(async () => undefined);

    expect(entries()).toHaveLength(1);
    expect(entries()[0]).toMatchObject({ recipeId: 'r-001', recipeTitle: 'Pâtes au thon', rating: 4, comment: 'Délicieux', date: todayIso() });
    expect(onDone).toHaveBeenCalledWith(entries()[0]?.id);
  });

  it('la recette peut venir d’un QR code (recipeId présélectionné)', () => {
    const tree = render(<NewEntryScreen recipeId="r-005" onDone={jest.fn()} />);
    expect(text(tree)).toContain('Chili con carne');
  });

  it('refuse une date dans le futur', () => {
    const tree = render(<NewEntryScreen recipeId="r-001" onDone={jest.fn()} />);
    press(tree, '5 étoiles');
    act(() => {
      tree.root.findByProps({ accessibilityLabel: 'Date (JJ/MM/AAAA)' }).props.onChangeText('01/01/2999');
    });
    press(tree, "Enregistrer l'entrée");
    expect(text(tree)).toContain('futur');
    expect(entries()).toHaveLength(0);
  });

  it('propose aussi les recettes créées par l’utilisateur', () => {
    act(() => {
      useRecipesStore.getState().addCustomRecipe('A', {
        title: 'Ma recette perso',
        category: 'plat',
        difficulty: 'facile',
        durationMin: 10,
        servings: 2,
        image: '',
        ingredients: [{ name: 'Sel', quantity: 1, unit: 'pincée' }],
        steps: ['Saler'],
      });
    });
    const tree = render(<NewEntryScreen onDone={jest.fn()} />);
    press(tree, 'Choisir une recette');
    const offered = tree.root.findByType(RecipePickerModal).props.recipes as Recipe[];
    expect(offered.map((r) => r.title)).toContain('Ma recette perso');
    expect(offered).toHaveLength(recipes.length + 1);
  });

  it('copie la photo choisie dans le dossier documents et ne stocke que son nom', async () => {
    const { copyFile } = jest.requireMock('@dr.pogodin/react-native-fs') as { copyFile: jest.Mock };
    const { launchImageLibrary } = jest.requireMock('react-native-image-picker') as { launchImageLibrary: jest.Mock };
    launchImageLibrary.mockResolvedValue({ assets: [{ uri: 'file:///cache/plat.jpg' }] });

    const tree = render(<NewEntryScreen recipeId="r-001" onDone={jest.fn()} />);
    press(tree, '3 étoiles');
    await act(async () => {
      tree.root.findByProps({ accessibilityLabel: 'Choisir dans la galerie' }).props.onPress();
    });
    press(tree, "Enregistrer l'entrée");
    await act(async () => undefined);

    expect(copyFile).toHaveBeenCalledWith('/cache/plat.jpg', expect.stringMatching(/\/documents\/photos\/photo-\d+-\d+\.jpg$/));
    expect(entries()[0]?.photo).toMatch(/^photo-\d+-\d+\.jpg$/);
  });
});

describe('détail d’une entrée', () => {
  const addEntry = () =>
    useJournalStore.getState().addEntry('A', {
      recipeId: 'r-001',
      recipeTitle: 'Pâtes au thon',
      date: '2026-12-10',
      rating: 4,
      comment: 'Bon et rapide',
      photo: 'photo-1-1.jpg',
    });

  it('affiche titre, date en français, note et commentaire', () => {
    let id = '';
    act(() => {
      id = addEntry();
    });
    const tree = render(<EntryDetailScreen entryId={id} onDeleted={jest.fn()} />);
    expect(text(tree)).toContain('Pâtes au thon');
    expect(text(tree)).toContain('10 décembre 2026');
    expect(text(tree)).toContain('Bon et rapide');
  });

  it('supprime l’entrée après confirmation, et son fichier photo', async () => {
    let id = '';
    act(() => {
      id = addEntry();
    });
    const { unlink } = jest.requireMock('@dr.pogodin/react-native-fs') as { unlink: jest.Mock };
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
    const onDeleted = jest.fn();
    const tree = render(<EntryDetailScreen entryId={id} onDeleted={onDeleted} />);

    press(tree, "Supprimer l'entrée");
    expect(entries()).toHaveLength(1); // pas encore
    const confirm = (alert.mock.calls[0]?.[2] ?? []).find((b) => b.style === 'destructive');
    await act(async () => {
      confirm?.onPress?.();
    });
    expect(entries()).toHaveLength(0);
    expect(onDeleted).toHaveBeenCalledTimes(1);
    expect(unlink).toHaveBeenCalledWith('/documents/photos/photo-1-1.jpg');
  });

  it('entrée inconnue : message clair', () => {
    const tree = render(<EntryDetailScreen entryId="e-0" onDeleted={jest.fn()} />);
    expect(tree.root.findByType(StateMessage).props.title).toBe('Entrée introuvable');
  });
});
