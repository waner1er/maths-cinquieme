/**
 * Les dessins de l'univers rétro, en pixels (pixels.ts), dessinés pour ce site : petits objets
 * à la place des charmes japonais (lib/decors.ts) et des icônes de chapitre (lib/icones.ts),
 * adversaires des cinq paliers. Aucun ne reprend le
 * personnage, l'objet ou le décor d'un jeu existant.
 *
 * Ils servent d'images de fond : voir pages/univers/[nom].css.ts.
 */
import { Toile, boule, membre, polygone, type Point, type Rampe } from '../../lib/pixels';

const NOIR = '#0b0926';
const OR: Rampe = ['#b86a00', '#f5a916', '#ffd83a', '#fff3b0'];
const ROUGE: Rampe = ['#8f1233', '#e02c4d', '#ff5a6e', '#ffb0b4'];
const VERT: Rampe = ['#0c6b3f', '#1fae57', '#4fe07a', '#b8ffc4'];
const BLEU: Rampe = ['#1b3c9c', '#2f74e8', '#5fb0ff', '#bfe2ff'];
const VIOLET: Rampe = ['#4b1f91', '#8840d8', '#c77dff', '#ecc9ff'];
const CYAN: Rampe = ['#0b6c86', '#16b3c4', '#3fe0e8', '#c4fbff'];
const ORANGE: Rampe = ['#a03a0a', '#e86a1a', '#ff9d3c', '#ffd79a'];
const GRIS: Rampe = ['#3d3a66', '#6f6c9c', '#a9a7cf', '#e4e3f7'];
const BOIS: Rampe = ['#4a2416', '#83482a', '#b8723f', '#e0a468'];
const BLANC: Rampe = ['#a8a4d6', '#dcdaf5', '#ffffff', '#ffffff'];
const PIERRE: Rampe = ['#3a3154', '#5f5380', '#8b7dab', '#b8add2'];

const P: Record<string, string> = { k: NOIR, w: '#ffffff', r: '#ff5a6e', R: '#8f1233', y: '#ffd83a', Y: '#fff3b0', o: '#f5a916', O: '#b86a00', g: '#4fe07a', G: '#0c6b3f', b: '#5fb0ff', B: '#1b3c9c', v: '#c77dff', V: '#4b1f91', c: '#3fe0e8', C: '#0b6c86', s: '#a9a7cf', S: '#6f6c9c', l: '#e4e3f7', a: '#ff9d3c', A: '#a03a0a' };

const N = 24;
const image = (largeur: number, hauteur: number, contenu: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${largeur} ${hauteur}">${contenu}</svg>`;
function dessin(peindre: (t: Toile) => void): string {
  const t = new Toile(N, N, NOIR);
  peindre(t);
  return image(N, N, t.svg());
}
/** Étoile à cinq branches. */
const etoile = (x: number, y: number, r: number): Point[] => Array.from({ length: 10 }, (_, i) => { const a = (Math.PI * i) / 5 - Math.PI / 2; const k = i % 2 ? r * 0.48 : r; return [x + k * Math.cos(a), y + k * Math.sin(a)] as const; });
const boite = (x1: number, y1: number, x2: number, y2: number, rampe: Rampe, ton?: number) => polygone([[x1, y1], [x2, y1], [x2, y2], [x1, y2]], rampe, ton);

const piece = (t: Toile, x: number, y: number, r: number, rampe: Rampe) => {
  t.peindre([boule(x, y, r * 0.82, r, rampe)]);
  t.peindre([boule(x, y, r * 0.5, r * 0.68, [rampe[0], rampe[0], rampe[1], rampe[1]])], null);
  t.peindre([boule(x, y, r * 0.38, r * 0.56, [rampe[1], rampe[2], rampe[2], rampe[3]])], null);
};

/** Un dessin par charme de decors.ts, et les siens. */
export const CHARMES: Record<string, string> = {
  etoile: dessin((t) => t.peindre([polygone(etoile(12, 13, 11.5), OR)]).motif(9, 7, ['.Y', 'YY', 'Y.'], P)),
  // Une pièce marquée « π ».
  sakura: dessin((t) => { piece(t, 12, 12, 11, OR); t.motif(9, 9, ['OOOOOO', '.O..O.', '.O..O.', '.O..O.', '.O..OO'], P); }),
  nuage: dessin((t) => t.peindre([boule(7, 15, 5.5, 4.5, BLANC), boule(12, 11, 6.500, 6, BLANC), boule(17.5, 14.5, 5, 4.800, BLANC), boite(5, 14, 19, 19, BLANC)])),
  // Une navette.
  grue: dessin((t) => t.peindre([polygone([[3, 6], [11, 10], [8, 13]], ROUGE), polygone([[9, 16], [16, 15], [11, 22]], ROUGE)]).peindre([membre([6, 17], [17, 8], 3, 3.500, GRIS), boule(18.500, 6.800, 3.500, 3.500, GRIS)]).peindre([boule(16.500, 8.500, 2.200, 2.200, CYAN)]).peindre([boule(4, 19.500, 2, 2, OR)], '#e86a1a')),
  // Une potion.
  lanterne: dessin((t) => t.peindre([boite(9, 4, 15, 11, GRIS), boule(12, 15.5, 8, 7.500, GRIS)]).peindre([boule(12, 16.500, 6.500, 5.500, ROUGE), boite(6, 14, 18, 16, ROUGE, 1)], null).peindre([boite(9, 1, 15, 4, BOIS)]).motif(8, 12, ['w', 'w', 'w'], P).motif(13, 17, ['Y.', '.Y'], P)),
  // Les adversaires des paliers, du plus doux au plus fort : le blob, la chauve-souris, le robot, le golem, le dragon.
  mochi: dessin((t) => t.peindre([boule(12, 15, 10, 7.500, CYAN), boite(2.500, 15, 21.500, 21, CYAN, 1), boule(12, 8, 2.500, 3, CYAN)]).peindre([boule(12, 14.500, 4, 4, BLANC)]).motif(10, 13, ['kkk', 'kwk', 'kkk'], P).motif(10, 20, ['k..k', '.kk.'], P)),
  onigiri: dessin((t) => t.peindre([polygone([[11, 9], [1, 4], [1, 15], [5, 12], [8, 17]], VIOLET, 1), polygone([[13, 9], [23, 4], [23, 15], [19, 12], [16, 17]], VIOLET, 0)]).peindre([polygone([[7, 9], [8, 3], [11, 7]], VIOLET, 2), polygone([[17, 9], [16, 3], [13, 7]], VIOLET, 1), boule(12, 13, 6, 6.500, VIOLET)]).motif(8, 11, ['kkk', 'kyk', 'kyk'], P).motif(13, 11, ['kkk', 'kyk', 'kyk'], P).motif(9, 16, ['kkkkkk', '.w..w.'], P)),
  dango: dessin((t) => t.peindre([boite(11, 1, 13, 5, GRIS), boule(12, 2, 2, 2, ROUGE)]).peindre([boite(1, 9, 4, 15, GRIS, 1), boite(20, 9, 23, 15, GRIS, 0)]).peindre([boite(3, 5, 21, 18, GRIS)]).peindre([boite(5, 8, 19, 14, [NOIR, NOIR, NOIR, NOIR])], null).motif(7, 9, ['rrr', 'rwr', 'rrr'], P).motif(14, 9, ['rrr', 'rwr', 'rrr'], P).motif(7, 15, ['kwkwkwkwkw', 'kwkwkwkwkw'], P).peindre([boite(6, 19, 10, 23, GRIS, 1), boite(14, 19, 18, 23, GRIS, 0)])),
  daruma: dessin((t) => t.peindre([boule(3.500, 14, 3.500, 5, PIERRE), boule(20.500, 14, 3.500, 5, PIERRE)]).peindre([polygone([[6, 3], [18, 2], [21, 10], [19, 20], [5, 20], [3, 10]], PIERRE)]).motif(6, 8, ['kkkk', 'kaak', '.kYk'], P).motif(14, 8, ['kkkk', 'kaak', 'kYk.'], P).motif(8, 15, ['akaakaka', '.kakkak.'], P).motif(11, 3, ['a', 'a.', '.a', 'a'], P).peindre([boite(5, 20, 10, 23, PIERRE, 1), boite(14, 20, 19, 23, PIERRE, 0)])),
  maneki: dessin((t) => t.peindre([polygone([[5, 9], [1, 1], [9, 5]], OR), polygone([[19, 9], [23, 1], [15, 5]], OR)]).peindre([boule(12, 10.500, 9.500, 8.500, ROUGE)]).peindre([boule(12, 17, 7.500, 5.500, ORANGE)]).motif(5, 8, ['kkkk', 'kyyk', 'kykk', '.kk.'], P).motif(15, 8, ['kkkk', 'kyyk', 'kkyk', '.kk.'], P).motif(8, 14, ['kk....kk'], P).motif(6, 18, ['kkkkkkkkkkkk', '.w.w....w.w.', '.w........w.'], P).motif(11, 3, ['yy', 'yy', 'oo'], P)),
  // Un cœur de vie, un grimoire, une clé.
  the: dessin((t) => t.peindre([boule(7.500, 9, 5.500, 5.500, ROUGE), boule(16.500, 9, 5.500, 5.500, ROUGE), polygone([[2.500, 11], [21.500, 11], [12, 22]], ROUGE, 1)]).motif(5, 6, ['ww.', 'w..'], P)),
  rouleau: dessin((t) => t.peindre([boite(3, 2, 21, 22, BLEU)]).peindre([boite(5, 18, 20, 21, BLANC)]).motif(3, 2, ['yyy', 'yy.', 'y..'], P).motif(18, 2, ['yyy', '.yy', '..y'], P).motif(8, 7, ['yyyyyyyy', '.y....y.', '.y....y.', '.y....y.', '.y....yy'], P)),
  momiji: dessin((t) => t.peindre([boule(8, 8, 6.500, 6.500, OR)]).peindre([boule(8, 8, 2.500, 2.500, [NOIR, NOIR, NOIR, NOIR])], null).peindre([membre([12, 12], [21, 21], 1.800, 1.800, OR), membre([17, 17], [20, 14], 1.500, 1.500, OR)])),
  // La progression : une brique mystère, une pièce, un coffre, l'étoile.
  graine: dessin((t) => t.peindre([boite(2, 2, 22, 22, GRIS)]).motif(4, 4, ['k'], P).motif(4, 19, ['k'], P).motif(19, 4, ['k'], P).motif(19, 19, ['k'], P).motif(9, 6, ['.kkkk.', 'kk..kk', '....kk', '...kk.', '..kk..', '..kk..', '......', '..kk..', '..kk..'], P)),
  pousse: dessin((t) => piece(t, 12, 14, 9, ORANGE)),
  bouton: dessin((t) => { piece(t, 8, 12, 6, OR); piece(t, 16, 11, 6, OR); t.peindre([boite(2, 13, 22, 23, BOIS)]); t.motif(2, 16, ['o'.repeat(20)], P).motif(10, 15, ['kkkk', 'kyyk', 'kkkk'], P); }),
  fleur: dessin((t) => t.peindre([polygone(etoile(12, 13, 11.5), OR)]).motif(9, 7, ['.Y', 'YY', 'Y.'], P).motif(1, 2, ['.w.', 'www', '.w.'], P).motif(20, 18, ['.w.', 'www', '.w.'], P)),
  manette: dessin((t) => t.peindre([boite(4, 7, 20, 16, GRIS), boule(5, 13, 4.500, 5.500, GRIS), boule(19, 13, 4.500, 5.500, GRIS)]).motif(5, 9, ['.k.', 'kkk', '.k.'], P).motif(16, 9, ['r..', '..y'], P).motif(17, 12, ['g'], P).motif(10, 10, ['kk.kk'], P)),
  coupe: dessin((t) => t.peindre([membre([4, 5], [4, 9], 1.200, 1.200, OR), membre([4, 9], [8, 12], 1.200, 1.200, OR), membre([20, 5], [20, 9], 1.200, 1.200, OR), membre([20, 9], [16, 12], 1.200, 1.200, OR), membre([4, 4], [8, 4], 1.200, 1.200, OR), membre([20, 4], [16, 4], 1.200, 1.200, OR)]).peindre([boite(10, 14, 14, 20, OR)]).peindre([polygone([[6, 2], [18, 2], [17, 10], [13, 15], [11, 15], [7, 10]], OR)]).peindre([boite(6, 20, 18, 23, BOIS)]).motif(9, 4, ['Y', 'Y', 'Y', 'Y'], P).motif(11, 6, ['O.O', '.O.', 'O.O'], P)),
  // Un coup réussi.
  choc: dessin((t) => t.peindre([polygone(Array.from({ length: 16 }, (_, i) => { const a = (Math.PI * i) / 8; const r = i % 2 ? 6 : 11.5; return [12 + r * Math.cos(a), 12 + r * Math.sin(a)] as const; }), ORANGE, 2)]).peindre([boule(12, 12, 5, 5, [OR[2], OR[2], OR[3], '#ffffff'])], null)),
  curseur: dessin((t) => t.peindre([polygone([[3, 5], [21, 5], [12, 20]], OR, 2)])),
};

// Le « lièvre » de la Course aux nombres : la chauve-souris.
CHARMES.lievre = CHARMES.onigiri;

/** Les icônes de chapitre (clés de icones.ts). */
export const ICONES: Record<string, string> = {
  operations: dessin((t) => t.peindre([boite(1, 1, 11, 11, ROUGE)]).peindre([boite(13, 1, 23, 11, BLEU)]).peindre([boite(1, 13, 11, 23, VERT)]).peindre([boite(13, 13, 23, 23, OR)]).motif(3, 3, ['..ww..', '..ww..', 'wwwwww', 'wwwwww', '..ww..', '..ww..'], P).motif(15, 5, ['wwwwww', 'wwwwww'], P).motif(3, 15, ['ww..ww', 'wwwwww', '.wwww.', '.wwww.', 'wwwwww', 'ww..ww'], P).motif(15, 15, ['..ww..', '......', 'wwwwww', 'wwwwww', '......', '..ww..'], P)),
  'nombres-relatifs': dessin((t) => t.peindre([membre([10, 4], [10, 14], 3.500, 3.500, BLANC), boule(10, 18, 5, 5, BLANC)]).peindre([boule(10, 18, 3.500, 3.500, ROUGE), boite(9, 8, 11, 17, ROUGE, 1)], null).motif(16, 4, ['.w.', 'www', '.w.'], P).motif(16, 14, ['bbb'], P)),
  fractions: dessin((t) => t.peindre([boule(11, 13, 10, 10, OR)]).gommer(polygone([[11, 13], [11, 1], [24, 1], [24, 13]], BLANC)).peindre([polygone([[14, 10], [14, 1.500], [18, 2.500], [21.500, 6], [22.500, 10]], ROUGE)]).motif(5, 8, ['OO', 'OO'], P).motif(7, 17, ['OO', 'OO'], P).motif(14, 17, ['OO'], P)),
  puissances: dessin((t) => t.peindre([boite(1, 9, 15, 23, VIOLET)]).motif(2, 13, ['VVVVVVVVVVVVV', '', '', '', 'VVVVVVVVVVVVV'], P).motif(5, 10, Array.from({ length: 12 }, () => 'V....V'), P).motif(17, 2, ['.www.', 'ww.ww', '...ww', '..ww.', '.ww..', 'wwwww'], P)),
  'calcul-litteral': dessin((t) => t.peindre([boite(2, 2, 22, 22, BLEU)]).motif(7, 7, ['ww.....ww', '.ww...ww.', '..ww.ww..', '...www...', '...www...', '..ww.ww..', '.ww...ww.', 'ww.....ww'], P)),
  proportionnalite: dessin((t) => t.peindre([boite(11, 3, 13, 20, OR), boite(6, 20, 18, 22, OR)]).peindre([membre([3, 7], [21, 4], 1.200, 1.200, OR)]).peindre([polygone([[0.500, 14], [7.500, 14], [6, 18], [2, 18]], CYAN)]).peindre([polygone([[16.500, 11], [23.500, 11], [22, 15], [18, 15]], ROUGE)]).motif(3, 8, ['ss', 'ss', 'ss', 'ss', 'ss'], P).motif(19, 6, ['ss', 'ss', 'ss', 'ss'], P)),
  statistiques: dessin((t) => t.peindre([boite(2, 13, 7, 22, ROUGE)]).peindre([boite(9.500, 3, 14.500, 22, VERT)]).peindre([boite(17, 8, 22, 22, BLEU)])),
  probabilites: dessin((t) => { t.peindre([boite(2, 2, 22, 22, BLANC)]); for (const [x, y] of [[5, 5], [16, 5], [10.500, 10.500], [5, 16], [16, 16]]) t.motif(x, y, ['rrr', 'rrr', 'rrr'], P); }),
  fonctions: dessin((t) => t.peindre([boite(3, 2, 5, 21, BLANC), boite(3, 19, 22, 21, BLANC)]).peindre([membre([7, 17], [10, 8], 1.300, 1.300, ROUGE), membre([10, 8], [14, 13], 1.300, 1.300, ROUGE), membre([14, 13], [20, 4], 1.300, 1.300, ROUGE)])),
  reperage: dessin((t) => t.peindre([boite(5, 2, 7, 23, BOIS)]).peindre([polygone([[8, 2], [22, 7], [8, 13]], ROUGE)]).motif(11, 6, ['w.w', '.w.', 'w.w'], P)),
  'aires-et-conversions': dessin((t) => t.peindre([polygone([[2, 2], [22, 22], [2, 22]], VERT)]).gommer(polygone([[6, 12], [12, 18], [6, 18]], BLANC))),
  solides: dessin((t) => t.peindre([polygone([[12, 1], [22, 6], [12, 11], [2, 6]], CYAN, 3), polygone([[2, 6], [12, 11], [12, 23], [2, 18]], CYAN, 1), polygone([[22, 6], [12, 11], [12, 23], [22, 18]], CYAN, 0)])),
  'triangles-et-angles': dessin((t) => t.peindre([polygone([[2, 22], [22, 22], [15, 3]], ORANGE)]).peindre([boule(2, 22, 8, 8, OR)], null).gommer(polygone([[0, 0], [13, 3], [0, 21]], BLANC))),
  'symetrie-centrale': dessin((t) => t.peindre([polygone([[12, 12], [12, 1], [20, 5]], ROUGE)]).peindre([polygone([[12, 12], [12, 23], [4, 19]], ROUGE)]).peindre([polygone([[12, 12], [23, 12], [19, 20]], BLEU)]).peindre([polygone([[12, 12], [1, 12], [5, 4]], BLEU)]).peindre([boule(12, 12, 2.500, 2.500, OR)])),
  'variables-et-sequences': dessin((t) => t.peindre([boite(2, 9, 22, 22, BOIS)]).peindre([boite(2, 4, 22, 11, BOIS)]).motif(2, 11, ['o'.repeat(20)], P).motif(9, 9, ['kkkkkk', 'kyyyyk', 'kykkyk', 'kyyyyk', 'kkkkkk'], P)),
  boucles: dessin((t) => t.peindre([boule(11, 13, 10, 10, VERT)]).gommer(boule(11, 13, 5, 5, BLANC)).gommer(polygone([[11, 0], [24, 0], [24, 12], [13, 12]], BLANC)).peindre([polygone([[12, 0], [20, 6], [12, 12]], VERT, 2)])),
  conditions: dessin((t) => t.peindre([boite(11, 2, 13, 23, BOIS)]).peindre([polygone([[4, 3], [17, 3], [21, 6.500], [17, 10], [4, 10]], VERT)]).peindre([polygone([[20, 12], [7, 12], [3, 15.500], [7, 19], [20, 19]], ROUGE)])),
  'lutin-sur-une-grille': dessin((t) => { for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) t.peindre([boite(1 + i * 8, 1 + j * 8, 7 + i * 8, 7 + j * 8, (i + j) % 2 ? BLEU : VIOLET, 0)]); t.peindre([polygone([[8, 6], [20, 12], [8, 18]], OR)]); }),
  automatismes: dessin((t) => t.peindre([polygone([[14, 0], [4, 14], [11, 14], [8, 24], [20, 9], [13, 9]], OR)])),
};

/** Le ciel étoilé, en fond de page. */
export const CIEL = (() => {
  const t = new Toile(64, 64, NOIR);
  for (const [x, y, c] of [[5, 9, '#8a86c8'], [22, 30, '#4a4690'], [40, 6, '#5a54b8'], [52, 44, '#8a86c8'], [14, 52, '#5a54b8'], [33, 58, '#4a4690'], [60, 22, '#5a54b8'], [46, 25, '#3d3794']] as const) t.point(x, y, c);
  return image(64, 64, t.svg());
})();
