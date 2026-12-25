import { darkColors, lightColors, type Colors } from '@/theme/colors';
import { otherMode, parseMode, resolveInitialMode } from '@/theme/mode';
import { createTheme } from '@/theme/theme';

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number];
  const channel = (v: number) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** Rapport de contraste WCAG entre deux couleurs hexadécimales #RRGGBB. */
function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (light + 0.05) / (dark + 0.05);
}

describe.each([
  ['clair', lightColors],
  ['sombre', darkColors],
] as const)('palette %s', (_name, colors: Colors) => {
  it('garde un texte lisible (contraste ≥ 4.5)', () => {
    expect(contrast(colors.text, colors.background)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(colors.text, colors.surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(colors.textMuted, colors.background)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(colors.textMuted, colors.surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(colors.onPrimary, colors.primary)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(colors.primary, colors.background)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(colors.error, colors.background)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(colors.success, colors.background)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(colors.warning, colors.background)).toBeGreaterThanOrEqual(4.5);
  });

  it('garde des bordures visibles (contraste ≥ 3)', () => {
    expect(contrast(colors.border, colors.background)).toBeGreaterThanOrEqual(3);
  });
});

describe('modes', () => {
  it('les deux palettes ont exactement les mêmes clés', () => {
    expect(Object.keys(darkColors).sort()).toEqual(Object.keys(lightColors).sort());
  });

  it('parseMode ignore les valeurs inconnues ou corrompues', () => {
    expect(parseMode('dark')).toBe('dark');
    expect(parseMode('light')).toBe('light');
    expect(parseMode('sepia')).toBeNull();
    expect(parseMode(null)).toBeNull();
  });

  it('le choix enregistré prime sur le thème du système', () => {
    expect(resolveInitialMode('light', 'dark')).toBe('light');
    expect(resolveInitialMode('dark', 'light')).toBe('dark');
  });

  it('sans choix enregistré, on suit le système puis on retombe sur clair', () => {
    expect(resolveInitialMode(null, 'dark')).toBe('dark');
    expect(resolveInitialMode(null, 'light')).toBe('light');
    expect(resolveInitialMode(null, null)).toBe('light');
    expect(resolveInitialMode('invalide', undefined)).toBe('light');
  });

  it('otherMode alterne et createTheme choisit la bonne palette', () => {
    expect(otherMode('light')).toBe('dark');
    expect(otherMode('dark')).toBe('light');
    expect(createTheme('dark').colors).toBe(darkColors);
    expect(createTheme('light').colors).toBe(lightColors);
  });
});
