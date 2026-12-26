import { useShallow } from 'zustand/react/shallow';
import { selectPurchasedCount, useShoppingStore } from '@/store/useShoppingStore';
import { useCurrentUserId } from './useCurrentUserId';

/** { done, total } de l'utilisateur connecté. useShallow : l'objet renvoyé est neuf à chaque appel du sélecteur. */
export function useShoppingProgress(): { done: number; total: number } {
  const userId = useCurrentUserId();
  return useShoppingStore(useShallow(selectPurchasedCount(userId)));
}
