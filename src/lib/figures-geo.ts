/**
 * Figures du domaine « Espace et géométrie » (phase 5) : repère, quadrillage,
 * figures d'aires, solides en perspective cavalière, patrons, angles, triangle.
 *
 * Chaque SVG porte une description (aria-label) qui donne les informations
 * utiles du dessin, pour les lecteurs d'écran. Classes préfixées « g- » (styles
 * dans global.css, clair et sombre) pour ne pas croiser les classes existantes.
 * Les figures interactives renvoient aussi leur repère (`Clic` sans solution).
 */
import type { Clic } from './types';
import type { Noeud } from './clic';
import { nb } from './format';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const r1 = (v: number) => Math.round(v * 10) / 10;
const svg = (classe: string, l: number, h: number, description: string, contenu: string) =>
  `<svg class="geo ${classe}" viewBox="0 0 ${r1(l)} ${r1(h)}" role="img" aria-label="${esc(description)}">${contenu}</svg>`;
const ligne = (x1: number, y1: number, x2: number, y2: number, classe: string) => `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" class="${classe}"/>`;
const texte = (x: number, y: number, t: string, classe = '', ancre = 'middle') => `<text x="${r1(x)}" y="${r1(y)}" text-anchor="${ancre}"${classe ? ` class="${classe}"` : ''}>${esc(t)}</text>`;
const poly = (pts: [number, number][], classe: string) => `<polygon points="${pts.map(([x, y]) => `${r1(x)},${r1(y)}`).join(' ')}" class="${classe}"/>`;

/** Repère d'une figure interactive, sans la solution (ajoutée par le générateur). */
export type Repere = Omit<Clic, 'solution' | 'mode'>;

// ---------- Repère du plan ----------

export interface PointNomme {
  nom: string;
  x: number;
  y: number;
}

/** Position d'un point par rapport aux axes, en mots (pour la description). */
function enMots(p: PointNomme): string {
  const h = p.x === 0 ? 'sur l’axe des ordonnées' : `${Math.abs(p.x)} unité${Math.abs(p.x) > 1 ? 's' : ''} à ${p.x > 0 ? 'droite' : 'gauche'} de l’axe des ordonnées`;
  const v = p.y === 0 ? 'sur l’axe des abscisses' : `${Math.abs(p.y)} unité${Math.abs(p.y) > 1 ? 's' : ''} ${p.y > 0 ? 'au-dessus' : 'au-dessous'} de l’axe des abscisses`;
  return `Le point ${p.nom} est ${h} et ${v}.`;
}

/**
 * Repère orthonormé gradué de 1 en 1, de xmin à xmax et de ymin à ymax, avec des
 * points nommés.
 */
export function figureRepere(b: { xmin: number; xmax: number; ymin: number; ymax: number }, points: PointNomme[] = []): { svg: string; repere: Repere } {
  const u = Math.min(30, 300 / (b.xmax - b.xmin)), m = 20;
  const l = (b.xmax - b.xmin) * u + 2 * m, h = (b.ymax - b.ymin) * u + 2 * m;
  const ox = m - b.xmin * u, oy = m + b.ymax * u;
  const X = (x: number) => ox + x * u, Y = (y: number) => oy - y * u;
  let c = '';
  for (let x = b.xmin; x <= b.xmax; x++) c += ligne(X(x), Y(b.ymax), X(x), Y(b.ymin), 'g-quad');
  for (let y = b.ymin; y <= b.ymax; y++) c += ligne(X(b.xmin), Y(y), X(b.xmax), Y(y), 'g-quad');
  c += ligne(X(b.xmin) - 6, oy, X(b.xmax) + 8, oy, 'g-axe') + ligne(ox, Y(b.ymin) + 6, ox, Y(b.ymax) - 8, 'g-axe');
  c += `<path d="M${r1(X(b.xmax) + 12)} ${r1(oy)} l-8 -4 v8 z M${r1(ox)} ${r1(Y(b.ymax) - 12)} l-4 8 h8 z" class="g-fleche"/>`;
  for (let x = b.xmin; x <= b.xmax; x++) if (x !== 0) c += texte(X(x), oy + 13, nb(x), 'g-grad');
  for (let y = b.ymin; y <= b.ymax; y++) if (y !== 0) c += texte(ox - 5, Y(y) + 4, nb(y), 'g-grad', 'end');
  c += texte(ox - 6, oy + 13, '0', 'g-grad', 'end');
  for (const p of points) c += `<circle cx="${r1(X(p.x))}" cy="${r1(Y(p.y))}" r="4.5" class="g-point"/>` + texte(X(p.x) + 8, Y(p.y) - 7, p.nom, 'g-nom', 'start');
  const description = `Repère gradué de 1 en 1 : abscisses de ${nb(b.xmin)} à ${nb(b.xmax)}, ordonnées de ${nb(b.ymin)} à ${nb(b.ymax)}. ${points.map(enMots).join(' ')}`;
  return { svg: svg('repere', l, h, description.trim(), c), repere: { ox, oy, u, ...b } };
}

// ---------- Quadrillage (cases) ----------

export interface Quadrillage {
  colonnes: number;
  lignes: number;
  /** Cases de la figure de départ (colonne, ligne), à partir de 0 en bas à gauche. */
  cases: Noeud[];
  /** Centre de symétrie : nœud (coin de cases) où est marqué le point O. */
  centre?: Noeud;
  /** Axe de symétrie : vertical (x = k) ou horizontal (y = k), sur un trait du quadrillage. */
  axe?: { sens: 'v' | 'h'; k: number };
}

const listeCases = (cases: Noeud[]) => cases.map(([i, j]) => `colonne ${i + 1} ligne ${j + 1}`).join(', ');

/** Quadrillage avec une figure (cases grisées), un centre O ou un axe. */
export function figureQuadrillage(q: Quadrillage): { svg: string; repere: Repere } {
  const u = Math.min(30, 320 / q.colonnes), m = 10;
  const l = q.colonnes * u + 2 * m, h = q.lignes * u + 2 * m;
  const ox = m, oy = m + q.lignes * u;
  let c = '';
  for (const [i, j] of q.cases) c += `<rect x="${r1(ox + i * u)}" y="${r1(oy - (j + 1) * u)}" width="${r1(u)}" height="${r1(u)}" class="g-case"/>`;
  for (let i = 0; i <= q.colonnes; i++) c += ligne(ox + i * u, m, ox + i * u, oy, 'g-quad');
  for (let j = 0; j <= q.lignes; j++) c += ligne(ox, oy - j * u, ox + q.colonnes * u, oy - j * u, 'g-quad');
  let ou = '';
  if (q.centre) {
    const [x, y] = [ox + q.centre[0] * u, oy - q.centre[1] * u];
    c += `<circle cx="${r1(x)}" cy="${r1(y)}" r="4" class="g-centre"/>` + texte(x + 6, y - 6, 'O', 'g-nom', 'start');
    ou = ` Le centre O est au coin commun des colonnes ${q.centre[0]} et ${q.centre[0] + 1} et des lignes ${q.centre[1]} et ${q.centre[1] + 1}.`;
  }
  if (q.axe) {
    const k = q.axe.k;
    c += q.axe.sens === 'v' ? ligne(ox + k * u, m - 6, ox + k * u, oy + 6, 'g-axe-sym') : ligne(ox - 6, oy - k * u, ox + q.colonnes * u + 6, oy - k * u, 'g-axe-sym');
    ou = q.axe.sens === 'v' ? ` L’axe de symétrie est le trait vertical entre les colonnes ${k} et ${k + 1}.` : ` L’axe de symétrie est le trait horizontal entre les lignes ${k} et ${k + 1}.`;
  }
  const description = `Quadrillage de ${q.colonnes} colonnes et ${q.lignes} lignes, numérotées à partir du coin en bas à gauche. Figure grisée : ${listeCases(q.cases)}.${ou}`;
  return { svg: svg('quadrillage', l, h, description, c), repere: { ox, oy, u, xmin: 0, xmax: q.colonnes - 1, ymin: 0, ymax: q.lignes - 1 } };
}

/** Figure sur quadrillage seule (sans clic) : pour reconnaître un centre de symétrie. */
export const figureMotif = (colonnes: number, lignes: number, cases: Noeud[]) => figureQuadrillage({ colonnes, lignes, cases }).svg;

// ---------- Figures d'aires ----------

const cote = (x1: number, y1: number, x2: number, y2: number, t: string, dx = 0, dy = 0) => texte((x1 + x2) / 2 + dx, (y1 + y2) / 2 + dy, t, 'g-mesure');
const angleDroit = (x: number, y: number, sx: number, sy: number) => `<path d="M${r1(x + 9 * sx)} ${r1(y)} v${r1(-9 * sy)} h${r1(-9 * sx)}" class="g-trait-fin"/>`;
const NON_VRAIE_GRANDEUR = ' La figure n’est pas en vraie grandeur.';

/** Triangle : base en bas, hauteur en pointillés (pied sur la base). */
export function figureTriangle(base: string, hauteur: string, unite: string, autre?: string): string {
  const A: [number, number] = [30, 150], B: [number, number] = [270, 150], C: [number, number] = [190, 30];
  let c = poly([A, B, C], 'g-forme') + ligne(C[0], C[1], C[0], 150, 'g-hauteur') + angleDroit(C[0], 150, 1, 1);
  c += cote(A[0], A[1], B[0], B[1], `${base} ${unite}`, 0, 18) + texte(C[0] + 6, 100, `${hauteur} ${unite}`, 'g-mesure', 'start');
  if (autre) c += cote(A[0], A[1], C[0], C[1], `${autre} ${unite}`, -22, -6);
  const description = `Triangle. Un côté mesure ${base} ${unite} ; la hauteur relative à ce côté (en pointillés) mesure ${hauteur} ${unite}.${autre ? ` Un autre côté mesure ${autre} ${unite}.` : ''}${NON_VRAIE_GRANDEUR}`;
  return svg('aire', 300, 178, description, c);
}

/** Parallélogramme : base en bas, hauteur en pointillés, côté oblique éventuellement mesuré. */
export function figureParallelogramme(base: string, hauteur: string, unite: string, oblique?: string): string {
  const A: [number, number] = [20, 150], B: [number, number] = [210, 150], C: [number, number] = [280, 40], D: [number, number] = [90, 40];
  let c = poly([A, B, C, D], 'g-forme') + ligne(D[0], D[1], D[0], 150, 'g-hauteur') + angleDroit(D[0], 150, 1, 1);
  c += cote(A[0], A[1], B[0], B[1], `${base} ${unite}`, 0, 18) + texte(D[0] + 6, 100, `${hauteur} ${unite}`, 'g-mesure', 'start');
  if (oblique) c += cote(B[0], B[1], C[0], C[1], `${oblique} ${unite}`, 26, 4);
  const description = `Parallélogramme. Un côté mesure ${base} ${unite} ; la hauteur relative à ce côté (en pointillés) mesure ${hauteur} ${unite}.${oblique ? ` Le côté oblique mesure ${oblique} ${unite}.` : ''}${NON_VRAIE_GRANDEUR}`;
  return svg('aire', 300, 178, description, c);
}

/** Disque : rayon ou diamètre tracé et mesuré. */
export function figureDisque(mesure: string, unite: string, diametre: boolean): string {
  const cx = 150, cy = 86, r = 72;
  let c = `<circle cx="${cx}" cy="${cy}" r="${r}" class="g-forme"/><circle cx="${cx}" cy="${cy}" r="3" class="g-centre"/>`;
  c += diametre ? ligne(cx - r, cy, cx + r, cy, 'g-rayon') + texte(cx, cy - 8, `${mesure} ${unite}`, 'g-mesure') : ligne(cx, cy, cx + r, cy, 'g-rayon') + texte(cx + r / 2, cy - 8, `${mesure} ${unite}`, 'g-mesure');
  return svg('aire', 300, 172, `Disque de centre marqué. ${diametre ? 'Le diamètre' : 'Le rayon'} tracé mesure ${mesure} ${unite}.`, c);
}

// ---------- Solides en perspective cavalière ----------

export type Solide = 'cube' | 'pave' | 'prisme' | 'cylindre';
export const NOMS_SOLIDES: Record<Solide, string> = { cube: 'Cube', pave: 'Pavé droit', prisme: 'Prisme droit', cylindre: 'Cylindre' };

/**
 * Solide en perspective cavalière (fuyantes à 45°, réduites de moitié), arêtes
 * cachées en pointillés. `mesures` : longueur, largeur (profondeur), hauteur
 * écrites sur les arêtes (pour les volumes) ; pour le cylindre : rayon et hauteur.
 */
export function figureSolide(s: Solide, mesures?: string[], unite = 'cm'): string {
  const v = (cls: string, pts: [number, number][]) => `<polyline points="${pts.map(([x, y]) => `${r1(x)},${r1(y)}`).join(' ')}" class="${cls}"/>`;
  let c = '', description = '';
  if (s === 'cylindre') {
    const cx = 150, rx = 70, ry = 20, yh = 36, yb = 146;
    c += `<path d="M${cx - rx} ${yb} A${rx} ${ry} 0 0 0 ${cx + rx} ${yb}" class="g-arete"/><path d="M${cx - rx} ${yb} A${rx} ${ry} 0 0 1 ${cx + rx} ${yb}" class="g-cachee"/>`;
    c += `<ellipse cx="${cx}" cy="${yh}" rx="${rx}" ry="${ry}" class="g-arete"/>` + ligne(cx - rx, yh, cx - rx, yb, 'g-arete') + ligne(cx + rx, yh, cx + rx, yb, 'g-arete');
    if (mesures) c += ligne(cx, yh, cx + rx, yh, 'g-rayon') + texte(cx + rx / 2, yh + 15, `${mesures[0]} ${unite}`, 'g-mesure') + texte(cx + rx + 6, (yh + yb) / 2, `${mesures[1]} ${unite}`, 'g-mesure', 'start');
    description = `Cylindre dessiné en perspective : deux disques (le dessus et le dessous, vus comme des ovales) reliés par une surface courbe ; la moitié arrière du disque du dessous est en pointillés.${mesures ? ` Rayon : ${mesures[0]} ${unite} ; hauteur : ${mesures[1]} ${unite}.` : ''}`;
    return svg('solide', 300, 172, description, c);
  }
  if (s === 'prisme') {
    // base triangulaire à l'avant, fuyantes vers l'arrière
    const A: [number, number] = [40, 150], B: [number, number] = [170, 150], C: [number, number] = [70, 60], d: [number, number] = [70, -45];
    const t = (p: [number, number]): [number, number] => [p[0] + d[0], p[1] + d[1]];
    c += v('g-arete', [A, B, C, A]) + v('g-arete', [B, t(B), t(C), C]) + ligne(t(C)[0], t(C)[1], C[0], C[1], 'g-arete');
    c += ligne(A[0], A[1], t(A)[0], t(A)[1], 'g-cachee') + ligne(t(A)[0], t(A)[1], t(B)[0], t(B)[1], 'g-cachee') + ligne(t(A)[0], t(A)[1], t(C)[0], t(C)[1], 'g-cachee');
    if (mesures) c += cote(A[0], A[1], B[0], B[1], `${mesures[0]} ${unite}`, 0, 16) + ligne(C[0], C[1], C[0], 150, 'g-hauteur') + texte(C[0] + 5, 112, `${mesures[1]} ${unite}`, 'g-mesure', 'start') + cote(B[0], B[1], t(B)[0], t(B)[1], `${mesures[2]} ${unite}`, 26, 6);
    description = `Prisme droit dessiné en perspective cavalière : deux faces triangulaires (avant et arrière) reliées par trois faces rectangulaires ; trois arêtes cachées en pointillés.${mesures ? ` Le triangle de base a un côté de ${mesures[0]} ${unite} et la hauteur relative à ce côté mesure ${mesures[1]} ${unite} ; la longueur du prisme (hauteur du prisme) est ${mesures[2]} ${unite}.` : ''}`;
    return svg('solide', 300, 172, description, c);
  }
  const [L, P, H] = s === 'cube' ? [110, 110, 110] : [150, 90, 80];
  const x0 = 46, y0 = 160, dx = (P / 2) * Math.SQRT1_2, dy = -(P / 2) * Math.SQRT1_2;
  const A: [number, number] = [x0, y0], B: [number, number] = [x0 + L, y0], C: [number, number] = [x0 + L, y0 - H], D: [number, number] = [x0, y0 - H];
  const t = (p: [number, number]): [number, number] => [p[0] + dx, p[1] + dy];
  c += v('g-arete', [A, B, C, D, A]) + v('g-arete', [D, t(D), t(C), C]) + v('g-arete', [B, t(B), t(C)]);
  c += ligne(A[0], A[1], t(A)[0], t(A)[1], 'g-cachee') + ligne(t(A)[0], t(A)[1], t(B)[0], t(B)[1], 'g-cachee') + ligne(t(A)[0], t(A)[1], t(D)[0], t(D)[1], 'g-cachee');
  if (mesures) c += cote(A[0], A[1], B[0], B[1], `${mesures[0]} ${unite}`, 0, 16) + cote(B[0], B[1], t(B)[0], t(B)[1], `${mesures[1]} ${unite}`, 22, 8) + cote(A[0], A[1], D[0], D[1], `${mesures[2]} ${unite}`, -8, 0).replace('text-anchor="middle"', 'text-anchor="end"');
  const nom = s === 'cube' ? 'Cube' : 'Pavé droit';
  description = `${nom} dessiné en perspective cavalière : une face avant rectangulaire${s === 'cube' ? ' (carrée)' : ''}, les arêtes fuyantes vers l’arrière ; trois arêtes cachées en pointillés.${mesures ? ` Longueur : ${mesures[0]} ${unite} ; largeur : ${mesures[1]} ${unite} ; hauteur : ${mesures[2]} ${unite}.` : ''}`;
  return svg('solide', 300, 178, description, c);
}

// ---------- Patrons ----------

/** Patron fait de carrés (cases d'un quadrillage) : cube, valide ou non. */
export function figurePatronCases(cases: Noeud[]): string {
  const u = 32, m = 6;
  const cmax = Math.max(...cases.map((c) => c[0])) + 1, lmax = Math.max(...cases.map((c) => c[1])) + 1;
  let c = '';
  for (const [i, j] of cases) c += `<rect x="${m + i * u}" y="${m + (lmax - 1 - j) * u}" width="${u}" height="${u}" class="g-face"/>`;
  return svg('patron', cmax * u + 2 * m, lmax * u + 2 * m, `Figure formée de ${cases.length} carrés identiques : ${listeCases(cases)} (colonnes et lignes numérotées à partir du coin en bas à gauche).`, c);
}

/** Patron d'un solide (pour reconnaître le solide). */
export function figurePatron(s: Solide): string {
  const r = (x: number, y: number, l: number, h: number) => `<rect x="${x}" y="${y}" width="${l}" height="${h}" class="g-face"/>`;
  let c = '', d = '';
  if (s === 'cylindre') {
    c = r(60, 50, 180, 70) + `<circle cx="110" cy="27" r="23" class="g-face"/><circle cx="190" cy="143" r="23" class="g-face"/>`;
    d = 'un rectangle et deux disques de même taille, accolés à deux côtés opposés du rectangle';
  } else if (s === 'prisme') {
    c = r(40, 60, 70, 60) + r(110, 60, 70, 60) + r(180, 60, 70, 60) + poly([[110, 60], [180, 60], [145, 10]], 'g-face') + poly([[110, 120], [180, 120], [145, 170]], 'g-face');
    d = 'trois rectangles côte à côte et deux triangles identiques, accolés au rectangle du milieu, en haut et en bas';
  } else {
    const [a, b] = s === 'cube' ? [44, 44] : [64, 34];
    const x0 = 20, y0 = 10;
    c = r(x0 + b, y0, a, b) + r(x0, y0 + b, b, a) + r(x0 + b, y0 + b, a, a) + r(x0 + b + a, y0 + b, b, a) + r(x0 + 2 * b + a, y0 + b, a, a) + r(x0 + b, y0 + b + a, a, b);
    d = s === 'cube' ? 'six carrés identiques en forme de croix' : 'six rectangles en forme de croix, de trois tailles différentes, deux à deux identiques';
  }
  return svg('patron', 300, 180, `Patron : ${d}.`, c);
}

// ---------- Angles ----------

export type Coin = 'hd' | 'hg' | 'bg' | 'bd';
const NOM_COIN: Record<Coin, string> = { hd: 'au-dessus de la droite, à droite de la sécante', hg: 'au-dessus de la droite, à gauche de la sécante', bg: 'au-dessous de la droite, à gauche de la sécante', bd: 'au-dessous de la droite, à droite de la sécante' };

/**
 * Deux droites (d) en haut et (d′) en bas, coupées par une sécante. Deux angles
 * marqués : 1 sur (d), 2 sur (d′). `pente2` : inclinaison de (d′) en degrés
 * (0 : parallèle à (d)). `mesures` : textes écrits près des angles.
 */
export function figureAngles(coin1: Coin, coin2: Coin, pente2 = 0, mesures?: [string, string]): string {
  const theta = 62, rad = Math.PI / 180;
  const sec = (y: number): [number, number] => [150 + (110 - y) / Math.tan(theta * rad), y];
  const A = sec(50), B = sec(140);
  const dir = (a: number): [number, number] => [Math.cos(a * rad), -Math.sin(a * rad)];
  const droite = (p: [number, number], phi: number) => {
    const [ux, uy] = dir(phi);
    return ligne(p[0] - 150 * ux, p[1] - 150 * uy, p[0] + 150 * ux, p[1] + 150 * uy, 'g-droite');
  };
  const secteur = (p: [number, number], phi: number, coin: Coin): [number, number] => {
    const bornes: Record<Coin, [number, number]> = { hd: [phi, theta], hg: [theta, phi + 180], bg: [phi + 180, theta + 180], bd: [theta + 180, phi + 360] };
    return bornes[coin];
  };
  const arc = (p: [number, number], phi: number, coin: Coin, n: string, cls: string, mesure?: string) => {
    const [a, b] = secteur(p, phi, coin);
    const R = 20, [x1, y1] = dir(a), [x2, y2] = dir(b), [xm, ym] = dir((a + b) / 2);
    return `<path d="M${r1(p[0] + R * x1)} ${r1(p[1] + R * y1)} A${R} ${R} 0 0 0 ${r1(p[0] + R * x2)} ${r1(p[1] + R * y2)}" class="g-arc ${cls}"/>` + texte(p[0] + 34 * xm, p[1] + 34 * ym + 4, mesure ?? n, `g-num ${cls}`);
  };
  let c = droite(A, 0) + droite(B, pente2) + ligne(sec(5)[0], 5, sec(178)[0], 178, 'g-droite');
  c += texte(290, A[1] - 6, '(d)', 'g-nom', 'end') + texte(290, B[1] - 6 - 140 * Math.tan(pente2 * rad), '(d′)', 'g-nom', 'end');
  c += arc(A, 0, coin1, '1', 'g-a1', mesures?.[0]) + arc(B, pente2, coin2, '2', 'g-a2', mesures?.[1]);
  const description = `Deux droites (d), en haut, et (d′), en bas, coupées par une sécante oblique.${pente2 ? ' Les deux droites ne sont pas tracées parallèles.' : ''} Angle 1${mesures ? `, de ${mesures[0]},` : ''} sur (d), ${NOM_COIN[coin1]}. Angle 2${mesures ? `, de ${mesures[1]},` : ''} sur (d′), ${NOM_COIN[coin2]}.`;
  return svg('angles', 300, 184, description, c);
}

// ---------- Triangle et ses angles ----------

/** Triangle ABC avec la mesure (ou « ? ») de chaque angle. Pas en vraie grandeur. */
export function figureAnglesTriangle(a: string, b: string, c: string, codage = ''): string {
  const A: [number, number] = [30, 150], B: [number, number] = [270, 150], C: [number, number] = [120, 30];
  let s = poly([A, B, C], 'g-forme') + texte(A[0] - 8, A[1] + 14, 'A', 'g-nom') + texte(B[0] + 8, B[1] + 14, 'B', 'g-nom') + texte(C[0], C[1] - 8, 'C', 'g-nom');
  s += texte(A[0] + 42, A[1] - 10, a, 'g-mesure') + texte(B[0] - 44, B[1] - 10, b, 'g-mesure') + texte(C[0] + 2, C[1] + 34, c, 'g-mesure');
  return svg('aire', 300, 172, `Triangle ABC${codage}. ${[['A', a], ['B', b], ['C', c]].map(([n, v]) => `Angle en ${n} : ${v === '?' ? 'inconnu (à trouver)' : v || 'non indiqué'}.`).join(' ')}${NON_VRAIE_GRANDEUR}`, s);
}
