/** Fiches méthode du chapitre Nombres relatifs. */
import type { Fiche } from './fiche';
import { entier, pile } from '../outils';
import { oppose, distanceZero, comparer, addition, soustraction, rel } from '../generators/relatifs';

export const FICHES_RELATIFS: Fiche[] = [
  {
    id: 'relatifs-oppose',
    titre: 'Opposé et distance à zéro',
    regle: 'La distance à zéro d’un nombre, c’est ce nombre sans son signe. Son opposé a la même distance à zéro et le signe contraire : −7 et 7 sont opposés.',
    exemple: () => (pile() ? oppose(rel(20)) : distanceZero(-entier(2, 30))),
  },
  {
    id: 'relatifs-comparer',
    titre: 'Comparer des nombres relatifs',
    regle: 'Un nombre négatif est plus petit qu’un nombre positif. Entre deux nombres négatifs, le plus petit est le plus éloigné de zéro : −8 < −3.',
    exemple: () => comparer(-entier(2, 9), -entier(10, 15)),
  },
  {
    id: 'relatifs-addition',
    titre: 'Additionner des nombres relatifs',
    regle: 'Même signe : on additionne les distances à zéro et on garde ce signe. Signes contraires : on soustrait les distances à zéro et on garde le signe du nombre le plus éloigné de zéro.',
    exemple: () => addition(-entier(2, 15), entier(2, 15)),
  },
  {
    id: 'relatifs-soustraction',
    titre: 'Soustraire un nombre relatif',
    regle: 'Soustraire un nombre, c’est ajouter son opposé : 3 − (−5) = 3 + 5 et 2 − 7 = 2 + (−7).',
    exemple: () => soustraction(rel(15), rel(15)),
  },
];
