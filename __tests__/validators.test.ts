import {
  parsePositiveNumber,
  validateConfirm,
  validateDuration,
  validateEmail,
  validateName,
  validatePassword,
  validateQuantity,
  validateServings,
} from '@/utils/validators';

describe('validators d’authentification', () => {
  it('refuse un nom vide ou trop court', () => {
    expect(validateName('')).not.toBeNull();
    expect(validateName(' a ')).not.toBeNull();
    expect(validateName('Morched')).toBeNull();
  });

  it('valide le format de l’email', () => {
    expect(validateEmail('')).not.toBeNull();
    expect(validateEmail('pas-un-email')).not.toBeNull();
    expect(validateEmail('a@b.com')).toBeNull();
  });

  it('exige 8 caractères minimum pour le mot de passe', () => {
    expect(validatePassword('1234567')).not.toBeNull();
    expect(validatePassword('12345678')).toBeNull();
  });

  it('vérifie la confirmation', () => {
    expect(validateConfirm('motdepasse1', 'autre')).not.toBeNull();
    expect(validateConfirm('motdepasse1', 'motdepasse1')).toBeNull();
  });
});

describe('validators de recette', () => {
  it('accepte la virgule décimale et refuse 0, négatif et texte', () => {
    expect(parsePositiveNumber('1,5')).toBe(1.5);
    expect(parsePositiveNumber('0')).toBeNull();
    expect(parsePositiveNumber('-2')).toBeNull();
    expect(parsePositiveNumber('abc')).toBeNull();
    expect(parsePositiveNumber('')).toBeNull();
    expect(validateQuantity('0')).not.toBeNull();
    expect(validateQuantity('250')).toBeNull();
  });

  it('limite le nombre de personnes à 1..8 et la durée à un entier', () => {
    expect(validateServings('0')).not.toBeNull();
    expect(validateServings('9')).not.toBeNull();
    expect(validateServings('4')).toBeNull();
    expect(validateDuration('12.5')).not.toBeNull();
    expect(validateDuration('30')).toBeNull();
  });
});
