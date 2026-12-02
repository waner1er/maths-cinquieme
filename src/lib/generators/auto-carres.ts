/** Automatismes : carrés de 0 à 12 et cube de 10, par cœur, dans les deux sens. */
import type { Piege, Question } from '../types';
import { paliers, familles } from '../paliers';
import { nb, arrondi } from '../format';
import { entier, parmi, pile, questionNombre } from '../outils';
import { piege } from '../pieges';

/** a² (a entier ou décimal), ou 10³. */
export function carreConnu(a: number, e: 2 | 3 = 2): Question {
  const v = arrondi(a ** e);
  const facteurs = Array(e).fill(nb(a)).join(' × ');
  const pieges: Piege[] = [piege('puissance-fois-exposant', arrondi(a * e), `Tu as calculé ${nb(a)} × ${e} : ${nb(a)}${e === 2 ? '²' : '³'} = ${facteurs}.`)];
  if (!Number.isInteger(a)) {
    pieges.push(piege('carre-decimal', arrondi(v * 10), `Tu as trouvé ${nb(v * 10)} : en multipliant deux nombres à un chiffre après la virgule, le résultat a deux chiffres après la virgule.`));
  } else if (a % 10 === 0 && a > 10) {
    pieges.push(piege('carre-decimal', arrondi(v / 10), `Tu as trouvé ${nb(v / 10)} : ${nb(a)}² = ${nb(a)} × ${nb(a)}, il faut compter les zéros des deux facteurs.`));
  }
  return questionNombre('Calcule de tête.', `${nb(a)}${e === 2 ? '²' : '³'}`, v, [`${nb(a)}${e === 2 ? '²' : '³'} = ${facteurs} = ${nb(v)}`], {
    notion: 'carres-par-coeur',
    indices: [e === 2 ? 'Le carré d’un nombre, c’est ce nombre multiplié par lui-même.' : 'Le cube d’un nombre, c’est ce nombre multiplié trois fois par lui-même.', `Calcule ${facteurs}.`],
    pieges,
  });
}

/** ?² = n : retrouver le nombre positif dont le carré est n. */
export function carreInverse(a: number): Question {
  const n = arrondi(a * a);
  return questionNombre('Quel nombre positif faut-il mettre à la place de « ? » ?', `?² = ${nb(n)}`, a, [`${nb(a)} × ${nb(a)} = ${nb(n)}`, `donc ${nb(a)}² = ${nb(n)}`], {
    notion: 'carre-inverse',
    indices: [`Cherche un nombre qui, multiplié par lui-même, donne ${nb(n)}.`, 'Récite tes carrés : 5² = 25, 6² = 36, 7² = 49, 8² = 64…'],
    pieges: [piege('puissance-fois-exposant', arrondi(n / 2), `Tu as divisé ${nb(n)} par 2 : « ?² » veut dire ? × ?, pas ? × 2.`)],
  });
}

const decouverte = familles(
  () => carreConnu(entier(1, 6)),
  () => carreInverse(entier(2, 6)),
);

function vert(): Question {
  if (entier(1, 6) === 1) return carreConnu(10, 3);
  return carreConnu(entier(0, 12));
}

function orange(): Question {
  return pile() ? carreInverse(entier(2, 12)) : carreConnu(parmi([7, 8, 9, 11, 12]));
}

/** Carrés de dizaines et de décimaux simples ; retrouver 20 depuis 400. */
function rouge(): Question {
  switch (entier(1, 3)) {
    case 1:
      return carreConnu(parmi([20, 30, 40, 50, 60, 70, 80, 90]));
    case 2:
      return carreConnu(parmi([0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.1, 1.2]));
    default:
      return carreInverse(parmi([11, 12, 20, 30, 40, 50, 0.5, 0.3]));
  }
}

export const autoCarres = paliers({ decouverte, vert, orange, rouge });
