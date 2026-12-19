/** Ce dont on a besoin d'un store persisté : l'API `persist` de Zustand. */
export type Hydratable = {
  persist: {
    hasHydrated: () => boolean;
    onFinishHydration: (listener: () => void) => () => void;
  };
};

/**
 * Combine hasHydrated() (déjà réhydraté ?) et onFinishHydration() (prévenez-moi quand c'est fini)
 * pour une liste de stores. Séparé du hook pour pouvoir être testé sans React.
 */
export function createHydrationTracker(stores: readonly Hydratable[]) {
  const isHydrated = (): boolean => stores.every((store) => store.persist.hasHydrated());

  const subscribe = (onChange: () => void): (() => void) => {
    const unsubscribers = stores.map((store) => store.persist.onFinishHydration(onChange));
    return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
  };

  return { isHydrated, subscribe };
}
