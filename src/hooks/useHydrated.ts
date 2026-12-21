import { useSyncExternalStore } from 'react';
import { createHydrationTracker } from '@/store/hydration';
import { useAuthStore } from '@/store/useAuthStore';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { useRecipesStore } from '@/store/useRecipesStore';

// À compléter à chaque nouveau store persisté (useShoppingStore, useJournalStore, ...).
const tracker = createHydrationTracker([useAuthStore, useFavoritesStore, useRecipesStore]);

/** true quand TOUS les stores persistés ont fini de se réhydrater depuis MMKV. */
export function useHydrated(): boolean {
  return useSyncExternalStore(tracker.subscribe, tracker.isHydrated);
}
