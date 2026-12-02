/** Fiches méthode des automatismes (calcul mental, lecture de droites graduées). */
import type { Fiche } from './fiche';
import { entier, parmi, pile } from '../outils';
import { produitTable, facteurManquant } from '../generators/auto-tables';
import { carreConnu, carreInverse } from '../generators/auto-carres';
import { foisPuissanceDix, sommeDecimaux, produitDecimal } from '../generators/auto-decimaux';
import { fractionDeNombre, fractionEnDecimal, sommeFractions } from '../generators/auto-fractions';
import { pourcentage } from '../generators/auto-pourcentages';
import { estDivisible, chiffreManquant } from '../generators/auto-divisibilite';
import { lireDroite, lireDroiteFraction } from '../generators/auto-droites';
import { placerUrne, lireEchelle } from '../generators/auto-probabilites';
import { imageAxiale, imageCentrale } from '../generators/auto-symetries';

export const FICHES_AUTOMATISMES: Fiche[] = [
  {
    id: 'tables-produit',
    titre: 'Les tables de multiplication',
    regle: 'On peut retrouver un produit oublié à partir d’un produit connu : 7 × 8 = 7 × 7 + 7 = 56. Pour × 9, on fait × 10 puis on enlève une fois le nombre.',
    exemple: () => produitTable(entier(3, 9), entier(3, 9)),
  },
  {
    id: 'tables-facteur-manquant',
    titre: 'Retrouver un facteur (division)',
    regle: 'Pour trouver le facteur qui manque dans 7 × … = 56, on cherche 56 dans la table de 7 : 7 × 8 = 56, donc il manque 8, et 56 ÷ 7 = 8.',
    exemple: () => facteurManquant(entier(3, 9), entier(3, 9)),
  },
  {
    id: 'carres-par-coeur',
    titre: 'Les carrés à connaître par cœur',
    regle: 'Les carrés de 0 à 12 se connaissent par cœur : 1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144 (et 10³ = 1000). Pour 30², on calcule 3² = 9 et on écrit deux zéros : 900.',
    exemple: () => carreConnu(parmi([3, 4, 6, 7, 8, 9, 11, 12, 20, 30, 0.5, 0.3])),
  },
  {
    id: 'carre-inverse',
    titre: 'Retrouver un nombre à partir de son carré',
    regle: 'Pour compléter ?² = 49, on cherche le nombre positif qui, multiplié par lui-même, donne 49 : 7 × 7 = 49, donc ? = 7.',
    exemple: () => carreInverse(entier(3, 12)),
  },
  {
    id: 'decimaux-10-100-1000',
    titre: 'Multiplier ou diviser par 10, 100, 1000',
    regle: 'Multiplier par 10, 100 ou 1000 déplace la virgule de 1, 2 ou 3 rangs vers la droite ; diviser la déplace vers la gauche. Si besoin, on ajoute des zéros : 3,5 × 100 = 350 et 4 ÷ 100 = 0,04.',
    exemple: () => foisPuissanceDix(parmi([2.5, 3.7, 14.2, 0.6, 5, 48]), parmi([10, 100, 1000] as const), pile()),
  },
  {
    id: 'decimaux-addition',
    titre: 'Additionner et soustraire des décimaux de tête',
    regle: 'On ajoute les unités avec les unités, les dixièmes avec les dixièmes : 2,7 + 1,5 = 3 unités et 12 dixièmes, soit 4,2. Dix dixièmes font une unité.',
    exemple: () => sommeDecimaux(entier(11, 49) / 10, entier(11, 29) / 10),
  },
  {
    id: 'decimaux-produit',
    titre: 'Multiplier un décimal de tête',
    regle: 'On calcule sans les virgules, puis on place la virgule : le résultat a autant de chiffres après la virgule que les deux facteurs ensemble (0,3 × 4 = 1,2 ; 0,2 × 0,3 = 0,06). Multiplier par 0,5, c’est prendre la moitié.',
    exemple: () => produitDecimal(parmi([0.2, 0.3, 0.4, 0.5]), entier(3, 9)),
  },
  {
    id: 'fraction-de-nombre-mental',
    titre: 'Une fraction d’un nombre, de tête',
    regle: 'Pour prendre 3/4 de 20, on partage 20 en 4 parts égales (20 ÷ 4 = 5), puis on prend 3 parts : 5 × 3 = 15.',
    exemple: () => {
      const d = parmi([3, 4, 5, 10]);
      return fractionDeNombre(entier(1, d - 1), d, d * entier(2, 10));
    },
  },
  {
    id: 'fraction-decimale',
    titre: 'Écrire une fraction avec une virgule',
    regle: 'La fraction n/d est le quotient n ÷ d : 1/2 = 0,5 ; 1/4 = 0,25 ; 3/4 = 0,75 ; 1/5 = 0,2 ; 7/10 = 0,7. La barre de fraction n’est pas une virgule : 3/4 n’est pas 3,4.',
    exemple: () => {
      const [n, d] = parmi([[1, 2], [1, 4], [3, 4], [2, 5], [7, 10], [3, 20]] as const);
      return fractionEnDecimal(n, d);
    },
  },
  {
    id: 'fraction-somme-mentale',
    titre: 'Ajouter des fractions simples de tête',
    regle: 'On ajoute des parts de même taille : on écrit les fractions avec le même dénominateur, puis on ajoute les numérateurs (1/2 + 1/4 = 2/4 + 1/4 = 3/4). Le dénominateur ne s’additionne pas.',
    exemple: () => {
      const [a, b, c, d] = parmi([[1, 2, 1, 4], [1, 3, 1, 6], [3, 4, 1, 8], [1, 5, 2, 5], [2, 7, 3, 7]] as const);
      return sommeFractions(a, b, c, d);
    },
  },
  {
    id: 'pourcentage-simple',
    titre: '50 %, 10 % et 1 %',
    regle: '50 % d’un nombre, c’est sa moitié ; 10 %, c’est son dixième (on divise par 10) ; 1 %, c’est son centième (on divise par 100).',
    exemple: () => pourcentage(parmi([1, 10, 50]), 100 * entier(1, 9)),
  },
  {
    id: 'pourcentage-compose',
    titre: 'Les autres pourcentages, à partir de 10 % et 1 %',
    regle: 'On se ramène aux pourcentages simples : 20 % = 2 × 10 %, 5 % = la moitié de 10 %, 25 % = le quart, 75 % = 3 quarts. Ne divise jamais par le pourcentage lui-même : 20 % de 80 n’est pas 80 ÷ 20.',
    exemple: () => pourcentage(parmi([20, 30, 5, 25, 75]), 20 * entier(1, 10)),
  },
  {
    id: 'criteres-divisibilite',
    titre: 'Critères de divisibilité',
    regle: 'Par 2, 5 ou 10, on regarde le chiffre des unités (pair ; 0 ou 5 ; 0). Par 3 ou 9, on additionne tous les chiffres : la somme doit être dans la table de 3 ou de 9.',
    exemple: () => {
      const d = parmi([2, 3, 5, 9, 10]);
      return estDivisible(entier(100, 999), d);
    },
  },
  {
    id: 'chiffre-manquant',
    titre: 'Compléter un nombre pour qu’il soit divisible',
    regle: 'On additionne les chiffres connus, puis on cherche le chiffre qui amène la somme dans la table de 3 ou de 9. Pour 4■2 et 9 : 4 + 2 = 6, il faut ajouter 3 (6 + 3 = 9), donc 432.',
    exemple: () => {
      const n = String(entier(10, 99));
      return chiffreManquant(n[0], n[1], 3);
    },
  },
  {
    id: 'droite-graduee-lire',
    titre: 'Lire une droite graduée',
    regle: 'On trouve d’abord ce que vaut une graduation : l’écart entre deux nombres écrits, divisé par le nombre d’intervalles qui les séparent. Puis on compte les graduations jusqu’au point.',
    exemple: () => lireDroite(0, parmi([2, 5, 0.5]), 10, parmi([2, 5]), parmi([1, 3, 4, 6, 7, 8, 9])),
  },
  {
    id: 'droite-graduee-fraction',
    titre: 'Fractions sur une droite graduée',
    regle: 'Si l’unité (de 0 à 1) est partagée en 4 parts égales, chaque graduation vaut 1/4. Un point à 3 graduations de 0 a pour abscisse 3/4.',
    exemple: () => {
      const d = parmi([3, 4, 5]);
      return lireDroiteFraction(d, parmi([1, 2, d + 1, d + 2].filter((k) => k !== d)));
    },
  },
  {
    id: 'echelle-probabilites',
    titre: 'L’échelle des probabilités',
    regle: 'Une probabilité va de 0 (impossible) à 1 (certain) ; 1/2, c’est une chance sur deux. En dessous de 1/2, l’événement est peu probable ; au-dessus, il est probable.',
    exemple: () => {
      const n = entier(4, 10), r = entier(1, n - 1);
      return placerUrne(r, n - r, parmi(['rouge', 'bleu'] as const));
    },
  },
  {
    id: 'echelle-lire',
    titre: 'Lire une probabilité sur l’échelle',
    regle: 'L’échelle va de 0 à 1. Si elle est partagée en 4 intervalles égaux, une graduation vaut 1/4 : le point à 3 graduations de 0 indique 3/4.',
    exemple: () => {
      const n = parmi([4, 5, 10]);
      return lireEchelle(n, entier(1, n - 1));
    },
  },
  {
    id: 'symetrie-axiale-cases',
    titre: 'Symétrie axiale sur quadrillage',
    regle: 'Dans une symétrie axiale, la figure se retourne comme dans un miroir : chaque case et son image sont de part et d’autre de l’axe, à la même distance. On compte les carreaux jusqu’à l’axe, puis autant de l’autre côté.',
    exemple: () => imageAxiale(entier(2, 3), 8, 6, pile() ? 'v' : 'h'),
  },
  {
    id: 'symetrie-centrale-cases',
    titre: 'Symétrie centrale sur quadrillage',
    regle: 'Dans une symétrie de centre O, la figure fait un demi-tour autour de O : chaque case et son image sont de part et d’autre de O, à la même distance. Ce qui était en haut à gauche se retrouve en bas à droite.',
    exemple: () => imageCentrale(entier(2, 3), 8, 6, 'symetrie-centrale-cases'),
  },
];
