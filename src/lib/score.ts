/**
 * Score d'une série : un point par réponse juste, un demi-point si l'élève a
 * demandé un indice avant de répondre juste (décision 3 du plan d'évolution).
 *
 * En Découverte, le premier indice est affiché d'emblée : il ne compte pas comme
 * demandé. Seuls les indices obtenus en appuyant sur « Un indice » comptent.
 */
import type { Question } from './types';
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

export class ScoreSerie {
  score = 0;
  /** Notions des questions ratées (une entrée par erreur). */
  readonly erreurs: string[] = [];
  /** Notions des questions réussies après un indice. */
  readonly aides: string[] = [];

  /**
   * Enregistre la réponse à une question et renvoie les points gagnés.
   * `theme` : identifiant du thème de la série, utilisé si la question n'a pas de notion.
   */
  repondre(q: Question, juste: boolean, indicesDemandes: number, theme: string): number {
    const notion = q.notion ?? q.origine ?? theme;
    const p = points(juste, indicesDemandes);
    this.score += p;
    if (!juste) this.erreurs.push(notion);
    else if (p < POINT) this.aides.push(notion);
    return p;
  }
}
