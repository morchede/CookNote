import { delay } from './delay';

/**
 * Exécute fn jusqu'à `attempts` fois. Relance la dernière erreur si tout échoue.
 * Une erreur pour laquelle shouldRetry renvoie false est relancée tout de suite
 * (inutile de réessayer une recette introuvable).
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  attempts = 3,
  options: { waitMs?: number; shouldRetry?: (error: unknown) => boolean } = {},
): Promise<T> {
  const { waitMs = 200, shouldRetry = () => true } = options;
  let lastError: unknown;
  for (let i = 1; i <= attempts; i += 1) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (i === attempts || !shouldRetry(error)) break;
      await delay(waitMs);
    }
  }
  throw lastError;
}
