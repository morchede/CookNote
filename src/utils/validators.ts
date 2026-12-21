/** Chaque validateur renvoie un message d'erreur, ou null si la valeur est valide. */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// --- Authentification ---------------------------------------------------------------------------

export function validateName(name: string): string | null {
  const value = name.trim();
  if (value.length === 0) return 'Le nom est obligatoire.';
  if (value.length < 2) return 'Le nom doit contenir au moins 2 caractères.';
  return null;
}

export function validateEmail(email: string): string | null {
  const value = email.trim();
  if (value.length === 0) return "L'email est obligatoire.";
  if (!EMAIL_REGEX.test(value)) return "Le format de l'email est invalide.";
  return null;
}

export function validatePassword(password: string): string | null {
  if (password.length === 0) return 'Le mot de passe est obligatoire.';
  if (password.length < 8) return 'Le mot de passe doit contenir au moins 8 caractères.';
  return null;
}

export function validateConfirm(password: string, confirm: string): string | null {
  if (confirm.length === 0) return 'Veuillez confirmer le mot de passe.';
  if (confirm !== password) return 'Les mots de passe ne correspondent pas.';
  return null;
}

// --- Recettes -----------------------------------------------------------------------------------

/** Convertit une saisie (virgule ou point) en nombre > 0, ou null si ce n'est pas le cas. */
export function parsePositiveNumber(text: string): number | null {
  const trimmed = text.trim().replace(',', '.');
  if (trimmed.length === 0) return null;
  const value = Number(trimmed);
  return Number.isFinite(value) && value > 0 ? value : null;
}

export function validateRecipeTitle(title: string): string | null {
  return title.trim().length === 0 ? 'Le titre est obligatoire.' : null;
}

export function validateDuration(text: string): string | null {
  const value = parsePositiveNumber(text);
  return value === null || !Number.isInteger(value) ? 'La durée doit être un nombre entier de minutes (> 0).' : null;
}

export function validateServings(text: string): string | null {
  const value = parsePositiveNumber(text);
  return value === null || !Number.isInteger(value) || value > 8
    ? 'Le nombre de personnes doit être un entier entre 1 et 8.'
    : null;
}

export function validateIngredientName(name: string): string | null {
  return name.trim().length === 0 ? "Nom de l'ingrédient obligatoire." : null;
}

export function validateQuantity(text: string): string | null {
  return parsePositiveNumber(text) === null ? 'La quantité doit être un nombre supérieur à 0.' : null;
}

export function validateStepText(text: string): string | null {
  return text.trim().length === 0 ? "Décrivez l'étape ou supprimez-la." : null;
}

export function validateIngredientCount(count: number): string | null {
  return count < 1 ? 'Ajoutez au moins un ingrédient.' : null;
}

export function validateStepCount(count: number): string | null {
  return count < 1 ? 'Ajoutez au moins une étape.' : null;
}
