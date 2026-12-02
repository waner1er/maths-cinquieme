/**
 * Chronomètre des automatismes (décision 2 : activable, désactivé par défaut).
 *
 * Le réglage ne vaut que pour la visite (décision 8 : rien n'est enregistré dans
 * le navigateur). Il vit dans la mémoire de la page : il survit aux changements
 * d'adresse (#…), pas à un rechargement.
 *
 * Le chronomètre ne compte que le temps de réponse : il tourne pendant qu'une
 * question est affichée et s'arrête pendant la lecture de la correction.
 */

/** Réglages de la visite en cours. */
export const reglages = { chronometre: false };

export class Chronometre {
  private cumul = 0;
  private depuis: number | null = null;

  /** `maintenant` : horloge en millisecondes (remplaçable dans les tests). */
  constructor(private readonly maintenant: () => number = () => performance.now()) {}

  /** Lance (ou relance) le décompte. Sans effet s'il tourne déjà. */
  demarrer(): void {
    if (this.depuis === null) this.depuis = this.maintenant();
  }

  /** Arrête le décompte en gardant le temps écoulé. */
  arreter(): void {
    if (this.depuis === null) return;
    this.cumul += this.maintenant() - this.depuis;
    this.depuis = null;
  }

  get enMarche(): boolean {
    return this.depuis !== null;
  }

  /** Temps compté, en millisecondes. */
  ecoule(): number {
    return this.cumul + (this.depuis === null ? 0 : this.maintenant() - this.depuis);
  }
}

/** Affichage pendant la série : « 0:07 », « 1:42 », « 12:05 ». */
export function formatCourt(ms: number): string {
  const s = Math.floor(Math.max(0, ms) / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** Affichage en fin de série : « 42 s », « 1 min 05 s », « 2 min ». */
export function formatLong(ms: number): string {
  const s = Math.round(Math.max(0, ms) / 1000);
  const min = Math.floor(s / 60), sec = s % 60;
  if (!min) return `${sec} s`;
  return sec ? `${min} min ${String(sec).padStart(2, '0')} s` : `${min} min`;
}

/** Temps moyen par question, arrondi au dixième de seconde : « 4,2 s ». */
export function parQuestion(ms: number, questions: number): string {
  if (!(questions > 0)) return '0 s';
  const s = Math.round(Math.max(0, ms) / questions / 100) / 10;
  return `${String(s).replace('.', ',')} s`;
}
