/** Automatismes : tables de multiplication (produit, facteur manquant). */
import type { Question } from '../types';
import { paliers, familles } from '../paliers';
import { entier, parmi, pile, questionNombre } from '../outils';
import { piege } from '../pieges';

/** a × b, avec une astuce de calcul en second indice. */
export function produitTable(a: number, b: number): Question {
  const p = a * b;
  const grand = Math.max(a, b), petit = Math.min(a, b);
  const astuce =
    petit === 9 || grand === 9
      ? `× 9, c’est × 10 puis on enlève une fois le nombre : ${grand === 9 ? petit : grand} × 10 − ${grand === 9 ? petit : grand}.`
      : `Si tu connais ${grand} × ${petit - 1}, ajoute encore ${grand}.`;
  return questionNombre('Calcule de tête.', `${a} × ${b}`, p, [`${a} × ${b} = ${p}`], {
    notion: 'tables-produit',
    indices: [`Récite la table de ${grand} jusqu’à ${grand} × ${petit}.`, astuce],
    pieges: [piege('somme-au-lieu-produit', a + b, `Tu as calculé ${a} + ${b} : le signe × demande une multiplication.`)],
  });
}

/** a × ? = p, ou p ÷ a. */
export function facteurManquant(a: number, b: number, division = pile()): Question {
  const p = a * b;
  return questionNombre(division ? 'Calcule de tête.' : 'Complète.', division ? `${p} ÷ ${a}` : `${a} × ? = ${p}`, b, [`${a} × ${b} = ${p}`, division ? `donc ${p} ÷ ${a} = ${b}` : `donc le facteur qui manque est ${b}`], {
    notion: 'tables-facteur-manquant',
    indices: [`Dans la table de ${a}, cherche le résultat ${p}.`, `${a} × … = ${p} : récite la table de ${a}.`],
    pieges: [piege('soustraire-au-lieu-diviser', p - a, `Tu as calculé ${p} − ${a} : on cherche combien de fois ${a} il y a dans ${p}, c’est une division.`)],
  });
}

const decouverte = familles(
  () => produitTable(entier(2, 5), entier(2, 5)),
  () => facteurManquant(parmi([2, 5, 10]), entier(2, 9)),
);

function vert(): Question {
  return pile() ? produitTable(entier(2, 9), entier(2, 9)) : facteurManquant(entier(2, 5), entier(2, 9));
}

function orange(): Question {
  return pile() ? produitTable(entier(6, 9), entier(6, 9)) : facteurManquant(entier(6, 9), entier(3, 9));
}

/** Tables de 11 et 12, et produits avec des dizaines (7 × 80). */
function rouge(): Question {
  switch (entier(1, 3)) {
    case 1:
      return produitTable(parmi([11, 12]), entier(3, 9));
    case 2: {
      const a = entier(3, 9), b = entier(3, 9), k = parmi([10, 100]);
      const p = a * b * k;
      return questionNombre('Calcule de tête.', `${a} × ${b * k}`, p, [`${a} × ${b} = ${a * b}`, `donc ${a} × ${b * k} = ${a * b} × ${k} = ${p}`], {
        notion: 'tables-produit',
        indices: [`Calcule d’abord ${a} × ${b}.`, `${b * k} = ${b} × ${k} : il reste à multiplier par ${k}.`],
        pieges: [piege('somme-au-lieu-produit', a + b * k, `Tu as calculé ${a} + ${b * k} : le signe × demande une multiplication.`)],
      });
    }
    default:
      return facteurManquant(entier(6, 12), entier(6, 12));
  }
}

export const autoTables = paliers({ decouverte, vert, orange, rouge });
