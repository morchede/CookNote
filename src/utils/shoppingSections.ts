import type { ShoppingItem } from '@/types';

export type ShoppingSection = {
  recipeId: string;
  title: string;
  data: ShoppingItem[];
};

/**
 * Regroupe les articles par recette, dans l'ordre d'ajout (reduce).
 * Point d'extension du bonus X2 : fusionner les ingrédients identiques se ferait ici ou juste avant.
 */
export function buildSections(items: readonly ShoppingItem[]): ShoppingSection[] {
  return items.reduce<ShoppingSection[]>((sections, item) => {
    const existing = sections.find((section) => section.recipeId === item.recipeId);
    if (existing) {
      existing.data.push(item);
      return sections;
    }
    return [...sections, { recipeId: item.recipeId, title: item.recipeTitle, data: [item] }];
  }, []);
}
