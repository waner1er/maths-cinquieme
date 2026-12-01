/** Additionner et soustraire des fractions : même dénominateur, dénominateur multiple, quelconques. */
import type { Question } from '../types';
import { paliers, familles } from '../paliers';
import { entier, parmi, pile } from '../outils';
import * as Q from '../rationnel';
import { F, fr, pgcd, ppcm, num, den, questionFraction, etapesSimplification } from '../fractions';
import { piege } from '../pieges';
import type { Piege } from '../types';

const ENONCE = 'Calcule. Donne le résultat sous forme de fraction simplifiée le plus possible.';

/** Numérateur au hasard, premier avec d (fraction irréductible), entre 1 et max. */
export function numerateur(d: number, max = d - 1): number {
  const possibles = [...Array(max).keys()].map((i) => i + 1).filter((n) => pgcd(n, d) === 1 && n !== d);
  return parmi(possibles);
}

/** Dernière étape : simplification éventuelle du résultat n/m. */
function fin(n: number, m: number): string[] {
  const r = F(n, m);
  if (den(r) === m) return [`${fr(n, m)} est déjà simplifiée.`];
  if (den(r) === 1) return [`${fr(n, m)} = ${num(r)}`];
  return etapesSimplification(n, m);
}

/** Deux numérateurs distincts entre 1 et max (pour éviter un résultat nul). */
function deuxNumerateurs(max: number, d: number): [number, number] {
  const possibles = [...Array(max).keys()].map((i) => i + 1).filter((n) => n % d !== 0);
  const a = parmi(possibles);
  return [a, parmi(possibles.filter((n) => n !== a))];
}

/** a/d ± c/d. */
export function memeDen(a: number, c: number, d: number, signe: 1 | -1): Question {
  if (signe < 0 && c > a) [a, c] = [c, a];
  const op = signe > 0 ? '+' : '−';
  const n = a + signe * c;
  return questionFraction(ENONCE, `${fr(a, d)} ${op} ${fr(c, d)}`, F(n, d), [
    `Même dénominateur ${d} : on ${signe > 0 ? 'additionne' : 'soustrait'} les numérateurs et on garde le dénominateur.`,
    `${fr(a, d)} ${op} ${fr(c, d)} = ${fr(n, d)}`,
    ...fin(n, d),
  ], { notion: 'fractions-addition-meme-den', indices: [`Même dénominateur : on ${signe > 0 ? 'additionne' : 'soustrait'} les numérateurs et on garde le dénominateur ${d}.`, 'Pense à simplifier le résultat si c’est possible.'], pieges: signe > 0 ? [piege('terme-a-terme', fr(n, 2 * d), `Tu as additionné les dénominateurs : ${fr(a, d)} + ${fr(c, d)}, ce sont ${a} + ${c} parts de taille 1/${d}, le dénominateur reste ${d}.`)] : [] });
}

/** a/b ± c/d avec des dénominateurs quelconques (ou l'un multiple de l'autre). */
export function deuxFractions(a: number, b: number, c: number, d: number, signe: 1 | -1): Question {
  if (signe < 0 && Q.egal(F(a, b), F(c, d))) c = c > 1 ? c - 1 : c + 1; // éviter un résultat nul
  let g: [number, number] = [a, b], dr: [number, number] = [c, d];
  if (signe < 0 && Q.compare(F(a, b), F(c, d)) < 0) [g, dr] = [dr, g];
  const m = ppcm(g[1], dr[1]);
  const n1 = (g[0] * m) / g[1], n2 = (dr[0] * m) / dr[1];
  const op = signe > 0 ? '+' : '−';
  const n = n1 + signe * n2;
  const reecrire = [g, dr].filter(([, de]) => de !== m).map(([nu, de]) => `${fr(nu, de)} = ${fr((nu * m) / de, m)}`);
  const pieges: Piege[] = [];
  const nTerme = g[0] + signe * dr[0], dTerme = g[1] + signe * dr[1];
  if (nTerme > 0 && dTerme > 0) pieges.push(piege('terme-a-terme', fr(nTerme, dTerme), `Tu as ${signe > 0 ? 'additionné' : 'soustrait'} les numérateurs entre eux et les dénominateurs entre eux (${fr(nTerme, dTerme)}) : il faut d’abord mettre les fractions au même dénominateur.`));
  const nBrut = g[0] + signe * dr[0];
  if (nBrut > 0) pieges.push(piege('numerateurs-non-convertis', fr(nBrut, m), `Tu as pris le dénominateur ${m} sans changer les numérateurs : ${reecrire.join(' et ')}.`));
  return questionFraction(ENONCE, `${fr(g[0], g[1])} ${op} ${fr(dr[0], dr[1])}`, F(n, m), [
    `On met les deux fractions au même dénominateur ${m}, multiple de ${g[1]} et de ${dr[1]}.`,
    reecrire.join(' et '),
    `${fr(n1, m)} ${op} ${fr(n2, m)} = ${fr(n, m)}`,
    ...fin(n, m),
  ], { notion: 'fractions-addition', indices: ['Mets d’abord les deux fractions au même dénominateur.', `Prends ${m} comme dénominateur commun : ${reecrire.join(' et ')}.`], pieges });
}

/** Entier ± fraction : 1 + 2/3, 2 − 3/4. */
export function entierEtFraction(e: number, c: number, d: number, signe: 1 | -1): Question {
  const op = signe > 0 ? '+' : '−';
  const n = e * d + signe * c;
  return questionFraction(ENONCE, `${e} ${op} ${fr(c, d)}`, F(n, d), [
    `On écrit ${e} comme une fraction de dénominateur ${d} : ${e} = ${fr(e * d, d)}.`,
    `${fr(e * d, d)} ${op} ${fr(c, d)} = ${fr(n, d)}`,
    ...fin(n, d),
  ], { notion: 'fractions-entier', indices: [`Écris ${e} comme une fraction de dénominateur ${d}.`, `${e} = ${fr(e * d, d)}`], pieges: e + signe * c > 0 ? [piege('entier-au-numerateur', fr(e + signe * c, d), `Tu as calculé ${e} ${op} ${c} au numérateur seulement (${fr(e + signe * c, d)}) : il faut d’abord écrire ${e} avec le dénominateur ${d}, ${e} = ${fr(e * d, d)}.`)] : [] });
}

/** Trois fractions : a/b + c/d − e/f. */
function troisFractions(): Question {
  for (;;) {
    const [b, d, f] = parmi([[2, 3, 6], [3, 4, 12], [2, 5, 10], [4, 6, 12], [2, 4, 8], [3, 6, 4]]);
    const a = numerateur(b), c = numerateur(d), e = numerateur(f);
    const m = [b, d, f].reduce(ppcm);
    const n = (a * m) / b + (c * m) / d - (e * m) / f;
    if (n <= 0) continue;
    return questionFraction(ENONCE, `${fr(a, b)} + ${fr(c, d)} − ${fr(e, f)}`, F(n, m), [
      `Dénominateur commun : ${m}, multiple de ${b}, ${d} et ${f}.`,
      [[a, b], [c, d], [e, f]].filter(([, de]) => de !== m).map(([nu, de]) => `${fr(nu, de)} = ${fr((nu * m) / de, m)}`).join(' ; '),
      `${fr((a * m) / b, m)} + ${fr((c * m) / d, m)} − ${fr((e * m) / f, m)} = ${fr(n, m)}`,
      ...fin(n, m),
    ], { notion: 'fractions-addition', indices: ['Mets les trois fractions au même dénominateur.', `Prends ${m} comme dénominateur commun : c’est un multiple de ${b}, ${d} et ${f}.`] });
  }
}

const sg = (): 1 | -1 => (pile() ? 1 : -1);

/** Découverte : même dénominateur, résultat déjà simplifié. */
const decouverte = familles(
  () => {
    for (;;) {
      const d = parmi([5, 7, 9, 11]);
      const a = entier(1, d - 1), c = entier(1, d - 1);
      if (a !== c && a + c < d && pgcd(a + c, d) === 1) return memeDen(a, c, d, 1);
    }
  },
  () => {
    for (;;) {
      const d = parmi([5, 7, 9, 11]);
      const a = entier(2, d - 1), c = entier(1, a - 1);
      if (pgcd(a - c, d) === 1) return memeDen(a, c, d, -1);
    }
  },
);

function vert(): Question {
  switch (entier(1, 3)) {
    case 1: {
      const d = entier(3, 12);
      return memeDen(...deuxNumerateurs(d - 1, d), d, sg());
    }
    case 2: {
      const b = entier(2, 5);
      return deuxFractions(numerateur(b), b, numerateur(2 * b), 2 * b, 1);
    }
    default: {
      const b = entier(2, 5), k = entier(2, 3);
      return deuxFractions(numerateur(b), b, numerateur(k * b), k * b, -1);
    }
  }
}

function orange(): Question {
  switch (entier(1, 3)) {
    case 1: {
      const b = entier(2, 6), k = entier(2, 4);
      return deuxFractions(numerateur(b, 2 * b), b, numerateur(k * b), k * b, sg());
    }
    case 2: {
      const d = entier(2, 9);
      return entierEtFraction(entier(1, 3), numerateur(d), d, sg());
    }
    default: {
      const d = entier(4, 12);
      return memeDen(...deuxNumerateurs(2 * d, d), d, sg());
    }
  }
}

function rouge(): Question {
  switch (entier(1, 3)) {
    case 1:
    case 2: {
      const [b, d] = parmi([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [4, 6], [6, 8], [6, 9], [4, 10], [5, 6], [3, 7]] as [number, number][]);
      return deuxFractions(numerateur(b, 2 * b), b, numerateur(d), d, sg());
    }
    default:
      return troisFractions();
  }
}

export const fractionsAddition = paliers({ decouverte, vert, orange, rouge });
