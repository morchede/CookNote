import { useEffect } from 'react';
import BootSplash from 'react-native-bootsplash';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useHydrated } from '@/hooks/useHydrated';
import AppNavigation from '@/navigation/AppNavigation';
import { ThemeProvider } from '@/theme/ThemeContext';

export default function App() {
  const hydrated = useHydrated();

  // Le splash natif reste affiché tant que hide() n'est pas appelé : on attend la réhydratation des stores.
  useEffect(() => {
    if (hydrated) void BootSplash.hide({ fade: true });
  }, [hydrated]);

  if (!hydrated) return null;

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AppNavigation />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
