import { formatQuantity, scaleQuantity } from '@/utils/scaleQuantity';

describe('scaleQuantity', () => {
  it('double les quantités de 2 à 4 personnes', () => {
    expect(scaleQuantity(200, 2, 4)).toBe(400);
  });

  it('divise et arrondit à 2 décimales', () => {
    expect(scaleQuantity(1, 3, 2)).toBe(0.67);
    expect(scaleQuantity(1, 3, 1)).toBe(0.33);
  });

  it('se protège d’un nombre de personnes de base invalide', () => {
    expect(scaleQuantity(5, 0, 4)).toBe(5);
    expect(scaleQuantity(5, -2, 4)).toBe(5);
    expect(scaleQuantity(5, Number.NaN, 4)).toBe(5);
  });
});

describe('formatQuantity', () => {
  it('affiche les entiers sans décimale', () => {
    expect(formatQuantity(2)).toBe('2');
    expect(formatQuantity(400)).toBe('400');
  });

  it('affiche les décimales à la française, sans zéros inutiles', () => {
    expect(formatQuantity(0.5)).toBe('0,5');
    expect(formatQuantity(0.67)).toBe('0,67');
    expect(formatQuantity(1.5)).toBe('1,5');
    expect(formatQuantity(2.499)).toBe('2,5');
  });

  it('ne plante pas sur une valeur invalide', () => {
    expect(formatQuantity(Number.NaN)).toBe('0');
  });
});
