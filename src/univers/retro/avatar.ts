/** Le compagnon de l'univers rétro : un héros de vieux jeu vidéo. Ses poses viennent d'une planche (scripts/univers.py). */
import type { Avatar, Phrases } from '../avatars';
import type { NomEmotion } from '../../lib/renard';
import planche from './poses.json';

const poses: Record<NomEmotion, number[]> = planche.poses;

/** Durée de chaque image, en secondes ; le reste du temps, 0,6. */
const RYTHMES: Partial<Record<NomEmotion, readonly number[]>> = { neutre: [2.8, 0.16], marche: [0.14, 0.14, 0.14, 0.14], victoire: [0.4, 0.4], champion: [0.4, 0.4], encourage: [0.4, 0.4], explique: [0.5, 0.5], stresse: [0.2, 0.2], dort: [1.4, 1.4], fier: [1, 1] };
/** Mouvement de haut en bas : hauteur, en pixels, et nombre de fois par seconde. */
const SAUTS: Partial<Record<NomEmotion, readonly [number, number]>> = { salut: [4, 1.6], content: [12, 1.4], victoire: [5, 1.2], champion: [12, 1.4], surpris: [8, 0.6], idee: [3, 1], determine: [2, 1], reflechit: [2, 0.4], oups: [2, 1], stresse: [3, 4], colere: [2, 3], confus: [2, 0.8] };
const RESPIRE = [1.5, 0.4] as const;

const phrases: Phrases = {
  arrivee: ['Me voilà, prêt pour l’aventure !', 'Joueur 1, à toi de jouer !', 'Choisis ton niveau, je te suis !'],
  retour: ['Me revoilà dans la partie !'],
  reveil: ['Pause terminée !', 'On reprend la partie ?'],
  question: ['Prends ton temps, pas de chrono.', 'Lis bien la consigne avant de foncer.', 'Repère le point faible du calcul.', 'Un brouillon, c’est ton meilleur bonus.'],
  defi: ['Le boss final ! On va tout donner !', 'Round final… c’est parti !'],
  chrono: ['Le chrono tourne… respire !', 'Vite, mais sans paniquer !'],
  juste: ['Touché !', 'Beau coup !', 'Combo !', 'Exactement, continue !', 'Tu montes de niveau !'],
  justeIndice: ['Bien vu, merci l’indice !', 'Bonus bien utilisé !'],
  presque: ['À un pixel près !', 'Presque ! Encore un essai.', 'Tout près ! Regarde le message.'],
  illisible: ['Commande inconnue. Réessaie !', 'Vérifie ce que tu as écrit.'],
  faux: ['Le calcul a esquivé ! On regarde la correction ?', 'Pas grave, il te reste des vies.', 'Ça arrive aux meilleurs. Lis l’explication.'],
  fauxEnCourse: ['Touché ! C’est faux, on continue.', 'Aïe, une erreur ! On repart.', 'Raté ! La suivante est pour toi.'],
  indice: ['Bonus trouvé ! Lis bien l’indice.', 'Ça devrait t’aider !'],
  ficheFermee: ['Retour au combat !'],
  encouragement: ['Tu avances bien dans le niveau !', 'Je suis là si tu bloques.', 'Pas à pas, on passe le niveau.', 'Se tromper, c’est gagner de l’expérience.', 'Respire, tu vas y arriver.'],
  courage: ['Jusqu’au bout, bravo !', 'On rejoue ? Ça va passer !'],
  victoire: ['Niveau terminé, bravo !', 'Victoire ! Bien joué !'],
  champion: ['K.-O. parfait ! Chapeau !', '10 sur 10, score maximum !'],
};

export const HEROS: Avatar = {
  cadence: 14,
  phrases,
  planche: {
    fichier: 'univers/retro/heros.webp',
    ...planche,
    image(emotion, secondes) {
      const suite = poses[emotion];
      const durees = RYTHMES[emotion] ?? suite.map(() => 0.6);
      let reste = secondes % suite.reduce((n, _, i) => n + durees[i], 0);
      let i = 0;
      while (i < suite.length - 1 && reste >= durees[i]) reste -= durees[i++];
      const [hauteur, fois] = SAUTS[emotion] ?? RESPIRE;
      return { rang: suite[i], haut: Math.round(hauteur * Math.abs(Math.sin(Math.PI * fois * secondes))) };
    },
  },
};
