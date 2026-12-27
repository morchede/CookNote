import { useMemo } from 'react';
import { StatusBar } from 'react-native';
import { DarkTheme, DefaultTheme, NavigationContainer, type Theme as NavigationTheme } from '@react-navigation/native';
import { useTheme } from '@/theme/ThemeContext';
import RootNavigator from './RootNavigator';

/** NavigationContainer habillé avec les couleurs de notre thème (clair / sombre). */
export default function AppNavigation() {
  const { theme, mode } = useTheme();

  const navigationTheme = useMemo<NavigationTheme>(() => {
    const base = mode === 'dark' ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: theme.colors.primary,
        background: theme.colors.background,
        card: theme.colors.surface,
        text: theme.colors.text,
        border: theme.colors.border,
        notification: theme.colors.primary,
      },
    };
  }, [theme, mode]);

  return (
    <NavigationContainer theme={navigationTheme}>
      <StatusBar barStyle={mode === 'dark' ? 'light-content' : 'dark-content'} />
      <RootNavigator />
    </NavigationContainer>
  );
}
