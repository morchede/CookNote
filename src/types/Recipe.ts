import type { Category } from './Category';
import type { Difficulty } from './Difficulty';
import type { Ingredient } from './Ingredient';

export type Recipe = {
  id: string;
  title: string;
  category: Category;
  difficulty: Difficulty;
  durationMin: number;
  /** Nombre de personnes pour lesquelles les quantités sont écrites. */
  servings: number;
  /** Nom de fichier (image du catalogue ou photo copiée dans le dossier documents). */
  image: string;
  ingredients: Ingredient[];
  steps: string[];
};

/** Données d'un formulaire de recette : tout sauf l'identifiant. */
export type RecipeInput = Omit<Recipe, 'id'>;
