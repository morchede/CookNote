import { parseRecipeQr } from '@/utils/parseRecipeQr';

describe('parseRecipeQr', () => {
  it('extrait l’identifiant d’un QR code CookNote', () => {
    expect(parseRecipeQr('cooknote://recipe/r-001')).toBe('r-001');
    expect(parseRecipeQr('cooknote://recipe/u-1797880992936')).toBe('u-1797880992936');
  });

  it('tolère les espaces autour, une barre finale et la casse du préfixe', () => {
    expect(parseRecipeQr('  cooknote://recipe/r-020 \n')).toBe('r-020');
    expect(parseRecipeQr('cooknote://recipe/r-020/')).toBe('r-020');
    expect(parseRecipeQr('COOKNOTE://RECIPE/r-020')).toBe('r-020');
  });

  it('refuse tout autre format', () => {
    for (const bad of [
      '',
      'r-001',
      'https://example.com/recipe/r-001',
      'cooknote://recipe/',
      'cooknote://recipe/r-001/etapes',
      'cooknote://journal/r-001',
      'cooknote://recipe/r 001',
      'cooknote:/recipe/r-001',
    ]) {
      expect(parseRecipeQr(bad)).toBeNull();
    }
  });
});
