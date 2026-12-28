// Format attendu : cooknote://recipe/{id}, par exemple cooknote://recipe/r-001.
const RECIPE_QR = /^cooknote:\/\/recipe\/([A-Za-z0-9_-]+)\/?$/i;

/** Identifiant de recette contenu dans le QR code, ou null si le contenu n'a pas le bon format. */
export function parseRecipeQr(value: string): string | null {
  return RECIPE_QR.exec(value.trim())?.[1] ?? null;
}
