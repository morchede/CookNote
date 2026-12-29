import type { ImageSourcePropType } from 'react-native';
import { resolveImageUri } from './photoStorage';

// Les recettes du catalogue ne portent qu'un nom de fichier (le champ image) : elles utilisent cette image par défaut.
const DEFAULT_RECIPE_IMAGE: ImageSourcePropType = require('../../assets/images/default-recipe.png');

/** Photo de l'utilisateur si la recette en a une, sinon image par défaut. */
export function recipeImageSource(image: string): ImageSourcePropType {
  const uri = resolveImageUri(image);
  return uri !== null ? { uri } : DEFAULT_RECIPE_IMAGE;
}
