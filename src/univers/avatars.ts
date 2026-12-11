/** Le compagnon de chaque univers : son dessin, ses phrases. Tous ont les mêmes émotions (lib/renard.ts). */
import type { Evenement } from '../lib/compagnon';
import type { NomEmotion } from '../lib/renard';
import type { Univers } from '../lib/univers';
import { RENARD } from './kawaii/avatar';
import { HEROS } from './retro/avatar';
import { PROFESSEUR } from './science/avatar';

export type Phrases = Partial<Record<Evenement, readonly string[]>>;

/** Une planche d'images : des cases carrées, rangées ligne par ligne. */
export interface Planche {
  /** Chemin, depuis la racine du site. */
  fichier: string;
  cote: number;
  colonnes: number;
  taille: number[];
  /** La case à montrer, et de combien la monter (saut, respiration). */
  image(emotion: NomEmotion, secondes: number): { rang: number; haut: number };
}
export type Avatar = {
  /** Images par seconde de l'animation. */
  cadence: number;
  /** Ce qu'il dit à la place des phrases de compagnon.ts. */
  phrases: Phrases;
} & ({ planche: Planche } | { planche?: undefined; vue: string; dessiner(emotion: NomEmotion, secondes: number): string });

export const AVATARS: Record<Univers, Avatar> = { kawaii: RENARD, retro: HEROS, science: PROFESSEUR };
