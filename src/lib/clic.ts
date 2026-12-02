/**
 * Réponses au clic (phase 5) : placer un point sur un nœud d'une grille, ou
 * cocher des cases d'un quadrillage. L'affichage est dans app.ts ; ici, la
 * logique : du clic au nœud ou à la case, codage des réponses en texte (passé à
 * `verifier`), vérification des coordonnées et des cases.
 */
import type { Clic, Verdict } from './types';
import { nb } from './format';

export type Noeud = [number, number];

const borne = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Nœud de la grille le plus proche d'un point du viewBox (vérifié à la case près). */
export function noeudProche(c: Clic, x: number, y: number): Noeud {
  return [borne(Math.round((x - c.ox) / c.u), c.xmin, c.xmax), borne(Math.round((c.oy - y) / c.u), c.ymin, c.ymax)];
}

/** Case sous un point du viewBox (identifiée par son coin en bas à gauche), ou null hors de la grille. */
export function caseSous(c: Clic, x: number, y: number): Noeud | null {
  const i = Math.floor((x - c.ox) / c.u), j = Math.floor((c.oy - y) / c.u);
  return i < c.xmin || i > c.xmax || j < c.ymin || j > c.ymax ? null : [i, j];
}

/** Position du nœud (i ; j) dans le viewBox. */
export const position = (c: Clic, i: number, j: number): [number, number] => [c.ox + i * c.u, c.oy - j * c.u];

const ordre = (a: Noeud, b: Noeud) => a[0] - b[0] || a[1] - b[1];

// ---------- Cases ----------

/** Codage d'un ensemble de cases : « 2:3 4:-1 » (trié, sans doublon). */
export function texteCases(cases: readonly Noeud[]): string {
  const vues = new Set<string>();
  return [...cases]
    .sort(ordre)
    .map(([i, j]) => `${i}:${j}`)
    .filter((k) => !vues.has(k) && vues.add(k))
    .join(' ');
}

/** Cases lues dans un codage, ou null s'il est illisible. */
export function lireCases(s: string): Noeud[] | null {
  const t = s.trim();
  if (!/^-?\d+:-?\d+( -?\d+:-?\d+)*$/.test(t)) return null;
  return t.split(' ').map((p) => p.split(':').map(Number) as Noeud);
}

export const canoniqueCases = (s: string): string | null => {
  const c = lireCases(s);
  return c ? texteCases(c) : null;
};

/** Les cases cochées doivent être exactement celles de la solution. */
export function verifCases(solution: readonly Noeud[]) {
  const attendu = texteCases(solution);
  return (saisie: string): Verdict => {
    const c = lireCases(saisie);
    if (!c) return { statut: 'invalide', message: 'Coche des cases sur la figure.' };
    return { statut: texteCases(c) === attendu ? 'juste' : 'faux' };
  };
}

// ---------- Coordonnées ----------

/** « (2 ; −1) » */
export const texteCoord = (x: number, y: number) => `(${nb(x)} ; ${nb(y)})`;

const nombre = (s: string): number | null => {
  const t = s.trim().replace(/[−–]/g, '-').replace(',', '.');
  return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : null;
};

/** Coordonnées lues dans « (2 ; −1) », « 2;-1 »… ; null si illisible. */
export function lireCoordonnees(s: string): Noeud | null {
  const m = s.trim().match(/^\(?([^;()]+);([^;()]+)\)?$/);
  if (!m) return null;
  const x = nombre(m[1]), y = nombre(m[2]);
  return x === null || y === null ? null : [x, y];
}

export const canoniqueCoord = (s: string): string | null => {
  const p = lireCoordonnees(s);
  return p ? `${p[0]};${p[1]}` : null;
};

/** Réponse « (x ; y) » : abscisse puis ordonnée, séparées par un point-virgule. */
export function verifCoordonnees(x: number, y: number) {
  return (saisie: string): Verdict => {
    const p = lireCoordonnees(saisie);
    if (p) return { statut: p[0] === x && p[1] === y ? 'juste' : 'faux' };
    if (/^\(?\s*[−-]?\d+\s*,\s*[−-]?\d+\s*\)?$/.test(saisie.trim()) && saisie.includes('('))
      return { statut: 'presque', message: 'Sépare l’abscisse et l’ordonnée par un point-virgule, par exemple (2 ; 5).' };
    if (nombre(saisie) !== null) return { statut: 'invalide', message: 'Donne les deux coordonnées : l’abscisse, puis l’ordonnée, par exemple (2 ; 5).' };
    return { statut: 'invalide', message: 'Écris les coordonnées ainsi : (abscisse ; ordonnée), par exemple (2 ; −1).' };
  };
}
