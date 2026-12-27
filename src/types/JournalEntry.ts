export type JournalEntry = {
  id: string;
  recipeId: string;
  /** Titre de la recette au moment de l'entrée : l'entrée reste lisible même si la recette est supprimée plus tard. */
  recipeTitle: string;
  /** Date de réalisation, au format ISO « AAAA-MM-JJ ». */
  date: string;
  /** Entier de 1 à 5. */
  rating: number;
  comment: string;
  /** Nom de fichier de la photo (pas l'URI temporaire). */
  photo?: string;
};
