/** Fiches méthode du domaine « Pensée informatique » (phase 6). */
import type { Fiche } from './fiche';
import { entier, entierSauf, parmi, pile } from '../outils';
import { affecterSimple, affecterRemplacer, suivreSimple } from '../generators/variables';
import { quelleSortie, programmeEtapes, retrouverEntree } from '../generators/entrees-sorties';
import { toursSimple, toursImbriques, ajoutsRepetes, compteur } from '../generators/boucles';
import { brancheSimple, siValeur } from '../generators/conditions';
import { compterAvecCondition, boucleSi } from '../generators/boucles-conditions';
import { positionSimple, orientationSimple } from '../generators/lutin';
import { positionBoucle, distance } from '../generators/lutin-boucles';
import { avancer, repeter, tourner } from '../blocs';

const PAIRES: [string, string][] = [
  ['Grand', 'Petit'],
  ['Oui', 'Non'],
];

export const FICHES_INFORMATIQUE: Fiche[] = [
  {
    id: 'variable-affecter',
    titre: 'Mettre et ajouter',
    regle: 'Une variable est une case qui garde un nombre. « mettre a à 5 » efface l’ancienne valeur et la remplace par 5 ; « ajouter 3 à a » augmente a de 3.',
    exemple: () => (pile() ? affecterSimple(entier(2, 15), entier(2, 9)) : affecterRemplacer(entier(2, 9), entier(10, 20))),
  },
  {
    id: 'variable-suivre',
    titre: 'Suivre plusieurs variables',
    regle: 'Les blocs s’exécutent un par un, de haut en bas. Après chaque bloc, on note la nouvelle valeur de chaque variable : c’est elle qu’utilisent les blocs suivants.',
    exemple: () => suivreSimple(entier(2, 10), entier(2, 9), entier(2, 9)),
  },
  {
    id: 'entree-sortie',
    titre: 'Entrée et sortie d’un programme',
    regle: '« demander … et attendre » lit un nombre (l’entrée), rangé dans le bloc « réponse ». Le programme le transforme bloc après bloc, puis le lutin dit le résultat (la sortie).',
    exemple: () => quelleSortie(programmeEtapes([{ k: '×', n: entier(2, 5) }, { k: '+', n: entier(2, 9) }]), entier(2, 12)),
  },
  {
    id: 'entree-retrouver',
    titre: 'Retrouver l’entrée',
    regle: 'Pour retrouver le nombre de départ, on remonte le programme depuis la fin, en faisant les opérations inverses : soustraire au lieu d’ajouter, diviser au lieu de multiplier.',
    exemple: () => retrouverEntree([{ k: '+', n: entier(2, 9) }, { k: '×', n: entier(2, 5) }], entier(2, 12)),
  },
  {
    id: 'boucle-tours',
    titre: 'Compter les tours d’une boucle',
    regle: '« répéter n fois » exécute n fois les blocs qui sont dedans, et seulement ceux-là. Une boucle dans une boucle : on multiplie les nombres de tours.',
    exemple: () => (pile() ? toursSimple(entier(3, 8), 'Hop', pile()) : toursImbriques(entier(2, 4), entier(2, 5), 'Hop', false)),
  },
  {
    id: 'boucle-valeur',
    titre: 'Une variable dans une boucle',
    regle: 'On note la valeur de la variable avant la boucle, puis après chaque tour : chaque tour part de la valeur laissée par le tour précédent.',
    exemple: () => (pile() ? ajoutsRepetes(entier(0, 10), entier(3, 6), entier(2, 9)) : compteur(entier(3, 5), 1, 1, 's')),
  },
  {
    id: 'condition-branche',
    titre: 'Si … alors … sinon',
    regle: 'On remplace la variable par sa valeur et on teste la condition (attention, 5 > 5 est faux). Si elle est vraie, on fait seulement la partie « alors » ; sinon, seulement la partie « sinon ».',
    exemple: () => brancheSimple(entierSauf(1, 20, [10]), pile() ? '>' : '<', 10, parmi(PAIRES)),
  },
  {
    id: 'condition-valeur',
    titre: 'Une variable modifiée par un « si »',
    regle: 'Une seule des deux parties du « si » est exécutée, selon que la condition est vraie ou fausse. Ensuite, le programme continue avec le bloc suivant.',
    exemple: () => siValeur(entierSauf(1, 20, [10]), pile() ? '>' : '<', 10, entier(2, 9), 2),
  },
  {
    id: 'boucle-condition-compter',
    titre: 'Une condition dans une boucle',
    regle: 'À chaque tour, on calcule la nouvelle valeur de la variable, puis on teste la condition avec cette valeur : le bloc du « si » n’est fait qu’aux tours où elle est vraie.',
    exemple: () => compterAvecCondition(0, entier(4, 6), 1, '>', entier(1, 3), 'Hop'),
  },
  {
    id: 'boucle-condition-valeur',
    titre: 'Suivre une boucle avec une condition',
    regle: 'On fait un tableau : numéro du tour, valeurs des variables, condition vraie ou fausse. On remplit une ligne par tour, dans l’ordre des blocs.',
    exemple: () => boucleSi(entier(4, 6), '>', entier(1, 3), entier(2, 9)),
  },
  {
    id: 'lutin-position',
    titre: 'Déplacer un lutin',
    regle: '« avancer de 3 » : le lutin fait 3 pas dans la direction où il regarde. « tourner à droite » : il tourne d’un quart de tour dans le sens des aiguilles d’une montre, sans avancer.',
    exemple: () => positionSimple([6, 5]),
  },
  {
    id: 'lutin-orientation',
    titre: 'Direction du lutin',
    regle: 'Seuls les blocs « tourner » changent la direction. À droite : haut → droite → bas → gauche → haut ; à gauche, dans l’autre sens.',
    exemple: () => orientationSimple([6, 5], 2),
  },
  {
    id: 'lutin-boucle-position',
    titre: 'Déplacements répétés',
    regle: 'On suit le lutin tour après tour : à chaque tour, il refait tous les blocs de la boucle, en partant de la case et de la direction où le tour précédent l’a laissé.',
    exemple: () => positionBoucle(() => [repeter(entier(2, 3), avancer(entier(1, 2)), tourner(pile() ? 'droite' : 'gauche'))], [6, 5]),
  },
  {
    id: 'lutin-distance',
    titre: 'Compter les pas',
    regle: 'Le nombre de pas d’une boucle, c’est le nombre de pas d’un tour multiplié par le nombre de tours. On ajoute les pas faits avant et après la boucle.',
    exemple: () => distance(entier(1, 3), entier(2, 5), [entier(1, 4)], 0),
  },
];
