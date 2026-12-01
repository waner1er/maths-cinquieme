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
];

/** Part des questions du Défi empruntées aux thèmes voisins du même chapitre. */
export const PART_VOISINS = 0.4;

/** Thèmes du même chapitre, hors celui-ci. */
export const voisins = (t: Theme): Theme[] => THEMES.filter((v) => v.chapitre === t.chapitre && v.id !== t.id);

// Générateurs d'origine de chaque thème (avant l'ajout des voisins au Défi).
const BASES = new Map<string, Generateur>(THEMES.map((t) => [t.id, t.generateur]));

/**
 * Défi : le générateur du thème mélange déjà ses trois niveaux ; on y ajoute des
 * questions des thèmes voisins, marquées de leur thème d'origine.
 */
for (const t of THEMES) {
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
  return THEMES.find((t) => t.id === id);
}

/** Thème qui travaille une notion (chaque notion appartient à un seul thème). */
export function themeDeNotion(notion: string): Theme | undefined {
  return THEMES.find((t) => t.notions.includes(notion));
}
