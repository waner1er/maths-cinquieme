import type { Question } from '../types';
import { paliers, familles } from '../paliers';
import { nb, nbp, arrondi } from '../format';
import { entier, entierSauf, parmi, pile, decimal, questionNombre, questionChoix, melanger } from '../outils';
import { piege } from '../pieges';
import type { Piege } from '../types';

/** Explication de a + b selon les signes. */
export function regleAddition(a: number, b: number): string[] {
  const s = arrondi(a + b);
  if (a === 0 || b === 0) return [`${nb(a)} + ${nbp(b)} = ${nb(s)}`];
  if (Math.sign(a) === Math.sign(b)) {
    return [
      `${nb(a)} et ${nb(b)} ont le même signe : on additionne leurs distances à zéro (${nb(Math.abs(a))} + ${nb(Math.abs(b))} = ${nb(Math.abs(s))}) et on garde ce signe.`,
      `${nb(a)} + ${nbp(b)} = ${nb(s)}`,
    ];
  }
  const loin = Math.abs(a) > Math.abs(b) ? a : b;
  return [
    `${nb(a)} et ${nb(b)} sont de signes contraires : on soustrait les distances à zéro (${nb(Math.max(Math.abs(a), Math.abs(b)))} − ${nb(Math.min(Math.abs(a), Math.abs(b)))} = ${nb(Math.abs(s))}).`,
    s === 0 ? 'Les deux nombres sont opposés : la somme est nulle.' : `On garde le signe de ${nb(loin)}, le plus éloigné de zéro.`,
    `${nb(a)} + ${nbp(b)} = ${nb(s)}`,
  ];
}

/** Indices pour a + b : la règle des signes, puis les distances à zéro. */
function indicesAddition(a: number, b: number): string[] {
  const memeSigne = Math.sign(a) === Math.sign(b);
  return [
    memeSigne
      ? `${nb(a)} et ${nb(b)} ont le même signe : on additionne les distances à zéro et on garde ce signe.`
      : `${nb(a)} et ${nb(b)} sont de signes contraires : on soustrait les distances à zéro et on garde le signe du plus éloigné de zéro.`,
    `Les distances à zéro sont ${nb(Math.abs(a))} et ${nb(Math.abs(b))}.`,
  ];
}

/** Pièges de a + b : mauvais signe, distances additionnées malgré des signes contraires. */
function piegesAddition(a: number, b: number, calcul: string): Piege[] {
  const s = arrondi(a + b);
  const memeSigne = Math.sign(a) === Math.sign(b);
  const loin = Math.abs(a) > Math.abs(b) ? a : b;
  const liste = [
    piege('signe-resultat', -s, memeSigne
      ? `Tu as trouvé ${nb(-s)} : ${nb(a)} et ${nb(b)} ont le même signe, le résultat garde ce signe.`
      : `Tu as trouvé ${nb(-s)} : le résultat prend le signe de ${nb(loin)}, le plus éloigné de zéro.`),
  ];
  if (!memeSigne) {
    const somme = arrondi(Math.abs(a) + Math.abs(b));
    for (const v of [somme, -somme]) {
      liste.push(piege('distances-additionnees', v, `Tu as additionné les distances à zéro (${nb(Math.abs(a))} + ${nb(Math.abs(b))}) : dans ${calcul}, les signes sont contraires, on soustrait les distances.`));
    }
  }
  return liste;
}

export function addition(a: number, b: number): Question {
  return questionNombre('Calcule.', `${nb(a)} + ${nbp(b)}`, arrondi(a + b), regleAddition(a, b), { notion: 'relatifs-addition', indices: indicesAddition(a, b), pieges: piegesAddition(a, b, `${nb(a)} + ${nbp(b)}`) });
}

export function soustraction(a: number, b: number): Question {
  const s = arrondi(a - b);
  return questionNombre('Calcule.', `${nb(a)} − ${nbp(b)}`, s, [
    'Soustraire un nombre, c’est ajouter son opposé.',
    `${nb(a)} − ${nbp(b)} = ${nb(a)} + ${nbp(-b)}`,
    ...regleAddition(a, -b),
  ], { notion: 'relatifs-soustraction', indices: ['Soustraire un nombre, c’est ajouter son opposé.', `${nb(a)} − ${nbp(b)} = ${nb(a)} + ${nbp(-b)}. Calcule cette addition.`], pieges: [
    piege('soustraction-signe', arrondi(a + b), `Tu as calculé ${nb(a)} + ${nbp(b)} au lieu de ${nb(a)} − ${nbp(b)} : soustraire ${nbp(b)}, c’est ajouter son opposé ${nbp(-b)}.`),
    piege('signe-resultat', -s, `Tu as trouvé ${nb(-s)} : ${nb(a)} − ${nbp(b)} = ${nb(a)} + ${nbp(-b)}, vérifie le signe du résultat.`),
  ] });
}

export function oppose(a: number): Question {
  return questionNombre(`Quel est l’opposé de ${nb(a)} ?`, undefined, -a, [
    'Deux nombres opposés ont la même distance à zéro et des signes contraires. Leur somme est nulle.',
    `L’opposé de ${nb(a)} est ${nb(-a)}, car ${nb(a)} + ${nbp(-a)} = 0.`,
  ], { notion: 'relatifs-oppose', indices: ['L’opposé a la même distance à zéro, mais le signe contraire.', `Quel nombre faut-il ajouter à ${nb(a)} pour obtenir 0 ?`] });
}

export function distanceZero(a: number): Question {
  return questionNombre(`Quelle est la distance à zéro de ${nb(a)} ?`, undefined, Math.abs(a), [
    'La distance à zéro est la valeur du nombre sans son signe. Elle est toujours positive.',
    `Sur la droite graduée, ${nb(a)} est à ${nb(Math.abs(a))} unités de zéro.`,
  ], { notion: 'relatifs-oppose', indices: ['La distance à zéro est le nombre sans son signe : elle n’est jamais négative.'], pieges: [piege('distance-negative', a, `Tu as répondu ${nb(a)} : une distance n’est jamais négative, c’est le nombre sans son signe.`)] });
}

export function comparer(a: number, b: number): Question {
  const attendu = a < b ? '<' : '>';
  const correction =
    a < 0 && b < 0
      ? [
          'Les deux nombres sont négatifs : le plus petit est celui qui est le plus éloigné de zéro.',
          `${nb(Math.abs(a) > Math.abs(b) ? a : b)} est plus loin de zéro, donc c’est le plus petit.`,
          `${nb(a)} ${attendu} ${nb(b)}`,
        ]
      : a > 0 && b > 0
        ? ['Les deux nombres sont positifs : le plus grand est le plus éloigné de zéro.', `${nb(a)} ${attendu} ${nb(b)}`]
        : ['Un nombre négatif est toujours plus petit qu’un nombre positif. Sur la droite graduée, le plus petit est à gauche.', `${nb(a)} ${attendu} ${nb(b)}`];
  const indices =
    a < 0 && b < 0
      ? ['Deux nombres négatifs : le plus petit est le plus éloigné de zéro.', `Compare les distances à zéro : ${nb(-a)} et ${nb(-b)}.`]
      : a > 0 && b > 0
        ? ['Deux nombres positifs : le plus grand est le plus éloigné de zéro.']
        : ['Un nombre négatif est toujours plus petit qu’un nombre positif.', 'Sur la droite graduée, le plus petit est à gauche.'];
  // Piège : comparer deux négatifs comme leurs distances à zéro.
  const pieges = a < 0 && b < 0 ? [piege('negatifs-distance', -a < -b ? '<' : '>', `Tu as comparé les distances à zéro (${nb(-a)} et ${nb(-b)}) : entre deux nombres négatifs, le plus petit est le plus éloigné de zéro.`)] : [];
  return questionChoix('Compare ces deux nombres.', `${nb(a)} … ${nb(b)}`, ['<', '>'], attendu, correction, { notion: 'relatifs-comparer', indices, pieges });
}

function plusPetit(nombres: number[]): Question {
  const min = Math.min(...nombres);
  const ranges = [...nombres].sort((x, y) => x - y).map(nb).join(' < ');
  return questionChoix('Quel est le plus petit de ces nombres ?', undefined, nombres.map(nb), nb(min), [
    'Parmi des nombres négatifs, le plus petit est le plus éloigné de zéro.',
    `Rangés dans l’ordre croissant : ${ranges}`,
    `Le plus petit est ${nb(min)}.`,
  ], { notion: 'relatifs-comparer', indices: ['Le plus petit est un nombre négatif.', 'Parmi les négatifs, le plus petit est le plus éloigné de zéro.'], pieges: procheDeZero(nombres) });
}

/** Piège de « plus petit » : le négatif le plus proche de zéro. */
function procheDeZero(nombres: number[]): Piege[] {
  const negatifs = nombres.filter((x) => x < 0);
  if (negatifs.length < 2) return [];
  const proche = Math.max(...negatifs);
  return [piege('negatifs-distance', nb(proche), `Tu as choisi ${nb(proche)}, le négatif le plus proche de zéro : parmi les négatifs, le plus petit est le plus éloigné de zéro.`)];
}

/** a + b − c de gauche à droite */
function enchainement(a: number, b: number, c: number): Question {
  const ab = arrondi(a + b), r = arrondi(ab - c);
  return questionNombre('Calcule.', `${nb(a)} + ${nbp(b)} − ${nbp(c)}`, r, [
    'Avec seulement des additions et des soustractions, on calcule de gauche à droite.',
    `${nb(a)} + ${nbp(b)} = ${nb(ab)}`,
    `${nb(ab)} − ${nbp(c)} = ${nb(ab)} + ${nbp(-c)} = ${nb(r)}`,
  ], { notion: 'relatifs-soustraction', indices: ['On calcule de gauche à droite.', `Commence par ${nb(a)} + ${nbp(b)}, puis soustrais ${nbp(c)} en ajoutant son opposé.`], pieges: [piege('soustraction-signe', arrondi(ab + c), `Tu as ajouté ${nbp(c)} au lieu de le soustraire : soustraire ${nbp(c)}, c’est ajouter son opposé ${nbp(-c)}.`)] });
}

/** a − (b + c) : parenthèses d'abord */
function parentheses(a: number, b: number, c: number): Question {
  const bc = arrondi(b + c), r = arrondi(a - bc);
  return questionNombre('Calcule.', `${nb(a)} − (${nb(b)} + ${nbp(c)})`, r, [
    'On calcule d’abord la parenthèse.',
    `${nb(b)} + ${nbp(c)} = ${nb(bc)}`,
    `${nb(a)} − ${nbp(bc)} = ${nb(a)} + ${nbp(-bc)} = ${nb(r)}`,
  ], { notion: 'relatifs-soustraction', indices: ['On calcule d’abord la parenthèse.', `${nb(b)} + ${nbp(c)} = ${nb(bc)}. Il reste ${nb(a)} − ${nbp(bc)}.`], pieges: [piege('moins-devant-parentheses', arrondi(a - b + c), `Tu as calculé ${nb(a)} − ${nbp(b)} + ${nbp(c)} : le signe − porte sur toute la parenthèse, il faut soustraire ${nb(b)} + ${nbp(c)} = ${nb(bc)}.`)] });
}

export const rel = (max: number) => entierSauf(-max, max, [0]);

/** Découverte : opposé, distance à zéro, comparer, additionner, entre −9 et 9. */
const decouverte = familles(
  () => oppose(rel(9)),
  () => distanceZero(-entier(1, 9)),
  () => comparer(-entier(1, 9), entier(1, 9)),
  () => addition(-entier(1, 5), entier(1, 5)),
);

function vert(): Question {
  switch (entier(1, 4)) {
    case 1:
      return pile() ? oppose(rel(20)) : distanceZero(-entier(2, 30));
    case 2: {
      const a = rel(10);
      let b = rel(10);
      while (b === a) b = rel(10);
      return comparer(a, b);
    }
    case 3:
      return addition(rel(10), rel(10));
    default:
      return addition(-entier(2, 9), entier(2, 9));
  }
}

function orange(): Question {
  switch (entier(1, 4)) {
    case 1:
      return soustraction(rel(15), rel(15));
    case 2:
      return enchainement(rel(15), rel(15), rel(15));
    case 3: {
      const s = new Set<number>();
      while (s.size < 4) s.add(entierSauf(-20, 10, [0]));
      return plusPetit(melanger([...s]));
    }
    default:
      // au moins un nombre négatif
      return pile() ? addition(-entier(2, 30), rel(30)) : addition(rel(30), -entier(2, 30));
  }
}

function rouge(): Question {
  switch (entier(1, 5)) {
    case 1:
      return addition(decimal(-9, 9), decimal(-9, 9));
    case 2:
      return soustraction(decimal(-9, 9), parmi([rel(9), decimal(-9, 9)]));
    case 3: {
      // piège : −2,35 et −2,4
      const u = -entier(1, 9);
      const a = arrondi(u - entier(1, 9) / 10), b = arrondi(a + parmi([-0.05, 0.05, -0.15, 0.15]));
      return pile() ? comparer(a, b) : comparer(b, a);
    }
    case 4:
      return parentheses(rel(15), rel(15), rel(15));
    default:
      return oppose(decimal(-20, 20));
  }
}

export const relatifs = paliers({ decouverte, vert, orange, rouge });
