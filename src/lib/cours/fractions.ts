/** Fiches méthode du chapitre Fractions. */
import type { Fiche } from './fiche';
import { entier, parmi } from '../outils';
import { irreductible, completerMultiplier, simplifier, denominateurCommun } from '../generators/fractions-egales';
import { memeDenominateur, memeNumerateur, denominateurMultiple } from '../generators/fractions-comparer';
import { memeDen, deuxFractions, entierEtFraction, numerateur } from '../generators/fractions-addition';
import { deQuantite, retrouverTout, quellePart, fractionRestante, numerateur as numerateurQ } from '../generators/fractions-quantite';

export const FICHES_FRACTIONS: Fiche[] = [
  {
    id: 'fractions-egales',
    titre: 'Fractions égales',
    regle: 'On obtient une fraction égale en multipliant (ou en divisant) le numérateur et le dénominateur par le même nombre. Ajouter le même nombre en haut et en bas ne marche pas.',
    exemple: () => {
      const [n, d] = irreductible(2, 7);
      return completerMultiplier(n, d, entier(2, 6));
    },
  },
  {
    id: 'fractions-simplifier',
    titre: 'Simplifier une fraction',
    regle: 'On divise le numérateur et le dénominateur par un diviseur commun. La fraction est irréductible quand leur seul diviseur commun est 1.',
    exemple: () => {
      const [n, d] = irreductible(2, 9);
      return simplifier(n, d, parmi([2, 3, 4, 5, 6]));
    },
  },
  {
    id: 'fractions-denominateur-commun',
    titre: 'Trouver un dénominateur commun',
    regle: 'Le plus petit dénominateur commun est le plus petit multiple commun aux deux dénominateurs : on parcourt les multiples du plus grand.',
    exemple: () => denominateurCommun(...parmi([[4, 6], [6, 8], [3, 4], [6, 9]] as [number, number][])),
  },
  {
    id: 'fractions-comparer-meme-den',
    titre: 'Comparer avec le même dénominateur',
    regle: 'Avec le même dénominateur, la plus grande fraction est celle qui a le plus grand numérateur. Pour comparer à 1, on écrit 1 = 5/5, 1 = 7/7…',
    exemple: () => memeDenominateur(entier(3, 9)),
  },
  {
    id: 'fractions-comparer-meme-num',
    titre: 'Comparer avec le même numérateur',
    regle: 'Avec le même numérateur, la plus grande fraction est celle qui a le plus petit dénominateur : les parts sont plus grandes.',
    exemple: () => memeNumerateur(entier(1, 5)),
  },
  {
    id: 'fractions-comparer',
    titre: 'Comparer des fractions quelconques',
    regle: 'On écrit les deux fractions avec le même dénominateur (un multiple commun), puis on compare les numérateurs.',
    exemple: () => denominateurMultiple(entier(2, 5), entier(2, 3)),
  },
  {
    id: 'fractions-addition-meme-den',
    titre: 'Additionner avec le même dénominateur',
    regle: 'On additionne (ou on soustrait) les numérateurs et on garde le dénominateur. Puis on simplifie le résultat si c’est possible.',
    exemple: () => {
      const d = parmi([5, 7, 9]);
      const a = entier(1, d - 2);
      return memeDen(a, entier(1, d - 1 - a), d, 1);
    },
  },
  {
    id: 'fractions-addition',
    titre: 'Additionner avec des dénominateurs différents',
    regle: 'On met d’abord les fractions au même dénominateur, un multiple commun, puis on additionne ou on soustrait les numérateurs.',
    exemple: () => {
      const b = entier(2, 5);
      return deuxFractions(numerateur(b), b, numerateur(2 * b), 2 * b, 1);
    },
  },
  {
    id: 'fractions-entier',
    titre: 'Un entier et une fraction',
    regle: 'On écrit l’entier comme une fraction de même dénominateur : 2 = 8/4. Puis on calcule comme avec deux fractions.',
    exemple: () => {
      const d = entier(3, 7);
      return entierEtFraction(entier(1, 3), numerateur(d), d, 1);
    },
  },
  {
    id: 'fraction-quantite',
    titre: 'Prendre une fraction d’une quantité',
    regle: 'Prendre 3/4 de 20, c’est partager 20 en 4 parts égales (20 ÷ 4 = 5), puis en prendre 3 (3 × 5 = 15).',
    exemple: () => {
      const d = entier(3, 8);
      return deQuantite(numerateurQ(d), d, entier(2, 9));
    },
  },
  {
    id: 'fraction-retrouver-tout',
    titre: 'Retrouver le tout',
    regle: 'Si les 3/5 d’un nombre valent 12, une part vaut 12 ÷ 3 = 4, et le nombre entier vaut 5 parts : 5 × 4 = 20.',
    exemple: () => {
      const d = entier(3, 8);
      return retrouverTout(numerateurQ(d), d, entier(2, 9));
    },
  },
  {
    id: 'fraction-proportion',
    titre: 'Exprimer une part par une fraction',
    regle: 'La part d’un ensemble, c’est la partie sur le total : 12 filles sur 30 élèves, c’est 12/30 = 2/5 des élèves.',
    exemple: () => quellePart(),
  },
  {
    id: 'fraction-restante',
    titre: 'Ce qui reste d’un tout',
    regle: 'Le tout vaut 1, qu’on écrit avec le dénominateur commun (1 = 6/6). On additionne les parts prises, puis on soustrait de 1.',
    exemple: () => fractionRestante(),
  },
];
