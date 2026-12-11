/** Le compagnon kawaii : le renard (lib/renard.ts). Ses phrases sont celles de lib/compagnon.ts. */
import type { Avatar } from '../avatars';
import { EMOTIONS, VUE_RENARD, dessinerRenard } from '../../lib/renard';

export const RENARD: Avatar = { cadence: 20, phrases: {}, vue: VUE_RENARD, dessiner: (emotion, secondes) => dessinerRenard(emotion, secondes / EMOTIONS[emotion].duree) };
