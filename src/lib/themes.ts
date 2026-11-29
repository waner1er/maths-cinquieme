import type { Theme } from './types';
import { carres } from './generators/carres';
import { substitution } from './generators/substitution';
import { sommeProduit } from './generators/somme-produit';
import { vraiFaux } from './generators/vrai-faux';
import { developperFactoriser } from './generators/developper';
import { reduireGenerateur } from './generators/reduire';
import { equations } from './generators/equations';
import { motifs } from './generators/motifs';

export const THEMES: Theme[] = [
  { id: 'carres', titre: 'Carrés et cubes', resume: 'Calculer a², a³ et des expressions avec puissances', generateur: carres },
  { id: 'substitution', titre: 'Substitution', resume: 'Calculer une expression pour une valeur de x', generateur: substitution },
  { id: 'somme-produit', titre: 'Somme ou produit ?', resume: 'Reconnaître la nature d’une expression', generateur: sommeProduit },
  { id: 'vrai-faux', titre: 'Vrai ou faux', resume: 'Tester une égalité, trouver un contre-exemple', generateur: vraiFaux },
  { id: 'developper', titre: 'Développer / factoriser', resume: 'k(a + b) = ka + kb dans les deux sens', generateur: developperFactoriser },
  { id: 'reduire', titre: 'Réduire', resume: 'Regrouper les termes : 3x + 5x = 8x', generateur: reduireGenerateur },
  { id: 'equations', titre: 'Équations', resume: 'Résoudre ax = c et x + b = c', generateur: equations },
  { id: 'motifs', titre: 'Motifs évolutifs', resume: 'Compter les carrés et trouver la formule', generateur: motifs },
];

export function theme(id: string): Theme | undefined {
  return THEMES.find((t) => t.id === id);
}
