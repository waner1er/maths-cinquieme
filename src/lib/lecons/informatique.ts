/** Cours du domaine « Pensée informatique ». */
import type { Lecon } from './base';

export const LECONS_INFORMATIQUE: Record<string, Lecon> = {
  // ---------- Variables et séquences ----------
  variables: {
    intro: 'Dans un jeu, le score change sans arrêt. L’ordinateur le garde dans une variable : une boîte avec une étiquette, dans laquelle on range un nombre.',
    mots: [
      ['Variable', 'une boîte qui porte un nom et contient un nombre'],
      ['Séquence', 'des blocs exécutés l’un après l’autre, de haut en bas'],
    ],
    parties: {
      'variable-affecter': {
        texte: '« mettre score à 0 » vide la boîte et y range 0. « ajouter 1 à score » prend le nombre qui est dedans et lui ajoute 1.',
        methode: ['Dessine une boîte avec le nom de la variable.', '« mettre » : barre l’ancien nombre, écris le nouveau.', '« ajouter » : calcule avec le nombre qui est dans la boîte.'],
        piege: 'Quand a vaut 5, « ajouter 3 à a » donne 8. C’est « mettre a à 3 » qui donne 3.',
      },
      'variable-suivre': {
        texte: 'Avec plusieurs variables, on remplit un tableau. « mettre b à a + 2 » utilise la valeur de a à cet instant : si a change plus tard, b ne bouge pas.',
        methode: ['Fais un tableau : une colonne par variable.', 'Lis un bloc, puis écris une ligne avec les nouvelles valeurs.', 'Passe au bloc suivant, en partant de la dernière ligne.'],
        piege: 'Utilise toujours la dernière valeur écrite, pas celle du début du programme.',
      },
    },
  },
  'entrees-sorties': {
    intro: 'Une machine à jus : on y met une orange, il en sort un jus. Un programme fait pareil avec les nombres : une entrée, des calculs, une sortie.',
    mots: [
      ['Entrée', 'ce qu’on donne au programme, rangé dans « réponse »'],
      ['Sortie', 'ce que le programme dit à la fin'],
    ],
    parties: {
      'entree-sortie': {
        texte: 'Le bloc « demander » attend un nombre. Ce nombre passe ensuite dans chaque bloc de calcul, l’un après l’autre, jusqu’au bloc « dire ».',
        methode: ['Écris le nombre donné en entrée.', 'Suis les blocs de haut en bas, en notant chaque résultat.', 'Le dernier nombre est la sortie.'],
        piege: 'Chaque bloc part du résultat du bloc d’avant, pas de l’entrée.',
      },
      'entree-retrouver': {
        texte: 'On connaît la sortie, on cherche l’entrée : on rembobine le programme. Si le dernier bloc multipliait par 2, on commence par diviser par 2.',
        methode: ['Pars de la sortie.', 'Remonte les blocs de bas en haut, avec l’opération inverse : + devient −, × devient ÷.', 'Vérifie en relançant le programme à l’endroit.'],
        piege: 'On défait d’abord le dernier bloc, pas le premier.',
      },
    },
  },
  // ---------- Boucles ----------
  boucles: {
    intro: 'Dire dix fois « Bravo ! » avec dix blocs, c’est long. Avec « répéter 10 fois », un seul bloc suffit : c’est une boucle.',
    mots: [['Tour de boucle', 'une exécution de tous les blocs placés dans la boucle']],
    parties: {
      'boucle-tours': {
        texte: 'Seuls les blocs placés dans la mâchoire du bloc « répéter » sont répétés. Ceux d’avant et ceux d’après ne sont faits qu’une fois. Si une boucle de 3 tours en contient une de 4 tours, l’intérieur est fait 3 × 4 = 12 fois.',
        methode: ['Repère ce qui est dans la boucle et ce qui est dehors.', 'Compte les tours.', 'Boucle dans une boucle : multiplie les deux nombres de tours.'],
        piege: 'Pour deux boucles l’une dans l’autre, on multiplie : 3 × 4 = 12, et non 3 + 4 = 7.',
      },
      'boucle-valeur': {
        texte: 'À chaque tour, la variable repart de la valeur du tour précédent. Si n vaut 2 et qu’on répète 4 fois « ajouter 5 à n », n vaut à la fin 2 + 4 × 5 = 22.',
        methode: ['Note la valeur avant la boucle.', 'Écris une ligne par tour.', 'Arrête-toi quand tu as fait tous les tours.'],
        piege: 'N’oublie pas la valeur de départ, et compte juste : un tour de trop, et tout est faux.',
      },
    },
  },
  // ---------- Conditions ----------
  conditions: {
    intro: '« S’il pleut, je prends un parapluie, sinon des lunettes de soleil. » Un programme aussi peut choisir, selon qu’une condition est vraie ou fausse.',
    mots: [['Condition', 'une question à laquelle on répond par vrai ou faux : « n > 10 ? »']],
    parties: {
      'condition-branche': {
        texte: 'Le programme arrive à un carrefour : si la condition est vraie, il prend le chemin « alors » ; sinon, le chemin « sinon ». Jamais les deux.',
        methode: ['Remplace la variable par sa valeur dans la condition.', 'Vrai ou faux ?', 'Vrai : fais « alors ». Faux : fais « sinon ».'],
        piege: 'Attention à l’égalité : 10 > 10 est faux, car 10 n’est pas strictement plus grand que 10.',
      },
      'condition-valeur': {
        texte: 'Chaque chemin peut changer la variable à sa façon. Après le carrefour, les deux chemins se rejoignent et le programme continue.',
        methode: ['Teste la condition avec la valeur de départ.', 'Fais le calcul du bon chemin, et seulement celui-là.', 'Continue avec les blocs placés après le « si ».'],
        piege: 'La condition n’est testée qu’une fois : si la variable change ensuite, on ne revient pas en arrière.',
      },
    },
  },
  'boucles-conditions': {
    intro: 'Un jeu vérifie sans arrêt si tu as touché une pièce : c’est une condition, testée à chaque tour d’une boucle.',
    parties: {
      'boucle-condition-compter': {
        texte: 'À chaque tour, la variable change, puis on teste la condition. Elle peut être fausse aux premiers tours et vraie ensuite : on compte seulement les tours où elle est vraie.',
        methode: ['Fais un tableau, une ligne par tour.', 'Écris la valeur de la variable à ce tour.', 'Note vrai ou faux, puis compte les « vrai ».'],
        piege: 'Regarde l’ordre des blocs : si la variable change avant le « si », on teste avec la nouvelle valeur.',
      },
      'boucle-condition-valeur': {
        texte: 'Ici, une variable ne change qu’aux tours où la condition est vraie. Le tableau évite de se perdre.',
        methode: ['Une colonne par variable, plus une colonne « vrai ou faux ».', 'Remplis une ligne par tour, en suivant l’ordre des blocs.', 'La réponse est sur la dernière ligne.'],
        piege: 'Quand la condition est fausse, on saute le bloc, mais on fait quand même le reste du tour.',
      },
    },
  },
  // ---------- Lutin sur une grille ----------
  lutin: {
    intro: 'Le lutin obéit à la lettre : avancer, tourner… Pour savoir où il arrive, mets-toi à sa place et suis le programme, bloc après bloc.',
    parties: {
      'lutin-position': {
        texte: 'Deux choses changent : la case où il est, et la direction où il regarde. « avancer » change la case, « tourner » change la direction.',
        methode: ['Pose ton doigt sur le lutin et repère sa direction.', '« avancer » : déplace ton doigt, case par case.', '« tourner » : change de direction sans bouger.'],
        piege: 'Sa droite n’est pas toujours la tienne : s’il regarde vers le bas, sa droite est à ta gauche. Tourne la feuille dans ta tête.',
      },
      'lutin-orientation': {
        texte: 'Tourner à droite, c’est tourner comme les aiguilles d’une montre : haut, droite, bas, gauche, puis haut. À gauche, c’est l’inverse. Quatre quarts de tour du même côté ramènent au départ.',
        methode: ['Note la direction de départ.', 'Ne regarde que les blocs « tourner ».', 'Change de direction à chaque fois.'],
        piege: '« avancer » ne change jamais la direction : ignore ces blocs-là.',
      },
    },
  },
  'lutin-boucles': {
    intro: 'Pour dessiner un carré, le lutin répète 4 fois « avancer, tourner ». Avec une boucle, un long chemin tient en trois blocs.',
    parties: {
      'lutin-boucle-position': {
        texte: 'À chaque tour, il refait les mêmes blocs, mais il n’est plus au même endroit et ne regarde plus forcément dans la même direction.',
        methode: ['Fais le premier tour en entier.', 'Note sa case et sa direction.', 'Recommence à partir de là, jusqu’au dernier tour.'],
        piege: 'Le deuxième tour commence là où le premier s’est arrêté, pas à la case de départ.',
      },
      'lutin-distance': {
        texte: 'Pour compter les pas, inutile de suivre le chemin : les rotations ne comptent pas. 2 pas par tour, 5 tours : 10 pas, plus ceux faits hors de la boucle.',
        methode: ['Additionne les pas d’un seul tour.', 'Multiplie par le nombre de tours.', 'Ajoute les pas faits avant et après la boucle.'],
        piege: 'Le nombre de pas n’est pas la distance entre le départ et l’arrivée : en faisant un carré, il marche beaucoup et revient au même endroit.',
      },
    },
  },
};
