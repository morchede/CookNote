import { useAuthStore } from '@/store/useAuthStore';

/** Identifiant de l'utilisateur connecté (null si personne). Évite de répéter ce sélecteur partout. */
export function useCurrentUserId(): string | null {
  return useAuthStore((s) => s.currentUserId);
}
