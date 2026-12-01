/** Fractions égales : compléter une égalité, simplifier, même dénominateur. */
import type { Question } from '../types';
import { paliers, familles } from '../paliers';
import { entier, parmi, pile, questionNombre, questionChoix } from '../outils';
import { F, fr, pgcd, ppcm, questionFraction, etapesSimplification } from '../fractions';
import { piege } from '../pieges';

const OUI = 'Oui';
const NON = 'Non';

/** Fraction irréductible n/d avec n < d (ou quelconque si `superieure`). */
export function irreductible(dMin: number, dMax: number, superieure = false): [number, number] {
  for (;;) {
    const d = entier(dMin, dMax);
    const n = superieure ? entier(1, 2 * d - 1) : entier(1, d - 1);
    if (n !== d && pgcd(n, d) === 1) return [n, d];
  }
}

/** a/b = ?/(b × k) ou a/b = (a × k)/? : on multiplie. */
export function completerMultiplier(n: number, d: number, k: number): Question {
  const cherche = pile() ? 'num' : 'den';
  const expr = cherche === 'num' ? `${fr(n, d)} = ?/${d * k}` : `${fr(n, d)} = ${n * k}/?`;
  const rep = cherche === 'num' ? n * k : d * k;
  return questionNombre('Complète l’égalité : par quel nombre remplacer « ? » ?', expr, rep, [
    cherche === 'num' ? `On passe du dénominateur ${d} à ${d * k} en multipliant par ${k}.` : `On passe du numérateur ${n} à ${n * k} en multipliant par ${k}.`,
    'Pour obtenir une fraction égale, on multiplie le numérateur et le dénominateur par le même nombre.',
    cherche === 'num' ? `${n} × ${k} = ${rep}, donc ${fr(n, d)} = ${fr(n * k, d * k)}.` : `${d} × ${k} = ${rep}, donc ${fr(n, d)} = ${fr(n * k, d * k)}.`,
  ], {
    notion: 'fractions-egales',
    indices: [
      'On multiplie le numérateur et le dénominateur par le même nombre.',
      cherche === 'num' ? `Par combien multiplie-t-on ${d} pour obtenir ${d * k} ?` : `Par combien multiplie-t-on ${n} pour obtenir ${n * k} ?`,
    ],
    pieges: [
      cherche === 'num'
        ? piege('ajout-meme-nombre', n + d * k - d, `Tu as ajouté ${d * k - d} au numérateur comme au dénominateur : pour obtenir une fraction égale, on multiplie les deux par ${k}.`)
        : piege('ajout-meme-nombre', d + n * k - n, `Tu as ajouté ${n * k - n} au dénominateur comme au numérateur : pour obtenir une fraction égale, on multiplie les deux par ${k}.`),
    ],
  });
}

/** (a × k)/(b × k) = ?/b : on divise. */
export function completerDiviser(n: number, d: number, k: number): Question {
  return questionNombre('Complète l’égalité : par quel nombre remplacer « ? » ?', `${fr(n * k, d * k)} = ?/${d}`, n, [
    `On passe du dénominateur ${d * k} à ${d} en divisant par ${k}.`,
    'On divise le numérateur et le dénominateur par le même nombre.',
    `${n * k} ÷ ${k} = ${n}, donc ${fr(n * k, d * k)} = ${fr(n, d)}.`,
  ], { notion: 'fractions-egales', indices: ['On divise le numérateur et le dénominateur par le même nombre.', `Par combien divise-t-on ${d * k} pour obtenir ${d} ?`], pieges: n * k - (d * k - d) > 0 ? [piege('ajout-meme-nombre', n * k - (d * k - d), `Tu as enlevé ${d * k - d} au numérateur comme au dénominateur : pour obtenir une fraction égale, on divise les deux par ${k}.`)] : [] });
}

/** Simplifier n×k / d×k jusqu'à la fraction irréductible. */
export function simplifier(n: number, d: number, k: number): Question {
  const a = n * k, b = d * k;
  return questionFraction('Simplifie cette fraction le plus possible.', fr(a, b), F(a, b), [...etapesSimplification(a, b), `${fr(n, d)} est irréductible : on ne peut plus simplifier.`], {
    notion: 'fractions-simplifier',
    indices: [`Cherche un nombre qui divise à la fois ${a} et ${b}.`, `${a} et ${b} sont tous les deux dans la table de ${k}.`],
  });
}

/** Les deux fractions sont-elles égales ? (piège : ajouter le même nombre en haut et en bas). */
export function egales(n: number, d: number, k: number): Question {
  const vraie = pile();
  const [a, b] = vraie ? [n * k, d * k] : pile() ? [n + k, d + k] : [n * k + parmi([-1, 1]), d * k];
  const p1 = fr(n, d), p2 = fr(a, b);
  const correction = vraie
    ? [`${d} × ${k} = ${b} et ${n} × ${k} = ${a} : on a multiplié le numérateur et le dénominateur par ${k}.`, `Donc ${p1} = ${p2}.`]
    : [
        `On écrit les deux fractions avec le même dénominateur ${ppcm(d, b)} :`,
        `${p1} = ${fr((n * ppcm(d, b)) / d, ppcm(d, b))} et ${p2} = ${fr((a * ppcm(d, b)) / b, ppcm(d, b))}.`,
        `Les numérateurs sont différents, donc ${p1} ≠ ${p2}.`,
        ...(a - n === b - d ? ['Attention : ajouter le même nombre au numérateur et au dénominateur ne donne pas une fraction égale.'] : []),
      ];
  return questionChoix('Ces deux fractions sont-elles égales ?', `${p1} et ${p2}`, [OUI, NON], vraie ? OUI : NON, correction, {
    notion: 'fractions-egales',
    indices: ['Deux fractions sont égales si on passe de l’une à l’autre en multipliant le numérateur et le dénominateur par le même nombre.', `Regarde comment on passe de ${d} à ${b}, puis de ${n} à ${a} : multiplie-t-on par le même nombre ?`],
    pieges: !vraie && a - n === b - d ? [piege('ajout-meme-nombre', OUI, `On a ajouté ${k} en haut et en bas : ajouter le même nombre ne donne pas une fraction égale, il faut multiplier.`)] : [],
  });
}

/** Plus petit dénominateur commun à deux fractions. */
export function denominateurCommun(d1: number, d2: number): Question {
  const numerateur = (d: number) => parmi(Array.from({ length: d - 1 }, (_, i) => i + 1).filter((n) => pgcd(n, d) === 1));
  const n1 = numerateur(d1), n2 = numerateur(d2);
  const m = ppcm(d1, d2);
  const multiples = Array.from({ length: m / Math.max(d1, d2) }, (_, i) => Math.max(d1, d2) * (i + 1));
  return questionNombre('Quel est le plus petit dénominateur commun à ces deux fractions ?', `${fr(n1, d1)} et ${fr(n2, d2)}`, m, [
    `On cherche le plus petit nombre qui est à la fois un multiple de ${d1} et de ${d2}.`,
    `Multiples de ${Math.max(d1, d2)} : ${multiples.join(' ; ')}.`,
    `${m} est le premier qui est aussi un multiple de ${Math.min(d1, d2)} : ${m} = ${Math.min(d1, d2)} × ${m / Math.min(d1, d2)}.`,
  ], { notion: 'fractions-denominateur-commun', indices: [`Cherche le plus petit nombre qui est à la fois dans la table de ${d1} et dans celle de ${d2}.`, `Écris les multiples de ${Math.max(d1, d2)} : ${Math.max(d1, d2)} ; ${2 * Math.max(d1, d2)} ; … Lequel est aussi un multiple de ${Math.min(d1, d2)} ?`], pieges: [piege('produit-denominateurs', d1 * d2, `${d1} × ${d2} = ${d1 * d2} est bien un dénominateur commun, mais pas le plus petit : ${m} est déjà un multiple de ${d1} et de ${d2}.`)] });
}

/** La fraction est-elle irréductible ? */
function estIrreductibleQ(): Question {
  const oui = pile();
  let a: number, b: number;
  if (oui) [a, b] = irreductible(10, 40);
  else {
    const k = parmi([3, 7, 11]);
    [a, b] = irreductible(3, 9);
    a *= k;
    b *= k;
  }
  return questionChoix('Cette fraction est-elle irréductible ?', fr(a, b), [OUI, NON], oui ? OUI : NON, [
    'Une fraction est irréductible quand le numérateur et le dénominateur n’ont pas de diviseur commun autre que 1.',
    ...(oui ? [`Les diviseurs communs à ${a} et ${b} : seulement 1. On ne peut pas simplifier.`] : etapesSimplification(a, b)),
  ], { notion: 'fractions-simplifier', indices: [`Cherche un diviseur commun à ${a} et ${b}, autre que 1.`, 'Essaie 2, 3, 5, 7, 11…'], pieges: oui ? [] : [piege('diviseur-commun-cache', OUI, `${a} et ${b} sont tous les deux divisibles par ${pgcd(a, b)} : la fraction se simplifie.`)] });
}

/** Découverte : petits dénominateurs, multiplier par 2, 3, 5 ou 10. */
const decouverte = familles(
  () => {
    const [n, d] = irreductible(2, 6);
    return completerMultiplier(n, d, parmi([2, 3, 5, 10]));
  },
  () => {
    const [n, d] = irreductible(2, 5);
    return simplifier(n, d, parmi([2, 5, 10]));
  },
  () => {
    const [n, d] = irreductible(2, 5);
    return egales(n, d, parmi([2, 3]));
  },
);

function vert(): Question {
  switch (entier(1, 3)) {
    case 1: {
      const [n, d] = irreductible(2, 9);
      return completerMultiplier(n, d, entier(2, 9));
    }
    case 2: {
      const [n, d] = irreductible(2, 9);
      return simplifier(n, d, parmi([2, 3, 5, 10]));
    }
    default: {
      const [n, d] = irreductible(2, 6);
      return egales(n, d, entier(2, 5));
    }
  }
}

function orange(): Question {
  switch (entier(1, 4)) {
    case 1: {
      const [n, d] = irreductible(2, 9);
      return completerDiviser(n, d, entier(3, 9));
    }
    case 2: {
      const [n, d] = irreductible(2, 9);
      return simplifier(n, d, parmi([4, 6, 8, 9, 12]));
    }
    case 3: {
      const [n, d] = irreductible(3, 9);
      return egales(n, d, entier(3, 9));
    }
    default: {
      const [d1, d2] = parmi([[2, 3], [3, 4], [4, 6], [2, 5], [6, 9], [4, 10], [3, 5]] as [number, number][]);
      return denominateurCommun(d1, d2);
    }
  }
}

function rouge(): Question {
  switch (entier(1, 4)) {
    case 1: {
      const [n, d] = irreductible(3, 12, true);
      return simplifier(n, d, parmi([14, 15, 18, 21, 24, 25]));
    }
    case 2: {
      const [d1, d2] = parmi([[6, 8], [4, 6], [6, 10], [8, 12], [9, 12], [10, 15], [6, 9], [12, 18]] as [number, number][]);
      return denominateurCommun(d1, d2);
    }
    case 3:
      return estIrreductibleQ();
    default: {
      const [n, d] = irreductible(5, 12, true);
      return completerDiviser(n, d, entier(6, 12));
    }
  }
}

export const fractionsEgales = paliers({ decouverte, vert, orange, rouge });
