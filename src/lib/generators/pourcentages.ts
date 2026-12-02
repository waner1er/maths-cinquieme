/** Pourcentages : appliquer un taux, hausse et baisse, calculer un pourcentage. */
import type { Piege, Question, Verdict } from '../types';
import { paliers, familles } from '../paliers';
import { nb, arrondi } from '../format';
import { entier, parmi, pile, questionNombre, verifNombre } from '../outils';
import { piege } from '../pieges';
import { pc } from './auto-pourcentages';

/** p % de q. `eleves` : énoncé en situation (résultat entier). */
export function appliquer(p: number, q: number, eleves = false): Question {
  const r = arrondi((q * p) / 100);
  const pieges: Piege[] = [];
  if (Number.isInteger(arrondi(q / p))) pieges.push(piege('pourcentage-diviseur', arrondi(q / p), `Tu as divisé par ${p} : ${pc(p)}, c’est ${p} pour 100, donc ${p}/100 de la quantité.`));
  return questionNombre(eleves ? `Dans un collège de ${nb(q)} élèves, ${pc(p)} viennent à vélo. Combien d’élèves viennent à vélo ?` : `Calcule ${pc(p)} de ${nb(q)}.`, undefined, r, [`Prendre ${pc(p)}, c’est multiplier par ${p}, puis diviser par 100.`, `${nb(q)} × ${p} = ${nb(q * p)}, puis ${nb(q * p)} ÷ 100 = ${nb(r)}.`], {
    notion: 'pourcentage-appliquer',
    indices: [`${pc(p)} de ${nb(q)}, c’est ${p}/100 de ${nb(q)}.`, `Calcule ${nb(q)} × ${p}, puis divise par 100.`],
    pieges,
  });
}

const ARTICLES = ['un pull', 'un jeu', 'un ballon', 'un vélo', 'un livre', 'un sac'];

/** Prix après une hausse ou une baisse de p %. */
export function evolution(prix: number, p: number, hausse: boolean): Question {
  const v = arrondi((prix * p) / 100);
  const r = arrondi(hausse ? prix + v : prix - v);
  const article = parmi(ARTICLES);
  return questionNombre(`${article[0].toUpperCase()}${article.slice(1)} coûte ${nb(prix)} €. Son prix ${hausse ? 'augmente' : 'baisse'} de ${pc(p)}. Quel est son nouveau prix (en €) ?`, undefined, r, [`${hausse ? 'Hausse' : 'Baisse'} : ${pc(p)} de ${nb(prix)} = ${nb(prix)} × ${p} ÷ 100 = ${nb(v)} €.`, `Nouveau prix : ${nb(prix)} ${hausse ? '+' : '−'} ${nb(v)} = ${nb(r)} €.`], {
    notion: 'pourcentage-evolution',
    indices: [`Calcule d’abord ${pc(p)} de ${nb(prix)} : c’est le montant de la ${hausse ? 'hausse' : 'baisse'}.`, hausse ? 'Ajoute ensuite ce montant au prix de départ.' : 'Retire ensuite ce montant du prix de départ.'],
    pieges: [
      piege('variation-seule', v, `${nb(v)} €, c’est le montant de la ${hausse ? 'hausse' : 'baisse'} : il faut encore ${hausse ? 'l’ajouter au' : 'le retirer du'} prix de départ.`),
      piege('pourcentage-ajoute', arrondi(hausse ? prix + p : prix - p), `Tu as ${hausse ? 'ajouté' : 'retiré'} ${p} € : ${pc(p)} n’est pas ${p} €, c’est ${p}/100 du prix.`),
    ],
  });
}

/** Réponse en pourcentage : le signe % est facultatif. */
const verifPourcent = (p: number) => {
  const v = verifNombre(p);
  return (saisie: string): Verdict => v(saisie.replace(/\s*%\s*$/, ''));
};

/** Quel pourcentage représentent `part` élèves sur `total` ? */
export function calculer(part: number, total: number): Question {
  const p = arrondi((part * 100) / total);
  return {
    enonce: `Dans un club de ${nb(total)} élèves, ${nb(part)} sont des filles. Quel pourcentage des élèves du club représentent-elles ?`,
    reponseAttendue: pc(p),
    verifier: verifPourcent(p),
    correction: [`On calcule la proportion : ${nb(part)} ÷ ${nb(total)} = ${nb(part / total)}.`, `${nb(part / total)} = ${p}/100 = ${pc(p)}.`],
    variable: null,
    notion: 'pourcentage-calculer',
    indices: [`La proportion des filles, c’est ${nb(part)} sur ${nb(total)}, soit ${nb(part)} ÷ ${nb(total)}.`, 'Écris cette proportion sur 100 : le nombre de centièmes est le pourcentage.'],
    pieges: [piege('effectif-au-lieu-frequence', part, `${nb(part)}, c’est le nombre de filles : le pourcentage compare ce nombre au total (${nb(part)} sur ${nb(total)}), ramené sur 100.`)],
  };
}

/** Une part d'un total, pour un pourcentage entier. */
function partDe(total: number, pas = 1): number {
  const unite = total / 100; // élèves pour 1 %
  for (;;) {
    const p = pas * entier(1, Math.floor(99 / pas));
    if (Number.isInteger(arrondi(p * unite)) && p * unite < total) return arrondi(p * unite);
  }
}

const decouverte = familles(
  () => appliquer(50, 2 * entier(2, 50)),
  () => appliquer(10, 10 * entier(1, 10)),
  () => appliquer(25, 4 * entier(1, 25)),
  () => {
    const total = parmi([10, 20, 50]);
    return calculer(partDe(total, 100 / total), total);
  },
);

function vert(): Question {
  switch (entier(1, 3)) {
    case 1: {
      const p = parmi([10, 20, 25, 50, 75]);
      return appliquer(p, (p === 25 || p === 75 ? 4 : 10) * entier(2, 30));
    }
    case 2: {
      const total = parmi([10, 20, 25, 50]);
      return calculer(partDe(total, 100 / total), total);
    }
    default:
      return evolution(10 * entier(2, 15), parmi([10, 50]), pile());
  }
}

function orange(): Question {
  switch (entier(1, 3)) {
    case 1:
      return appliquer(parmi([5, 15, 30, 40, 60]), 20 * entier(5, 40), pile());
    case 2: {
      const total = parmi([20, 25, 50, 200]);
      return calculer(partDe(total, total === 200 ? 1 : 100 / total), total);
    }
    default:
      return evolution(20 * entier(2, 15), parmi([10, 20, 25, 30]), pile());
  }
}

function rouge(): Question {
  switch (entier(1, 3)) {
    case 1:
      return appliquer(parmi([4, 7, 12, 18, 35]), parmi([45, 60, 85, 120, 150, 250, 340]));
    case 2: {
      const total = parmi([40, 80, 250, 400, 500]);
      return calculer(partDe(total, total === 40 ? 5 : total === 80 ? 5 : 2), total);
    }
    default:
      return evolution(parmi([24, 36, 45, 68, 85, 120, 180]), parmi([5, 15, 12, 35]), pile());
  }
}

export const pourcentages = paliers({ decouverte, vert, orange, rouge });
