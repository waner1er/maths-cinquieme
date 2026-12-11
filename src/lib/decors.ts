/**
 * Décors du site, dans l'esprit des petits objets japonais : étoiles, fleurs de
 * cerisier, cerfs-volants, porte-bonheur… Même main que lib/icones.ts : trait brun
 * rond de 3, aplats pastel, parfois deux yeux et un sourire.
 *
 * Contenu d'un <svg viewBox="0 0 64 64"> de classe « charme », qui donne le trait
 * (site.css). Les aplats sont des classes (d-rose, d-miel…) : ils baissent la nuit.
 */
import type { Mots } from './univers';

const ENCRE = 'fill="currentColor" stroke="none"';
const visage = (x: number, y: number, e = 5) =>
  `<circle cx="${x - e}" cy="${y}" r="2" ${ENCRE}/><circle cx="${x + e}" cy="${y}" r="2" ${ENCRE}/><path d="M${x - 2.5} ${y + 3.5}q2.5 2.600 5 0" stroke-width="2.400"/>`;
const joues = (x: number, y: number, e = 10) => `<ellipse cx="${x - e}" cy="${y}" rx="3" ry="2" class="d-joue"/><ellipse cx="${x + e}" cy="${y}" rx="3" ry="2" class="d-joue"/>`;
const tours = (n: number, dessin: (angle: number) => string) => Array.from({ length: n }, (_, i) => dessin((360 / n) * i)).join('');

/** Un cerf-volant losange, avec sa queue de rubans (vue 64 × 110). */
const LOSANGE = `<path d="M32 4l21 23-21 33L11 27z" class="d-rose"/><path d="M32 4l21 23H11z" class="d-miel"/><path d="M32 4v56M11 27h42" stroke-width="2"/>${visage(32, 35)}<path d="M32 60c-9 9 8 15 0 24s4 14-1 20" stroke-width="2.400"/><path d="M28 72l-9-4v9zM28 72l9-5v9z" class="d-menthe" stroke-width="2.400"/><path d="M33 88l-9-4v9zM33 88l9-5v9z" class="d-lavande" stroke-width="2.400"/>`;
/** Une carpe de vent, koinobori (vue 120 × 64). */
const CARPE = `<path d="M12 19c18-9 45-9 64-2 11 4 20-3 31-8-4 9-6 15-6 21s3 13 8 21c-13-4-22-10-33-7-19 6-46 6-64-3z" class="d-lagon"/><path d="M46 14c7 5 7 27 0 33M59 13.500c7 5 7 27 0 33M72 15.500c6 5 6 24 0 29" stroke-width="2.400"/><path d="M12 19c6-3 14-5 20-6 6 8 6 26 0 35-7-1-14-3-20-7z" class="d-blanc"/><ellipse cx="12" cy="30" rx="4" ry="11" class="d-rose"/><circle cx="24" cy="26" r="4.500" class="d-blanc"/><circle cx="24" cy="26" r="2" ${ENCRE}/>`;

export const CHARMES = {
  etoile: `<path d="M32 7l7.400 15.500 17.100 2.300-12.500 11.800 3.100 17L32 45.400l-15.100 8.200 3.100-17L7.500 24.800l17.100-2.300z" class="d-miel"/>${visage(32, 31)}`,
  sakura: `${tours(5, (a) => `<path d="M32 33C21 27 20 14 26.500 7l5.500 4.500L37.500 7C44 14 43 27 32 33z" class="d-rose" transform="rotate(${a} 32 33)"/>`)}<circle cx="32" cy="33" r="4.500" class="d-miel"/>`,
  nuage: `<path d="M17 50a11.500 11.500 0 0 1-1.500-22.900 14.500 14.500 0 0 1 27.300-4.600A12.500 12.500 0 0 1 49 50z" class="d-blanc"/>${visage(31, 36)}${joues(31, 40)}`,
  grue: `<path d="M5 21l20 22 12 9 6-15z" class="d-blanc"/><path d="M37 52l14-33 8 5-7 2-8 20z" class="d-lavande"/><path d="M25 43L31 8l15 30z" class="d-lavande"/><path d="M25 43l18-6" stroke-width="2.400"/>`,
  lanterne: `<path d="M32 2v6"/><path d="M19 13h26c7 6 10 12 10 19s-3 13-10 19H19C12 45 9 39 9 32s3-13 10-19z" class="d-rose"/><path d="M12 23h40M12 41h40" stroke-width="2"/><rect x="21" y="8" width="22" height="6" rx="2.500" class="d-miel"/><rect x="21" y="50" width="22" height="6" rx="2.500" class="d-miel"/><path d="M32 56v6"/>${visage(32, 30)}`,
  mochi: `<ellipse cx="32" cy="46" rx="24" ry="12" class="d-blanc"/><ellipse cx="32" cy="30" rx="16" ry="9.500" class="d-blanc"/><circle cx="32" cy="16" r="7.500" class="d-vanille"/><path d="M32 8.500c1-4 5-5 8-4-1 4-4 5-8 4z" class="d-menthe" stroke-width="2.400"/>${visage(32, 46)}${joues(32, 50)}`,
  onigiri: `<path d="M32 7c4 0 6.500 2.500 8.500 6l15.500 27c3.500 6.500 0 14-8 14H16c-8 0-11.500-7.500-8-14l15.500-27c2-3.500 4.500-6 8.500-6z" class="d-blanc"/><path d="M22 54V42a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v12z" class="d-menthe"/>${visage(32, 29)}${joues(32, 33)}`,
  dango: `<path d="M32 50v11"/><circle cx="32" cy="12" r="9.500" class="d-rose"/><circle cx="32" cy="46" r="9.500" class="d-menthe"/><circle cx="32" cy="29" r="10.500" class="d-blanc"/>${visage(32, 28, 4.5)}`,
  daruma: `<path d="M32 6c15 0 25 12 25 27S47 58 32 58 7 48 7 33 17 6 32 6z" class="d-rose"/><path d="M32 18c10 0 17 5 17 13s-7 12-17 12-17-4-17-12 7-13 17-13z" class="d-blanc"/><path d="M20 25c2.500-2.500 6-2.500 8.500 0M35.500 25c2.500-2.500 6-2.500 8.500 0" stroke-width="3.200"/><circle cx="25" cy="31.500" r="2.800" ${ENCRE}/><circle cx="39" cy="31.500" r="2.500" class="d-blanc" stroke-width="2.200"/><path d="M29.500 38q2.500 2.200 5 0" stroke-width="2.400"/><path d="M26 50c4 2.500 8 2.500 12 0" class="d-sans"/>`,
  maneki: `<path d="M50 34c6-4 9-11 8-17a5.500 5.500 0 0 0-11 0c0 4-1 7-4 9z" class="d-blanc"/><path d="M13 27L11 9l13 8h15l13-8-2 18c3 4 4 8 4 12 0 11-10 18-23 18S8 50 8 39c0-4 2-8 5-12z" class="d-blanc"/><path d="M13 27L11 9l13 8c-5 2-9 5-11 10z" class="d-vanille"/>${visage(31, 35, 9)}${joues(31, 41, 14)}<path d="M12 50c11 7 28 7 39 0" stroke-width="4"/><circle cx="31" cy="55" r="5" class="d-miel"/>`,
  thé: `<path d="M12 24h34v14c0 10-7 18-17 18s-17-8-17-18z" class="d-menthe"/><path d="M46 28h5a7 7 0 0 1 0 14h-5"/><path d="M22 17c-3-4 3-6 0-10M34 17c-3-4 3-6 0-10" stroke-width="2.400"/>${visage(29, 37)}`,
  rouleau: `<path d="M14 12h36v40H14z" class="d-blanc"/><path d="M22 37h20M22 44h13" stroke-width="2.400"/><rect x="8" y="5" width="48" height="9" rx="4.500" class="d-lagon"/><rect x="8" y="50" width="48" height="9" rx="4.500" class="d-lagon"/>${visage(32, 24)}`,
  graine: `<path d="M8 48c8-7 40-7 48 0" class="d-sans"/><path d="M32 24c9 4 12 11 9 18-4 5-14 5-18 0-3-7 0-14 9-18z" class="d-vanille"/>${visage(32, 35, 4)}`,
  pousse: `<path d="M8 52c8-7 40-7 48 0"/><path d="M32 48V30"/><path d="M32 32C32 20 24 14 12 14c0 12 8 18 20 18zM32 30c0-10 7-16 18-16 0 11-7 16-18 16z" class="d-menthe"/>`,
  bouton: `<path d="M8 56c8-6 40-6 48 0"/><path d="M32 52V32"/><path d="M32 48c-9 0-14-4-15-11 9 0 14 4 15 11zM32 44c7 0 12-3 13-9-8 0-12 3-13 9z" class="d-menthe"/><path d="M32 5c9 6 13 14 9 22-4 7-14 7-18 0-4-8 0-16 9-22z" class="d-rose"/>${visage(32, 22, 4)}`,
  fleur: `<path d="M8 59c8-5 40-5 48 0"/><path d="M32 55V38"/><path d="M32 54c-8 0-12-3-13-9 8 0 12 3 13 9z" class="d-menthe"/><g transform="translate(6 -3) scale(.81)">${tours(5, (a) => `<path d="M32 33C21 27 20 14 26.500 7l5.500 4.500L37.500 7C44 14 43 27 32 33z" class="d-rose" transform="rotate(${a} 32 33)"/>`)}<circle cx="32" cy="33" r="8" class="d-miel"/>${visage(32, 32, 3.5)}</g>`,
  momiji: `<path d="M32 60V40"/><path d="M32 4l5 12 9-6-1 13 13-1-8 10 8 6-15 3 2 7-13-5-13 5 2-7-15-3 8-6-8-10 13 1-1-13 9 6z" class="d-vanille"/><path d="M32 40V22M32 38l11-9M32 38l-11-9" stroke-width="2"/>`,
  /** Celui qui donne l'allure, à la Course aux nombres. */
  lievre: `<path d="M27 30C19 22 17 8 22 4c6-2 10 10 10 22z" class="d-blanc"/><path d="M36 27c-1-10 3-21 9-21 5 2 3 14-3 23z" class="d-blanc"/><path d="M25 11c1 5 3 9 5 13M43 13c-1 5-3 8-4 12" class="d-joue" stroke-width="0"/><path d="M34 25c12 0 21 7 21 17 0 9-9 15-21 15s-21-6-21-15c0-10 9-17 21-17z" class="d-blanc"/><circle cx="13" cy="50" r="5" class="d-blanc"/>${visage(37, 40, 7)}${joues(37, 45, 13)}`,
} as const;

export type Charme = keyof typeof CHARMES;

const svg = (vue: string, classe: string, contenu: string) => `<svg class="${classe}" viewBox="${vue}" aria-hidden="true" focusable="false">${contenu}</svg>`;
/** Un charme, prêt à poser dans la page. */
export const charme = (nom: Charme, classe = '') => svg('0 0 64 64', `charme ch-${nom.replace('thé', 'the')} ${classe}`.trim(), CHARMES[nom]);
export const cerfVolant = (classe = '') => svg('0 0 64 110', `charme ${classe}`.trim(), LOSANGE);
export const carpe = (classe = '') => svg('0 0 120 64', `charme ${classe}`.trim(), CARPE);
/** Un pétale de cerisier. */
export const petale = (classe = '') => svg('0 0 24 24', `charme ${classe}`.trim(), '<path d="M12 22C4 17 3 8 8 3l4 4 4-4c5 5 4 14-4 19z" class="d-rose" stroke-width="2"/>');

/** Le charme de chaque palier, du plus doux au plus fort. Le daruma n'a qu'un œil peint : l'autre attend que l'objectif soit atteint. */
export const CHARME_PALIER = { decouverte: 'mochi', vert: 'onigiri', orange: 'dango', rouge: 'daruma', defi: 'maneki' } as const satisfies Record<string, Charme>;
/** Les autocollants des fiches de l'accueil, à tour de rôle. */
export const AUTOCOLLANTS: Charme[] = ['etoile', 'sakura', 'grue', 'onigiri', 'lanterne', 'nuage', 'momiji', 'dango', 'thé', 'daruma', 'mochi', 'maneki'];
/** Ceux qu'un élève peut choisir comme image, à côté de son pseudo. */
export const AVATARS = ['maneki', 'onigiri', 'daruma', 'etoile', 'sakura', 'mochi', 'dango', 'lanterne'] as const satisfies Charme[];
export const NOMS_AVATARS: Record<(typeof AVATARS)[number], Mots> = {
  maneki: { kawaii: 'Chat porte-bonheur', retro: 'Dragon', science: 'Bras robot' },
  onigiri: { kawaii: 'Boule de riz', retro: 'Chauve-souris', science: 'Microscope' },
  daruma: { kawaii: 'Daruma', retro: 'Golem', science: 'Cuve d’ADN' },
  etoile: { kawaii: 'Étoile', retro: 'Étoile', science: 'Petit robot' },
  sakura: { kawaii: 'Fleur de cerisier', retro: 'Pièce d’or', science: 'Plante' },
  mochi: { kawaii: 'Mochi', retro: 'Blob', science: 'Fiole' },
  dango: { kawaii: 'Brochette de dangos', retro: 'Robot', science: 'Ordinateur' },
  lanterne: { kawaii: 'Lanterne', retro: 'Potion', science: 'Lampe' },
};

/**
 * Le hanamaru : la fleur en spirale que les maîtres dessinent au Japon sur les copies
 * réussies. Un seul trait, qui se dessine (site.css) ; `pathLength` à 1 pour l'animer.
 */
export function hanamaru(classe = ''): string {
  const point = (r: number, a: number) => `${(60 + r * Math.cos(a)).toFixed(1)} ${(60 + r * Math.sin(a)).toFixed(1)}`;
  const spirale = Array.from({ length: 61 }, (_, i) => point(3 + i * 0.5, -1.6 + (i / 60) * Math.PI * 5));
  const n = 9;
  const petales = Array.from({ length: n }, (_, i) => {
    const a = (k: number) => -1.6 + Math.PI + ((i + k) / n) * Math.PI * 2;
    return `C${point(54, a(0.05))} ${point(54, a(0.95))} ${point(36, a(1))}`;
  });
  const fleur = `M${point(36, -1.6 + Math.PI)}${petales.join('')}z`;
  return `<svg class="hanamaru ${classe}" viewBox="0 0 120 120" aria-hidden="true" focusable="false"><path class="fond" d="${fleur}"/><path class="trace" pathLength="1" d="M${spirale.join('L')}"/><path class="trace petales" pathLength="1" d="${fleur}"/></svg>`;
}

/** Cerisier du paysage, posé sur le sol en (x ; y). */
const cerisier = (x: number, y: number, t: number) =>
  `<g transform="translate(${x} ${y}) scale(${t})"><path d="M0 6c0-18-4-28-12-40M0 6c0-16 4-26 12-40" stroke-width="6"/><path d="M-30-30a20 20 0 0 1 0-36 24 24 0 0 1 42-14 22 22 0 0 1 24 30 17 17 0 0 1-9 24c-18 6-42 4-57-4z" class="d-rose"/><path d="M-18-52q5 5 9 0M8-60q5 5 9 0M4-38q5 5 9 0" stroke-width="2"/></g>`;
const brins = (...xs: [number, number][]) => xs.map(([x, y]) => `<path d="M${x} ${y}q-1-7-5-10M${x} ${y}q1-8 4-12" stroke-width="2"/>`).join('');

/** Le paysage du bas de page (vue 1440 × 240) : mont Fuji, torii, cerisiers, carpe au vent. Le centre reste visible sur téléphone. */
export const PAYSAGE = `<svg class="charme" viewBox="0 0 1440 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
<path d="M380 240l134-150q22-20 46 0l140 150z" class="d-lavande"/><path d="M474 135l40-45q22-20 46 0l42 45-17 11-19-12-18 15-20-15-18 13-18-13z" class="d-blanc"/>${visage(537, 172, 13)}${joues(537, 181, 25)}
<path d="M0 240v-58c120-52 290-40 420 8 110 34 190 26 300-4 150-40 330-34 440 4 110 30 200 8 280-14v64z" class="d-sol2"/>
${cerisier(150, 170, 1.05)}${cerisier(905, 178, 1.15)}${cerisier(1150, 190, 0.8)}
<g transform="translate(690 92)"><path d="M16 26v84M84 26v84" stroke-width="13"/><path d="M16 26v84M84 26v84" class="d-poteau" stroke-width="7"/><path d="M10 48h80v9H10z" class="d-rose"/><path d="M-8 6q58 14 116 0l3 13q-61 13-122 0z" class="d-rose"/><path d="M43 26h14v22H43z" class="d-miel"/></g>
<g transform="translate(1010 60)"><path d="M0 130V0" stroke-width="4"/><circle cx="0" cy="-3" r="5" class="d-miel"/><g class="vent">${CARPE.replaceAll('stroke-width', 'data-t')}</g></g>
<path d="M0 240v-30c160-34 330-18 470 2 180 24 300-16 470-10 180 6 330 30 500-6v44z" class="d-sol"/>
${brins([80, 214], [330, 205], [610, 222], [820, 216], [1080, 216], [1340, 212])}
<g transform="translate(240 206)"><path d="M-16 12c-3-14 4-22 16-22s19 8 16 22z" class="d-blanc"/><path d="M-8-9q-6-18 1-18t4 17M5-10q-1-18 6-16t2 18" class="d-blanc" stroke-width="2.600"/>${visage(0, 0, 5)}</g>
</svg>`;
