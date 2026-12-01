import type { Question } from '../types';
import { paliers, familles } from '../paliers';
import { nb, termes, exposant, arrondi } from '../format';
import { entier, coef, parmi, pile, decimal, verifExpression, melanger } from '../outils';
import { piege } from '../pieges';
import type { Piege } from '../types';

type Terme = [number, number];


/** Construit la question à partir de la liste de termes (dans l'ordre d'affichage). */
export function reduire(liste: Terme[]): Question {
  const depart = termes(liste);
  const degres = [...new Set(liste.map(([, d]) => d))].sort((a, b) => b - a);
  const regroupe: [number, number][] = [];
  const morceaux: string[] = [];
  const calculs: string[] = [];
  for (const d of degres) {
    const coefs = liste.filter(([, e]) => e === d).map(([c]) => c);
    morceaux.push(termes(coefs.map((c) => [c, d] as Terme)));
    const somme = arrondi(coefs.reduce((s, c) => s + c, 0));
    regroupe.push([somme, d]);
    if (coefs.length > 1) {
      const lettre = d === 0 ? '' : 'x' + exposant(d);
      const detail = coefs.map((c, i) => (i === 0 ? nb(c) : c < 0 ? ` − ${nb(-c)}` : ` + ${nb(c)}`)).join('');
      const groupe = termes(coefs.map((c) => [c, d] as Terme));
      calculs.push(d === 0 ? `${groupe} = ${nb(somme)}` : `${groupe} = (${detail})${lettre} = ${termes([[somme, d]])}`);
    }
  }
  const fin = termes(regroupe);
  const pieges: Piege[] = [];
  if (degres.every((d) => d <= 1) && degres.includes(1)) {
    const enCarre = termes(regroupe.map(([c, d]) => [c, d === 1 ? 2 : d] as Terme));
    pieges.push(piege('reduire-en-carre', enCarre, `Tu as écrit ${enCarre} : additionner des x donne encore des x, pas des x². Par exemple x + x = 2x.`));
  }
  if (degres.length === 2 && degres[0] === 1 && degres[1] === 0) {
    const tout = arrondi(liste.reduce((s, [c]) => s + c, 0));
    pieges.push(piege('tout-regrouper', termes([[tout, 1]]), `Tu as regroupé les nombres avec les x : un nombre seul et un terme en x ne s’additionnent pas.`));
  }
  return {
    pieges,
    enonce: 'Réduis l’expression.',
    expression: depart,
    reponseAttendue: fin,
    verifier: verifExpression(depart.replace(/−/g, '-'), 'reduite'),
    correction: [
      'On regroupe les termes de même nature (les x², les x, les nombres).',
      ...(degres.length > 1 ? [`${depart} = ${morceaux.map((m, i) => (i === 0 ? m : m.startsWith('−') ? ` ${m.replace(/^−/, '− ')}` : ` + ${m}`)).join('')}`] : []),
      ...calculs,
      `Donc ${depart} = ${fin}`,
    ],
    variable: 'x',
    notion: 'reduire',
    indices: [
      degres.length > 1 ? 'Regroupe les termes de même nature : les x² ensemble, les x ensemble, les nombres ensemble.' : 'Les deux termes sont des x : ax + bx = (a + b)x.',
      calculs.length ? `Par exemple : ${calculs[0].replace(/ = [^=]*$/, '')} = …` : 'Additionne les coefficients des termes de même nature.',
    ],
  };
}

/** Découverte : deux termes en x, coefficients de 2 à 5. */
const decouverte = familles(
  () => reduire([[entier(2, 5), 1], [entier(2, 5), 1]]),
  () => {
    const a = entier(4, 6), b = entier(2, a - 2);
    return reduire([[a, 1], [-b, 1]]);
  },
);

function vert(): Question {
  if (pile()) return reduire([[coef(9), 1], [coef(9), 1]]);
  const a = entier(5, 12), b = entier(2, a - 2);
  return reduire([[a, 1], [-b, 1]]);
}

function orange(): Question {
  switch (entier(1, 3)) {
    case 1:
      return reduire(melanger([[coef(9), 1], [coef(9, true), 1], [entier(1, 9), 0]]));
    case 2:
      return reduire([[coef(9), 1], [entier(1, 9), 0], [coef(9, true), 1], [coef(9, true), 0]]);
    default: {
      const a = entier(2, 6), b = entier(a + 2, 12);
      return reduire([[a, 1], [-b, 1]]);
    }
  }
}

function rouge(): Question {
  switch (entier(1, 4)) {
    case 1:
      return reduire([[decimal(0, 5), 1], [-decimal(0, 3), 1], [decimal(0, 9), 0]]);
    case 2:
      return reduire(melanger([[coef(6), 2], [coef(9, true), 1], [coef(6, true), 2], [coef(9), 1]]));
    case 3: {
      // piège : les termes en x s'annulent
      const a = coef(9);
      return reduire([[a, 1], [entier(2, 9), 0], [-a, 1], [coef(9, true), 0]]);
    }
    default:
      return reduire([[decimal(0, 4), 1], [decimal(0, 9), 0], [parmi([1, -1]) * decimal(0, 3), 1], [-decimal(0, 5), 0], [coef(5), 1]]);
  }
}

export const reduireGenerateur = paliers({ decouverte, vert, orange, rouge });
