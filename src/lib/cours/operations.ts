/** Fiches méthode du chapitre Opérations : priorités, multiples et diviseurs. */
import type { Fiche } from './fiche';
import { entier, parmi, pile } from '../outils';
import { sommeProduit, parenthesesProduit, gaucheDroiteSoustraction, divisionDecimal } from '../generators/priorites';
import { divisibilite, nombreDiviseurs, plusPetitMultiple, premier, decomposition, nombreCompose } from '../generators/arithmetique';

export const FICHES_OPERATIONS: Fiche[] = [
  {
    id: 'priorites-produit',
    titre: 'Multiplier avant d’additionner',
    regle: 'Dans un calcul sans parenthèses, on effectue d’abord les multiplications et les divisions, puis les additions et les soustractions.',
    exemple: () => sommeProduit(),
  },
  {
    id: 'priorites-parentheses',
    titre: 'Les parenthèses d’abord',
    regle: 'On calcule d’abord ce qui est entre parenthèses, en commençant par les plus intérieures. Ensuite, on applique les priorités habituelles.',
    exemple: () => parenthesesProduit(),
  },
  {
    id: 'priorites-gauche-droite',
    titre: 'Calculer de gauche à droite',
    regle: 'Quand il n’y a que des additions et des soustractions (ou que des multiplications et des divisions), on calcule de gauche à droite.',
    exemple: () => gaucheDroiteSoustraction(),
  },
  {
    id: 'division-decimal',
    titre: 'Diviser par un nombre décimal',
    regle: 'On multiplie les deux nombres par 10, 100… pour que le diviseur devienne entier : le quotient ne change pas.',
    exemple: () => divisionDecimal(false),
  },
  {
    id: 'divisibilite',
    titre: 'Divisibilité par 3 et par 9',
    regle: 'Un nombre est divisible par 3 si la somme de ses chiffres est divisible par 3. Il est divisible par 9 si cette somme est divisible par 9.',
    exemple: () => divisibilite(entier(100, 999), pile() ? 3 : 9),
  },
  {
    id: 'diviseurs',
    titre: 'Trouver les diviseurs',
    regle: 'd est un diviseur de n si la division de n par d tombe juste. On les trouve par paires : 12 = 1 × 12 = 2 × 6 = 3 × 4.',
    exemple: () => nombreDiviseurs(parmi([12, 18, 20, 28, 30, 45])),
  },
  {
    id: 'multiples',
    titre: 'Les multiples',
    regle: 'Les multiples d’un nombre sont les résultats de sa table : les multiples de 7 sont 7, 14, 21, 28…',
    exemple: () => plusPetitMultiple(entier(3, 9), entier(20, 80)),
  },
  {
    id: 'nombres-premiers',
    titre: 'Les nombres premiers',
    regle: 'Un nombre premier a exactement deux diviseurs : 1 et lui-même. Jusqu’à 30 : 2, 3, 5, 7, 11, 13, 17, 19, 23, 29.',
    exemple: () => premier(parmi([9, 15, 21, 25, 13, 17, 19, 23])),
  },
  {
    id: 'decomposition',
    titre: 'Décomposer en facteurs premiers',
    regle: 'On divise par le plus petit nombre premier possible (2, 3, 5, 7…), puis on recommence avec le quotient, jusqu’à tomber sur un nombre premier.',
    exemple: () => decomposition(nombreCompose(100)),
  },
];
