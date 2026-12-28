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
  return { mmkvStorage, storage: createJSONStorage(() => mmkvStorage), __memory: memory };
});
jest.mock('@/utils/passwordHash', () => ({ generateSalt: () => 'sel', hashPassword: (p: string, s: string) => s + p }));
jest.mock('@dr.pogodin/react-native-fs', () => ({
  DocumentDirectoryPath: '/documents',
  copyFile: jest.fn(),
  exists: jest.fn(async () => true),
  mkdir: jest.fn(),
  unlink: jest.fn(async () => undefined),
}));

import type { ReactElement } from 'react';
import { Alert } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { isSimulatingErrors, setSimulateErrors } from '@/repositories/recipeRepository';
import ProfileScreen from '@/screens/ProfileScreen';
import { useAuthStore } from '@/store/useAuthStore';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { useJournalStore } from '@/store/useJournalStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { ThemeProvider } from '@/theme/ThemeContext';

const memory = (jest.requireMock('@/store/storage') as { __memory: Map<string, string> }).__memory;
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

const press = (tree: ReactTestRenderer, label: string) =>
  act(() => {
    tree.root.findByProps({ accessibilityLabel: label }).props.onPress();
  });

const toggle = (tree: ReactTestRenderer, label: string, value: boolean) =>
  act(() => {
    tree.root.findByProps({ accessibilityLabel: label }).props.onValueChange(value);
  });

beforeEach(() => {
  memory.clear();
  act(() => {
    useAuthStore.setState({ users: [{ id: 'A', name: 'Alice', email: 'a@test.com', passwordHash: 'x', salt: 's' }], currentUserId: 'A' });
    useFavoritesStore.setState({ favoritesByUser: {} });
    useRecipesStore.setState({ customRecipes: {} });
    useJournalStore.setState({ entriesByUser: {} });
    useSettingsStore.setState({ simulateErrors: false });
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
  setSimulateErrors(false);
  jest.restoreAllMocks();
});

describe('écran Profil', () => {
  it('affiche le nom et des statistiques à zéro pour un nouveau compte', () => {
    const tree = render(<ProfileScreen />);
    expect(text(tree)).toContain('Alice');
    expect(tree.root.findByProps({ accessibilityLabel: 'Recettes favorites : 0' })).toBeTruthy();
    expect(tree.root.findByProps({ accessibilityLabel: 'Note moyenne : —' })).toBeTruthy();
  });

  it('les statistiques correspondent aux données réelles du compte', () => {
    act(() => {
      useFavoritesStore.getState().toggleFavorite('A', 'r-001');
      useFavoritesStore.getState().toggleFavorite('A', 'r-002');
      useRecipesStore.getState().addCustomRecipe('A', {
        title: 'Ma recette',
        category: 'plat',
        difficulty: 'facile',
        durationMin: 10,
        servings: 2,
        image: '',
        ingredients: [{ name: 'Sel', quantity: 1, unit: 'pincée' }],
        steps: ['Saler'],
      });
      const base = { recipeId: 'r-001', recipeTitle: 'Pâtes', date: '2026-12-01', comment: '' };
      useJournalStore.getState().addEntry('A', { ...base, rating: 5 });
      useJournalStore.getState().addEntry('A', { ...base, rating: 4 });
      // les données d'un autre compte ne comptent pas
      useFavoritesStore.getState().toggleFavorite('B', 'r-003');
    });
    const tree = render(<ProfileScreen />);
    expect(tree.root.findByProps({ accessibilityLabel: 'Recettes favorites : 2' })).toBeTruthy();
    expect(tree.root.findByProps({ accessibilityLabel: 'Recettes créées : 1' })).toBeTruthy();
    expect(tree.root.findByProps({ accessibilityLabel: 'Plats réalisés : 2' })).toBeTruthy();
    expect(tree.root.findByProps({ accessibilityLabel: 'Note moyenne : 4,5 / 5' })).toBeTruthy();
  });

  it('l’interrupteur de thème bascule et conserve le choix', () => {
    const tree = render(<ProfileScreen />);
    expect(tree.root.findByProps({ accessibilityLabel: 'Thème sombre' }).props.value).toBe(false);
    toggle(tree, 'Thème sombre', true);
    expect(tree.root.findByProps({ accessibilityLabel: 'Thème sombre' }).props.value).toBe(true);
    expect(memory.get('cooknote-theme')).toBe('dark');
  });

  it('« Simuler des erreurs » agit sur le repository', () => {
    const tree = render(<ProfileScreen />);
    toggle(tree, 'Simuler des erreurs', true);
    expect(useSettingsStore.getState().simulateErrors).toBe(true);
    expect(isSimulatingErrors()).toBe(true);
    toggle(tree, 'Simuler des erreurs', false);
    expect(isSimulatingErrors()).toBe(false);
  });

  it('la déconnexion demande confirmation', () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
    const tree = render(<ProfileScreen />);
    press(tree, 'Se déconnecter');
    expect(alert).toHaveBeenCalledTimes(1);
    expect(useAuthStore.getState().currentUserId).toBe('A'); // pas encore

    const confirm = (alert.mock.calls[0]?.[2] ?? []).find((button) => button.text === 'Se déconnecter');
    act(() => {
      confirm?.onPress?.();
    });
    expect(useAuthStore.getState().currentUserId).toBeNull();
  });

  it('la suppression du compte demande confirmation puis supprime le compte et ses données', async () => {
    act(() => {
      useFavoritesStore.getState().toggleFavorite('A', 'r-001');
    });
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
    const tree = render(<ProfileScreen />);
    press(tree, 'Supprimer mon compte');
    expect(useAuthStore.getState().users).toHaveLength(1); // pas encore

    const confirm = (alert.mock.calls[0]?.[2] ?? []).find((button) => button.style === 'destructive');
    await act(async () => {
      confirm?.onPress?.();
    });
    expect(useAuthStore.getState().users).toHaveLength(0);
    expect(useAuthStore.getState().currentUserId).toBeNull();
    expect(useFavoritesStore.getState().favoritesByUser).toEqual({});
  });
});
