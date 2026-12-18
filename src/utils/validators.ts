/** Chaque validateur renvoie un message d'erreur, ou null si la valeur est valide. */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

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
