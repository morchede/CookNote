import { scaleQuantity } from '@/utils/scaleQuantity';

describe('scaleQuantity', () => {
  it('double les quantités de 2 à 4 personnes', () => {
    expect(scaleQuantity(200, 2, 4)).toBe(400);
  });

  it('divise et arrondit à 2 décimales', () => {
    expect(scaleQuantity(1, 3, 2)).toBe(0.67);
  });

  it('se protège d’un nombre de personnes de base invalide', () => {
    expect(scaleQuantity(5, 0, 4)).toBe(5);
  });
});
