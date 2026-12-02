/**
 * Fiches de cours : une par notion (src/lib/cours/<chapitre>.ts).
 * Chaque question porte l'identifiant de sa notion (champ `notion`), qui renvoie
 * à sa fiche. Les tests vérifient que chaque notion utilisée a sa fiche.
 */
import type { Fiche } from './fiche';
import type { Piege, Question } from '../types';
import { cle } from '../serie';
import { FICHES_OPERATIONS } from './operations';
import { FICHES_RELATIFS } from './relatifs';
import { FICHES_FRACTIONS } from './fractions';
import { FICHES_PUISSANCES } from './puissances';
import { FICHES_LITTERAL } from './litteral';
import { FICHES_AUTOMATISMES } from './automatismes';
import { FICHES_DONNEES } from './donnees';

export type { Fiche } from './fiche';

export const FICHES: Fiche[] = [...FICHES_OPERATIONS, ...FICHES_RELATIFS, ...FICHES_FRACTIONS, ...FICHES_PUISSANCES, ...FICHES_LITTERAL, ...FICHES_AUTOMATISMES, ...FICHES_DONNEES];

const PAR_ID = new Map(FICHES.map((f) => [f.id, f]));

export function fiche(id: string): Fiche | undefined {
  return PAR_ID.get(id);
}

/**
 * Exemple résolu de la fiche, différent des questions données (la question en
 * cours, ou les questions ratées de la série pour le bilan).
 */
export function exempleFiche(f: Fiche, eviter?: Question | readonly Question[]): Question {
  const cles = new Set((eviter === undefined ? [] : Array.isArray(eviter) ? eviter : [eviter as Question]).map(cle));
  let ex = f.exemple();
  for (let essai = 0; cles.has(cle(ex)) && essai < 20; essai++) ex = f.exemple();
  return ex;
}

/**
 * Notions à revoir après une série, de la plus ratée à la moins ratée
 * (au plus `max`), d'après la liste des notions des erreurs.
 */
export function notionsARevoir(erreurs: readonly string[], max = 3): string[] {
  const compte = new Map<string, number>();
  for (const n of erreurs) if (PAR_ID.has(n)) compte.set(n, (compte.get(n) ?? 0) + 1);
  return [...compte.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, max)
    .map(([n]) => n);
}

/** Une erreur de la série, telle que le bilan la reçoit. */
export interface ErreurBilan {
  notion: string;
  question?: Question;
  piege?: Piege;
}

/** Une notion du bilan de fin de série. */
export interface PointBilan {
  fiche: Fiche;
  /** Nombre d'erreurs de la série sur cette notion. */
  erreurs: number;
  /** Piège le plus souvent reconnu sur cette notion (le premier rencontré en cas d'égalité). */
  piege?: Piege;
  /** Questions ratées de cette notion (l'exemple du bilan doit en être différent). */
  questions: Question[];
}

/**
 * Bilan de cours en fin de série : les notions ratées, de la plus ratée à la
 * moins ratée (au plus `max`), chacune avec le piège reconnu s'il y en a un.
 */
export function bilanSerie(erreurs: readonly ErreurBilan[], max = 3): PointBilan[] {
  return notionsARevoir(erreurs.map((e) => e.notion), max).map((id) => {
    const siennes = erreurs.filter((e) => e.notion === id);
    const comptes = new Map<string, { n: number; piege: Piege }>();
    for (const e of siennes) {
      if (!e.piege) continue;
      const c = comptes.get(e.piege.id);
      if (c) c.n++;
      else comptes.set(e.piege.id, { n: 1, piege: e.piege });
    }
    let piege: Piege | undefined;
    let meilleur = 0;
    for (const c of comptes.values()) if (c.n > meilleur) [meilleur, piege] = [c.n, c.piege];
    const questions = siennes.map((e) => e.question).filter((q): q is Question => q !== undefined);
    return { fiche: fiche(id)!, erreurs: siennes.length, questions, ...(piege ? { piege } : {}) };
  });
}
