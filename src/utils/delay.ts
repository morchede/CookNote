export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Délai aléatoire entre min et max millisecondes (inclus). */
export function randomDelay(min = 300, max = 800): Promise<void> {
  return delay(min + Math.floor(Math.random() * (max - min + 1)));
}
