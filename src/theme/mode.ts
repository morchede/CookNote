export type ThemeMode = 'light' | 'dark';

/** Valeur lue dans MMKV → mode valide, ou null si absente ou corrompue. */
export function parseMode(value: string | null): ThemeMode | null {
  return value === 'light' || value === 'dark' ? value : null;
}

/** Mode choisi par l'utilisateur s'il existe, sinon le thème du système, sinon clair. */
export function resolveInitialMode(stored: string | null, system: string | null | undefined): ThemeMode {
  return parseMode(stored) ?? (system === 'dark' ? 'dark' : 'light');
}

export function otherMode(mode: ThemeMode): ThemeMode {
  return mode === 'light' ? 'dark' : 'light';
}
