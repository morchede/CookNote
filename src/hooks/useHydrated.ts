import { useSyncExternalStore } from 'react';
import { createHydrationTracker } from '@/store/hydration';
import { useAuthStore } from '@/store/useAuthStore';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { useJournalStore } from '@/store/useJournalStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { useShoppingStore } from '@/store/useShoppingStore';

// Tous les stores persistés de l'application : le splash reste affiché jusqu'à la fin de leur réhydratation.
const tracker = createHydrationTracker([useAuthStore, useFavoritesStore, useRecipesStore, useShoppingStore, useJournalStore, useSettingsStore]);

/** true quand TOUS les stores persistés ont fini de se réhydrater depuis MMKV. */
export function useHydrated(): boolean {
  return useSyncExternalStore(tracker.subscribe, tracker.isHydrated);
}
