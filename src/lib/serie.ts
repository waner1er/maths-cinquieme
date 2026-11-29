import type { Generateur, Niveau, Question } from './types';

export const TAILLE_SERIE = 10;

/** Identifiant d'une question pour repérer les doublons. */
export function cle(q: Question): string {
  return [q.enonce, q.expression ?? '', q.figure ?? ''].join('|');
}

/** Tire `taille` questions distinctes. */
export function creerSerie(g: Generateur, niveau: Niveau, taille = TAILLE_SERIE): Question[] {
  const vues = new Set<string>();
  const serie: Question[] = [];
  for (let essai = 0; serie.length < taille && essai < taille * 50; essai++) {
    const q = g.generate(niveau);
    const k = cle(q);
    if (vues.has(k)) continue;
    vues.add(k);
    serie.push(q);
  }
  return serie;
}
