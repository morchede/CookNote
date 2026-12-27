jest.mock('@/store/storage', () => {
  const { createJSONStorage } = require('zustand/middleware');
  const memory = new Map<string, string>();
  return {
    storage: createJSONStorage(() => ({
      getItem: (name: string) => memory.get(name) ?? null,
      setItem: (name: string, value: string) => {
        memory.set(name, value);
      },
      removeItem: (name: string) => {
        memory.delete(name);
      },
    })),
    __memory: memory,
  };
});

import {
  EMPTY_ENTRIES,
  selectAverageRating,
  selectEntryCount,
  selectJournalEntries,
  selectJournalEntry,
  sortEntries,
  useJournalStore,
} from '@/store/useJournalStore';
import type { JournalEntry } from '@/types';

const input = (rating: number, date = '2026-12-01'): Omit<JournalEntry, 'id'> => ({
  recipeId: 'r-001',
  recipeTitle: 'Pâtes au thon',
  date,
  rating,
  comment: '',
});
const state = () => useJournalStore.getState();

beforeEach(() => useJournalStore.setState({ entriesByUser: {} }));

describe('useJournalStore', () => {
  it('ajoute une entrée avec un identifiant e-… et la retrouve', () => {
    const id = state().addEntry('A', input(4));
    expect(id).toMatch(/^e-\d+$/);
    expect(selectJournalEntry('A', id)(state())?.rating).toBe(4);
    expect(selectEntryCount('A')(state())).toBe(1);
  });

  it('deux entrées créées dans la même milliseconde reçoivent des identifiants différents', () => {
    const a = state().addEntry('A', input(1));
    const b = state().addEntry('B', input(2));
    const c = state().addEntry('A', input(3));
    expect(new Set([a, b, c]).size).toBe(3);
  });

  it('la note moyenne se met à jour à l’ajout et à la suppression', () => {
    expect(selectAverageRating('A')(state())).toBeNull();
    const first = state().addEntry('A', input(5));
    state().addEntry('A', input(4));
    expect(selectAverageRating('A')(state())).toBe(4.5);
    state().addEntry('A', input(4));
    expect(selectAverageRating('A')(state())).toBe(4.3); // 13 / 3 = 4,33…
    state().deleteEntry('A', first);
    expect(selectAverageRating('A')(state())).toBe(4);
    expect(selectEntryCount('A')(state())).toBe(2);
  });

  it('séparé par utilisateur : le compte B ne voit pas le carnet de A', () => {
    state().addEntry('A', input(5));
    expect(selectJournalEntries('B')(state())).toBe(EMPTY_ENTRIES);
    expect(selectJournalEntries(null)(state())).toBe(EMPTY_ENTRIES);
    expect(selectAverageRating('B')(state())).toBeNull();
    state().addEntry('B', input(1));
    state().deleteEntry('B', selectJournalEntries('B')(state())[0]?.id ?? '');
    expect(selectEntryCount('A')(state())).toBe(1);
  });

  it('trie du plus récent au plus ancien', () => {
    state().addEntry('A', input(3, '2026-11-01'));
    state().addEntry('A', input(3, '2026-12-20'));
    state().addEntry('A', input(3, '2026-12-05'));
    const sorted = sortEntries(selectJournalEntries('A')(state()));
    expect(sorted.map((e) => e.date)).toEqual(['2026-12-20', '2026-12-05', '2026-11-01']);
  });

  it('ne persiste que entriesByUser', () => {
    state().addEntry('A', input(5));
    const memory = (jest.requireMock('@/store/storage') as { __memory: Map<string, string> }).__memory;
    const saved = JSON.parse(String(memory.get('cooknote-journal')));
    expect(Object.keys(saved.state)).toEqual(['entriesByUser']);
    expect(saved.state.entriesByUser.A).toHaveLength(1);
  });
});
