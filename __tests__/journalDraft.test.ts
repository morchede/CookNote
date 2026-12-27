import { type JournalDraft, validateComment, validateEntryDate, validateEntryRecipe, validateJournalDraft, validateRating } from '@/utils/journalDraft';

const NOW = new Date(2026, 11, 26, 12, 0);
const valid = (): JournalDraft => ({
  recipeId: 'r-001',
  recipeTitle: 'Pâtes au thon',
  date: '25/12/2026',
  rating: 4,
  comment: '  Très bon  ',
  photo: '',
});

describe('validation d’une entrée du carnet', () => {
  it('la recette est obligatoire', () => {
    expect(validateEntryRecipe(null)).not.toBeNull();
    expect(validateEntryRecipe('')).not.toBeNull();
    expect(validateEntryRecipe('r-001')).toBeNull();
  });

  it('la note doit être un entier de 1 à 5 : 0 et 6 sont refusés', () => {
    for (const bad of [0, 6, -1, 3.5, Number.NaN]) expect(validateRating(bad)).not.toBeNull();
    for (const good of [1, 2, 3, 4, 5]) expect(validateRating(good)).toBeNull();
  });

  it('la date doit exister et ne pas être dans le futur', () => {
    expect(validateEntryDate('26/12/2026', NOW)).toBeNull(); // aujourd'hui
    expect(validateEntryDate('27/12/2026', NOW)).toMatch(/futur/);
    expect(validateEntryDate('31/02/2026', NOW)).toMatch(/invalide/);
    expect(validateEntryDate('hier', NOW)).toMatch(/invalide/);
  });

  it('le commentaire est limité à 500 caractères', () => {
    expect(validateComment('a'.repeat(500))).toBeNull();
    expect(validateComment('a'.repeat(501))).not.toBeNull();
  });

  it('un brouillon valide produit une entrée (date ISO, commentaire nettoyé, sans photo)', () => {
    const { input, errors } = validateJournalDraft(valid(), NOW);
    expect(Object.values(errors).every((e) => e === null)).toBe(true);
    expect(input).toEqual({ recipeId: 'r-001', recipeTitle: 'Pâtes au thon', date: '2026-12-25', rating: 4, comment: 'Très bon' });
    expect(input).not.toHaveProperty('photo');
    expect(input).not.toHaveProperty('id');
  });

  it('inclut la photo seulement si elle est renseignée', () => {
    const { input } = validateJournalDraft({ ...valid(), photo: 'file:///cache/x.jpg' }, NOW);
    expect(input?.photo).toBe('file:///cache/x.jpg');
  });

  it('refuse un brouillon sans recette ni note, avec les messages correspondants', () => {
    const result = validateJournalDraft({ ...valid(), recipeId: null, rating: 0 }, NOW);
    expect(result.input).toBeNull();
    expect(result.errors.recipe).not.toBeNull();
    expect(result.errors.rating).not.toBeNull();
    expect(result.errors.date).toBeNull();
  });
});
