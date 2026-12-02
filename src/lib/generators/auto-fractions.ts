/** Automatismes : calcul mental avec des fractions simples. */
import type { Question, Verdict } from '../types';
import { paliers, familles } from '../paliers';
import { nb, arrondi } from '../format';
import { entier, parmi, pile, questionNombre, verifNombre } from '../outils';
import { piege } from '../pieges';
import { F, fr, pgcd, questionFraction, txt } from '../fractions';
import * as Q from '../rationnel';

/** n/d de q (q multiple de d). */
export function fractionDeNombre(n: number, d: number, q: number): Question {
  const part = q / d, r = part * n;
  return questionNombre('Calcule de tête.', `${fr(n, d)} de ${q}`, r, n === 1 ? [`${fr(1, d)} de ${q}, c’est ${q} ÷ ${d} = ${r}`] : [`${fr(1, d)} de ${q} : ${q} ÷ ${d} = ${part}`, `${fr(n, d)} de ${q} : ${part} × ${n} = ${r}`], {
    notion: 'fraction-de-nombre-mental',
    indices: [`Partage ${q} en ${d} parts égales.`, n === 1 ? `Calcule ${q} ÷ ${d}.` : `Une part vaut ${q} ÷ ${d} ; prends-en ${n}.`],
    pieges: n > 1 ? [piege('une-seule-part', part, `Tu as calculé une seule part (${q} ÷ ${d} = ${part}) : il en faut ${n}.`)] : [],
  });
}

/** n/d en écriture décimale : la réponse doit s'écrire avec une virgule. */
export function fractionEnDecimal(n: number, d: number): Question {
  const v = arrondi(n / d);
  const valeur = verifNombre(v);
  const verifier = (saisie: string): Verdict => {
    const r = valeur(saisie);
    if (r.statut === 'juste' && /[/÷:]/.test(saisie)) return { statut: 'presque', message: 'Juste, mais écris ce nombre avec une virgule, par exemple 0,5.' };
    return r;
  };
  const correction =
    d === 10 || d === 100
      ? [`${fr(n, d)}, c’est ${n} ${d === 10 ? 'dixième' : 'centième'}${n > 1 ? 's' : ''} : ${nb(v)}`]
      : [`${fr(n, d)} = ${n} ÷ ${d} = ${nb(v)}`];
  return {
    ...questionNombre('Écris ce nombre avec une virgule.', fr(n, d), v, correction, {
      notion: 'fraction-decimale',
      indices: [`${fr(n, d)}, c’est ${n} ÷ ${d}.`, d === 10 || d === 100 ? 'Un dixième s’écrit 0,1 ; un centième s’écrit 0,01.' : 100 % d === 0 ? `Écris une fraction égale sur 100 : ${fr(n, d)} = ${fr((n * 100) / d, 100)}.` : `${fr(1, 8)} est la moitié de ${fr(1, 4)}, et ${fr(1, 4)} = 0,25.`],
      pieges: [piege('fraction-virgule', `${n},${d}`, `Tu as écrit ${n},${d} : la barre de fraction n’est pas une virgule, ${fr(n, d)} = ${n} ÷ ${d}.`)],
    }),
    verifier,
  };
}

/** a/b ± c/d, avec des dénominateurs qui se lisent de tête. */
export function sommeFractions(a: number, b: number, c: number, d: number, moins = false): Question {
  const r = moins ? Q.moins(F(a, b), F(c, d)) : Q.plus(F(a, b), F(c, d));
  const m = (b * d) / pgcd(b, d);
  const op = moins ? '−' : '+';
  const brut = moins ? (a * m) / b - (c * m) / d : (a * m) / b + (c * m) / d;
  const etapes = b === d ? [`Même dénominateur : ${fr(a, b)} ${op} ${fr(c, d)} = ${fr(moins ? a - c : a + c, b)}`] : [`On écrit les deux fractions sur ${m} : ${fr((a * m) / b, m)} ${op} ${fr((c * m) / d, m)} = ${fr(moins ? (a * m) / b - (c * m) / d : (a * m) / b + (c * m) / d, m)}`];
  if (txt(r) !== fr(brut, m)) etapes.push(`On simplifie : ${fr(brut, m)} = ${txt(r)}`);
  return questionFraction('Calcule de tête. Donne une fraction simplifiée (ou un entier).', `${fr(a, b)} ${op} ${fr(c, d)}`, r, etapes, {
    notion: 'fraction-somme-mentale',
    indices: [b === d ? 'Même dénominateur : on ajoute (ou on soustrait) seulement les numérateurs.' : `Écris les deux fractions avec le dénominateur ${m}.`, 'Le dénominateur ne s’additionne pas : il donne la taille des parts.'],
    pieges: moins ? [] : [piege('terme-a-terme', fr(a + c, b + d), `Tu as additionné les numérateurs et les dénominateurs : on ajoute des parts de même taille, le dénominateur reste ${m}.`)],
  });
}

/** n/d d'un multiple de d (au plus 10 parts). */
const fractionSimple = (d: number, n = 1) => fractionDeNombre(n, d, d * entier(2, 10));

const decouverte = familles(
  () => fractionSimple(parmi([2, 4, 10])),
  () => fractionEnDecimal(entier(1, 9), 10),
  () => {
    const d = parmi([3, 5, 7]), a = entier(1, d - 2);
    return sommeFractions(a, d, entier(1, d - 1 - a), d);
  },
);

function vert(): Question {
  switch (entier(1, 3)) {
    case 1:
      return fractionSimple(parmi([2, 3, 4, 5, 10]));
    case 2: {
      const [n, d] = parmi([[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [1, 10], [7, 10], [3, 100], [25, 100]] as const);
      return fractionEnDecimal(n, d);
    }
    default:
      return sommeFractions(1, 2, 1, 2 * parmi([1, 2]));
  }
}

function orange(): Question {
  switch (entier(1, 3)) {
    case 1: {
      const d = parmi([3, 4, 5, 10]);
      return fractionSimple(d, entier(2, d - 1));
    }
    case 2: {
      const [n, d] = parmi([[3, 2], [5, 4], [4, 5], [3, 5], [9, 10], [3, 20], [1, 20], [12, 100]] as const);
      return fractionEnDecimal(n, d);
    }
    default: {
      const [a, b, c, d] = parmi([[1, 2, 1, 4], [1, 4, 3, 4], [1, 3, 1, 6], [1, 2, 1, 3], [3, 4, 1, 2], [1, 5, 1, 10]] as const);
      return sommeFractions(a, b, c, d, a / b > c / d && pile());
    }
  }
}

function rouge(): Question {
  switch (entier(1, 3)) {
    case 1: {
      const d = parmi([6, 8, 12, 20, 100]);
      const n = parmi([3, 5, 7].filter((k) => k < d && pgcd(k, d) === 1));
      return fractionSimple(d, n);
    }
    case 2: {
      const [n, d] = parmi([[1, 8], [3, 8], [7, 4], [11, 20], [7, 25], [13, 50], [5, 2]] as const);
      return fractionEnDecimal(n, d);
    }
    default: {
      const [a, b, c, d] = parmi([[2, 3, 1, 6], [3, 4, 1, 8], [5, 6, 1, 3], [1, 2, 3, 8], [2, 5, 3, 10], [5, 6, 1, 2], [3, 10, 1, 5]] as const);
      return sommeFractions(a, b, c, d, pile());
    }
  }
}

export const autoFractions = paliers({ decouverte, vert, orange, rouge });
