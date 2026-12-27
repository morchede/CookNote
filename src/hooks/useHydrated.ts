import { useSyncExternalStore } from 'react';
import { createHydrationTracker } from '@/store/hydration';
import { useAuthStore } from '@/store/useAuthStore';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { useJournalStore } from '@/store/useJournalStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useShoppingStore } from '@/store/useShoppingStore';

// À compléter à chaque nouveau store persisté (useSettingsStore, ...).
const tracker = createHydrationTracker([useAuthStore, useFavoritesStore, useRecipesStore, useShoppingStore, useJournalStore]);

/** true quand TOUS les stores persistés ont fini de se réhydrater depuis MMKV. */
export function useHydrated(): boolean {
  return useSyncExternalStore(tracker.subscribe, tracker.isHydrated);
}
