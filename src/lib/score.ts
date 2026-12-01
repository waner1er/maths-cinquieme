/**
 * Score d'une série : un point par réponse juste, un demi-point si l'élève a
 * demandé un indice avant de répondre juste (décision 3 du plan d'évolution).
 *
 * En Découverte, le premier indice est affiché d'emblée : il ne compte pas comme
 * demandé. Seuls les indices obtenus en appuyant sur « Un indice » comptent.
 */
import type { Piege, Question } from './types';
import type { Resultat } from './revisions';
import { nb } from './format';

export const POINT = 1;
export const DEMI_POINT = 0.5;

/** Points rapportés par une réponse. */
export function points(juste: boolean, indicesDemandes: number): number {
  if (!juste) return 0;
  return indicesDemandes > 0 ? DEMI_POINT : POINT;
}

/** « 7 », « 7,5 ». */
export const ecrireScore = (s: number) => nb(s);

/** Une erreur de la série : sa notion, la question, et le piège reconnu éventuel. */
export interface ErreurSerie {
  notion: string;
  question: Question;
  piege?: Piege;
}

export class ScoreSerie {
  score = 0;
  /** Notions des questions ratées (une entrée par erreur). */
  readonly erreurs: string[] = [];
  /** Notions des questions réussies après un indice. */
  readonly aides: string[] = [];
  /** Piège reconnu pour chaque erreur (même ordre que `erreurs`), null si aucun. */
  readonly pieges: (string | null)[] = [];
  /** Détail des erreurs, pour le bilan de fin de série. */
  readonly detail: ErreurSerie[] = [];
  /** Toutes les réponses (justes comprises), pour la liste « Mes erreurs ». */
  readonly resultats: Resultat[] = [];

  /**
   * Enregistre la réponse à une question et renvoie les points gagnés.
   * `theme` : identifiant du thème de la série, utilisé si la question n'a pas de notion.
   * `piege` : erreur typique reconnue dans la réponse fausse, s'il y en a une.
   * `niveau` : palier de la question (pour « Mes erreurs »).
   */
  repondre(q: Question, juste: boolean, indicesDemandes: number, theme: string, piege?: Piege, niveau = ''): number {
    const notion = q.notion ?? q.origine ?? theme;
    const p = points(juste, indicesDemandes);
    this.score += p;
    this.resultats.push({ notion, niveau, juste, ...(juste && p < POINT ? { aide: true } : {}), ...(piege ? { piege: piege.id } : {}) });
    if (!juste) {
      this.erreurs.push(notion);
      this.pieges.push(piege?.id ?? null);
      this.detail.push({ notion, question: q, ...(piege ? { piege } : {}) });
    } else if (p < POINT) this.aides.push(notion);
    return p;
  }
}
