import { deletePhoto } from '@/utils/photoStorage';
import { useAuthStore } from './useAuthStore';
import { useFavoritesStore } from './useFavoritesStore';
import { useJournalStore } from './useJournalStore';
import { useRecipesStore } from './useRecipesStore';
import { useShoppingStore } from './useShoppingStore';

/**
 * Supprime un compte et toutes ses données : favoris, recettes créées, courses, carnet, fichiers photo.
 * Les données d'un autre compte ne sont jamais touchées (tout est indexé par userId).
 */
export async function deleteAccount(userId: string): Promise<void> {
  // Les noms de fichiers sont relevés AVANT de vider les stores.
  const photos = [
    ...(useRecipesStore.getState().customRecipes[userId] ?? []).map((recipe) => recipe.image),
    ...(useJournalStore.getState().entriesByUser[userId] ?? []).flatMap((entry) => (entry.photo ? [entry.photo] : [])),
  ];

  useFavoritesStore.getState().removeUserData(userId);
  useRecipesStore.getState().removeUserData(userId);
  useShoppingStore.getState().removeUserData(userId);
  useJournalStore.getState().removeUserData(userId);
  useAuthStore.getState().deleteUser(userId); // dernier : fait aussi basculer vers l'écran de connexion

  await Promise.all(photos.map((photo) => deletePhoto(photo)));
}
