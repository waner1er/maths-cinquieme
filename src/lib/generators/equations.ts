import type { Piege, Question } from '../types';
import { piege } from '../pieges';
import { paliers, familles } from '../paliers';
import { nb, nbp, arrondi, MOINS } from '../format';
import { entier, entierSauf, coef, parmi, pile, decimal, verifNombre } from '../outils';

function question(equation: string, solution: number, etapes: string[], notion: string, indices: string[], pieges: Piege[] = []): Question {
  return {
    notion,
    indices,
    pieges,
    enonce: 'Résous l’équation.',
    expression: equation,
    reponseAttendue: `x = ${nb(solution)}`,
    verifier: verifNombre(solution, { prefixe: true }),
    correction: etapes,
    variable: null,
    prefixe: 'x =',
  };
}

/** x + b = c (b peut être négatif : x − 4 = 7). `inverse` : écrit b + x = c. */
export function addition(b: number, c: number, inverse = false): Question {
  const x = arrondi(c - b);
  const gauche = inverse ? `${nb(b)} + x` : b < 0 ? `x ${MOINS} ${nb(-b)}` : `x + ${nb(b)}`;
  const operation = b < 0 ? `On ajoute ${nb(-b)} aux deux membres` : `On soustrait ${nb(b)} aux deux membres`;
  const calcul = b < 0 ? `x = ${nb(c)} + ${nb(-b)}` : `x = ${nb(c)} ${MOINS} ${nb(b)}`;
  const verif = inverse ? `${nb(b)} + ${nbp(x)}` : b < 0 ? `${nbp(x)} ${MOINS} ${nb(-b)}` : `${nbp(x)} + ${nb(b)}`;
  return question(`${gauche} = ${nb(c)}`, x, [
    `${operation} pour isoler x (opération inverse).`,
    calcul,
    `x = ${nb(x)}`,
    `Vérification : ${verif} = ${nb(c)}`,
  ], 'equation-addition', [
    'Pour isoler x, fais l’opération inverse des deux côtés du signe =.',
    b < 0 ? `On enlève ${nb(-b)} à x : pour annuler, ajoute ${nb(-b)} aux deux membres.` : `On ajoute ${nb(b)} à x : pour annuler, soustrais ${nb(b)} aux deux membres.`,
  ], [piegeAddition(b, c)]);
}

/** Piège de x + b = c : faire la même opération au lieu de l'opération inverse. */
export function piegeAddition(b: number, c: number): Piege {
  return piege('operation-non-inversee', arrondi(c + b), b < 0
    ? `Tu as soustrait ${nb(-b)} : pour défaire « − ${nb(-b)} », il faut ajouter ${nb(-b)} aux deux membres.`
    : `Tu as ajouté ${nb(b)} : pour défaire « + ${nb(b)} », il faut soustraire ${nb(b)} aux deux membres.`);
}

/** Pièges de a × x = c : multiplier ou soustraire au lieu de diviser, signe. */
export function piegesProduit(a: number, c: number): Piege[] {
  const x = arrondi(c / a);
  return [
    piege('operation-non-inversee', arrondi(c * a), `Tu as multiplié par ${nbp(a)} : pour défaire « × ${nbp(a)} », il faut diviser par ${nbp(a)}.`),
    piege('soustraire-au-lieu-diviser', arrondi(c - a), `Tu as soustrait ${nbp(a)} : ${nb(a)}x veut dire ${nbp(a)} × x, il faut donc diviser par ${nbp(a)}.`),
    ...(a < 0 || c < 0 ? [piege('signe-resultat', -x, `Tu as trouvé ${nb(-x)} : attention au signe, ${nb(c)} ÷ ${nbp(a)} = ${nb(x)}.`)] : []),
  ];
}

/** a × x = c. `inverse` : écrit c = ax. */
export function produit(a: number, x: number, inverse = false): Question {
  const c = arrondi(a * x);
  const ax = `${a === -1 ? MOINS : nb(a)}x`;
  const equation = inverse ? `${nb(c)} = ${ax}` : `${ax} = ${nb(c)}`;
  return question(equation, x, [
    ...(inverse ? [`On peut lire l’égalité dans l’autre sens : ${ax} = ${nb(c)}`] : []),
    `${ax} veut dire ${nbp(a)} × x. On divise les deux membres par ${nbp(a)} (opération inverse).`,
    `x = ${nb(c)} ÷ ${nbp(a)}`,
    `x = ${nb(x)}`,
    `Vérification : ${nbp(a)} × ${nbp(x)} = ${nb(c)}`,
  ], 'equation-produit', [`${ax} veut dire ${nbp(a)} × x. Quelle est l’opération inverse de « multiplier par ${nbp(a)} » ?`, `Divise les deux membres par ${nbp(a)} : x = ${nb(c)} ÷ ${nbp(a)}.`], piegesProduit(a, c));
}

/** Découverte : x + b = c ou ax = c avec de tout petits nombres positifs. */
const decouverte = familles(
  () => {
    const b = entier(1, 5);
    return addition(b, b + entier(1, 5));
  },
  () => produit(parmi([2, 3]), entier(2, 5)),
);

function vert(): Question {
  if (pile()) {
    const b = entier(2, 20);
    return addition(b, b + entier(2, 20));
  }
  return produit(coef(9), entier(2, 10));
}

function orange(): Question {
  switch (entier(1, 4)) {
    case 1: {
      const b = -entier(2, 15);
      return addition(b, b + entierSauf(-10, 20, [0]));
    }
    case 2: {
      const b = entier(5, 20);
      return addition(b, entier(1, b - 1));
    }
    case 3:
      return produit(-coef(9), entierSauf(-10, 10));
    default:
      return produit(coef(9), -entier(2, 10));
  }
}

function rouge(): Question {
  switch (entier(1, 5)) {
    case 1: {
      const b = decimal(0, 9) * (pile() ? 1 : -1);
      return addition(b, arrondi(b + decimal(-5, 9)));
    }
    case 2:
      return produit(parmi([2, 4, 5]), decimal(0, 3) * (pile() ? 1 : -1));
    case 3: {
      const b = entier(2, 15);
      return addition(b, b + entierSauf(-10, 10, [0]), true);
    }
    case 4:
      return produit(coef(9, true), entierSauf(-10, 10), true);
    default:
      return produit(parmi([0.5, -0.5, 2.5, 0.2]), entierSauf(-8, 8));
  }
}

export const equations = paliers({ decouverte, vert, orange, rouge });
