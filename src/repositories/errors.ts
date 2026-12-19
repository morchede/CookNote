export class RecipeNotFoundError extends Error {
  readonly recipeId: string;

  constructor(recipeId: string) {
    super(`Recette introuvable : ${recipeId}`);
    this.name = 'RecipeNotFoundError';
    this.recipeId = recipeId;
    // Nécessaire quand on étend Error : sans cela, `instanceof` peut échouer après transpilation.
    Object.setPrototypeOf(this, RecipeNotFoundError.prototype);
  }
}

export class InvalidCatalogError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidCatalogError';
    Object.setPrototypeOf(this, InvalidCatalogError.prototype);
  }
}

export class SimulatedError extends Error {
  constructor() {
    super('Erreur simulée : le service ne répond pas.');
    this.name = 'SimulatedError';
    Object.setPrototypeOf(this, SimulatedError.prototype);
  }
}
