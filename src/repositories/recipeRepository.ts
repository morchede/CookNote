// Seul fichier de l'application autorisé à importer recipes.json.
import rawRecipes from '../../assets/data/recipes.json';
import type { Category, Recipe } from '@/types';
import { randomDelay } from '@/utils/delay';
import { isRecipe } from '@/utils/guards';
import { InvalidCatalogError, RecipeNotFoundError, SimulatedError } from './errors';

// --- Validation du JSON (importé = non vérifié à l'exécution) ---------------------------------

let cachedCatalog: Recipe[] | null = null;

function loadCatalog(): Recipe[] {
  if (cachedCatalog) return cachedCatalog;

  const data: unknown = rawRecipes;
  if (!Array.isArray(data)) {
    throw new InvalidCatalogError('recipes.json doit contenir un tableau de recettes.');
  }

  const seen = new Set<string>();
  const recipes: Recipe[] = [];
  data.forEach((item: unknown, index) => {
    if (!isRecipe(item)) {
      throw new InvalidCatalogError(`recipes.json : la recette n°${index + 1} est invalide.`);
    }
    if (seen.has(item.id)) {
      throw new InvalidCatalogError(`recipes.json : identifiant en double « ${item.id} ».`);
    }
    seen.add(item.id);
    recipes.push(item);
  });

  cachedCatalog = recipes;
  return recipes;
}

// --- Simulation de latence et d'erreurs -------------------------------------------------------

let simulateErrors = false;
let requestCount = 0;

/** Active ou désactive la simulation : une requête sur 3 échoue. */
export function setSimulateErrors(enabled: boolean): void {
  simulateErrors = enabled;
  requestCount = 0;
}

export function isSimulatingErrors(): boolean {
  return simulateErrors;
}

/** Comme un vrai appel distant : latence de 300 à 800 ms, puis échec éventuel. */
async function request<T>(work: () => T): Promise<T> {
  await randomDelay(300, 800);
  if (simulateErrors) {
    requestCount += 1;
    if (requestCount % 3 === 0) throw new SimulatedError();
  }
  return work();
}

// --- Texte -------------------------------------------------------------------------------------

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

// --- API publique ------------------------------------------------------------------------------

export const recipeRepository = {
  getAll(): Promise<Recipe[]> {
    return request(() => [...loadCatalog()]);
  },

  getById(id: string): Promise<Recipe> {
    return request(() => {
      const recipe = loadCatalog().find((r) => r.id === id);
      if (!recipe) throw new RecipeNotFoundError(id);
      return recipe;
    });
  },

  getByCategory(category: Category): Promise<Recipe[]> {
    return request(() => loadCatalog().filter((r) => r.category === category));
  },

  /** Recherche sur le titre et les noms d'ingrédients (insensible à la casse et aux accents). */
  search(text: string): Promise<Recipe[]> {
    return request(() => {
      const query = normalize(text);
      if (query.length === 0) return [...loadCatalog()];
      return loadCatalog().filter(
        (r) =>
          normalize(r.title).includes(query) ||
          r.ingredients.some((ing) => normalize(ing.name).includes(query)),
      );
    });
  },

  /** Recette au hasard ; excludeId permet de ne pas retomber sur la même. */
  getRandom(excludeId?: string): Promise<Recipe> {
    return request(() => {
      const all = loadCatalog();
      const pool = all.length > 1 ? all.filter((r) => r.id !== excludeId) : all;
      const picked = pool[Math.floor(Math.random() * pool.length)];
      if (!picked) throw new InvalidCatalogError('Le catalogue est vide.');
      return picked;
    });
  },
};
