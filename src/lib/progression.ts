/**
 * Suggestion de palier après une série, d'après cette seule série.
 *
 * L'application ne garde aucune progression d'une visite à l'autre : rien n'est
 * enregistré sur l'appareil. La suggestion ne regarde donc que la série qui
 * vient d'être jouée.
 *
 * - 8/10 ou plus : proposer le palier suivant (Défi : le thème est maîtrisé).
 * - Sous 5/10 : renvoyer au bilan de cours des notions ratées, et proposer le
 *   palier inférieur.
 */
import { NIVEAUX, ORDRE_NIVEAUX, type Niveau } from './types';

export interface Suggestion {
  type: 'monter' | 'descendre' | 'maitrise';
  message: string;
  /** Paliers proposés (boutons), du plus conseillé au moins conseillé. */
  paliers: Niveau[];
  /** Série ratée : le bilan de cours (notions ratées) est à relire en priorité. */
  methode?: boolean;
}

export const SEUIL_MONTEE = 0.8;
export const SEUIL_DESCENTE = 0.5;

const nom = (n: Niveau) => NIVEAUX.find((x) => x.id === n)!.nom;

export function suggestion(score: number, total: number, niveau: Niveau): Suggestion | null {
  if (!(total > 0) || !Number.isFinite(score)) return null;
  const taux = score / total;
  const i = ORDRE_NIVEAUX.indexOf(niveau);

  if (taux < SEUIL_DESCENTE) {
    if (i === 0) {
      return { type: 'descendre', message: 'Relis le bilan ci-dessous, puis rejoue en prenant le temps de lire l’exemple résolu.', paliers: [], methode: true };
    }
    const dessous = ORDRE_NIVEAUX[i - 1];
    return {
      type: 'descendre',
      message: `Ce palier est encore difficile. Relis le bilan ci-dessous, puis reprends au palier ${nom(dessous)}.`,
      paliers: [dessous],
      methode: true,
    };
  }

  if (taux >= SEUIL_MONTEE) {
    if (i === ORDRE_NIVEAUX.length - 1) return { type: 'maitrise', message: 'Défi réussi à 8/10 ou plus : ce thème est maîtrisé !', paliers: [] };
    const dessus = ORDRE_NIVEAUX[i + 1];
    return { type: 'monter', message: `8/10 ou plus : tu peux passer au palier ${nom(dessus)} !`, paliers: [dessus] };
  }
  return null;
}
