import { useEffect, useState } from 'react';

/**
 * Renvoie `value` seulement après `delayMs` sans changement.
 * Chaque nouvelle valeur annule le minuteur précédent (clearTimeout dans le nettoyage de l'effet) :
 * seule la dernière saisie est retenue.
 */
export function useDebounce<T>(value: T, delayMs = 400): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
