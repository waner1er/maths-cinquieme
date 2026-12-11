/**
 * Les trois univers graphiques du site, au choix dans le bandeau (components/MenuUnivers.astro) :
 * mêmes écrans et mêmes exercices, autre décor, autres couleurs, autre compagnon, autres mots.
 * `grimace` : la tête du portrait quand il se trompe, dans la Course aux nombres.
 * Le choix est un attribut de la page, <html data-univers="…">, posé avant le premier
 * affichage (layouts/Layout.astro).
 *
 * Chaque univers a son dossier, src/univers/<id>/ : son style, ses dessins, son compagnon. Le
 * style du premier, « kawaii », fait partie de la feuille du site ; celui des autres est servi
 * à part (pages/univers/[nom].css.ts) et ne s'applique que sous [data-univers='<id>'].
 */
export const UNIVERS = [
  { id: 'kawaii', nom: 'Kawaii', portrait: 'kawaii/portrait.svg', grimace: 'kawaii/grimace.svg' },
  { id: 'retro', nom: 'Rétro gaming', portrait: 'retro/portrait.webp', grimace: 'retro/grimace.webp' },
  { id: 'science', nom: 'Scientifique', portrait: 'science/portrait.webp', grimace: 'science/grimace.webp' },
] as const;
export type Univers = (typeof UNIVERS)[number]['id'];

/** Où le choix est gardé, dans le navigateur. */
export const CLE_UNIVERS = 'maths5e.univers';

/** Un texte qui change avec l'univers. Sans mot à lui, un univers prend celui du premier. */
export type Mots = { kawaii: string; retro: string; science: string };

export const MOTS = {
  jardin: { kawaii: 'Mon jardin', retro: 'Ma partie', science: 'Mon carnet' },
  jardinDeMaths: { kawaii: 'Mon jardin de maths', retro: 'Ma partie de maths', science: 'Mon carnet de labo' },
  creer: { kawaii: 'Créer mon jardin', retro: 'Nouvelle partie', science: 'Ouvrir mon carnet' },
  creeEtGarde: { kawaii: 'Crée ton jardin et tes réponses sont gardées', retro: 'Commence une partie et tes réponses sont gardées', science: 'Ouvre ton carnet et tes réponses sont gardées' },
  repartDeZero: { kawaii: 'le jardin repart de zéro', retro: 'la partie repart de zéro', science: 'le carnet repart de zéro' },
  creePour: { kawaii: 'Crée ton jardin', retro: 'Commence une partie', science: 'Ouvre ton carnet' },
  effacer: { kawaii: 'Effacer mon jardin', retro: 'Effacer ma partie', science: 'Effacer mon carnet' },
  effacerTon: { kawaii: 'Effacer ton jardin', retro: 'Effacer ta partie', science: 'Effacer ton carnet' },
  embleme: { kawaii: 'Ton porte-bonheur', retro: 'Ton blason', science: 'Ton emblème' },
  changerEmbleme: { kawaii: 'Changer de porte-bonheur', retro: 'Changer de blason', science: 'Changer d’emblème' },
  pret: { kawaii: 'Ton jardin est prêt. Chaque question que tu fais y plante quelque chose.', retro: 'Ta partie est prête. Chaque question que tu fais te rapproche de l’étoile.', science: 'Ton carnet est prêt. Chaque question que tu fais remplit une éprouvette.' },
  uneAcquise: { kawaii: 'une notion est déjà en fleur', retro: 'une étoile est déjà gagnée', science: 'une expérience est déjà réussie' },
  acquises: { kawaii: 'notions sont déjà en fleur', retro: 'étoiles sont déjà gagnées', science: 'expériences sont déjà réussies' },
  plantations: { kawaii: 'Mes plantations', retro: 'Mes mondes', science: 'Mes expériences' },
  perles: { kawaii: 'Plus il y a de perles, plus c’est dur pour toi en ce moment.', retro: 'Plus il y a de cases rouges, plus c’est dur pour toi en ce moment.', science: 'Plus il y a de gouttes, plus c’est dur pour toi en ce moment.' },
  sansFaute: { kawaii: 'Tu as un hanamaru : la fleur que les profs dessinent au Japon sur les copies parfaites.', retro: 'K.-O. parfait : tu gagnes la grande coupe, sans un seul coup reçu.', science: 'Tu as la médaille du labo : celle des expériences réussies sans une seule erreur.' },
  lievre: { kawaii: 'le lièvre', retro: 'la chauve-souris', science: 'le robot' },
  compagnon: { kawaii: 'le renard', retro: 'le héros', science: 'le professeur' },
  auCompagnon: { kawaii: 'au renard', retro: 'au héros', science: 'au professeur' },
} as const satisfies Record<string, Mots>;
/** Les trois versions d'un texte, dans la page : le style ne montre que celle de l'univers. */
export const trois = (m: Mots): string => UNIVERS.map(({ id }) => `<span class="u-${id}">${m[id]}</span>`).join('');
