/** Le compagnon du laboratoire : un vieux professeur à lunettes (professeur.ts), mis en pixels par scripts/univers.py. */
import type { Avatar, Phrases } from '../avatars';
import { EMOTIONS, type NomEmotion } from '../../lib/renard';
import planche from './poses.json';

const poses: Record<NomEmotion, number[]> = planche.poses;

const phrases: Phrases = {
  arrivee: ['Bienvenue au labo !', 'Ah, te voilà ! On fait une expérience ?', 'Bonjour ! J’ai retrouvé mes lunettes.'],
  retour: ['Me revoilà ! J’étais à la bibliothèque.'],
  reveil: ['Hein ? Je ne dormais pas, je réfléchissais !', 'Ah, te revoilà !'],
  question: ['Observe bien avant de calculer.', 'Lis bien la consigne.', 'Quelle est ton hypothèse ?', 'Un schéma peut t’aider.'],
  defi: ['Une grande expérience ! Concentrons-nous.', 'Voilà un problème passionnant !'],
  chrono: ['Le sablier coule… respire !', 'Vite, mais avec méthode !'],
  juste: ['Excellent !', 'Hypothèse vérifiée !', 'C’est démontré !', 'Très rigoureux, bravo !', 'Eurêka !'],
  justeIndice: ['Bien vu, merci l’indice !', 'Tu as su t’en servir !'],
  presque: ['Presque ! Vérifie tes mesures.', 'Tu y es presque.', 'Tout près ! Regarde le message.'],
  illisible: ['Mes lunettes… je n’arrive pas à lire !', 'Vérifie ce que tu as écrit.'],
  faux: ['Une expérience ratée apprend toujours quelque chose.', 'Pas grave, on regarde la correction ?', 'Les savants aussi se trompent. Lis l’explication.'],
  fauxEnCourse: ['Erreur de mesure ! On continue.', 'Aïe, c’est faux. À la suivante !', 'Raté ! On refera le calcul après.'],
  indice: ['J’ai une idée ! Lis bien l’indice.', 'Ça devrait t’aider !'],
  ficheFermee: ['À toi d’expérimenter !'],
  encouragement: ['Tes résultats sont prometteurs !', 'Je suis là si tu bloques.', 'Pas à pas, on avance.', 'Une erreur, c’est une découverte.', 'Respire, tu vas trouver.'],
  courage: ['Jusqu’au bout, bravo !', 'On refait l’expérience ?'],
  victoire: ['Expérience réussie !', 'Quel beau travail !'],
  champion: ['Sans faute ! Quelle découverte !', '10 sur 10, remarquable !'],
};

export const PROFESSEUR: Avatar = {
  cadence: 14,
  phrases,
  planche: {
    fichier: 'univers/science/professeur.webp',
    ...planche,
    image(emotion, secondes) {
      const suite = poses[emotion];
      return { rang: suite[Math.floor(((secondes / EMOTIONS[emotion].duree) % 1) * suite.length)], haut: 0 };
    },
  },
};
