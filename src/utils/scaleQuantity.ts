/**
 * Recalcule une quantité pour un autre nombre de personnes, arrondie à 2 décimales.
 * Si le nombre de personnes de base est invalide (≤ 0), la quantité est renvoyée telle quelle.
 */
export function scaleQuantity(quantity: number, baseServings: number, targetServings: number): number {
  if (!Number.isFinite(baseServings) || baseServings <= 0) return quantity;
  return Math.round(((quantity * targetServings) / baseServings) * 100) / 100;
}

/** Affichage lisible à la française : 2 → « 2 », 0.5 → « 0,5 », 0.67 → « 0,67 ». */
export function formatQuantity(quantity: number): string {
  if (!Number.isFinite(quantity)) return '0';
  const rounded = Math.round(quantity * 100) / 100;
  return String(rounded).replace('.', ',');
}
