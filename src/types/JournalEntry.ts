export type JournalEntry = {
  id: string;
  recipeId: string;
  /** Date ISO 8601. */
  date: string;
  /** Entier de 1 à 5. */
  rating: number;
  comment: string;
  /** Nom de fichier de la photo (pas l'URI temporaire). */
  photo?: string;
};
