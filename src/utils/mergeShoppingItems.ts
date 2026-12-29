import type { ShoppingItem } from '@/types';

export type MergedShoppingItem = {
  /** Clé de regroupement : nom et unité normalisés. */
  key: string;
  name: string;
  unit: string;
  /** Somme des quantités, arrondie à 2 décimales. */
  quantity: number;
  /** Identifiants des articles regroupés (un par recette). */
  itemIds: string[];
  /** Coché seulement si TOUS les articles regroupés le sont. */
  checked: boolean;
  recipeTitles: string[];
};

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’']/g, "'")
    .trim();
}

/**
 * Bonus X2 : fusionne les ingrédients identiques (même nom ET même unité) de plusieurs recettes.
 * « Tomates concassées 200 g » + « tomates concassees 400 g » → « 600 g ». Deux unités différentes
 * (g et kg) restent sur deux lignes : on ne convertit pas. L'ordre de première apparition est conservé.
 */
export function mergeIdenticalItems(items: readonly ShoppingItem[]): MergedShoppingItem[] {
  const groups = new Map<string, ShoppingItem[]>();
  for (const item of items) {
    const key = `${normalize(item.name)}|${normalize(item.unit)}`;
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }

  return [...groups.entries()].map(([key, group]) => {
    const first = group[0] as ShoppingItem;
    return {
      key,
      name: first.name,
      unit: first.unit,
      quantity: Math.round(group.reduce((sum, item) => sum + item.quantity, 0) * 100) / 100,
      itemIds: group.map((item) => item.id),
      checked: group.every((item) => item.checked),
      recipeTitles: [...new Set(group.map((item) => item.recipeTitle))],
    };
  });
}
