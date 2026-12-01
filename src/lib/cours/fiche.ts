import type { Question } from '../types';

/**
 * Fiche méthode d'une notion : la règle en une ou deux phrases et un exemple
 * résolu, tiré au hasard à chaque ouverture (les exemples réutilisent les
 * générateurs : leur correction est donc toujours juste).
 */
export interface Fiche {
  /** Identifiant de la notion (champ `notion` des questions). */
  id: string;
  titre: string;
  /** La règle, en une ou deux phrases. */
  regle: string;
  /** Exemple résolu, avec des nombres tirés au hasard. */
  exemple: () => Question;
}
