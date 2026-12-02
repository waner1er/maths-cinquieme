/**
 * Figures du domaine « Données, probabilités, proportionnalité » : diagrammes en
 * barres et circulaires, urnes, roues, courbes, tableaux de valeurs.
 *
 * Chaque figure SVG porte une description (aria-label) qui donne les mêmes
 * informations que le dessin, pour les lecteurs d'écran. Les couleurs viennent
 * des classes CSS (global.css), lisibles en thème clair et sombre.
 */
import { nb } from './format';

/** Échappe le texte placé dans un attribut ou un nœud SVG / HTML. */
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const r1 = (v: number) => Math.round(v * 10) / 10;

function svg(classe: string, l: number, h: number, description: string, contenu: string): string {
  return `<svg class="graphique ${classe}" viewBox="0 0 ${l} ${h}" role="img" aria-label="${esc(description)}">${contenu}</svg>`;
}

// ---------- Tableau ----------

/** Une ligne d'un tableau : en-tête et cases (« ? » : case à trouver). */
export interface Ligne {
  entete: string;
  valeurs: (string | number)[];
}

/** Tableau HTML (tableau de proportionnalité, de valeurs, d'effectifs). */
export function tableau(lignes: Ligne[]): string {
  const cellule = (v: string | number) => (v === '?' ? '<td class="inconnue">?</td>' : `<td>${esc(typeof v === 'number' ? nb(v) : v)}</td>`);
  const corps = lignes.map((l) => `<tr><th scope="row">${esc(l.entete)}</th>${l.valeurs.map(cellule).join('')}</tr>`).join('');
  return `<table class="tableau-donnees"><tbody>${corps}</tbody></table>`;
}

// ---------- Diagramme en barres ----------

export interface Barre {
  nom: string;
  valeur: number;
}

/**
 * Diagramme en barres. `graduation` : écart entre deux lignes de la grille ;
 * `etiquette` : un nombre est écrit toutes les `etiquette` graduations.
 */
export function figureBarres(barres: Barre[], max: number, graduation: number, etiquette = 1, axe = 'Effectif'): string {
  const x0 = 44, x1 = 330, yh = 16, yb = 186;
  const y = (v: number) => yb - ((yb - yh) * v) / max;
  let c = '';
  for (let k = 0; k * graduation <= max + 1e-9; k++) {
    const v = k * graduation, yy = r1(y(v));
    c += `<line x1="${x0}" y1="${yy}" x2="${x1}" y2="${yy}" class="grille-fond${k % etiquette === 0 ? ' forte' : ''}"/>`;
    if (k % etiquette === 0) c += `<text x="${x0 - 6}" y="${yy + 4}" text-anchor="end" class="valeur-axe">${nb(v)}</text>`;
  }
  const pas = (x1 - x0) / barres.length, l = Math.min(46, pas * 0.6);
  barres.forEach((b, i) => {
    const cx = x0 + pas * (i + 0.5);
    c += `<rect x="${r1(cx - l / 2)}" y="${r1(y(b.valeur))}" width="${r1(l)}" height="${r1(yb - y(b.valeur))}" class="barre-diag"/>`;
    c += `<text x="${r1(cx)}" y="${yb + 18}" text-anchor="middle" class="nom-axe">${esc(b.nom)}</text>`;
  });
  c += `<line x1="${x0}" y1="${yb}" x2="${x1}" y2="${yb}" class="axe"/><line x1="${x0}" y1="${yb}" x2="${x0}" y2="${yh - 6}" class="axe"/>`;
  c += `<text x="${x0 - 4}" y="10" class="titre-axe">${esc(axe)}</text>`;
  const description = `Diagramme en barres. Axe vertical (${axe.toLowerCase()}) gradué de 0 à ${nb(max)}, une ligne tous les ${nb(graduation)}. ${barres.map((b) => `Barre ${b.nom} : ${nb(b.valeur)}.`).join(' ')}`;
  return svg('barres', 340, 212, description, c);
}

// ---------- Diagramme circulaire ----------

export interface Part {
  nom: string;
  /** Nombre de parts sur `total` (le disque est partagé en `total` parts égales). */
  parts: number;
}

/** Point du cercle à l'angle `a` (en tours, 0 = en haut, sens des aiguilles d'une montre). */
function surCercle(cx: number, cy: number, r: number, a: number): [number, number] {
  const t = 2 * Math.PI * a - Math.PI / 2;
  return [r1(cx + r * Math.cos(t)), r1(cy + r * Math.sin(t))];
}

function secteur(cx: number, cy: number, r: number, a: number, b: number, classe: string): string {
  const [xa, ya] = surCercle(cx, cy, r, a), [xb, yb] = surCercle(cx, cy, r, b);
  return `<path d="M${cx} ${cy} L${xa} ${ya} A${r} ${r} 0 ${b - a > 0.5 ? 1 : 0} 1 ${xb} ${yb} Z" class="${classe}"/>`;
}

/**
 * Diagramme circulaire : disque partagé en `total` parts égales (traits fins),
 * secteurs colorés et légende. La description donne l'angle de chaque secteur.
 */
export function figureCirculaire(parts: Part[], total: number): string {
  const cx = 100, cy = 100, r = 86;
  let c = '', a = 0;
  parts.forEach((p, i) => {
    c += secteur(cx, cy, r, a / total, (a + p.parts) / total, `secteur s${i}`);
    a += p.parts;
  });
  for (let k = 0; k < total; k++) {
    const [x, y] = surCercle(cx, cy, r, k / total);
    c += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" class="division"/>`;
  }
  c += `<circle cx="${cx}" cy="${cy}" r="${r}" class="contour"/>`;
  parts.forEach((p, i) => {
    const y = 100 - (parts.length * 30) / 2 + i * 30;
    c += `<rect x="206" y="${y}" width="18" height="18" rx="3" class="secteur s${i}"/><text x="232" y="${y + 14}" class="nom-axe">${esc(p.nom)}</text>`;
  });
  const description = `Diagramme circulaire. Le disque est partagé en ${total} parts égales par des traits fins. ${parts.map((p) => `Secteur ${p.nom} : ${nb((360 * p.parts) / total)} degrés.`).join(' ')}`;
  return svg('circulaire', 340, 200, description, c);
}

// ---------- Urne et roue ----------

export const COULEURS = ['rouge', 'bleu', 'vert', 'jaune'] as const;
export type Couleur = (typeof COULEURS)[number];
const LETTRE: Record<Couleur, string> = { rouge: 'R', bleu: 'B', vert: 'V', jaune: 'J' };
/** « 3 boules rouges », « 1 boule verte ». */
export const boules = (n: number, c: Couleur) => `${n} boule${n > 1 ? 's' : ''} ${c === 'jaune' ? 'jaune' : `${c}e`}${n > 1 ? 's' : ''}`;

/** Urne vue de face : les boules (dans l'ordre donné), marquées de l'initiale de leur couleur. */
export function figureUrne(contenu: Couleur[]): string {
  const parLigne = Math.min(8, Math.max(4, Math.ceil(Math.sqrt(contenu.length * 2)))), lignes = Math.ceil(contenu.length / parLigne);
  const l = parLigne * 30 + 24, x0 = 6, h = lignes * 30 + 34;
  let c = `<path d="M${x0} 8 V${h - 14} Q${x0} ${h - 4} ${x0 + 10} ${h - 4} H${x0 + l - 10} Q${x0 + l} ${h - 4} ${x0 + l} ${h - 14} V8" class="urne"/>`;
  contenu.forEach((coul, i) => {
    const ligne = Math.floor(i / parLigne), col = i % parLigne;
    const x = x0 + 27 + col * 30, y = h - 23 - ligne * 30;
    c += `<circle cx="${x}" cy="${y}" r="13" class="boule ${coul}"/><text x="${x}" y="${y + 4.5}" text-anchor="middle" class="lettre ${coul}">${LETTRE[coul]}</text>`;
  });
  const compte = COULEURS.filter((k) => contenu.includes(k)).map((k) => boules(contenu.filter((x) => x === k).length, k));
  return svg('urne-figure', l + 12, h, `Urne contenant ${contenu.length} boules : ${compte.join(', ')}.`, c);
}

/** Roue partagée en secteurs égaux de couleur (initiale dans chaque secteur), flèche en haut. */
export function figureRoue(secteurs: Couleur[]): string {
  const cx = 170, cy = 104, r = 88, n = secteurs.length;
  let c = '';
  secteurs.forEach((coul, i) => {
    c += secteur(cx, cy, r, i / n, (i + 1) / n, `boule ${coul}`);
    const [x, y] = surCercle(cx, cy, r * 0.66, (i + 0.5) / n);
    c += `<text x="${x}" y="${y + 5}" text-anchor="middle" class="lettre ${coul}">${LETTRE[coul]}</text>`;
  });
  c += `<circle cx="${cx}" cy="${cy}" r="${r}" class="contour"/><path d="M${cx - 9} 2 L${cx + 9} 2 L${cx} 22 Z" class="fleche-roue"/>`;
  const compte = COULEURS.filter((k) => secteurs.includes(k)).map((k) => {
    const m = secteurs.filter((x) => x === k).length;
    return `${m} ${k}${m > 1 ? 's' : ''}`;
  });
  return svg('roue', 340, 196, `Roue partagée en ${n} secteurs de même taille : ${compte.join(', ')}. Une flèche fixe en haut indique le secteur obtenu.`, c);
}

// ---------- Courbe ----------

export interface Axes {
  xmax: number;
  /** Écart entre deux graduations en abscisse (un nombre écrit à chacune). */
  xpas: number;
  ymax: number;
  /** Écart entre deux lignes de la grille en ordonnée. */
  ypas: number;
  /** Un nombre écrit toutes les `yetiquette` lignes. */
  yetiquette?: number;
  xnom: string;
  ynom: string;
}

/**
 * Courbe passant par des points (reliés par des segments), sur une grille.
 * `seulementPoints` : points isolés, sans les relier.
 */
export function figureCourbe(points: [number, number][], a: Axes, seulementPoints = false): string {
  const x0 = 44, x1 = 326, yh = 22, yb = 196;
  const X = (v: number) => r1(x0 + ((x1 - x0) * v) / a.xmax), Y = (v: number) => r1(yb - ((yb - yh) * v) / a.ymax);
  const et = a.yetiquette ?? 1;
  let c = '';
  for (let k = 0; k * a.ypas <= a.ymax + 1e-9; k++) {
    const v = k * a.ypas;
    c += `<line x1="${x0}" y1="${Y(v)}" x2="${x1}" y2="${Y(v)}" class="grille-fond${k % et === 0 ? ' forte' : ''}"/>`;
    if (k % et === 0) c += `<text x="${x0 - 6}" y="${Y(v) + 4}" text-anchor="end" class="valeur-axe">${nb(v)}</text>`;
  }
  for (let k = 0; k * a.xpas <= a.xmax + 1e-9; k++) {
    const v = k * a.xpas;
    c += `<line x1="${X(v)}" y1="${yh}" x2="${X(v)}" y2="${yb}" class="grille-fond"/><text x="${X(v)}" y="${yb + 16}" text-anchor="middle" class="valeur-axe">${nb(v)}</text>`;
  }
  c += `<line x1="${x0}" y1="${yb}" x2="${x1 + 6}" y2="${yb}" class="axe"/><line x1="${x0}" y1="${yb}" x2="${x0}" y2="${yh - 10}" class="axe"/>`;
  if (!seulementPoints) c += `<polyline points="${points.map(([x, y]) => `${X(x)},${Y(y)}`).join(' ')}" class="courbe"/>`;
  c += points.map(([x, y]) => `<circle cx="${X(x)}" cy="${Y(y)}" r="3.6" class="point-courbe"/>`).join('');
  c += `<text x="${x0 - 4}" y="12" class="titre-axe">${esc(a.ynom)}</text><text x="${x1 + 6}" y="${yb + 32}" text-anchor="end" class="titre-axe">${esc(a.xnom)}</text>`;
  const pts = points.map(([x, y]) => `(${nb(x)} ; ${nb(y)})`).join(', ');
  const description = `Graphique. En abscisse : ${a.xnom}, de 0 à ${nb(a.xmax)}, graduée de ${nb(a.xpas)} en ${nb(a.xpas)}. En ordonnée : ${a.ynom}, de 0 à ${nb(a.ymax)}, une ligne tous les ${nb(a.ypas)}. ${seulementPoints ? 'Points' : 'La courbe relie, par des segments, les points'} ${pts}.`;
  return svg('courbe-figure', 340, 232, description, c);
}
