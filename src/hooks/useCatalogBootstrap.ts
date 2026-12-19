import { useEffect } from 'react';
import { useRecipesStore } from '@/store/useRecipesStore';

/**
 * À appeler une seule fois dans le premier composant de la partie privée (AppTabs).
 * Charge le catalogue puis la recette du jour, sauf si c'est déjà fait ou en cours.
 */
export function useCatalogBootstrap(): void {
  useEffect(() => {
    const { status, loadCatalog, loadDaily } = useRecipesStore.getState();
    if (status !== 'idle') return;

    void (async () => {
      await loadCatalog();
      if (useRecipesStore.getState().status === 'success') {
        await loadDaily();
      }
    })();
  }, []);
}
