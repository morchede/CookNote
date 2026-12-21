// COPIER VERS src/utils/scaleQuantity.ts SEULEMENT si le fichier d'Emna n'est pas encore dans main.
// Si elle fusionne ensuite le sien, garder SA version lors du conflit.

/** Recalcule une quantité pour un autre nombre de personnes (arrondi à 2 décimales). */
export function scaleQuantity(quantity: number, baseServings: number, targetServings: number): number {
  if (baseServings <= 0) return quantity;
  return Math.round(((quantity * targetServings) / baseServings) * 100) / 100;
}

export function formatQuantity(quantity: number): string {
  return Number.isInteger(quantity) ? String(quantity) : String(Number(quantity.toFixed(2)));
}
