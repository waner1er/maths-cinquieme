/**
 * Fiches de cours : une par notion (src/lib/cours/<chapitre>.ts).
 * Chaque question porte l'identifiant de sa notion (champ `notion`), qui renvoie
 * à sa fiche. Les tests vérifient que chaque notion utilisée a sa fiche.
 */
import type { Fiche } from './fiche';
import type { Question } from '../types';
import { cle } from '../serie';
import { FICHES_OPERATIONS } from './operations';
import { FICHES_RELATIFS } from './relatifs';
import { FICHES_FRACTIONS } from './fractions';
import { FICHES_PUISSANCES } from './puissances';
import { FICHES_LITTERAL } from './litteral';

export type { Fiche } from './fiche';

export const FICHES: Fiche[] = [...FICHES_OPERATIONS, ...FICHES_RELATIFS, ...FICHES_FRACTIONS, ...FICHES_PUISSANCES, ...FICHES_LITTERAL];

const PAR_ID = new Map(FICHES.map((f) => [f.id, f]));

export function fiche(id: string): Fiche | undefined {
  return PAR_ID.get(id);
}

/** Exemple résolu de la fiche, différent de la question en cours si on la donne. */
export function exempleFiche(f: Fiche, eviter?: Question): Question {
  let ex = f.exemple();
  for (let essai = 0; eviter && cle(ex) === cle(eviter) && essai < 20; essai++) ex = f.exemple();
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
