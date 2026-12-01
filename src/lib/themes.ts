import type { Theme } from './types';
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

// Les identifiants servent dans les adresses (#reduire/rouge) et les records :
// ne jamais les renommer.
export const THEMES: Theme[] = [
  { id: 'priorites', chapitre: 'Opérations', titre: 'Priorités opératoires', resume: 'Enchaîner les opérations, diviser par un décimal', generateur: priorites },
  { id: 'arithmetique', chapitre: 'Opérations', titre: 'Multiples et diviseurs', resume: 'Divisibilité, nombres premiers, décomposition', generateur: arithmetique },
  { id: 'relatifs', chapitre: 'Nombres relatifs', titre: 'Nombres relatifs', resume: 'Comparer, additionner, soustraire', generateur: relatifs },
  { id: 'carres', chapitre: 'Puissances', titre: 'Carrés et cubes', resume: 'Calculer a², a³ et des expressions avec puissances', generateur: carres },
  { id: 'formules', chapitre: 'Calcul littéral', titre: 'Produire une formule', resume: 'Double, successeur, aire, périmètre…', generateur: formules },
  { id: 'programmes', chapitre: 'Calcul littéral', titre: 'Programmes de calcul', resume: 'Appliquer, traduire en expression, remonter', generateur: programmes },
  { id: 'substitution', chapitre: 'Calcul littéral', titre: 'Substitution', resume: 'Calculer une expression pour une valeur de x', generateur: substitution },
  { id: 'somme-produit', chapitre: 'Calcul littéral', titre: 'Somme ou produit ?', resume: 'Reconnaître la nature d’une expression', generateur: sommeProduit },
  { id: 'vrai-faux', chapitre: 'Calcul littéral', titre: 'Vrai ou faux', resume: 'Tester une égalité, trouver un contre-exemple', generateur: vraiFaux },
  { id: 'developper', chapitre: 'Calcul littéral', titre: 'Développer / factoriser', resume: 'k(a + b) = ka + kb dans les deux sens', generateur: developperFactoriser },
  { id: 'reduire', chapitre: 'Calcul littéral', titre: 'Réduire', resume: 'Regrouper les termes : 3x + 5x = 8x', generateur: reduireGenerateur },
  { id: 'equations', chapitre: 'Calcul littéral', titre: 'Équations', resume: 'Résoudre ax = c et x + b = c', generateur: equations },
  { id: 'problemes', chapitre: 'Calcul littéral', titre: 'Problèmes et équations', resume: 'Mettre un problème en équation et le résoudre', generateur: problemes },
  { id: 'motifs', chapitre: 'Calcul littéral', titre: 'Motifs évolutifs', resume: 'Compter les carrés et trouver la formule', generateur: motifs },
];

export function theme(id: string): Theme | undefined {
  return THEMES.find((t) => t.id === id);
}
