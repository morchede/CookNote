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
jest.mock('@/utils/passwordHash', () => {
  const { createHash } = require('crypto');
  return {
    generateSalt: () => 'sel',
    hashPassword: (password: string, salt: string) => createHash('sha256').update(salt + password).digest('hex'),
  };
});
jest.mock('@/utils/delay', () => ({ delay: async () => undefined, randomDelay: async () => undefined }));
jest.mock('@dr.pogodin/react-native-fs', () => ({
  DocumentDirectoryPath: '/documents',
  copyFile: jest.fn(async () => undefined),
  exists: jest.fn(async () => true),
  mkdir: jest.fn(async () => undefined),
  unlink: jest.fn(async () => undefined),
}));

import { isSimulatingErrors, recipeRepository, setSimulateErrors } from '@/repositories/recipeRepository';
import { deleteAccount } from '@/store/deleteAccount';
import { useAuthStore } from '@/store/useAuthStore';
import { selectFavoriteIds, useFavoritesStore } from '@/store/useFavoritesStore';
import { selectJournalEntries, useJournalStore } from '@/store/useJournalStore';
import { selectCustomRecipes, useRecipesStore } from '@/store/useRecipesStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { selectShoppingItems, useShoppingStore } from '@/store/useShoppingStore';
import type { Recipe, RecipeInput } from '@/types';
import recipesJson from '../assets/data/recipes.json';

const memory = (jest.requireMock('@/store/storage') as { __memory: Map<string, string> }).__memory;
const { unlink } = jest.requireMock('@dr.pogodin/react-native-fs') as { unlink: jest.Mock };
const pasta = (recipesJson as unknown as Recipe[])[0] as Recipe;

afterEach(() => setSimulateErrors(false));

describe('réglage « Simuler des erreurs »', () => {
  beforeEach(() => {
    memory.clear();
    useSettingsStore.setState({ simulateErrors: false });
  });

  it('active le mode erreurs du repository (une requête sur 3 échoue)', async () => {
    useSettingsStore.getState().setSimulateErrors(true);
    expect(useSettingsStore.getState().simulateErrors).toBe(true);
    expect(isSimulatingErrors()).toBe(true);

    const results: boolean[] = [];
    for (let i = 0; i < 3; i += 1) results.push(await recipeRepository.getAll().then(() => true, () => false));
    expect(results).toEqual([true, true, false]);

    useSettingsStore.getState().setSimulateErrors(false);
    expect(isSimulatingErrors()).toBe(false);
  });

  it('est persisté, et remis dans le repository après un redémarrage', async () => {
    useSettingsStore.getState().setSimulateErrors(true);
    expect(JSON.parse(String(memory.get('cooknote-settings'))).state).toEqual({ simulateErrors: true });

    // « redémarrage » : le repository repart à zéro, le store relit MMKV
    setSimulateErrors(false);
    expect(isSimulatingErrors()).toBe(false);
    await useSettingsStore.persist.rehydrate();
    expect(isSimulatingErrors()).toBe(true);
  });
});

describe('suppression de compte', () => {
  const recipeInput = (title: string, image: string): RecipeInput => ({
    title,
    category: 'plat',
    difficulty: 'facile',
    durationMin: 10,
    servings: 2,
    image,
    ingredients: [{ name: 'Sel', quantity: 1, unit: 'pincée' }],
    steps: ['Saler'],
  });

  beforeEach(() => {
    unlink.mockClear();
    useAuthStore.setState({ users: [], currentUserId: null });
    useFavoritesStore.setState({ favoritesByUser: {} });
    useRecipesStore.setState({ customRecipes: {} });
    useShoppingStore.setState({ itemsByUser: {} });
    useJournalStore.setState({ entriesByUser: {} });
  });

  async function seed() {
    await useAuthStore.getState().register('Alice', 'alice@test.com', 'motdepasse1');
    const alice = useAuthStore.getState().currentUserId as string;
    useAuthStore.getState().logout();
    // Même milliseconde : l'identifiant de Bob doit rester différent
    await new Promise<void>((resolve) => setTimeout(resolve, 2));
    await useAuthStore.getState().register('Bob', 'bob@test.com', 'motdepasse2');
    const bob = useAuthStore.getState().currentUserId as string;

    for (const [user, tag] of [[alice, 'a'], [bob, 'b']] as const) {
      useFavoritesStore.getState().toggleFavorite(user, 'r-001');
      useRecipesStore.getState().addCustomRecipe(user, recipeInput(`Recette ${tag}`, `photo-${tag}-recipe.jpg`));
      useShoppingStore.getState().addFromRecipe(user, pasta, 2);
      useJournalStore.getState().addEntry(user, {
        recipeId: 'r-001',
        recipeTitle: pasta.title,
        date: '2026-12-01',
        rating: 4,
        comment: '',
        photo: `photo-${tag}-entry.jpg`,
      });
    }
    return { alice, bob };
  }

  it('supprime le compte et toutes ses données, sans toucher aux autres comptes', async () => {
    const { alice, bob } = await seed();
    useAuthStore.setState({ currentUserId: alice });

    await deleteAccount(alice);

    expect(useAuthStore.getState().users.map((u) => u.id)).toEqual([bob]);
    expect(useAuthStore.getState().currentUserId).toBeNull();
    expect(selectFavoriteIds(alice)(useFavoritesStore.getState())).toHaveLength(0);
    expect(selectCustomRecipes(alice)(useRecipesStore.getState())).toHaveLength(0);
    expect(selectShoppingItems(alice)(useShoppingStore.getState())).toHaveLength(0);
    expect(selectJournalEntries(alice)(useJournalStore.getState())).toHaveLength(0);
    expect(Object.keys(useFavoritesStore.getState().favoritesByUser)).not.toContain(alice);

    // Bob n'a rien perdu
    expect(selectFavoriteIds(bob)(useFavoritesStore.getState())).toHaveLength(1);
    expect(selectCustomRecipes(bob)(useRecipesStore.getState())).toHaveLength(1);
    expect(selectShoppingItems(bob)(useShoppingStore.getState()).length).toBeGreaterThan(0);
    expect(selectJournalEntries(bob)(useJournalStore.getState())).toHaveLength(1);
  });

  it('supprime les fichiers photo du compte (recettes et carnet), pas ceux des autres', async () => {
    const { alice } = await seed();
    await deleteAccount(alice);
    const removed = unlink.mock.calls.map((call) => call[0]).sort();
    expect(removed).toEqual(['/documents/photos/photo-a-entry.jpg', '/documents/photos/photo-a-recipe.jpg']);
  });

  it('le compte supprimé ne peut plus se connecter', async () => {
    const { alice } = await seed();
    await deleteAccount(alice);
    expect(await useAuthStore.getState().login('alice@test.com', 'motdepasse1')).toBe(false);
    expect(useAuthStore.getState().error).toBe('Identifiants incorrects');
    expect(await useAuthStore.getState().login('bob@test.com', 'motdepasse2')).toBe(true);
  });
});
