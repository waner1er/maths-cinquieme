/** Fiches méthode du domaine « Données, probabilités, proportionnalité » (et de l'échelle des probabilités). */
import type { Fiche } from './fiche';
import { entier, parmi, pile } from '../outils';
import { abscisses, reconnaitreTableau, coefficient, completer } from '../generators/proportionnalite';
import { appliquer, evolution, calculer } from '../generators/pourcentages';
import { partager, completerRatio } from '../generators/ratio';
import { CARACTERES, effectifsAuHasard, lireTableau, frequence } from '../generators/effectifs';
import { valeursMoyenne, moyenneListe, moyennePonderee } from '../generators/moyenne';
import { ENQUETES, barresAuHasard, lireBarres, partsAuHasard, lireCirculaire } from '../generators/diagrammes';
import { aleatoire, issuesFavorables } from '../generators/probabilites-vocabulaire';
import { evenements, probaDe, probaUrne, probaRoue } from '../generators/probabilites';
import { calculerFormule, retrouverFormule } from '../generators/tableaux-valeurs';
import { SITUATIONS, valeurs, lireImage, lireAntecedent } from '../generators/courbes';
import { placerUrne, lireEchelle } from '../generators/auto-probabilites';

const grille = { ypas: 1, lignes: 12, yetiquette: 2 };

export const FICHES_DONNEES: Fiche[] = [
  {
    id: 'proportionnalite-reconnaitre',
    titre: 'Reconnaître la proportionnalité',
    regle: 'Deux grandeurs sont proportionnelles si on passe de l’une à l’autre en multipliant toujours par le même nombre (le coefficient) : dans un tableau, tous les quotients 2e ligne ÷ 1re ligne sont égaux. Sur un graphique, les points sont alignés avec l’origine du repère.',
    exemple: () => {
      const xs = abscisses(3, 9), k = entier(2, 6);
      return reconnaitreTableau(xs, pile() ? xs.map((x) => k * x) : xs.map((x) => x + k));
    },
  },
  {
    id: 'proportionnalite-coefficient',
    titre: 'Le coefficient de proportionnalité',
    regle: 'Le coefficient est le nombre par lequel on multiplie la 1re ligne pour obtenir la 2e. On le trouve en divisant un nombre de la 2e ligne par le nombre du dessus.',
    exemple: () => coefficient(abscisses(3, 10), entier(2, 9)),
  },
  {
    id: 'proportionnalite-completer',
    titre: 'Compléter un tableau de proportionnalité',
    regle: 'On cherche le coefficient avec une colonne complète, puis on multiplie par ce coefficient (ou on divise pour remonter à la 1re ligne). On peut aussi passer par l’unité : si 3 cahiers coûtent 6 €, un cahier coûte 2 €.',
    exemple: () => completer(abscisses(4, 10), entier(2, 9), entier(0, 3), pile() ? 1 : 2),
  },
  {
    id: 'pourcentage-appliquer',
    titre: 'Appliquer un pourcentage',
    regle: 'Prendre t % d’une quantité, c’est la multiplier par t puis diviser par 100 : 15 % de 240 = 240 × 15 ÷ 100 = 36. Pour 10 %, 25 % ou 50 %, on peut diviser directement par 10, 4 ou 2.',
    exemple: () => appliquer(parmi([10, 15, 20, 30, 40]), 20 * entier(2, 20)),
  },
  {
    id: 'pourcentage-evolution',
    titre: 'Hausse et baisse en pourcentage',
    regle: 'On calcule d’abord le montant de la hausse (ou de la baisse) : t % du prix de départ. Puis on l’ajoute au prix de départ (ou on le retire).',
    exemple: () => evolution(20 * entier(2, 10), parmi([10, 20, 25, 50]), pile()),
  },
  {
    id: 'pourcentage-calculer',
    titre: 'Calculer un pourcentage',
    regle: 'Pour savoir quel pourcentage représente une partie, on divise la partie par le total, puis on écrit le résultat sur 100 : 12 sur 50 = 0,24 = 24/100 = 24 %.',
    exemple: () => {
      const total = parmi([20, 25, 50]);
      return calculer((total / 10) * entier(1, 9), total);
    },
  },
  {
    id: 'ratio-partager',
    titre: 'Partager selon un ratio',
    regle: 'Partager selon le ratio 2 : 3, c’est faire 2 + 3 = 5 parts égales : l’un reçoit 2 parts, l’autre 3. On calcule d’abord la valeur d’une part (total ÷ nombre de parts).',
    exemple: () => {
      const [a, b] = parmi([[1, 2], [2, 3], [3, 4], [1, 4], [3, 5]]);
      return partager((a + b) * entier(2, 12), [a, b], entier(0, 1));
    },
  },
  {
    id: 'ratio-completer',
    titre: 'Utiliser un ratio',
    regle: 'Un ratio 3 : 4 veut dire 3 parts pour 4 parts, toutes égales. Si les 3 parts font 12, une part vaut 4, et les 4 parts font 16.',
    exemple: () => {
      const [a, b] = parmi([[2, 3], [3, 4], [1, 2], [3, 5]]);
      return completerRatio(a, b, entier(2, 6), pile(), pile());
    },
  },
  {
    id: 'effectif',
    titre: 'Effectifs',
    regle: 'L’effectif d’une valeur est le nombre de fois où elle apparaît. L’effectif total est la somme de tous les effectifs.',
    exemple: () => {
      const c = parmi(CARACTERES);
      return lireTableau(c, effectifsAuHasard(c.valeurs.length, 9), pile() ? 'total' : 'manquant');
    },
  },
  {
    id: 'frequence',
    titre: 'Fréquence',
    regle: 'La fréquence d’une valeur est son effectif divisé par l’effectif total : 6 sur 24 donne 6/24 = 1/4 = 0,25 = 25 %. On peut l’écrire en fraction, en décimal ou en pourcentage.',
    exemple: () => {
      const c = parmi(CARACTERES);
      const e = effectifsAuHasard(c.valeurs.length, 8, parmi([10, 20]));
      return frequence(c, e, entier(0, e.length - 1));
    },
  },
  {
    id: 'moyenne',
    titre: 'Calculer une moyenne',
    regle: 'Moyenne = somme des valeurs ÷ nombre de valeurs. La moyenne de 12, 15 et 9 est (12 + 15 + 9) ÷ 3 = 36 ÷ 3 = 12.',
    exemple: () => moyenneListe(valeursMoyenne(parmi([3, 4]), 6, 20, 0)),
  },
  {
    id: 'moyenne-ponderee',
    titre: 'Moyenne à partir d’un tableau',
    regle: 'Chaque valeur compte autant de fois que son effectif : on additionne les produits valeur × effectif, puis on divise par l’effectif total (et non par le nombre de colonnes).',
    exemple: () => {
      for (;;) {
        const v = [entier(5, 9), entier(10, 14), entier(15, 19)], e = [entier(1, 5), entier(1, 5), entier(1, 5)];
        const S = v.reduce((s, x, i) => s + x * e[i], 0), N = e[0] + e[1] + e[2];
        if (S % N === 0) return moyennePonderee(v, e);
      }
    },
  },
  {
    id: 'diagramme-barres',
    titre: 'Lire un diagramme en barres',
    regle: 'La hauteur de chaque barre est l’effectif de la valeur. On regarde d’abord ce que vaut une ligne de la grille, puis on suit le haut de la barre jusqu’à l’axe vertical.',
    exemple: () => {
      const e = parmi(ENQUETES), g = { graduation: 2, etiquette: 5, max: 20 };
      return lireBarres(e, barresAuHasard(e, 4, g), g, 'lire');
    },
  },
  {
    id: 'diagramme-circulaire',
    titre: 'Lire un diagramme circulaire',
    regle: 'Chaque secteur représente une fraction du disque, donc de l’effectif total : un quart du disque, c’est un quart des réponses. Le disque entier fait 360°.',
    exemple: () => {
      const e = parmi(ENQUETES), total = parmi([4, 8]);
      return lireCirculaire(e, partsAuHasard(e, 3, total), total, pile() ? 'fraction' : 'effectif', total * entier(3, 10));
    },
  },
  {
    id: 'experience-aleatoire',
    titre: 'Expérience aléatoire et issues',
    regle: 'Une expérience est aléatoire quand on connaît tous les résultats possibles sans pouvoir prévoir celui qu’on obtiendra. Ces résultats possibles s’appellent les issues.',
    exemple: () => (pile() ? aleatoire(parmi(['lancer un dé et noter le nombre obtenu', 'tirer une carte au hasard dans un jeu bien mélangé', 'lancer une pièce et regarder la face visible']), true) : aleatoire(parmi(['calculer 7 × 8', 'compter les jours de la semaine']), false)),
  },
  {
    id: 'issues-evenement',
    titre: 'Événements',
    regle: 'Un événement est réalisé par certaines issues : avec un dé, « obtenir un nombre pair » est réalisé par 2, 4 et 6. Un événement réalisé par toutes les issues est certain ; par aucune, il est impossible.',
    exemple: () => issuesFavorables(6, parmi(evenements(6, false))),
  },
  {
    id: 'probabilite-de',
    titre: 'Probabilité avec un dé',
    regle: 'Quand toutes les issues ont la même chance (dé équilibré), probabilité = nombre d’issues favorables ÷ nombre total d’issues. Une probabilité est toujours comprise entre 0 et 1.',
    exemple: () => probaDe(6, parmi(evenements(6, false))),
  },
  {
    id: 'probabilite-urne',
    titre: 'Probabilité avec une urne',
    regle: 'On tire une boule au hasard : chaque boule a la même chance. Probabilité de tirer une boule rouge = nombre de boules rouges ÷ nombre total de boules.',
    exemple: () => probaUrne({ rouge: entier(1, 6), bleu: entier(1, 6) }, [parmi(['rouge', 'bleu'] as const)]),
  },
  {
    id: 'probabilite-roue',
    titre: 'Probabilité avec une roue',
    regle: 'Si les secteurs ont la même taille, chacun a la même chance d’être obtenu. Probabilité = nombre de secteurs qui conviennent ÷ nombre total de secteurs.',
    exemple: () => probaRoue({ rouge: entier(1, 4), bleu: entier(1, 3), jaune: 1 }, [parmi(['rouge', 'bleu'] as const)]),
  },
  {
    id: 'fonction-calculer',
    titre: 'Calculer avec une formule',
    regle: 'Une formule donne une grandeur en fonction d’une autre : P = 3n + 5 donne le prix P en fonction du nombre n. Pour calculer P, on remplace n par sa valeur et on respecte les priorités : pour n = 4, P = 3 × 4 + 5 = 17.',
    exemple: () => calculerFormule({ a: entier(2, 9), b: entier(2, 20) }, entier(2, 10)),
  },
  {
    id: 'fonction-formule',
    titre: 'Retrouver une formule',
    regle: 'Une formule doit marcher pour toutes les colonnes du tableau, pas seulement pour la première. Quand x augmente de 1, y augmente toujours du nombre qui multiplie x.',
    exemple: () => retrouverFormule({ a: entier(2, 6), b: entier(1, 5) }, [1, 2, 3, 4]),
  },
  {
    id: 'courbe-image',
    titre: 'Lire une valeur sur une courbe',
    regle: 'Sur un graphique, on choisit la grandeur de l’axe horizontal et on lit l’autre sur l’axe vertical. On part de la valeur sur l’axe horizontal, on monte jusqu’à la courbe, puis on lit sur l’axe vertical.',
    exemple: () => {
      const s = parmi(SITUATIONS);
      return lireImage(s, valeurs(s.croissante, grille), grille, entier(1, 8));
    },
  },
  {
    id: 'courbe-antecedent',
    titre: 'Trouver à quel moment',
    regle: 'Pour savoir quand une grandeur atteint une valeur, on part de cette valeur sur l’axe vertical, on va jusqu’à la courbe, puis on descend lire l’axe horizontal. Le maximum se lit au point le plus haut de la courbe.',
    exemple: () => {
      const s = parmi(SITUATIONS.filter((x) => x.croissante));
      return lireAntecedent(s, valeurs(true, grille), grille, entier(1, 8));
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
];
