export type Colors = {
  background: string;
  surface: string;
  text: string;
  textMuted: string;
  primary: string;
  onPrimary: string;
  border: string;
  error: string;
  success: string;
  warning: string;
  /** Jaune safran : mise en avant. */
  accent: string;
  /** Fond de la barre d’onglets. */
  bar: string;
};

// Contrastes vérifiés (WCAG AA : 4.5 pour le texte, 3 pour les bordures) par __tests__/theme.test.ts.
export const lightColors: Colors = {
  background: '#FCFCF8',
  surface: '#E9F1E3',
  text: '#14301F',
  textMuted: '#4D6255',
  primary: '#C8321A',
  onPrimary: '#FFFFFF',
  border: '#7A8A7E',
  error: '#B3261E',
  success: '#2E7D32',
  warning: '#8A5300',
  accent: '#F4B23E',
  bar: '#14301F',
};

export const darkColors: Colors = {
  background: '#0F1A13',
  surface: '#1B2B20',
  text: '#F1F5EC',
  textMuted: '#A9BCAE',
  primary: '#FF8A6B',
  onPrimary: '#14301F',
  border: '#6E8273',
  error: '#F2B8B5',
  success: '#81C784',
  warning: '#FFB74D',
  accent: '#F4B23E',
  bar: '#1B2B20',
};
