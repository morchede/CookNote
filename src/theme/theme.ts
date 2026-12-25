import { darkColors, lightColors, type Colors } from './colors';
import type { ThemeMode } from './mode';
import { radius, type Radius } from './radius';
import { spacing, type Spacing } from './spacing';
import { typography, type TextStyleSpec, type TextVariant } from './typography';

export type Theme = {
  mode: ThemeMode;
  colors: Colors;
  spacing: Spacing;
  radius: Radius;
  typography: Record<TextVariant, TextStyleSpec>;
};

export function createTheme(mode: ThemeMode): Theme {
  return {
    mode,
    colors: mode === 'dark' ? darkColors : lightColors,
    spacing,
    radius,
    typography,
  };
}
