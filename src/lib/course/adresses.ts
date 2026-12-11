/** Adresses et noms de la Course aux nombres : ce qu'il faut au reste du site, sans les sujets. */
export const COURSE = 'course-aux-nombres';
export const SURPRISE = 'surprise';

/** Séries enregistrées : la vraie course (elle fait les records), ou l'entraînement libre. */
export const themeCourse = (id: string, libre = false): string => `can-${id}${libre ? '-libre' : ''}`;

/** « 2026-mai » → « mai 2026 ». */
export function nomEpreuve(id: string): string {
  if (id === SURPRISE) return 'épreuve surprise';
  const [annee, mois] = id.split('-');
  return mois ? `${mois} ${annee}` : annee;
}

/** Le nom d'une série enregistrée : « Course aux nombres, mai 2026 ». */
export function nomSerieCourse(theme: string): string {
  const id = theme.replace(/^can-/, '').replace(/-libre$/, '');
  return `Course aux nombres, ${nomEpreuve(id)}${theme.endsWith('-libre') ? ' (entraînement)' : ''}`;
}

interface SerieFinie { theme: string | null; points: number }
/** Le meilleur score à une épreuve (null : jamais courue). */
export function record(series: readonly SerieFinie[], id: string): number | null {
  const scores = series.filter((s) => s.theme === themeCourse(id)).map((s) => s.points);
  return scores.length ? Math.max(...scores) : null;
}
