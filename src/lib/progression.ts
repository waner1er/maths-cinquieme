/**
 * Suggestion de palier après une série, d'après l'historique (stockage v2).
 *
 * - Deux séries de suite à 8/10 ou plus sur ce palier : proposer le palier suivant.
 * - Une série sous 5/10 : proposer le palier inférieur, ou de revoir la méthode
 *   avec les exemples résolus du palier Découverte.
 */
import type { SerieJouee } from './stockage';
import { NIVEAUX, ORDRE_NIVEAUX, type Niveau } from './types';

export interface Suggestion {
  type: 'monter' | 'descendre' | 'maitrise';
  message: string;
  /** Paliers proposés (boutons), du plus conseillé au moins conseillé. */
  paliers: Niveau[];
}

export const SEUIL_MONTEE = 0.8;
export const SEUIL_DESCENTE = 0.5;

const nom = (n: Niveau) => NIVEAUX.find((x) => x.id === n)!.nom;

export function suggestion(historique: readonly SerieJouee[], theme: string, niveau: Niveau): Suggestion | null {
  const series = historique.filter((s) => s.theme === theme && s.niveau === niveau);
  const derniere = series.at(-1);
  if (!derniere || derniere.total <= 0) return null;
  const i = ORDRE_NIVEAUX.indexOf(niveau);

  if (derniere.score / derniere.total < SEUIL_DESCENTE) {
    if (i === 0) {
      return { type: 'descendre', message: 'Prends le temps de relire l’exemple résolu avant chaque question, puis rejoue.', paliers: [] };
    }
    const dessous = ORDRE_NIVEAUX[i - 1];
    const paliers: Niveau[] = i >= 2 ? [dessous, 'decouverte'] : [dessous];
    return {
      type: 'descendre',
      message: i >= 2 ? `Ce palier est encore difficile. Reprends au palier ${nom(dessous)}, ou revois la méthode avec des exemples résolus (Découverte).` : 'Ce palier est encore difficile. Revois la méthode avec des exemples résolus (Découverte).',
      paliers,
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
