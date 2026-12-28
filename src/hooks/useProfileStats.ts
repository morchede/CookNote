import { useShallow } from 'zustand/react/shallow';
import { selectFavoriteIds, useFavoritesStore } from '@/store/useFavoritesStore';
import { selectAverageRating, selectEntryCount, useJournalStore } from '@/store/useJournalStore';
import { selectCustomRecipes, useRecipesStore } from '@/store/useRecipesStore';
import { useCurrentUserId } from './useCurrentUserId';

export type ProfileStats = {
  favorites: number;
  created: number;
  cooked: number;
  /** Note moyenne du carnet, ou null s'il n'y a aucune entrée. */
  averageRating: number | null;
};

/** Statistiques du profil de l'utilisateur connecté, lues dans trois stores. */
export function useProfileStats(): ProfileStats {
  const userId = useCurrentUserId();
  const favorites = useFavoritesStore((s) => selectFavoriteIds(userId)(s).length);
  const created = useRecipesStore((s) => selectCustomRecipes(userId)(s).length);
  // Deux valeurs du même store lues d'un coup : useShallow évite une boucle de rendus (objet neuf à chaque appel).
  const { cooked, averageRating } = useJournalStore(
    useShallow((s) => ({ cooked: selectEntryCount(userId)(s), averageRating: selectAverageRating(userId)(s) })),
  );
  return { favorites, created, cooked, averageRating };
}
