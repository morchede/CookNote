// Latence simulée supprimée pour que les tests restent rapides.
jest.mock('@/utils/delay', () => ({
  delay: async () => undefined,
  randomDelay: async () => undefined,
}));

import { RecipeNotFoundError } from '@/repositories/errors';
import { recipeRepository, setSimulateErrors } from '@/repositories/recipeRepository';
import { withRetry } from '@/utils/withRetry';

describe('recipeRepository', () => {
  afterEach(() => setSimulateErrors(false));

  it('renvoie des Promises avec le catalogue complet', async () => {
    const promise = recipeRepository.getAll();
    expect(promise).toBeInstanceOf(Promise);
    expect(await promise).toHaveLength(20);
  });

  it('getById lève RecipeNotFoundError pour un identifiant inconnu', async () => {
    await expect(recipeRepository.getById('inconnu')).rejects.toBeInstanceOf(RecipeNotFoundError);
    await expect(recipeRepository.getById('inconnu')).rejects.toMatchObject({ recipeId: 'inconnu' });
  });

  it('retrouve les pâtes au thon par titre ou ingrédient, sans accents ni casse', async () => {
    expect((await recipeRepository.search('THON')).map((r) => r.id)).toContain('r-001');
    expect((await recipeRepository.search('creme')).length).toBeGreaterThan(0);
  });

  it('avec la simulation, une requête sur 3 échoue', async () => {
    setSimulateErrors(true);
    const results: boolean[] = [];
    for (let i = 0; i < 6; i += 1) {
      results.push(await recipeRepository.getAll().then(() => true, () => false));
    }
    expect(results).toEqual([true, true, false, true, true, false]);
  });

  it('withRetry réussit malgré une erreur simulée', async () => {
    setSimulateErrors(true);
    await recipeRepository.getAll();
    await recipeRepository.getAll();
    expect(await withRetry(() => recipeRepository.getAll(), 3)).toHaveLength(20);
  });
});
