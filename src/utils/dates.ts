const MONTHS = [
  'janvier', 'février', 'mars', 'avril', 'mai', 'juin',
  'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre',
] as const;

const pad = (value: number): string => String(value).padStart(2, '0');

/** Date du jour (heure locale) au format ISO « AAAA-MM-JJ ». */
export function todayIso(now: Date = new Date()): string {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** « 2026-12-25 » → « 25 décembre 2026 ». Écrit à la main : pas de dépendance à Intl ni au fuseau horaire. */
export function formatDateFr(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return iso;
  const [, year, month, day] = match;
  const monthName = MONTHS[Number(month) - 1];
  return monthName ? `${Number(day)} ${monthName} ${year}` : iso;
}

/** « 2026-12-25 » → « 25/12/2026 » (valeur affichée dans le champ de saisie). */
export function isoToInput(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return match ? `${match[3]}/${match[2]}/${match[1]}` : iso;
}

/** « 25/12/2026 » → « 2026-12-25 », ou null si le format est faux ou si la date n'existe pas (31/02). */
export function parseDateInput(text: string): string | null {
  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(text.trim());
  if (!match) return null;
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const date = new Date(year, month - 1, day);
  const exists = date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
  return exists ? `${year}-${pad(month)}-${pad(day)}` : null;
}
