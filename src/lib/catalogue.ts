/**
 * Catalogue de tous les thèmes et automatismes : titres, chapitres, notions,
 * sans les générateurs. Il sert à l'accueil, qui liste les thèmes des quatre
 * pages (une par domaine) sans charger leurs générateurs.
 *
 * Les identifiants servent dans les adresses (#reduire/rouge) : ne jamais les renommer.
 */
import { DOMAINES, type Chapitre, type InfoTheme, type Page } from './types';

// Domaines « Nombres et calculs » et « Données, probabilités, proportionnalité »
export const INFOS_THEMES: InfoTheme[] = [
  { id: 'priorites', chapitre: 'Opérations', attendus: ['Enchaîner des opérations et appliquer les priorités opératoires', 'Diviser par un décimal'], titre: 'Priorités opératoires', resume: 'Enchaîner les opérations, diviser par un décimal', notions: ['priorites-produit', 'priorites-parentheses', 'priorites-gauche-droite', 'division-decimal'] },
  { id: 'arithmetique', chapitre: 'Opérations', attendus: ['Multiples et diviseurs', 'Critères de divisibilité par 3 et 9', 'Nombres premiers jusqu’à 30 et décomposition en facteurs premiers'], titre: 'Multiples et diviseurs', resume: 'Divisibilité, nombres premiers, décomposition', notions: ['divisibilite', 'diviseurs', 'multiples', 'nombres-premiers', 'decomposition'] },
  { id: 'relatifs', chapitre: 'Nombres relatifs', attendus: ['Opposé et distance à zéro', 'Comparer et ranger des nombres relatifs', 'Additionner, soustraire, enchaîner des opérations, utiliser et simplifier les parenthèses'], titre: 'Nombres relatifs', resume: 'Comparer, additionner, soustraire', notions: ['relatifs-oppose', 'relatifs-comparer', 'relatifs-addition', 'relatifs-soustraction'] },
  { id: 'fractions-egales', chapitre: 'Fractions', attendus: ['Reconnaître des fractions égales', 'Simplifier une fraction', 'Mettre des fractions au même dénominateur'], titre: 'Fractions égales', resume: 'Compléter, simplifier, même dénominateur', notions: ['fractions-egales', 'fractions-simplifier', 'fractions-denominateur-commun'] },
  { id: 'fractions-comparer', chapitre: 'Fractions', attendus: ['Comparer des fractions'], titre: 'Comparer des fractions', resume: 'Même dénominateur, à 1, dénominateurs différents', notions: ['fractions-comparer-meme-den', 'fractions-comparer-meme-num', 'fractions-comparer'] },
  { id: 'fractions-addition', chapitre: 'Fractions', attendus: ['Additionner et soustraire des fractions de dénominateurs quelconques'], titre: 'Additionner et soustraire', resume: 'Mettre au même dénominateur, puis calculer', notions: ['fractions-addition-meme-den', 'fractions-addition', 'fractions-entier'] },
  { id: 'fractions-quantite', chapitre: 'Fractions', attendus: ['Calculer une fraction d’une quantité', 'Résoudre des problèmes avec des fractions'], titre: 'Fraction d’une quantité', resume: 'Prendre 3/4 de 20, petits problèmes', notions: ['fraction-quantite', 'fraction-proportion', 'fraction-restante', 'fraction-retrouver-tout'] },
  { id: 'carres', chapitre: 'Puissances', attendus: ['Connaître les carrés des entiers de 0 à 12 et le cube de 10', 'Écrire un nombre sous la forme d’une puissance de 2 ou de 3', 'Calculer des expressions combinant puissances simples, sommes, différences et produits'], titre: 'Carrés et cubes', resume: 'Calculer a², a³ et des expressions avec puissances', notions: ['carre-cube', 'ecrire-puissance', 'priorites-puissance'] },
  { id: 'formules', chapitre: 'Calcul littéral', attendus: ['Produire des formules (double, triple, carré, successeur, prédécesseur, aire, périmètre…)'], titre: 'Produire une formule', resume: 'Double, successeur, aire, périmètre…', notions: ['formule-traduire', 'formule-geometrie'] },
  { id: 'programmes', chapitre: 'Calcul littéral', attendus: ['Traduire un programme de calcul en une expression'], titre: 'Programmes de calcul', resume: 'Appliquer, traduire en expression, remonter', notions: ['programme-appliquer', 'programme-expression', 'programme-remonter'] },
  { id: 'substitution', chapitre: 'Calcul littéral', attendus: ['Calculer une expression littérale par substitution', 'Calculer la valeur d’une expression littérale contenant une puissance simple'], titre: 'Substitution', resume: 'Calculer une expression pour une valeur de x', notions: ['substitution', 'substitution-carre'] },
  { id: 'somme-produit', chapitre: 'Calcul littéral', attendus: ['Distinguer une somme d’un produit, des termes et des facteurs'], titre: 'Somme ou produit ?', resume: 'Reconnaître la nature d’une expression', notions: ['somme-produit'] },
  { id: 'vrai-faux', chapitre: 'Calcul littéral', attendus: ['Tester si une égalité entre expressions est vraie ou fausse', 'Réfuter une affirmation par un contre-exemple'], titre: 'Vrai ou faux', resume: 'Tester une égalité, trouver un contre-exemple', notions: ['tester-egalite'] },
  { id: 'demontrer', chapitre: 'Calcul littéral', attendus: ['Démontrer une propriété générale par le calcul littéral', 'Réfuter une affirmation par un contre-exemple', 'Distinguer « vrai pour quelques valeurs » et « toujours vrai »'], titre: 'Démontrer ou réfuter', resume: 'Contre-exemple, preuve, ou simples essais ?', notions: ['demonstration', 'contre-exemple', 'demonstration-calcul'] },
  { id: 'developper', chapitre: 'Calcul littéral', attendus: ['Utiliser k(a + b) = ka + kb et k(a − b) = ka − kb pour développer ou factoriser'], titre: 'Développer / factoriser', resume: 'k(a + b) = ka + kb dans les deux sens', notions: ['developper', 'factoriser'] },
  { id: 'reduire', chapitre: 'Calcul littéral', attendus: ['Réduire une expression de la forme ax + bx'], titre: 'Réduire', resume: 'Regrouper les termes : 3x + 5x = 8x', notions: ['reduire'] },
  { id: 'equations', chapitre: 'Calcul littéral', attendus: ['Résoudre des équations ax = c ou x + b = c par opérations inverses'], titre: 'Équations', resume: 'Résoudre ax = c et x + b = c', notions: ['equation-addition', 'equation-produit'] },
  { id: 'problemes', chapitre: 'Calcul littéral', attendus: ['Donner à la lettre le statut d’inconnue et modéliser un problème par une équation ax = c ou x + b = c'], titre: 'Problèmes et équations', resume: 'Mettre un problème en équation et le résoudre', notions: ['probleme-resoudre', 'mise-en-equation'] },
  { id: 'motifs', chapitre: 'Calcul littéral', attendus: ['Produire une formule en fonction de n', 'Notion de « en fonction de » (première approche des fonctions)'], titre: 'Motifs évolutifs', resume: 'Compter les carrés et trouver la formule', notions: ['motif-etape', 'motif-formule'] },
  // Domaine « Données, probabilités, proportionnalité » (phase 3)
  { id: 'proportionnalite', chapitre: 'Proportionnalité', attendus: ['Reconnaître une situation de proportionnalité (tableau, situation, graphique)', 'Calculer et utiliser un coefficient de proportionnalité', 'Compléter un tableau de proportionnalité'], titre: 'Tableaux de proportionnalité', resume: 'Reconnaître, coefficient, compléter', notions: ['proportionnalite-reconnaitre', 'proportionnalite-coefficient', 'proportionnalite-completer'] },
  { id: 'pourcentages', chapitre: 'Proportionnalité', attendus: ['Appliquer un pourcentage', 'Calculer un pourcentage'], titre: 'Pourcentages', resume: 'Appliquer un taux, hausse et baisse', notions: ['pourcentage-appliquer', 'pourcentage-evolution', 'pourcentage-calculer'] },
  { id: 'ratio', chapitre: 'Proportionnalité', attendus: ['Partager une quantité selon un ratio donné'], titre: 'Partage selon un ratio', resume: 'Partager 35 billes selon le ratio 2 : 3', notions: ['ratio-partager', 'ratio-completer'] },
  { id: 'effectifs', chapitre: 'Statistiques', attendus: ['Effectifs et effectif total', 'Calculer des fréquences'], titre: 'Effectifs et fréquences', resume: 'Compter, effectif total, fréquence', notions: ['effectif', 'frequence'] },
  { id: 'moyenne', chapitre: 'Statistiques', attendus: ['Calculer et interpréter une moyenne simple'], titre: 'Moyenne', resume: 'Moyenne d’une liste ou d’un tableau', notions: ['moyenne', 'moyenne-ponderee'] },
  { id: 'diagrammes', chapitre: 'Statistiques', attendus: ['Lire un diagramme en barres', 'Lire un diagramme circulaire'], titre: 'Lire un diagramme', resume: 'Diagrammes en barres et circulaires', notions: ['diagramme-barres', 'diagramme-circulaire'] },
  { id: 'probabilites-vocabulaire', chapitre: 'Probabilités', attendus: ['Vocabulaire : expérience aléatoire, issue, événement', 'Événement certain, impossible'], titre: 'Vocabulaire des probabilités', resume: 'Expérience aléatoire, issues, événements', notions: ['experience-aleatoire', 'issues-evenement'] },
  { id: 'probabilites', chapitre: 'Probabilités', attendus: ['Calculer une probabilité dans une situation d’équiprobabilité (dés, urnes, roues)'], titre: 'Calculer une probabilité', resume: 'Dés, urnes et roues', notions: ['probabilite-de', 'probabilite-urne', 'probabilite-roue'] },
  { id: 'tableaux-valeurs', chapitre: 'Fonctions', attendus: ['Notion de « en fonction de »', 'Formules simples', 'Tableaux de valeurs'], titre: 'Formules et tableaux de valeurs', resume: 'P = 3n + 5 : calculer, compléter, retrouver', notions: ['fonction-calculer', 'fonction-formule'] },
  { id: 'courbes', chapitre: 'Fonctions', attendus: ['Lire une courbe', 'Notion de « en fonction de »'], titre: 'Lire une courbe', resume: 'Lire une valeur, un instant, un maximum', notions: ['courbe-image', 'courbe-antecedent'] },
  // Domaine « Espace et géométrie » (phase 5)
  { id: 'abscisses', chapitre: 'Repérage', attendus: ['Lire et placer des abscisses sur une droite graduée'], titre: 'Abscisses sur une droite', resume: 'Lire une abscisse, placer un point', notions: ['abscisse-lire', 'abscisse-placer'] },
  { id: 'coordonnees', chapitre: 'Repérage', attendus: ['Lire et placer des points dans un repère du plan'], titre: 'Coordonnées dans un repère', resume: 'Lire les coordonnées, placer un point', notions: ['coordonnees-lire', 'coordonnees-placer'] },
  { id: 'aires', chapitre: 'Aires et conversions', attendus: ['Aire d’un triangle', 'Aire d’un parallélogramme', 'Aire d’un disque'], titre: 'Aires', resume: 'Triangle, parallélogramme, disque', notions: ['aire-triangle', 'aire-parallelogramme', 'aire-disque'] },
  { id: 'conversions', chapitre: 'Aires et conversions', attendus: ['Conversions de longueurs et d’aires', 'Conversions de volume et de capacité'], titre: 'Conversions', resume: 'Longueurs, aires, volumes, litres', notions: ['conversion-longueur', 'conversion-aire', 'conversion-volume'] },
  { id: 'volumes', chapitre: 'Solides', attendus: ['Volume du cube, du pavé et du prisme droit', 'Volume d’un cylindre'], titre: 'Volumes', resume: 'Pavé, prisme droit, cylindre', notions: ['volume-pave', 'volume-prisme', 'volume-cylindre'] },
  { id: 'solides', chapitre: 'Solides', attendus: ['Perspectives cavalières de pavés, cubes, cylindres et prismes droits', 'Liens avec les patrons'], titre: 'Perspectives et patrons', resume: 'Reconnaître un solide, compter, plier', notions: ['perspective', 'patron'] },
  { id: 'triangles', chapitre: 'Triangles et angles', attendus: ['Somme des angles d’un triangle', 'Inégalité triangulaire'], titre: 'Angles et côtés d’un triangle', resume: 'Somme des angles, le triangle existe-t-il ?', notions: ['somme-angles', 'inegalite-triangulaire'] },
  { id: 'angles', chapitre: 'Triangles et angles', attendus: ['Caractériser le parallélisme par les angles alternes-internes et correspondants'], titre: 'Angles et parallèles', resume: 'Alternes-internes, correspondants', notions: ['angles-reconnaitre', 'angles-paralleles'] },
  { id: 'symetrie-centrale', chapitre: 'Symétrie centrale', attendus: ['Symétrie centrale : définition (demi-tour) et propriétés', 'Centre de symétrie d’une figure'], titre: 'Symétrie centrale', resume: 'Symétrique d’un point, d’une figure', notions: ['symetrique-point', 'symetrique-figure', 'centre-symetrie'] },
  // Domaine « Pensée informatique » (phase 6)
  { id: 'variables', chapitre: 'Variables et séquences', attendus: ['Langage par blocs : variables, instructions exécutées dans l’ordre', 'Prévoir le résultat d’un programme avant de l’exécuter'], titre: 'Variables', resume: 'Mettre, ajouter, suivre les valeurs', notions: ['variable-affecter', 'variable-suivre'] },
  { id: 'entrees-sorties', chapitre: 'Variables et séquences', attendus: ['Entrées et sorties d’un programme', 'Prévoir le résultat d’un programme avant de l’exécuter'], titre: 'Entrées et sorties', resume: 'Ce que dit le lutin, le nombre de départ', notions: ['entree-sortie', 'entree-retrouver'] },
  { id: 'boucles', chapitre: 'Boucles', attendus: ['Boucle répétée un nombre fixé de fois'], titre: 'Répéter n fois', resume: 'Nombre de tours, valeur après la boucle', notions: ['boucle-tours', 'boucle-valeur'] },
  { id: 'conditions', chapitre: 'Conditions', attendus: ['Instructions conditionnelles : si … alors … sinon'], titre: 'Si … alors … sinon', resume: 'Quelle branche ? Quelle valeur ?', notions: ['condition-branche', 'condition-valeur'] },
  { id: 'boucles-conditions', chapitre: 'Conditions', attendus: ['Boucle répétée un nombre fixé de fois', 'Instructions conditionnelles'], titre: 'Boucles et conditions', resume: 'Une condition testée à chaque tour', notions: ['boucle-condition-compter', 'boucle-condition-valeur'] },
  { id: 'lutin', chapitre: 'Lutin sur une grille', attendus: ['Langage par blocs : déplacements d’un lutin', 'Prévoir le résultat d’un programme avant de l’exécuter'], titre: 'Déplacer un lutin', resume: 'Avancer, tourner : où arrive-t-il ?', notions: ['lutin-position', 'lutin-orientation'] },
  { id: 'lutin-boucles', chapitre: 'Lutin sur une grille', attendus: ['Boucle répétée un nombre fixé de fois', 'Langage par blocs : déplacements d’un lutin'], titre: 'Lutin et boucles', resume: 'Répéter des déplacements', notions: ['lutin-boucle-position', 'lutin-distance'] },
];

/**
 * Automatismes (phase 4) : questions courtes et rapides, à travailler souvent.
 * Ils ont leurs cinq paliers comme les thèmes, mais forment un mode à part
 * (/automatismes) : ils ne sont pas dans la grille des chapitres.
 * Identifiants préfixés « auto- » : ne jamais les renommer.
 */
export const INFOS_AUTOMATISMES: InfoTheme[] = [
  { id: 'auto-tables', chapitre: 'Automatismes', attendus: ['Tables de multiplication'], titre: 'Tables de multiplication', resume: '7 × 8, 7 × ? = 56, 63 ÷ 9', notions: ['tables-produit', 'tables-facteur-manquant'] },
  { id: 'auto-carres', chapitre: 'Automatismes', attendus: ['Carrés des entiers de 0 à 12 et cube de 10'], titre: 'Carrés', resume: '8², ?² = 81, 30²', notions: ['carres-par-coeur', 'carre-inverse'] },
  { id: 'auto-decimaux', chapitre: 'Automatismes', attendus: ['Calcul mental sur les nombres décimaux'], titre: 'Calcul sur les décimaux', resume: '3,5 × 100, 2,7 + 1,5, 0,5 × 18', notions: ['decimaux-10-100-1000', 'decimaux-addition', 'decimaux-produit'] },
  { id: 'auto-fractions', chapitre: 'Automatismes', attendus: ['Calcul mental sur les fractions'], titre: 'Calcul sur les fractions', resume: '3/4 de 20, 1/4 = 0,25, 1/2 + 1/4', notions: ['fraction-de-nombre-mental', 'fraction-decimale', 'fraction-somme-mentale'] },
  { id: 'auto-pourcentages', chapitre: 'Automatismes', attendus: ['Pourcentages simples : 1 %, 10 %, 50 %'], titre: 'Pourcentages', resume: '50 %, 10 %, 1 %, puis 20 %, 25 %…', notions: ['pourcentage-simple', 'pourcentage-compose'] },
  { id: 'auto-divisibilite', chapitre: 'Automatismes', attendus: ['Divisibilité par 2, 3, 5, 9 et 10'], titre: 'Divisibilité', resume: 'Par 2, 5, 10, puis par 3 et 9', notions: ['criteres-divisibilite', 'chiffre-manquant'] },
  { id: 'auto-droites', chapitre: 'Automatismes', attendus: ['Lecture de droites graduées'], titre: 'Droites graduées', resume: 'Lire l’abscisse d’un point', notions: ['droite-graduee-lire', 'droite-graduee-fraction'] },
  { id: 'auto-probabilites', chapitre: 'Automatismes', attendus: ['Échelle de probabilités'], titre: 'Échelle de probabilités', resume: 'Impossible, peu probable… certain', notions: ['echelle-probabilites', 'echelle-lire'] },
  { id: 'auto-symetries', chapitre: 'Automatismes', attendus: ['Symétries sur quadrillage'], titre: 'Symétries sur quadrillage', resume: 'Cocher l’image d’une figure', notions: ['symetrie-axiale-cases', 'symetrie-centrale-cases'] },
];

/** Les automatismes à proposer aussi dans un chapitre : ils en travaillent les réflexes. */
export const AUTOMATISMES_DU_CHAPITRE: Partial<Record<Chapitre, readonly string[]>> = {
  Opérations: ['auto-tables', 'auto-decimaux', 'auto-divisibilite'],
  Fractions: ['auto-fractions'],
  Puissances: ['auto-carres'],
  Proportionnalité: ['auto-pourcentages'],
  Probabilités: ['auto-probabilites'],
  Repérage: ['auto-droites'],
  'Symétrie centrale': ['auto-symetries'],
};

/** Page qui joue un thème ou un automatisme (les automatismes sont avec les nombres). */
export function pageDuTheme(id: string): Page | undefined {
  const info = INFOS_THEMES.find((t) => t.id === id) ?? INFOS_AUTOMATISMES.find((t) => t.id === id);
  if (!info) return undefined;
  return DOMAINES.find((d) => (d.chapitres as readonly string[]).includes(info.chapitre))?.page ?? 'index';
}
