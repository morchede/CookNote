import { emptyDraft, newIngredientDraft, newStepDraft, validateDraft } from '@/utils/recipeDraft';

const validDraft = () => ({
  ...emptyDraft(),
  title: ' Crêpes ',
  durationMin: '30',
  servings: '4',
  ingredients: [{ ...newIngredientDraft(), name: 'Farine', quantity: '250', unit: 'g' }],
  steps: [{ ...newStepDraft(), text: 'Mélanger' }],
});

describe('formulaire de recette (Omit<Recipe, "id">)', () => {
  it('refuse un brouillon vide', () => {
    expect(validateDraft(emptyDraft()).input).toBeNull();
  });

  it('refuse un formulaire sans ingrédient ou sans étape, avec un message', () => {
    expect(validateDraft({ ...validDraft(), ingredients: [] }).errors.ingredients).toBe('Ajoutez au moins un ingrédient.');
    expect(validateDraft({ ...validDraft(), steps: [] }).errors.steps).toBe('Ajoutez au moins une étape.');
  });

  it('refuse une quantité à 0', () => {
    const draft = validDraft();
    const row = draft.ingredients[0];
    if (!row) throw new Error('brouillon invalide');
    const result = validateDraft({ ...draft, ingredients: [{ ...row, quantity: '0' }] });
    expect(result.input).toBeNull();
    expect(result.errors.ingredientRows[row.key]?.quantity).not.toBeNull();
  });

  it('produit un RecipeInput propre quand tout est valide', () => {
    const { input } = validateDraft(validDraft());
    expect(input).not.toBeNull();
    expect(input?.title).toBe('Crêpes');
    expect(input?.ingredients[0]).toEqual({ name: 'Farine', quantity: 250, unit: 'g' });
    expect(input).not.toHaveProperty('id');
  });
});
