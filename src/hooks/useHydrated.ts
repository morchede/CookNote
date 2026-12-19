import { useSyncExternalStore } from 'react';
import { createHydrationTracker } from '@/store/hydration';
import { useAuthStore } from '@/store/useAuthStore';

// À compléter à chaque nouveau store persisté (useFavoritesStore, useShoppingStore, useJournalStore, ...).
const tracker = createHydrationTracker([useAuthStore]);

/** true quand TOUS les stores persistés ont fini de se réhydrater depuis MMKV. */
export function useHydrated(): boolean {
  return useSyncExternalStore(tracker.subscribe, tracker.isHydrated);
}
