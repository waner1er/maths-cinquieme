/**
 * Suggestion de palier après une série, d'après l'historique (stockage v2).
 *
 * - Deux séries de suite à 8/10 ou plus sur ce palier : proposer le palier suivant.
 * - Une série sous 5/10 : renvoyer au bilan de cours des notions ratées, et
 *   proposer le palier inférieur.
 */
import type { SerieJouee } from './stockage';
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

export function suggestion(historique: readonly SerieJouee[], theme: string, niveau: Niveau): Suggestion | null {
  // Les séries ciblées (« M'entraîner sur ce point ») ne comptent pas.
  const series = historique.filter((s) => s.theme === theme && s.niveau === niveau && !s.cible);
  const derniere = series.at(-1);
  if (!derniere || derniere.total <= 0) return null;
  const i = ORDRE_NIVEAUX.indexOf(niveau);

  if (derniere.score / derniere.total < SEUIL_DESCENTE) {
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

  const deux = series.slice(-2);
  if (deux.length === 2 && deux.every((s) => s.total > 0 && s.score / s.total >= SEUIL_MONTEE)) {
    if (i === ORDRE_NIVEAUX.length - 1) {
      return { type: 'maitrise', message: 'Deux défis réussis à 8/10 ou plus : ce thème est maîtrisé !', paliers: [] };
    }
    const dessus = ORDRE_NIVEAUX[i + 1];
    return { type: 'monter', message: `Deux séries à 8/10 ou plus : tu peux passer au palier ${nom(dessus)} !`, paliers: [dessus] };
  }
  return null;
}
