/** Fiches méthode du chapitre Calcul littéral. */
import type { Fiche } from './fiche';
import { entier, coef, parmi, pile } from '../outils';
import { formuleDeNotion } from '../generators/formules';
import { calculer, ecrire, remonter, fois, plusOuMoins } from '../generators/programmes';
import { depuisTermes } from '../generators/substitution';
import { question as questionSommeProduit, modele } from '../generators/somme-produit';
import { question as questionVraiFaux, vert as egalitesSimples } from '../generators/vrai-faux';
import { contreExemple, conclure, reduirePreuve, FAUSSES_SIMPLES, SIMPLES_VRAIES, AVEC_CALCUL } from '../generators/demontrer';
import { developper, factoriser, lin } from '../generators/developper';
import { reduire } from '../generators/reduire';
import { addition, produit } from '../generators/equations';
import { resoudre, modeliser, billes, cahiers, age } from '../generators/problemes';
import { questionNombre, questionFormule, lineaires } from '../generators/motifs';

export const FICHES_LITTERAL: Fiche[] = [
  {
    id: 'formule-traduire',
    titre: 'Traduire des mots en formule',
    regle: 'Double → 2x, triple → 3x, carré → x², augmenté de 5 → x + 5, successeur → n + 1. On met des parenthèses quand on multiplie une somme : le triple de x + 2 s’écrit 3(x + 2).',
    exemple: () => formuleDeNotion('formule-traduire'),
  },
  {
    id: 'formule-geometrie',
    titre: 'Formules d’aire et de périmètre',
    regle: 'Périmètre : on additionne les longueurs de tous les côtés. Aire d’un rectangle : longueur × largeur ; aire d’un carré : côté × côté.',
    exemple: () => formuleDeNotion('formule-geometrie'),
  },
  {
    id: 'programme-appliquer',
    titre: 'Appliquer un programme de calcul',
    regle: 'On part du nombre choisi et on applique les étapes dans l’ordre, une par une, en notant chaque résultat.',
    exemple: () => calculer([fois(entier(2, 5)), plusOuMoins(entier(2, 4))], entier(5, 10)),
  },
  {
    id: 'programme-expression',
    titre: 'Écrire un programme en fonction de x',
    regle: 'On applique chaque étape à x comme si c’était un nombre. Quand on multiplie une somme, on met des parenthèses : (x + 3) × 2 s’écrit 2(x + 3).',
    exemple: () => ecrire([plusOuMoins(entier(2, 9)), fois(entier(2, 6))]),
  },
  {
    id: 'programme-remonter',
    titre: 'Remonter un programme de calcul',
    regle: 'On part du résultat et on remonte les étapes de la fin vers le début, avec les opérations inverses : + devient −, × devient ÷.',
    exemple: () => remonter([fois(entier(2, 6)), plusOuMoins(entier(2, 9))], entier(2, 12)),
  },
  {
    id: 'substitution',
    titre: 'Remplacer une lettre par un nombre',
    regle: 'On remplace la lettre par sa valeur, en rétablissant les signes × cachés (3x = 3 × x), puis on calcule en respectant les priorités.',
    exemple: () => depuisTermes([[coef(9), 1], [entier(1, 20), 0]], entier(2, 10)),
  },
  {
    id: 'substitution-carre',
    titre: 'Une expression avec un carré',
    regle: 'x² = x × x : on calcule le carré avant de multiplier, donc 2x² = 2 × x² et non (2x)². Le carré d’un nombre négatif est positif.',
    exemple: () => depuisTermes([[coef(4), 2], [entier(1, 9), 0]], pile() ? entier(2, 5) : -entier(2, 4)),
  },
  {
    id: 'somme-produit',
    titre: 'Somme ou produit ?',
    regle: 'C’est la dernière opération à effectuer qui donne la nature de l’expression : une addition ou une soustraction → une somme ; une multiplication → un produit.',
    exemple: () => questionSommeProduit(modele(parmi(['vert', 'orange'] as const))),
  },
  {
    id: 'tester-egalite',
    titre: 'Tester une égalité',
    regle: 'Une égalité est fausse s’il existe une seule valeur de x pour laquelle les deux membres sont différents (un contre-exemple). Pour qu’elle soit vraie, il faut une règle de calcul valable pour tout x.',
    exemple: () => questionVraiFaux(parmi(egalitesSimples)),
  },
  {
    id: 'contre-exemple',
    titre: 'Trouver un contre-exemple',
    regle: 'Pour montrer qu’une affirmation est fausse, un seul contre-exemple suffit : une valeur pour laquelle elle ne marche pas.',
    exemple: () => contreExemple(parmi(FAUSSES_SIMPLES)),
  },
  {
    id: 'demonstration',
    titre: 'Exemples ou démonstration ?',
    regle: 'Des exemples qui marchent ne prouvent rien : il resterait toutes les autres valeurs. Un calcul avec une lettre, valable pour toutes les valeurs, est une démonstration.',
    exemple: () => conclure(parmi(['essais', 'contre-exemple', 'preuve'] as const), SIMPLES_VRAIES, FAUSSES_SIMPLES),
  },
  {
    id: 'demonstration-calcul',
    titre: 'Démontrer par le calcul',
    regle: 'On écrit les nombres avec une lettre (n, puis n + 1 pour le suivant…), puis on réduit l’expression pour faire apparaître la propriété.',
    exemple: () => reduirePreuve(parmi(AVEC_CALCUL)),
  },
  {
    id: 'developper',
    titre: 'Développer',
    regle: 'k(a + b) = ka + kb et k(a − b) = ka − kb : on multiplie k par chaque terme de la parenthèse, puis on réduit.',
    exemple: () => developper(coef(9), 0, lin(1, entier(2, 9) * (pile() ? 1 : -1))),
  },
  {
    id: 'factoriser',
    titre: 'Factoriser',
    regle: 'ka + kb = k(a + b) : on cherche le plus grand facteur commun k à tous les termes et on le met devant la parenthèse.',
    exemple: () => factoriser(coef(9), 0, lin(1, entier(2, 9) * (pile() ? 1 : -1))),
  },
  {
    id: 'reduire',
    titre: 'Réduire une expression',
    regle: 'On regroupe les termes de même nature : ax + bx = (a + b)x. On n’additionne pas des x avec des nombres, ni des x avec des x².',
    exemple: () => reduire([[coef(9), 1], [entier(1, 9), 0], [coef(9), 1]]),
  },
  {
    id: 'equation-addition',
    titre: 'Résoudre x + b = c',
    regle: 'On fait l’opération inverse dans les deux membres de l’égalité. Pour x + 4 = 11, on soustrait 4 (x = 7) ; pour x − 4 = 11, on ajoute 4 (x = 15).',
    exemple: () => {
      const b = entier(2, 20);
      return addition(pile() ? b : -b, b + entier(2, 20));
    },
  },
  {
    id: 'equation-produit',
    titre: 'Résoudre ax = c',
    regle: '3x veut dire 3 × x. Pour isoler x, on divise les deux membres par 3 : 3x = 12 donne x = 12 ÷ 3 = 4.',
    exemple: () => produit(coef(9), entier(2, 10)),
  },
  {
    id: 'probleme-resoudre',
    titre: 'Résoudre un problème avec une équation',
    regle: 'On choisit l’inconnue x, on traduit l’énoncé par une équation, on la résout, puis on vérifie la réponse dans l’énoncé.',
    exemple: () => resoudre(pile() ? billes(entier(3, 15), entier(5, 30)) : cahiers(entier(2, 6), entier(2, 5))),
  },
  {
    id: 'mise-en-equation',
    titre: 'Mettre un problème en équation',
    regle: 'On suit l’histoire dans l’ordre : on part de x, on applique ce qui se passe (on ajoute, on enlève, on multiplie), et on écrit que c’est égal au résultat donné.',
    exemple: () => modeliser(pile() ? age(entier(2, 15), entier(5, 14)) : cahiers(entier(2, 6), entier(2, 5))),
  },
  {
    id: 'motif-etape',
    titre: 'Compter les carrés d’un motif',
    regle: 'On regarde combien de carrés on ajoute à chaque étape, on trouve la formule en fonction de n, puis on remplace n par le numéro de l’étape.',
    exemple: () => questionNombre(parmi(lineaires), entier(4, 10)),
  },
  {
    id: 'motif-formule',
    titre: 'La formule d’un motif',
    regle: 'On décrit comment l’étape n est construite (rangées, branches, côtés, coins) et on l’écrit avec la lettre n.',
    exemple: () => questionFormule(parmi(lineaires)),
  },
];
