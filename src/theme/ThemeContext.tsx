import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { mmkvStorage } from '@/store/storage';
import { otherMode, resolveInitialMode, type ThemeMode } from './mode';
import { createTheme, type Theme } from './theme';

const THEME_KEY = 'cooknote-theme';

type ThemeContextValue = {
  theme: Theme;
  mode: ThemeMode;
  toggleMode: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

// Lecture synchrone (MMKV) : le bon thème est appliqué dès le premier rendu, sans flash.
function readStoredMode(): string | null {
  const raw = mmkvStorage.getItem(THEME_KEY);
  return typeof raw === 'string' ? raw : null;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const [mode, setMode] = useState<ThemeMode>(() => resolveInitialMode(readStoredMode(), systemScheme));

  const toggleMode = useCallback(() => {
    const next = otherMode(mode);
    setMode(next);
    void mmkvStorage.setItem(THEME_KEY, next);
  }, [mode]);

  const value = useMemo<ThemeContextValue>(() => ({ theme: createTheme(mode), mode, toggleMode }), [mode, toggleMode]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/** { theme, mode, toggleMode } : à utiliser dans tous les composants plutôt que des couleurs en dur. */
export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (context === null) {
    throw new Error('useTheme doit être utilisé à l’intérieur de <ThemeProvider>.');
  }
  return context;
}
