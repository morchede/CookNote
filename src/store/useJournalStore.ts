import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { JournalEntry } from '@/types';
import { storage } from './storage';

export type JournalState = {
  /** Carnet de chaque utilisateur (persisté). */
  entriesByUser: Record<string, JournalEntry[]>;
};

export type JournalActions = {
  /** Ajoute une entrée et renvoie son identifiant (e-<timestamp>). */
  addEntry: (userId: string, input: Omit<JournalEntry, 'id'>) => string;
  deleteEntry: (userId: string, entryId: string) => void;
  /** Supprime le carnet d'un utilisateur (suppression de compte). */
  removeUserData: (userId: string) => void;
};

export type JournalStore = JournalState & JournalActions;

/** Référence stable pour un utilisateur sans entrée. */
export const EMPTY_ENTRIES: readonly JournalEntry[] = [];

/** Identifiant e-<timestamp>, décalé d'une milliseconde tant qu'il existe déjà (tous utilisateurs confondus). */
function generateEntryId(entriesByUser: Record<string, JournalEntry[]>): string {
  const used = new Set(Object.values(entriesByUser).flatMap((list) => list.map((entry) => entry.id)));
  let timestamp = Date.now();
  while (used.has(`e-${timestamp}`)) timestamp += 1;
  return `e-${timestamp}`;
}

export const useJournalStore = create<JournalStore>()(
  persist(
    (set, get) => ({
      entriesByUser: {},

      addEntry: (userId, input) => {
        const entry: JournalEntry = { ...input, id: generateEntryId(get().entriesByUser) };
        set((state) => ({
          entriesByUser: { ...state.entriesByUser, [userId]: [...(state.entriesByUser[userId] ?? []), entry] },
        }));
        return entry.id;
      },

      deleteEntry: (userId, entryId) =>
        set((state) => ({
          entriesByUser: {
            ...state.entriesByUser,
            [userId]: (state.entriesByUser[userId] ?? []).filter((entry) => entry.id !== entryId),
          },
        })),

      removeUserData: (userId) =>
        set((state) => {
          const others = { ...state.entriesByUser };
          delete others[userId];
          return { entriesByUser: others };
        }),
    }),
    {
      name: 'cooknote-journal',
      storage,
      partialize: (state) => ({ entriesByUser: state.entriesByUser }),
    },
  ),
);

// --- Sélecteurs ---------------------------------------------------------------------------------

export const selectJournalEntries =
  (userId: string | null) =>
  (state: JournalStore): readonly JournalEntry[] =>
    (userId !== null ? state.entriesByUser[userId] : undefined) ?? EMPTY_ENTRIES;

export const selectJournalEntry =
  (userId: string | null, entryId: string) =>
  (state: JournalStore): JournalEntry | undefined =>
    selectJournalEntries(userId)(state).find((entry) => entry.id === entryId);

/** Valeur dérivée : nombre de plats réalisés. */
export const selectEntryCount =
  (userId: string | null) =>
  (state: JournalStore): number =>
    selectJournalEntries(userId)(state).length;

/** Valeur dérivée : note moyenne arrondie à 1 décimale, ou null s'il n'y a aucune entrée. */
export const selectAverageRating =
  (userId: string | null) =>
  (state: JournalStore): number | null => {
    const entries = selectJournalEntries(userId)(state);
    if (entries.length === 0) return null;
    const mean = entries.reduce((sum, entry) => sum + entry.rating, 0) / entries.length;
    return Math.round(mean * 10) / 10;
  };

/** Du plus récent au plus ancien (date, puis ordre de création). */
export function sortEntries(entries: readonly JournalEntry[]): JournalEntry[] {
  return [...entries].sort((a, b) => (a.date === b.date ? b.id.localeCompare(a.id) : b.date.localeCompare(a.date)));
}
