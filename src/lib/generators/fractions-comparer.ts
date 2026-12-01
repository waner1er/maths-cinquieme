/** Comparer des fractions : même dénominateur, dénominateur multiple, quelconques, à 1. */
import type { Question } from '../types';
import { paliers, familles } from '../paliers';
import { entier, parmi, pile, questionChoix, melanger } from '../outils';
import * as Q from '../rationnel';
import { F, fr, pgcd, ppcm } from '../fractions';
import { piege } from '../pieges';
import type { Piege } from '../types';

export const SIGNES = ['<', '=', '>'];
const ENONCE = 'Quel signe faut-il mettre à la place de « ? » ?';
const signe = (c: number) => (c < 0 ? '<' : c > 0 ? '>' : '=');
const mot = (s: string) => (s === '<' ? 'inférieur à' : s === '>' ? 'supérieur à' : 'égal à');

/** Pose la question « a/b ? c/d » ; `pourquoi` explique la comparaison. */
function question(a: number, b: number, c: number, d: number, pourquoi: string[], notion: string, indices: string[], pieges: Piege[] = []): Question {
  const s = signe(Q.compare(F(a, b), F(c, d)));
  const droite = d === 1 ? String(c) : fr(c, d);
  return questionChoix(ENONCE, `${fr(a, b)}  ?  ${droite}`, SIGNES, s, [...pourquoi, `Donc ${fr(a, b)} ${s} ${droite}.`], { notion, indices, pieges });
}

/** Piège : comparer les numérateurs sans mettre au même dénominateur. */
const numerateurs = (a: number, b: number, c: number, d: number): Piege[] =>
  b === d ? [] : [piege('comparer-numerateurs', signe(a - c), `Tu as comparé les numérateurs ${a} et ${c} alors que les dénominateurs sont différents : écris d’abord ${fr(a, b)} et ${fr(c, d)} avec le même dénominateur.`)];

/** Même dénominateur : on compare les numérateurs. */
export function memeDenominateur(d: number): Question {
  const a = entier(1, 2 * d), c = parmi([...Array(2 * d).keys()].map((i) => i + 1).filter((x) => x !== a));
  return question(a, d, c, d, [`Les deux fractions ont le même dénominateur ${d} : on compare les numérateurs.`, `${a} ${signe(a - c)} ${c}`], 'fractions-comparer-meme-den', [
    'Même dénominateur : on compare les numérateurs.',
  ]);
}

/** Comparer à 1. */
export function aUn(d: number): Question {
  const a = parmi([...Array(2 * d - 1).keys()].map((i) => i + 1));
  const s = signe(a - d);
  return question(a, d, 1, 1, [`1 = ${fr(d, d)}. On compare ${fr(a, d)} et ${fr(d, d)} : on compare ${a} et ${d}.`, a === d ? `Le numérateur est égal au dénominateur.` : `Le numérateur ${a} est ${mot(s)} ${d}.`], 'fractions-comparer-meme-den', [
    `Écris 1 avec le dénominateur ${d} : 1 = ${fr(d, d)}.`,
    `Compare ensuite les numérateurs ${a} et ${d}.`,
  ]);
}

/** Un dénominateur est multiple de l'autre. */
export function denominateurMultiple(d: number, k: number): Question {
  const D = d * k;
  const a = parmi([...Array(d - 1).keys()].map((i) => i + 1).filter((x) => pgcd(x, d) === 1));
  const c = parmi([a * k - 1, a * k + 1, a * k, a * k + 2, a * k - 2].filter((x) => x > 0));
  const [g, dr] = pile() ? [[a, d], [c, D]] : [[c, D], [a, d]];
  return question(g[0], g[1], dr[0], dr[1], [`${D} = ${d} × ${k} : on écrit ${fr(a, d)} avec le dénominateur ${D}.`, `${fr(a, d)} = ${fr(a * k, D)}`, `On compare ${fr(a * k, D)} et ${fr(c, D)} : ${a * k} ${signe(a * k - c)} ${c}.`], 'fractions-comparer', [
    'Écris les deux fractions avec le même dénominateur, puis compare les numérateurs.',
    `${D} = ${d} × ${k} : écris ${fr(a, d)} avec le dénominateur ${D}.`,
  ], numerateurs(g[0], g[1], dr[0], dr[1]));
}

/** Même numérateur : la plus grande est celle qui a le plus petit dénominateur. */
export function memeNumerateur(n: number): Question {
  const b = entier(n + 1, n + 8);
  let d = entier(n + 1, n + 8);
  if (d === b) d = b + 1;
  return question(n, b, n, d, [`Les deux fractions ont le même numérateur ${n}.`, `Partager en ${Math.max(b, d)} parts donne des parts plus petites qu’en ${Math.min(b, d)} parts : avec le même nombre de parts, ${fr(n, Math.max(b, d))} est la plus petite.`], 'fractions-comparer-meme-num', [
    'Même numérateur : on prend le même nombre de parts. Lesquelles sont les plus grandes ?',
    `Une part sur ${Math.min(b, d)} est plus grande qu’une part sur ${Math.max(b, d)}.`,
  ], [piege('plus-grand-denominateur', signe(b - d), `Tu as comparé les dénominateurs comme des nombres entiers : partager en ${Math.max(b, d)} parts donne des parts plus petites qu’en ${Math.min(b, d)} parts.`)]);
}

/** Dénominateurs quelconques : on réduit au même dénominateur (le plus petit multiple commun). */
export function quelconques(b: number, d: number): Question {
  const m = ppcm(b, d);
  const a = parmi([...Array(2 * b - 1).keys()].map((i) => i + 1).filter((x) => pgcd(x, b) === 1 && x !== b));
  const cible = (a * m) / b; // numérateur de a/b sur le dénominateur m
  const proches = [...Array(2 * d).keys()].map((i) => i + 1).filter((x) => x * (m / d) !== cible);
  proches.sort((x, y) => Math.abs(x * (m / d) - cible) - Math.abs(y * (m / d) - cible));
  const c = parmi(proches.slice(0, 3));
  return deuxFractions([a, b], [c, d]);
}

/** Égalité cachée : deux écritures d'une même fraction, aucun dénominateur multiple de l'autre (4/6 et 6/9). */
function egaliteCachee(): Question {
  const q = entier(2, 5);
  const p = parmi([...Array(q - 1).keys()].map((i) => i + 1).filter((x) => pgcd(x, q) === 1));
  const [k1, k2] = parmi([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [4, 6]] as [number, number][]);
  return deuxFractions([p * k1, q * k1], [p * k2, q * k2]);
}

function deuxFractions(f1: [number, number], f2: [number, number]): Question {
  const [g, dr] = pile() ? [f1, f2] : [f2, f1];
  const m = ppcm(g[1], dr[1]);
  const k1 = m / g[1], k2 = m / dr[1];
  return question(g[0], g[1], dr[0], dr[1], [
    `On écrit les deux fractions avec le même dénominateur ${m}, multiple de ${g[1]} et de ${dr[1]}.`,
    `${fr(g[0], g[1])} = ${fr(g[0] * k1, m)} et ${fr(dr[0], dr[1])} = ${fr(dr[0] * k2, m)}`,
    `On compare les numérateurs : ${g[0] * k1} ${signe(g[0] * k1 - dr[0] * k2)} ${dr[0] * k2}.`,
  ], 'fractions-comparer', [
    'Écris les deux fractions avec le même dénominateur, puis compare les numérateurs.',
    `Prends ${m} comme dénominateur commun : c’est un multiple de ${g[1]} et de ${dr[1]}.`,
  ], numerateurs(g[0], g[1], dr[0], dr[1]));
}

/** La plus grande de trois fractions. */
function plusGrande(dens: number[]): Question {
  const m = dens.reduce(ppcm);
  const fr3: [number, number][] = [];
  const valeurs = new Set<number>();
  while (fr3.length < 3) {
    const d = dens[fr3.length];
    const n = entier(1, d - 1);
    const v = (n * m) / d;
    if (pgcd(n, d) !== 1 || valeurs.has(v)) continue;
    valeurs.add(v);
    fr3.push([n, d]);
  }
  const textes = fr3.map(([n, d]) => fr(n, d));
  const max = fr3.reduce((best, f) => (Q.compare(F(f[0], f[1]), F(best[0], best[1])) > 0 ? f : best));
  const plusGrandNum = fr3.reduce((best, f) => (f[0] > best[0] ? f : best));
  const unique = fr3.filter((f) => f[0] === plusGrandNum[0]).length === 1;
  return questionChoix('Quelle est la plus grande de ces trois fractions ?', textes.join(' ; '), melanger(textes), fr(max[0], max[1]), [
    `On les écrit toutes avec le dénominateur ${m}.`,
    fr3.map(([n, d]) => `${fr(n, d)} = ${fr((n * m) / d, m)}`).join(' ; '),
    `Le plus grand numérateur est ${(max[0] * m) / max[1]} : la plus grande est ${fr(max[0], max[1])}.`,
  ], { notion: 'fractions-comparer', indices: ['Écris les trois fractions avec le même dénominateur.', `Prends ${m} comme dénominateur commun.`], pieges: unique ? [piege('comparer-numerateurs', fr(plusGrandNum[0], plusGrandNum[1]), `Tu as choisi la fraction qui a le plus grand numérateur : il faut d’abord écrire les trois fractions avec le même dénominateur ${m}.`)] : [] });
}

const decouverte = familles(
  () => memeDenominateur(entier(3, 9)),
  () => aUn(entier(2, 9)),
);

function vert(): Question {
  switch (entier(1, 3)) {
    case 1:
      return memeDenominateur(entier(3, 15));
    case 2:
      return aUn(entier(3, 12));
    default:
      return denominateurMultiple(entier(2, 5), 2);
  }
}

function orange(): Question {
  switch (entier(1, 3)) {
    case 1:
      return denominateurMultiple(entier(2, 6), entier(2, 4));
    case 2:
      return memeNumerateur(entier(1, 7));
    default:
      return quelconques(...parmi([[2, 3], [3, 4], [4, 6], [2, 5]] as [number, number][]));
  }
}

function rouge(): Question {
  switch (entier(1, 3)) {
    case 1:
      return entier(1, 4) === 1 ? egaliteCachee() : quelconques(...parmi([[3, 4], [4, 5], [3, 5], [5, 6], [6, 8], [4, 7], [3, 7], [7, 5], [9, 6]] as [number, number][]));
    case 2:
      return plusGrande(parmi([[3, 4, 6], [2, 3, 4], [3, 5, 6], [4, 5, 10], [6, 8, 12], [2, 5, 10]]));
    default:
      return denominateurMultiple(entier(4, 9), entier(3, 6));
  }
}

export const fractionsComparer = paliers({ decouverte, vert, orange, rouge });
