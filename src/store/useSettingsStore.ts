import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { setSimulateErrors as applyToRepository } from '@/repositories/recipeRepository';
import { storage } from './storage';

export type SettingsState = {
  /** Réglage de développement : une requête sur 3 du repository échoue (démonstration des erreurs et du retry). */
  simulateErrors: boolean;
};

export type SettingsActions = {
  setSimulateErrors: (enabled: boolean) => void;
};

export type SettingsStore = SettingsState & SettingsActions;

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      simulateErrors: false,

      setSimulateErrors: (enabled) => {
        applyToRepository(enabled);
        set({ simulateErrors: enabled });
      },
    }),
    {
      name: 'cooknote-settings',
      storage,
      partialize: (state) => ({ simulateErrors: state.simulateErrors }),
      // Le drapeau vit dans le repository : après un redémarrage, on le remet dans l'état enregistré.
      onRehydrateStorage: () => (state) => {
        if (state) applyToRepository(state.simulateErrors);
      },
    },
  ),
);
