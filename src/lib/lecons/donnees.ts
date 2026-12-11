/** Cours du domaine « Données, probabilités, proportionnalité ». */
import type { Lecon } from './base';

export const LECONS_DONNEES: Record<string, Lecon> = {
  // ---------- Proportionnalité ----------
  proportionnalite: {
    intro: '1 kg de pommes coûte 3 €, 2 kg coûtent 6 €, 5 kg coûtent 15 € : le prix est toujours 3 fois la masse. On dit que le prix et la masse sont proportionnels.',
    mots: [
      ['Grandeur', 'ce qui se mesure : un prix, une masse, une durée…'],
      ['Coefficient de proportionnalité', 'le nombre par lequel on multiplie toujours'],
    ],
    parties: {
      'proportionnalite-reconnaitre': {
        texte: 'Deux grandeurs sont proportionnelles si on multiplie toujours par le même nombre. Ce n’est pas toujours le cas : à 20 ans, on n’est pas deux fois plus grand qu’à 10 ans.',
        methode: ['Dans un tableau : divise chaque nombre du bas par celui du haut.', 'Quotients tous égaux : c’est proportionnel. Un seul différent : non.', 'Sur un graphique : les points doivent être alignés avec l’origine.'],
        piege: 'Ajouter toujours le même nombre n’est pas de la proportionnalité. Un abonnement de 10 € plus 2 € par séance n’en est pas non plus.',
      },
      'proportionnalite-coefficient': {
        texte: 'C’est le nombre qui fait passer de la première ligne à la deuxième. Si 4 kg coûtent 10 €, le coefficient est 10 ÷ 4 = 2,5 : c’est le prix d’un kilo.',
        methode: ['Choisis une colonne complète.', 'Divise le nombre du bas par celui du haut.', 'Vérifie sur une autre colonne.'],
        piege: 'Attention au sens de la division : le bas par le haut, pas l’inverse.',
      },
      'proportionnalite-completer': {
        texte: 'Plusieurs chemins mènent à la réponse : multiplier par le coefficient, passer par l’unité, ou additionner deux colonnes. Si 2 kg coûtent 6 € et 3 kg coûtent 9 €, alors 5 kg coûtent 6 + 9 = 15 €.',
        methode: ['Trouve le coefficient avec une colonne complète.', 'Pour descendre, multiplie ; pour remonter, divise.', 'Vérifie que ta réponse a du sens.'],
        piege: 'Ajouter 2 en haut ne veut pas dire ajouter 2 en bas : si 3 cahiers coûtent 6 €, 5 cahiers coûtent 10 €, pas 8 €.',
      },
    },
  },
  pourcentages: {
    intro: '« −20 % », « 75 % de réussite », « batterie : 15 % » : un pourcentage est une fraction sur 100. 20 %, c’est 20 pour cent, donc 20/100.',
    parties: {
      'pourcentage-appliquer': {
        texte: '30 % de 50, c’est 50 × 30 ÷ 100 = 15. Les pourcentages simples vont plus vite : 50 % c’est la moitié, 25 % c’est le quart, 10 % on divise par 10, 1 % on divise par 100.',
        methode: ['Multiplie la quantité par le pourcentage, puis divise par 100.', 'Ou passe par 10 % : 10 % de 50 font 5, donc 30 % font 3 × 5 = 15.'],
        piege: '15 % de 240 n’est ni 15, ni 240 − 15 : c’est une part de 240.',
      },
      'pourcentage-evolution': {
        texte: 'Une veste à 40 € est soldée à −25 %. La réduction est 25 % de 40 €, soit 10 €. Le nouveau prix est 40 − 10 = 30 €.',
        methode: ['Calcule le montant de la hausse ou de la baisse : le pourcentage du prix de départ.', 'Hausse : ajoute-le. Baisse : retire-le.', 'Vérifie : après une baisse, le prix doit être plus petit.'],
        piege: 'Un pourcentage n’est pas une somme d’argent : −25 % ne veut pas dire −25 €.',
      },
      'pourcentage-calculer': {
        texte: '9 réponses justes sur 12, quel pourcentage ? On cherche ce que cela ferait sur 100 : 9 ÷ 12 = 0,75, soit 75 sur 100, donc 75 %.',
        methode: ['Divise la partie par le total.', 'Multiplie par 100.', 'Écris le signe %.'],
        piege: 'On divise la partie par le total, pas l’inverse : une partie ne dépasse jamais 100 % du total.',
      },
    },
  },
  ratio: {
    intro: 'Pour une grenadine, on met 1 volume de sirop pour 7 volumes d’eau : le ratio est 1 : 7. Un ratio compare des quantités en comptant des parts égales.',
    parties: {
      'ratio-partager': {
        texte: 'Partager 30 € selon le ratio 2 : 3, c’est faire 2 + 3 = 5 parts égales de 6 €. La première personne reçoit 2 parts (12 €), la seconde 3 parts (18 €).',
        methode: ['Additionne les nombres du ratio : c’est le nombre de parts.', 'Divise le total par ce nombre : c’est la valeur d’une part.', 'Multiplie pour chacun, et vérifie que la somme redonne le total.'],
        piege: 'Le ratio 2 : 3 ne donne pas les 2/3 du total au premier : il reçoit 2 parts sur 5, donc les 2/5.',
      },
      'ratio-completer': {
        texte: 'Un mélange est dans le ratio 3 : 4, et on a 12 L du premier liquide. Les 3 parts font 12 L, donc une part fait 4 L : il faut 4 × 4 = 16 L du second.',
        methode: ['Cherche à combien de parts correspond la quantité connue.', 'Divise pour avoir une part.', 'Multiplie par l’autre nombre du ratio.'],
        piege: 'On ne complète pas en ajoutant : de 3 à 12, on multiplie par 4, on n’ajoute pas 9.',
      },
    },
  },
  // ---------- Statistiques ----------
  effectifs: {
    intro: 'Dans une classe, 12 élèves viennent à pied, 8 en bus et 4 à vélo. Les statistiques servent à ranger, résumer et comparer ce genre d’informations.',
    mots: [
      ['Effectif', 'le nombre de fois où une réponse apparaît'],
      ['Fréquence', 'la part du total : effectif ÷ effectif total'],
    ],
    parties: {
      effectif: {
        texte: 'On compte combien de fois chaque réponse apparaît : l’effectif de « bus » est 8. En tout, il y a 12 + 8 + 4 = 24 élèves : c’est l’effectif total.',
        methode: ['Lis la bonne colonne du tableau.', 'Effectif total : additionne tous les effectifs.', 'Effectif manquant : le total moins tous les autres.'],
        piege: 'N’additionne que les effectifs, pas les valeurs écrites sur l’autre ligne.',
      },
      frequence: {
        texte: 'La fréquence dit quelle part du total représente une réponse. Pour le bus : 8 élèves sur 24, soit 8/24 = 1/3. Elle permet de comparer deux classes qui n’ont pas le même nombre d’élèves.',
        methode: ['Trouve l’effectif total.', 'Écris la fraction effectif sur total.', 'Simplifie-la, ou écris-la en décimal ou en pourcentage.'],
        piege: 'L’effectif est un nombre d’élèves (8), la fréquence est une part (1/3) : elle est toujours comprise entre 0 et 1.',
      },
    },
  },
  moyenne: {
    intro: 'Trois amis ont 4, 6 et 11 bonbons. Ils les mettent ensemble et les partagent équitablement : 21 ÷ 3 = 7 chacun. 7 est la moyenne.',
    parties: {
      moyenne: {
        texte: 'La moyenne est ce qu’aurait chacun si tout était partagé à parts égales. Elle est toujours entre la plus petite et la plus grande valeur : c’est un bon moyen de vérifier.',
        methode: ['Additionne toutes les valeurs.', 'Compte combien il y en a.', 'Divise la somme par ce nombre.'],
        piege: 'Ne t’arrête pas à la somme. Et les zéros comptent : 0, 4 et 8 sont trois valeurs, de moyenne 4.',
      },
      'moyenne-ponderee': {
        texte: '3 élèves ont eu 10 et 2 élèves ont eu 15. La somme des notes est 3 × 10 + 2 × 15 = 60, pour 5 élèves : la moyenne est 60 ÷ 5 = 12.',
        methode: ['Multiplie chaque valeur par son effectif.', 'Additionne ces produits.', 'Divise par l’effectif total.'],
        piege: 'On ne calcule pas (10 + 15) ÷ 2 = 12,5 : il y a plus de 10 que de 15, donc la moyenne est plus proche de 10.',
      },
    },
  },
  diagrammes: {
    intro: 'Un dessin vaut mieux qu’un long tableau : un diagramme montre d’un coup d’œil ce qui est le plus fréquent.',
    parties: {
      'diagramme-barres': {
        texte: 'Plus la barre est haute, plus l’effectif est grand. Tout se joue dans la graduation : une ligne de la grille peut valoir 1, 2, 5…',
        methode: ['Lis le titre et les deux axes.', 'Cherche ce que vaut une ligne de la grille.', 'Suis le haut de la barre jusqu’à l’axe vertical.'],
        piege: 'Une ligne ne vaut pas toujours 1 : regarde deux nombres écrits sur l’axe et compte les intervalles qui les séparent.',
      },
      'diagramme-circulaire': {
        texte: 'Le disque entier, c’est tout le monde : 100 %, ou 360°. La moitié du disque représente la moitié des réponses, un quart de disque en représente le quart.',
        methode: ['Regarde quelle fraction du disque occupe le secteur.', 'Pour trouver un effectif, prends cette fraction de l’effectif total.'],
        piege: 'Un diagramme circulaire montre des parts, pas des nombres : sans l’effectif total, on ne peut pas calculer un effectif.',
      },
    },
  },
  // ---------- Probabilités ----------
  'probabilites-vocabulaire': {
    intro: 'Pile ou face ? On ne peut pas savoir à l’avance, mais on sait que les deux côtés ont la même chance. Les probabilités servent à mesurer le hasard.',
    mots: [
      ['Expérience aléatoire', 'une expérience dont on ne peut pas prévoir le résultat'],
      ['Issue', 'un résultat possible'],
      ['Événement', 'ce qui peut arriver ; il est réalisé par une ou plusieurs issues'],
    ],
    parties: {
      'experience-aleatoire': {
        texte: 'Il faut deux conditions : connaître tous les résultats possibles, et ne pas pouvoir prévoir lequel sortira. Lancer un dé est une expérience aléatoire. Calculer 7 × 8 n’en est pas une : le résultat est connu d’avance.',
        methode: ['Peut-on faire la liste des résultats possibles ?', 'Peut-on prévoir lequel sortira ? Si non, l’expérience est aléatoire.'],
        piege: 'Rare ne veut pas dire prévisible : gagner à une loterie est très rare, mais reste aléatoire.',
      },
      'issues-evenement': {
        texte: 'Avec un dé, les issues sont 1, 2, 3, 4, 5 et 6. « Obtenir plus de 4 » est un événement : il est réalisé par les issues 5 et 6.',
        methode: ['Écris toutes les issues.', 'Entoure celles qui réalisent l’événement.', 'Toutes entourées : il est certain. Aucune : il est impossible.'],
        piege: '« Plus de 4 » ne compte pas le 4, mais « au moins 4 » le compte.',
      },
    },
  },
  probabilites: {
    intro: 'Une chance sur deux, une chance sur six… Une probabilité est un nombre compris entre 0 (impossible) et 1 (certain).',
    mots: [['Équiprobabilité', 'quand toutes les issues ont la même chance']],
    parties: {
      'probabilite-de': {
        texte: 'Un dé équilibré a 6 faces, qui ont toutes la même chance. Pour « obtenir un nombre pair », il y a 3 issues favorables (2, 4 et 6) sur 6 : la probabilité est 3/6 = 1/2.',
        methode: ['Compte toutes les issues : ce nombre va en bas.', 'Compte les issues favorables : ce nombre va en haut.', 'Simplifie la fraction si tu peux.'],
        piege: 'La probabilité n’est pas le nombre d’issues favorables (3), mais la part qu’elles représentent (3/6).',
      },
      'probabilite-urne': {
        texte: 'Un sac contient 2 boules rouges et 3 bleues, donc 5 boules en tout. La probabilité de tirer une rouge est 2/5.',
        methode: ['Compte toutes les boules du sac.', 'Compte celles qui conviennent.', 'Écris la fraction.'],
        piege: 'On divise par toutes les boules, pas seulement par les autres : 2/5, et non 2/3.',
      },
      'probabilite-roue': {
        texte: 'Une roue est partagée en 8 secteurs égaux, dont 3 bleus : la probabilité d’obtenir bleu est 3/8. C’est parce que les secteurs ont la même taille qu’on peut simplement les compter.',
        methode: ['Vérifie que les secteurs ont la même taille.', 'Compte tous les secteurs.', 'Compte ceux qui conviennent, puis écris la fraction.'],
        piege: 'Compte les secteurs, pas les couleurs : avec 3 bleus, 4 rouges et 1 jaune, la probabilité de bleu n’est pas 1/3.',
      },
    },
  },
  // ---------- Fonctions ----------
  'tableaux-valeurs': {
    intro: 'Le prix d’un taxi dépend de la distance, l’aire d’un carré dépend de son côté. Quand une grandeur dépend d’une autre, on dit qu’elle est « en fonction de » l’autre.',
    mots: [
      ['Formule', 'la règle qui permet de calculer une grandeur à partir d’une autre'],
      ['Tableau de valeurs', 'un tableau qui range les résultats d’une formule'],
    ],
    parties: {
      'fonction-calculer': {
        texte: 'La formule P = 3n + 5 est une machine : on y met n, elle rend P. Pour n = 2, elle rend 3 × 2 + 5 = 11. Un tableau de valeurs garde plusieurs de ces résultats.',
        methode: ['Remplace la lettre par sa valeur.', 'Calcule la multiplication en premier.', 'Termine par l’addition ou la soustraction.'],
        piege: '3n veut dire 3 × n : pour n = 4, 3n vaut 12, pas 34.',
      },
      'fonction-formule': {
        texte: 'On cherche la machine qui a fabriqué le tableau. Pour x = 1, 2, 3, si y vaut 7, 10, 13, il augmente de 3 à chaque fois : la formule commence par 3x. Pour x = 1, 3x vaut 3 et y vaut 7 : il manque 4. Donc y = 3x + 4.',
        methode: ['Regarde de combien y augmente quand x augmente de 1 : c’est le nombre placé devant x.', 'Compare avec la première colonne pour trouver ce qu’on ajoute.', 'Vérifie sur toutes les colonnes.'],
        piege: 'Une formule qui marche pour une colonne peut être fausse pour les autres : vérifie-les toutes.',
      },
    },
  },
  courbes: {
    intro: 'Une courbe raconte une histoire : la température d’une journée, la hauteur d’un ballon… L’axe horizontal donne souvent le temps, l’axe vertical ce qu’on mesure.',
    parties: {
      'courbe-image': {
        texte: '« Quelle température faisait-il à 14 h ? » On connaît l’heure, sur l’axe horizontal. On cherche la température, sur l’axe vertical.',
        methode: ['Pose ton doigt sur la valeur de l’axe horizontal.', 'Monte tout droit jusqu’à la courbe.', 'Va tout droit jusqu’à l’axe vertical, et lis.'],
        piege: 'Ne mélange pas les deux axes : regarde dans quelle unité on te demande de répondre.',
      },
      'courbe-antecedent': {
        texte: '« À quelle heure faisait-il 20 °C ? » C’est la question inverse : on connaît la température, sur l’axe vertical, et on cherche l’heure. Si la courbe monte puis redescend, il peut y avoir plusieurs réponses.',
        methode: ['Pars de la valeur sur l’axe vertical.', 'Va tout droit jusqu’à la courbe.', 'Descends jusqu’à l’axe horizontal, et lis.'],
        piege: 'Le maximum est la hauteur du point le plus haut ; le moment où il est atteint se lit sur l’autre axe.',
      },
    },
  },
};
