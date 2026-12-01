/** Fiches méthode du chapitre Puissances. */
import type { Fiche } from './fiche';
import { entier, pile } from '../outils';
import { puissanceSimple, ecrirePuissance, carrePlusProduit } from '../generators/carres';

export const FICHES_PUISSANCES: Fiche[] = [
  {
    id: 'carre-cube',
    titre: 'Carré et cube d’un nombre',
    regle: 'a² = a × a (le carré) et a³ = a × a × a (le cube). Attention : 5² = 5 × 5 = 25, pas 5 × 2.',
    exemple: () => (pile() ? puissanceSimple(entier(3, 12), 2) : puissanceSimple(entier(2, 5), 3)),
  },
  {
    id: 'ecrire-puissance',
    titre: 'Écrire un nombre comme une puissance',
    regle: 'Pour écrire 49 comme un carré, on cherche le nombre qui, multiplié par lui-même, donne 49 : 7 × 7 = 49, donc 49 = 7².',
    exemple: () => (pile() ? ecrirePuissance(entier(3, 12), 2) : ecrirePuissance(entier(2, 5), 3)),
  },
  {
    id: 'priorites-puissance',
    titre: 'Les puissances d’abord',
    regle: 'On calcule les puissances en premier, puis les multiplications, puis les additions. Dans 3 × 4², le carré ne porte que sur 4.',
    exemple: () => carrePlusProduit(),
  },
];
