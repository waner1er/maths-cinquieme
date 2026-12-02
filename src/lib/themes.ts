import type { Generateur, Niveau, Question, Theme } from './types';
import { alea } from './hasard';
import { parmi } from './outils';
import { carres } from './generators/carres';
import { substitution } from './generators/substitution';
import { sommeProduit } from './generators/somme-produit';
import { vraiFaux } from './generators/vrai-faux';
import { developperFactoriser } from './generators/developper';
import { reduireGenerateur } from './generators/reduire';
import { equations } from './generators/equations';
import { motifs } from './generators/motifs';
import { priorites } from './generators/priorites';
import { relatifs } from './generators/relatifs';
import { arithmetique } from './generators/arithmetique';
import { formules } from './generators/formules';
import { programmes } from './generators/programmes';
import { problemes } from './generators/problemes';
import { fractionsEgales } from './generators/fractions-egales';
import { fractionsComparer } from './generators/fractions-comparer';
import { fractionsAddition } from './generators/fractions-addition';
import { fractionsQuantite } from './generators/fractions-quantite';
import { demontrer } from './generators/demontrer';
import { autoTables } from './generators/auto-tables';
import { autoCarres } from './generators/auto-carres';
import { autoDecimaux } from './generators/auto-decimaux';
import { autoFractions } from './generators/auto-fractions';
import { autoPourcentages } from './generators/auto-pourcentages';
import { autoDivisibilite } from './generators/auto-divisibilite';
import { autoDroites } from './generators/auto-droites';
import { proportionnalite } from './generators/proportionnalite';
import { pourcentages } from './generators/pourcentages';
import { ratio } from './generators/ratio';
import { effectifs } from './generators/effectifs';
import { moyenne } from './generators/moyenne';
import { diagrammes } from './generators/diagrammes';
import { probabilitesVocabulaire } from './generators/probabilites-vocabulaire';
import { probabilites } from './generators/probabilites';
import { tableauxValeurs } from './generators/tableaux-valeurs';
import { courbes } from './generators/courbes';
import { autoProbabilites } from './generators/auto-probabilites';

// Les identifiants servent dans les adresses (#reduire/rouge) et les records :
// ne jamais les renommer.
export const THEMES: Theme[] = [
  { id: 'priorites', chapitre: 'Opérations', attendus: ['Enchaîner des opérations et appliquer les priorités opératoires', 'Diviser par un décimal'], titre: 'Priorités opératoires', resume: 'Enchaîner les opérations, diviser par un décimal', notions: ['priorites-produit', 'priorites-parentheses', 'priorites-gauche-droite', 'division-decimal'], generateur: priorites },
  { id: 'arithmetique', chapitre: 'Opérations', attendus: ['Multiples et diviseurs', 'Critères de divisibilité par 3 et 9', 'Nombres premiers jusqu’à 30 et décomposition en facteurs premiers'], titre: 'Multiples et diviseurs', resume: 'Divisibilité, nombres premiers, décomposition', notions: ['divisibilite', 'diviseurs', 'multiples', 'nombres-premiers', 'decomposition'], generateur: arithmetique },
  { id: 'relatifs', chapitre: 'Nombres relatifs', attendus: ['Opposé et distance à zéro', 'Comparer et ranger des nombres relatifs', 'Additionner, soustraire, enchaîner des opérations, utiliser et simplifier les parenthèses'], titre: 'Nombres relatifs', resume: 'Comparer, additionner, soustraire', notions: ['relatifs-oppose', 'relatifs-comparer', 'relatifs-addition', 'relatifs-soustraction'], generateur: relatifs },
  { id: 'fractions-egales', chapitre: 'Fractions', attendus: ['Reconnaître des fractions égales', 'Simplifier une fraction', 'Mettre des fractions au même dénominateur'], titre: 'Fractions égales', resume: 'Compléter, simplifier, même dénominateur', notions: ['fractions-egales', 'fractions-simplifier', 'fractions-denominateur-commun'], generateur: fractionsEgales },
  { id: 'fractions-comparer', chapitre: 'Fractions', attendus: ['Comparer des fractions'], titre: 'Comparer des fractions', resume: 'Même dénominateur, à 1, dénominateurs différents', notions: ['fractions-comparer-meme-den', 'fractions-comparer-meme-num', 'fractions-comparer'], generateur: fractionsComparer },
  { id: 'fractions-addition', chapitre: 'Fractions', attendus: ['Additionner et soustraire des fractions de dénominateurs quelconques'], titre: 'Additionner et soustraire', resume: 'Mettre au même dénominateur, puis calculer', notions: ['fractions-addition-meme-den', 'fractions-addition', 'fractions-entier'], generateur: fractionsAddition },
  { id: 'fractions-quantite', chapitre: 'Fractions', attendus: ['Calculer une fraction d’une quantité', 'Résoudre des problèmes avec des fractions'], titre: 'Fraction d’une quantité', resume: 'Prendre 3/4 de 20, petits problèmes', notions: ['fraction-quantite', 'fraction-proportion', 'fraction-restante', 'fraction-retrouver-tout'], generateur: fractionsQuantite },
  { id: 'carres', chapitre: 'Puissances', attendus: ['Connaître les carrés des entiers de 0 à 12 et le cube de 10', 'Écrire un nombre sous la forme d’une puissance de 2 ou de 3', 'Calculer des expressions combinant puissances simples, sommes, différences et produits'], titre: 'Carrés et cubes', resume: 'Calculer a², a³ et des expressions avec puissances', notions: ['carre-cube', 'ecrire-puissance', 'priorites-puissance'], generateur: carres },
  { id: 'formules', chapitre: 'Calcul littéral', attendus: ['Produire des formules (double, triple, carré, successeur, prédécesseur, aire, périmètre…)'], titre: 'Produire une formule', resume: 'Double, successeur, aire, périmètre…', notions: ['formule-traduire', 'formule-geometrie'], generateur: formules },
  { id: 'programmes', chapitre: 'Calcul littéral', attendus: ['Traduire un programme de calcul en une expression'], titre: 'Programmes de calcul', resume: 'Appliquer, traduire en expression, remonter', notions: ['programme-appliquer', 'programme-expression', 'programme-remonter'], generateur: programmes },
  { id: 'substitution', chapitre: 'Calcul littéral', attendus: ['Calculer une expression littérale par substitution', 'Calculer la valeur d’une expression littérale contenant une puissance simple'], titre: 'Substitution', resume: 'Calculer une expression pour une valeur de x', notions: ['substitution', 'substitution-carre'], generateur: substitution },
  { id: 'somme-produit', chapitre: 'Calcul littéral', attendus: ['Distinguer une somme d’un produit, des termes et des facteurs'], titre: 'Somme ou produit ?', resume: 'Reconnaître la nature d’une expression', notions: ['somme-produit'], generateur: sommeProduit },
  { id: 'vrai-faux', chapitre: 'Calcul littéral', attendus: ['Tester si une égalité entre expressions est vraie ou fausse', 'Réfuter une affirmation par un contre-exemple'], titre: 'Vrai ou faux', resume: 'Tester une égalité, trouver un contre-exemple', notions: ['tester-egalite'], generateur: vraiFaux },
  { id: 'demontrer', chapitre: 'Calcul littéral', attendus: ['Démontrer une propriété générale par le calcul littéral', 'Réfuter une affirmation par un contre-exemple', 'Distinguer « vrai pour quelques valeurs » et « toujours vrai »'], titre: 'Démontrer ou réfuter', resume: 'Contre-exemple, preuve, ou simples essais ?', notions: ['demonstration', 'contre-exemple', 'demonstration-calcul'], generateur: demontrer },
  { id: 'developper', chapitre: 'Calcul littéral', attendus: ['Utiliser k(a + b) = ka + kb et k(a − b) = ka − kb pour développer ou factoriser'], titre: 'Développer / factoriser', resume: 'k(a + b) = ka + kb dans les deux sens', notions: ['developper', 'factoriser'], generateur: developperFactoriser },
  { id: 'reduire', chapitre: 'Calcul littéral', attendus: ['Réduire une expression de la forme ax + bx'], titre: 'Réduire', resume: 'Regrouper les termes : 3x + 5x = 8x', notions: ['reduire'], generateur: reduireGenerateur },
  { id: 'equations', chapitre: 'Calcul littéral', attendus: ['Résoudre des équations ax = c ou x + b = c par opérations inverses'], titre: 'Équations', resume: 'Résoudre ax = c et x + b = c', notions: ['equation-addition', 'equation-produit'], generateur: equations },
  { id: 'problemes', chapitre: 'Calcul littéral', attendus: ['Donner à la lettre le statut d’inconnue et modéliser un problème par une équation ax = c ou x + b = c'], titre: 'Problèmes et équations', resume: 'Mettre un problème en équation et le résoudre', notions: ['probleme-resoudre', 'mise-en-equation'], generateur: problemes },
  { id: 'motifs', chapitre: 'Calcul littéral', attendus: ['Produire une formule en fonction de n', 'Notion de « en fonction de » (première approche des fonctions)'], titre: 'Motifs évolutifs', resume: 'Compter les carrés et trouver la formule', notions: ['motif-etape', 'motif-formule'], generateur: motifs },
  // Domaine « Données, probabilités, proportionnalité » (phase 3)
  { id: 'proportionnalite', chapitre: 'Proportionnalité', attendus: ['Reconnaître une situation de proportionnalité (tableau, situation, graphique)', 'Calculer et utiliser un coefficient de proportionnalité', 'Compléter un tableau de proportionnalité'], titre: 'Tableaux de proportionnalité', resume: 'Reconnaître, coefficient, compléter', notions: ['proportionnalite-reconnaitre', 'proportionnalite-coefficient', 'proportionnalite-completer'], generateur: proportionnalite },
  { id: 'pourcentages', chapitre: 'Proportionnalité', attendus: ['Appliquer un pourcentage', 'Calculer un pourcentage'], titre: 'Pourcentages', resume: 'Appliquer un taux, hausse et baisse', notions: ['pourcentage-appliquer', 'pourcentage-evolution', 'pourcentage-calculer'], generateur: pourcentages },
  { id: 'ratio', chapitre: 'Proportionnalité', attendus: ['Partager une quantité selon un ratio donné'], titre: 'Partage selon un ratio', resume: 'Partager 35 billes selon le ratio 2 : 3', notions: ['ratio-partager', 'ratio-completer'], generateur: ratio },
  { id: 'effectifs', chapitre: 'Statistiques', attendus: ['Effectifs et effectif total', 'Calculer des fréquences'], titre: 'Effectifs et fréquences', resume: 'Compter, effectif total, fréquence', notions: ['effectif', 'frequence'], generateur: effectifs },
  { id: 'moyenne', chapitre: 'Statistiques', attendus: ['Calculer et interpréter une moyenne simple'], titre: 'Moyenne', resume: 'Moyenne d’une liste ou d’un tableau', notions: ['moyenne', 'moyenne-ponderee'], generateur: moyenne },
  { id: 'diagrammes', chapitre: 'Statistiques', attendus: ['Lire un diagramme en barres', 'Lire un diagramme circulaire'], titre: 'Lire un diagramme', resume: 'Diagrammes en barres et circulaires', notions: ['diagramme-barres', 'diagramme-circulaire'], generateur: diagrammes },
  { id: 'probabilites-vocabulaire', chapitre: 'Probabilités', attendus: ['Vocabulaire : expérience aléatoire, issue, événement', 'Événement certain, impossible'], titre: 'Vocabulaire des probabilités', resume: 'Expérience aléatoire, issues, événements', notions: ['experience-aleatoire', 'issues-evenement'], generateur: probabilitesVocabulaire },
  { id: 'probabilites', chapitre: 'Probabilités', attendus: ['Calculer une probabilité dans une situation d’équiprobabilité (dés, urnes, roues)'], titre: 'Calculer une probabilité', resume: 'Dés, urnes et roues', notions: ['probabilite-de', 'probabilite-urne', 'probabilite-roue'], generateur: probabilites },
  { id: 'tableaux-valeurs', chapitre: 'Fonctions', attendus: ['Notion de « en fonction de »', 'Formules simples', 'Tableaux de valeurs'], titre: 'Formules et tableaux de valeurs', resume: 'P = 3n + 5 : calculer, compléter, retrouver', notions: ['fonction-calculer', 'fonction-formule'], generateur: tableauxValeurs },
  { id: 'courbes', chapitre: 'Fonctions', attendus: ['Lire une courbe', 'Notion de « en fonction de »'], titre: 'Lire une courbe', resume: 'Lire une valeur, un instant, un maximum', notions: ['courbe-image', 'courbe-antecedent'], generateur: courbes },
];

/**
 * Automatismes (phase 4) : questions courtes et rapides, à travailler souvent.
 * Ils ont leurs cinq paliers comme les thèmes, mais forment un mode à part
 * (#automatismes) : ils ne sont pas dans la grille des chapitres.
 * Identifiants préfixés « auto- » : ne jamais les renommer.
 */
export const AUTOMATISMES: Theme[] = [
  { id: 'auto-tables', chapitre: 'Automatismes', attendus: ['Tables de multiplication'], titre: 'Tables de multiplication', resume: '7 × 8, 7 × ? = 56, 63 ÷ 9', notions: ['tables-produit', 'tables-facteur-manquant'], generateur: autoTables },
  { id: 'auto-carres', chapitre: 'Automatismes', attendus: ['Carrés des entiers de 0 à 12 et cube de 10'], titre: 'Carrés', resume: '8², ?² = 81, 30²', notions: ['carres-par-coeur', 'carre-inverse'], generateur: autoCarres },
  { id: 'auto-decimaux', chapitre: 'Automatismes', attendus: ['Calcul mental sur les nombres décimaux'], titre: 'Calcul sur les décimaux', resume: '3,5 × 100, 2,7 + 1,5, 0,5 × 18', notions: ['decimaux-10-100-1000', 'decimaux-addition', 'decimaux-produit'], generateur: autoDecimaux },
  { id: 'auto-fractions', chapitre: 'Automatismes', attendus: ['Calcul mental sur les fractions'], titre: 'Calcul sur les fractions', resume: '3/4 de 20, 1/4 = 0,25, 1/2 + 1/4', notions: ['fraction-de-nombre-mental', 'fraction-decimale', 'fraction-somme-mentale'], generateur: autoFractions },
  { id: 'auto-pourcentages', chapitre: 'Automatismes', attendus: ['Pourcentages simples : 1 %, 10 %, 50 %'], titre: 'Pourcentages', resume: '50 %, 10 %, 1 %, puis 20 %, 25 %…', notions: ['pourcentage-simple', 'pourcentage-compose'], generateur: autoPourcentages },
  { id: 'auto-divisibilite', chapitre: 'Automatismes', attendus: ['Divisibilité par 2, 3, 5, 9 et 10'], titre: 'Divisibilité', resume: 'Par 2, 5, 10, puis par 3 et 9', notions: ['criteres-divisibilite', 'chiffre-manquant'], generateur: autoDivisibilite },
  { id: 'auto-droites', chapitre: 'Automatismes', attendus: ['Lecture de droites graduées'], titre: 'Droites graduées', resume: 'Lire l’abscisse d’un point', notions: ['droite-graduee-lire', 'droite-graduee-fraction'], generateur: autoDroites },
  { id: 'auto-probabilites', chapitre: 'Automatismes', attendus: ['Échelle de probabilités'], titre: 'Échelle de probabilités', resume: 'Impossible, peu probable… certain', notions: ['echelle-probabilites', 'echelle-lire'], generateur: autoProbabilites },
];

/** Thèmes du programme et automatismes, pour les recherches par identifiant ou par notion. */
export const TOUS_LES_THEMES: Theme[] = [...THEMES, ...AUTOMATISMES];

/** Part des questions du Défi empruntées aux thèmes voisins du même chapitre. */
export const PART_VOISINS = 0.4;

/** Thèmes du même chapitre, hors celui-ci. */
export const voisins = (t: Theme): Theme[] => TOUS_LES_THEMES.filter((v) => v.chapitre === t.chapitre && v.id !== t.id);

// Générateurs d'origine de chaque thème (avant l'ajout des voisins au Défi).
const BASES = new Map<string, Generateur>(TOUS_LES_THEMES.map((t) => [t.id, t.generateur]));

/** Générateur d'un thème sans les questions des voisins en Défi. */
export const generateurDeBase = (t: Theme): Generateur => BASES.get(t.id)!;

/**
 * Défi : le générateur du thème mélange déjà ses trois niveaux ; on y ajoute des
 * questions des thèmes voisins, marquées de leur thème d'origine.
 */
for (const t of TOUS_LES_THEMES) {
  const base = BASES.get(t.id)!;
  t.generateur = {
    generate(niveau: Niveau): Question {
      if (niveau !== 'defi') return base.generate(niveau);
      const autres = voisins(t);
      if (autres.length && alea() < PART_VOISINS) {
        const v = parmi(autres);
        return { ...BASES.get(v.id)!.generate('defi'), origine: v.id };
      }
      return base.generate('defi');
    },
  };
}

export function theme(id: string): Theme | undefined {
  return TOUS_LES_THEMES.find((t) => t.id === id);
}

/** Thème qui travaille une notion (chaque notion appartient à un seul thème). */
export function themeDeNotion(notion: string): Theme | undefined {
  return TOUS_LES_THEMES.find((t) => t.notions.includes(notion));
}
