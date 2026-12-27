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
};

// Contrastes vérifiés (WCAG AA : 4.5 pour le texte, 3 pour les bordures) par __tests__/theme.test.ts.
export const lightColors: Colors = {
  background: '#FFFFFF',
  surface: '#F6F6F6',
  text: '#1B1B1B',
  textMuted: '#5F6368',
  primary: '#C43E00',
  onPrimary: '#FFFFFF',
  border: '#8A8A8A',
  error: '#B3261E',
  success: '#2E7D32',
  warning: '#8A5300',
};

export const darkColors: Colors = {
  background: '#121212',
  surface: '#1E1E1E',
  text: '#F2F2F2',
  textMuted: '#A8ABB0',
  primary: '#FF8A3D',
  onPrimary: '#1B1B1B',
  border: '#777777',
  error: '#F2B8B5',
  success: '#81C784',
  warning: '#FFB74D',
};
