import type { JournalEntry } from '@/types';
import { parseDateInput, todayIso } from './dates';

export type JournalEntryInput = Omit<JournalEntry, 'id'>;

export type JournalDraft = {
  recipeId: string | null;
  recipeTitle: string;
  /** Saisie « JJ/MM/AAAA ». */
  date: string;
  /** 0 = pas encore choisie. */
  rating: number;
  comment: string;
  /** URI temporaire fraîchement choisie, ou chaîne vide. */
  photo: string;
};

export type JournalDraftErrors = {
  recipe: string | null;
  date: string | null;
  rating: string | null;
  comment: string | null;
};

export const MAX_COMMENT_LENGTH = 500;

export function validateEntryRecipe(recipeId: string | null): string | null {
  return recipeId === null || recipeId.length === 0 ? 'Choisissez la recette que vous avez cuisinée.' : null;
}

export function validateRating(rating: number): string | null {
  return Number.isInteger(rating) && rating >= 1 && rating <= 5 ? null : 'Donnez une note de 1 à 5.';
}

export function validateEntryDate(text: string, now: Date = new Date()): string | null {
  const iso = parseDateInput(text);
  if (iso === null) return 'Date invalide : utilisez le format JJ/MM/AAAA.';
  if (iso > todayIso(now)) return 'La date ne peut pas être dans le futur.';
  return null;
}

export function validateComment(comment: string): string | null {
  return comment.length > MAX_COMMENT_LENGTH ? `Le commentaire est limité à ${MAX_COMMENT_LENGTH} caractères.` : null;
}

export function validateJournalDraft(
  draft: JournalDraft,
  now: Date = new Date(),
): { errors: JournalDraftErrors; input: JournalEntryInput | null } {
  const errors: JournalDraftErrors = {
    recipe: validateEntryRecipe(draft.recipeId),
    date: validateEntryDate(draft.date, now),
    rating: validateRating(draft.rating),
    comment: validateComment(draft.comment),
  };
  const iso = parseDateInput(draft.date);
  if (Object.values(errors).some((e) => e !== null) || draft.recipeId === null || iso === null) {
    return { errors, input: null };
  }
  return {
    errors,
    input: {
      recipeId: draft.recipeId,
      recipeTitle: draft.recipeTitle,
      date: iso,
      rating: draft.rating,
      comment: draft.comment.trim(),
      // Un champ `photo` absent plutôt que '' : « pas de photo ».
      ...(draft.photo.length > 0 ? { photo: draft.photo } : {}),
    },
  };
}
