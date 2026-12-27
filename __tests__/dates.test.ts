import { formatDateFr, isoToInput, parseDateInput, todayIso } from '@/utils/dates';

describe('dates', () => {
  it('formate en français sans dépendre du fuseau horaire', () => {
    expect(formatDateFr('2026-12-25')).toBe('25 décembre 2026');
    expect(formatDateFr('2026-01-05')).toBe('5 janvier 2026');
    expect(formatDateFr('pas une date')).toBe('pas une date');
  });

  it('convertit entre la saisie JJ/MM/AAAA et le format ISO', () => {
    expect(parseDateInput('25/12/2026')).toBe('2026-12-25');
    expect(parseDateInput('5/1/2026')).toBe('2026-01-05');
    expect(isoToInput('2026-12-25')).toBe('25/12/2026');
  });

  it('refuse les formats faux et les dates qui n’existent pas', () => {
    expect(parseDateInput('')).toBeNull();
    expect(parseDateInput('2026-12-25')).toBeNull();
    expect(parseDateInput('31/02/2026')).toBeNull();
    expect(parseDateInput('00/10/2026')).toBeNull();
    expect(parseDateInput('15/13/2026')).toBeNull();
    expect(parseDateInput('abc')).toBeNull();
  });

  it('accepte le 29 février d’une année bissextile seulement', () => {
    expect(parseDateInput('29/02/2024')).toBe('2024-02-29');
    expect(parseDateInput('29/02/2026')).toBeNull();
  });

  it('todayIso donne la date locale', () => {
    expect(todayIso(new Date(2026, 11, 26, 23, 59))).toBe('2026-12-26');
    expect(todayIso(new Date(2026, 0, 2, 0, 0))).toBe('2026-01-02');
  });
});
