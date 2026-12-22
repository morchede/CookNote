// Stockage MMKV remplacé par une mémoire : on teste la logique des stores, pas le natif.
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
// Hash natif (quick-crypto) remplacé par le SHA-256 de Node : même principe (sel + mot de passe), sans le natif.
jest.mock('@/utils/passwordHash', () => {
  const { createHash } = require('crypto');
  return {
    generateSalt: () => 'sel-de-test',
    hashPassword: (password: string, salt: string) => createHash('sha256').update(salt + password).digest('hex'),
  };
});

import { selectFavoriteIds, selectIsFavorite, useFavoritesStore } from '@/store/useFavoritesStore';
import { selectCustomRecipes, useRecipesStore } from '@/store/useRecipesStore';
import { useAuthStore } from '@/store/useAuthStore';
import type { RecipeInput } from '@/types';

const input: RecipeInput = {
  title: 'Recette test',
  category: 'plat',
  difficulty: 'facile',
  durationMin: 10,
  servings: 2,
  image: '',
  ingredients: [{ name: 'Sel', quantity: 1, unit: 'pincée' }],
  steps: ['Saler'],
};

describe('données séparées par utilisateur', () => {
  it('favoris : le compte A ne voit pas ceux du compte B', () => {
    useFavoritesStore.getState().toggleFavorite('A', 'r-001');
    const state = useFavoritesStore.getState();
    expect(selectIsFavorite('A', 'r-001')(state)).toBe(true);
    expect(selectIsFavorite('B', 'r-001')(state)).toBe(false);
    expect(selectFavoriteIds('B')(state)).toHaveLength(0);
  });

  it('recettes créées : séparées, modifiables et supprimables sans toucher l’autre compte', () => {
    const { addCustomRecipe, updateCustomRecipe, deleteCustomRecipe } = useRecipesStore.getState();
    const idA = addCustomRecipe('A', input);
    const idB = addCustomRecipe('B', { ...input, title: 'Recette de B' });
    expect(idA).not.toBe(idB);

    updateCustomRecipe('A', idA, { ...input, title: 'Modifiée' });
    expect(selectCustomRecipes('A')(useRecipesStore.getState())[0]?.title).toBe('Modifiée');
    expect(selectCustomRecipes('B')(useRecipesStore.getState())[0]?.title).toBe('Recette de B');

    deleteCustomRecipe('A', idA);
    expect(selectCustomRecipes('A')(useRecipesStore.getState())).toHaveLength(0);
    expect(selectCustomRecipes('B')(useRecipesStore.getState())).toHaveLength(1);
  });

  it('le compte B ne peut pas ouvrir la recette créée par A', async () => {
    const idA = useRecipesStore.getState().addCustomRecipe('A', input);
    await useRecipesStore.getState().loadRecipe(idA, 'B');
    expect(useRecipesStore.getState().detailError?.kind).toBe('not-found');
  });
});

describe('authentification', () => {
  it('refuse un email déjà utilisé, sans tenir compte de la casse', async () => {
    expect(await useAuthStore.getState().register('Ali', 'ali@test.com', 'motdepasse1')).toBe(true);
    useAuthStore.getState().logout();
    expect(await useAuthStore.getState().register('Ali bis', 'ALI@test.com', 'motdepasse2')).toBe(false);
    expect(useAuthStore.getState().error).toBe('Cet email est déjà utilisé.');
  });

  it('ne stocke jamais le mot de passe en clair', async () => {
    await useAuthStore.getState().register('Sam', 'sam@test.com', 'secret-12345');
    const persisted = JSON.stringify(useAuthStore.getState().users);
    expect(persisted).not.toContain('secret-12345');
    expect(persisted).toContain('passwordHash');
  });

  it('renvoie le même message générique pour un email inconnu et un mauvais mot de passe', async () => {
    useAuthStore.getState().logout();
    await useAuthStore.getState().login('inconnu@test.com', 'motdepasse1');
    const unknownUser = useAuthStore.getState().error;
    await useAuthStore.getState().login('ali@test.com', 'mauvais-mot-de-passe');
    expect(useAuthStore.getState().error).toBe(unknownUser);
    expect(unknownUser).toBe('Identifiants incorrects');
  });

  it('connecte avec les bons identifiants et ne persiste ni status ni error', async () => {
    expect(await useAuthStore.getState().login('ali@test.com', 'motdepasse1')).toBe(true);
    expect(useAuthStore.getState().currentUserId).not.toBeNull();
    const saved = JSON.parse(String((jest.requireMock('@/store/storage') as { __memory: Map<string, string> }).__memory.get('cooknote-auth')));
    expect(Object.keys(saved.state).sort()).toEqual(['currentUserId', 'users']);
  });
});
