/**
 * Figures de la Course aux nombres, redessinées pour ce site (aucune image des sujets).
 * Mêmes classes « g- » que lib/figures-geo.ts : couleurs claires et sombres dans
 * styles/figures.css. Les figures rares sont composées sur place, avec `dessin`.
 */
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const r1 = (v: number) => Math.round(v * 10) / 10;
type Pt = readonly [number, number];

// ---------- Les pièces ----------

export const dessin = (l: number, h: number, description: string, ...pieces: string[]) =>
  `<svg class="geo" viewBox="0 0 ${l} ${h}" role="img" aria-label="${esc(description)}">${pieces.join('')}</svg>`;
export const L = (x1: number, y1: number, x2: number, y2: number, classe = 'g-droite') => `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" class="${classe}"/>`;
export const T = (x: number, y: number, t: string, ancre: 'start' | 'middle' | 'end' = 'middle', classe = 'g-mesure') => `<text x="${r1(x)}" y="${r1(y)}" text-anchor="${ancre}" class="${classe}">${esc(t)}</text>`;
export const P = (pts: readonly Pt[], classe = 'g-forme') => `<polygon points="${pts.map(([x, y]) => `${r1(x)},${r1(y)}`).join(' ')}" class="${classe}"/>`;
export const R = (x: number, y: number, l: number, h: number, classe = 'g-forme') => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(l)}" height="${r1(h)}" class="${classe}"/>`;
export const C = (x: number, y: number, r: number, classe = 'g-forme') => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" class="${classe}"/>`;
/** Un point et son nom. */
export const N = (x: number, y: number, nom: string, dx = 0, dy = -9) => C(x, y, 3.5, 'g-point') + T(x + dx, y + dy, nom, 'middle', 'g-nom');
const tour = (x: number, y: number, r: number, degres: number): Pt => [x + r * Math.cos((degres * Math.PI) / 180), y - r * Math.sin((degres * Math.PI) / 180)];
/** Arc d'angle, de a à b degrés (sens inverse des aiguilles). */
export const arc = (x: number, y: number, r: number, a: number, b: number, classe = 'g-arc g-a1') => {
  const [p, f] = [tour(x, y, r, a), tour(x, y, r, b)];
  return `<path d="M${r1(p[0])} ${r1(p[1])} A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 0 ${r1(f[0])} ${r1(f[1])}" class="${classe}"/>`;
};
/** Codage d'un angle droit, le coin en (x ; y). */
export const droit = (x: number, y: number, sx: 1 | -1, sy: 1 | -1) => `<path d="M${x + 11 * sx} ${y}v${11 * sy}h${-11 * sx}" class="g-trait-fin"/>`;
/** Un rayon qui part de (x ; y) à a degrés. */
export const rayon = (x: number, y: number, r: number, a: number, classe = 'g-droite') => L(x, y, ...tour(x, y, r, a), classe);
/** Une mesure dans un angle, à mi-chemin de a et b degrés. */
export const mesure = (x: number, y: number, r: number, a: number, b: number, t: string, classe = 'g-mesure') => {
  const [px, py] = tour(x, y, r, (a + b) / 2);
  return T(px, py + 4, t, 'middle', classe);
};

// ---------- Axes et segments ----------

/**
 * Axe gradué : `n` graduations régulières, des nombres écrits dessous (graduation →
 * nombre), des points au-dessus (graduation → nom).
 */
export function axe(n: number, nombres: Record<number, string>, points: Record<number, string>): string {
  const X = (k: number) => 30 + (k * 260) / n;
  const mots = (r: Record<number, string>) => Object.entries(r).map(([k, t]) => `${t} à la graduation ${k}`).join(', ');
  return dessin(
    320, 78, `Axe gradué régulièrement, graduations numérotées à partir de 0. Nombres écrits : ${mots(nombres)}. Points : ${mots(points)}.`,
    L(10, 40, 306, 40), '<path d="M314 40l-10-5v10z" class="g-fleche"/>',
    ...Array.from({ length: n + 1 }, (_, k) => (k in nombres ? L(X(k), 30, X(k), 50) : L(X(k), 34, X(k), 46, 'g-trait-fin'))),
    ...Object.entries(nombres).map(([k, t]) => T(X(Number(k)), 69, t)),
    ...Object.entries(points).map(([k, t]) => C(X(Number(k)), 40, 4.5, 'g-point') + T(X(Number(k)), 24, t, 'middle', 'g-nom')),
  );
}

/** Segment partagé en `n` parts égales, de longueur totale écrite ; points nommés (rang de la marque → nom). */
export function segment(n: number, total: string, points: Record<number, string>): string {
  const X = (k: number) => 30 + (k * 260) / n;
  return dessin(
    320, 84, `Segment de ${total}, partagé en ${n} parts égales. ${Object.entries(points).map(([k, t]) => `Le point ${t} est à la marque ${k}`).join(', ')}.`,
    L(30, 36, 290, 36), ...Array.from({ length: n + 1 }, (_, k) => L(X(k), 28, X(k), 44, 'g-trait-fin')),
    ...Object.entries(points).map(([k, t]) => T(X(Number(k)), 20, t, 'middle', 'g-nom')),
    L(30, 60, 290, 60, 'g-hauteur'), T(160, 78, total),
  );
}

// ---------- Triangles, rectangles ----------

/** Triangle et ses trois angles : en bas à gauche, en bas à droite, en haut. « droit » : angle droit codé. */
export function triangle(a: string, b: string, c: string): string {
  const A: Pt = [40, 140], B: Pt = [280, 140], H: Pt = a === 'droit' ? [40, 24] : [120, 24];
  const dit = (n: string, v: string) => `${n} : ${v === 'droit' ? 'angle droit' : v === '?' ? 'à trouver' : v || 'non donné'}`;
  const ecrit = (x: number, y: number, v: string) => (v === 'droit' ? '' : T(x, y, v));
  return dessin(
    320, 160, `Triangle. Angle ${dit('en bas à gauche', a)} ; ${dit('en bas à droite', b)} ; ${dit('en haut', c)}. La figure n’est pas en vraie grandeur.`,
    P([A, B, H]), a === 'droit' ? droit(40, 140, 1, -1) : '',
    ecrit(a === 'droit' ? 64 : 76, 132, a), ecrit(222, 132, b), ecrit(a === 'droit' ? 54 : 128, a === 'droit' ? 62 : 60, c),
  );
}

/** Rectangle avec ses mesures (« » : pas écrite) et un texte dedans. */
export function rectangle(bas: string, droite: string, dedans = '', carre = false): string {
  const l = carre ? 110 : 190;
  return dessin(320, 160, `${carre ? 'Carré' : 'Rectangle'}.${bas ? ` Un côté mesure ${bas}.` : ''}${droite ? ` L’autre côté mesure ${droite}.` : ''}${dedans ? ` À l’intérieur : ${dedans}.` : ''}`,
    R(50, 14, l, 110), droit(50, 124, 1, -1), droit(50 + l, 14, -1, 1), T(50 + l / 2, 144, bas), T(58 + l, 74, droite, 'start'), T(50 + l / 2, 74, dedans));
}

/** Un rectangle (ou un triangle) et son agrandissement : petites mesures, puis grandes. */
export function agrandissement(petit: [string, string], grand: [string, string], forme: 'rectangle' | 'triangle' = 'rectangle'): string {
  const un = (x: number, l: number, h: number) => (forme === 'rectangle' ? R(x, 124 - h, l, h) : P([[x, 124], [x + l, 124], [x + l * 0.3, 124 - h]]));
  const cote = (x: number, l: number, h: number, t: string) => (forme === 'rectangle' ? T(x + l + 5, 128 - h / 2, t, 'start') : T(x + l * 0.72 + 4, 122 - h / 2, t, 'start'));
  return dessin(340, 150, `Deux figures de même forme : la seconde est un agrandissement de la première. Première : ${petit.join(' et ')}. Seconde : ${grand.map((x) => (x === '?' ? 'longueur à trouver' : x)).join(' et ')}.`,
    un(18, 76, 56), T(56, 142, petit[0]), cote(18, 76, 56, petit[1]), un(178, 106, 78), T(231, 142, grand[0]), cote(178, 106, 78, grand[1]));
}

/** Pour les symétries : deux triangles, leurs sommets, ce qui est écrit sur le premier et ce qu'on cherche sur le second. */
export interface Sommet { x: number; y: number; nom: string }
export function deuxTriangles(un: [Sommet, Sommet, Sommet], deux: [Sommet, Sommet, Sommet], description: string, ...plus: string[]): string {
  const dessine = (t: Sommet[]) => {
    const cx = t.reduce((s, p) => s + p.x, 0) / 3, cy = t.reduce((s, p) => s + p.y, 0) / 3;
    return P(t.map((p) => [p.x, p.y] as const)) + t.map((p) => { const d = Math.hypot(p.x - cx, p.y - cy); return p.nom && T(p.x + ((p.x - cx) / d) * 12, p.y + ((p.y - cy) / d) * 12 + 5, p.nom, 'middle', 'g-nom'); }).join('');
  };
  return dessin(340, 190, description, dessine(un), dessine(deux), ...plus);
}

// ---------- Parts grisées ----------

/** Grille de cases, certaines grisées (numérotées de gauche à droite, à partir du haut). */
export function grille(colonnes: number, lignes: number, grisee: (c: number, l: number) => boolean, existe: (c: number, l: number) => boolean = () => true): string {
  const u = Math.min(34, 150 / lignes);
  let s = '', n = 0, g = 0;
  for (let l = 0; l < lignes; l++)
    for (let c = 0; c < colonnes; c++) {
      if (!existe(c, l)) continue;
      n++;
      if (grisee(c, l)) g++;
      s += R(160 - (colonnes * u) / 2 + c * u, 8 + l * u, u, u, grisee(c, l) ? 'g-forme g-grise' : 'g-face g-vide');
    }
  return dessin(320, lignes * u + 16, `Figure partagée en ${n} cases égales, dont ${g} grisées.`, s);
}
/** Disque partagé en n secteurs, les g premiers grisés. */
export function disque(n: number, g: number): string {
  const secteur = (k: number) => {
    const [a, b] = [tour(160, 84, 74, 90 - (k * 360) / n), tour(160, 84, 74, 90 - ((k + 1) * 360) / n)];
    return `<path d="M160 84L${r1(a[0])} ${r1(a[1])}A74 74 0 0 1 ${r1(b[0])} ${r1(b[1])}z" class="${k < g ? 'g-forme g-grise' : 'g-face g-vide'}"/>`;
  };
  return dessin(320, 168, `Disque partagé en ${n} parts égales, dont ${g} grisées.`, ...Array.from({ length: n }, (_, k) => secteur(k)));
}

// ---------- Espace ----------

/** Empilement de petits cubes, en perspective : `la` dit s'il y a un cube en (x, profondeur, hauteur). */
export function cubes(l: number, p: number, h: number, description: string, la: (x: number, y: number, z: number) => boolean = () => true): string {
  const u = Math.min(26, 210 / (l + p * 0.5), 150 / (h + p * 0.5)), d = u * 0.5;
  const larg = l * u + p * d, haut = h * u + p * d;
  const ox = 160 - larg / 2, oy = haut + 6;
  const est = (x: number, y: number, z: number) => x >= 0 && y >= 0 && z >= 0 && x < l && y < p && z < h && la(x, y, z);
  let s = '';
  for (let y = p - 1; y >= 0; y--)
    for (let z = 0; z < h; z++)
      for (let x = 0; x < l; x++) {
        if (!est(x, y, z)) continue;
        const X = ox + x * u + y * d, Y = oy - z * u - y * d;
        if (!est(x, y, z + 1)) s += P([[X, Y - u], [X + u, Y - u], [X + u + d, Y - u - d], [X + d, Y - u - d]], 'g-cube g-dessus');
        if (!est(x + 1, y, z)) s += P([[X + u, Y], [X + u + d, Y - d], [X + u + d, Y - u - d], [X + u, Y - u]], 'g-cube g-cote');
        if (!est(x, y - 1, z)) s += R(X, Y - u, u, u, 'g-cube');
      }
  return dessin(320, r1(haut + 14), description, s);
}

/** Prisme droit debout à n côtés ; `pointe` : une pyramide posée dessus. */
export function prisme(n: number, pointe = false, mesures: string[] = []): string {
  const cx = 150, rx = 78, ry = 24, yb = pointe ? 160 : 134, yh = pointe ? 92 : 40;
  const sommets = (y: number): Pt[] => Array.from({ length: n }, (_, i) => { const a = (2 * Math.PI * i) / n + 1.25; return [cx + rx * Math.cos(a), y + ry * Math.sin(a)]; });
  const bas = sommets(yb), hautP = sommets(yh);
  // Un sommet du bas est caché s'il est derrière (au-dessus du centre de la base) sans être au bord.
  const xs = bas.map(([x]) => x);
  const cache = (i: number) => bas[i][1] < yb - 1 && bas[i][0] > Math.min(...xs) + 1 && bas[i][0] < Math.max(...xs) - 1;
  let s = '';
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    s += L(...bas[i], ...bas[j], cache(i) || cache(j) ? 'g-cachee' : 'g-arete') + L(...bas[i], ...hautP[i], cache(i) ? 'g-cachee' : 'g-arete');
    s += L(...hautP[i], ...hautP[j], pointe && (cache(i) || cache(j)) ? 'g-cachee' : 'g-arete');
    if (pointe) s += L(...hautP[i], cx, 10, cache(i) ? 'g-cachee' : 'g-arete');
  }
  return dessin(mesures.length ? 370 : 320, pointe ? 192 : 168, `Prisme droit dont la base a ${n} côtés${pointe ? ', surmonté d’une pyramide de même base' : ''}.${mesures.length ? ` ${mesures.join(' ; ')}.` : ''}`, s, ...mesures.map((m, i) => T(236, 84 + 20 * i, m, 'start')));
}

// ---------- Rapporteur ----------

/** Rapporteur posé sur un angle : ses côtés passent par les graduations a et b. */
export function rapporteur(a: number, b: number, tourne = 0): string {
  const x = 160, y = 152, r = 120;
  const marques = Array.from({ length: 37 }, (_, i) => i * 5).map((d) => { const [p, f] = [tour(x, y, r, d), tour(x, y, r - (d % 10 ? 6 : 11), d)]; return L(p[0], p[1], f[0], f[1], 'g-trait-fin'); });
  const chiffres = Array.from({ length: 19 }, (_, i) => i * 10).map((d) => { const [px, py] = tour(x, y, r - 20, d); return T(px, py + 3, String(d), 'middle', 'g-grad'); });
  const corps = `<path d="M${x - r} ${y}A${r} ${r} 0 0 1 ${x + r} ${y}z" class="g-forme"/>${marques.join('')}${chiffres.join('')}${rayon(x, y, 142, a)}${rayon(x, y, 142, b)}${arc(x, y, 38, Math.min(a, b), Math.max(a, b))}${C(x, y, 3.5, 'g-point')}`;
  return dessin(320, tourne ? 210 : 168, `Rapporteur posé sur un angle. Un côté de l’angle passe par la graduation ${a}, l’autre par la graduation ${b}.`, tourne ? `<g transform="rotate(${tourne} ${x} ${y})">${corps}</g>` : corps);
}

// ---------- Tableaux ----------

/** Tableau de proportionnalité : une liste par ligne. */
export const proportion = (...lignes: string[][]) =>
  `<table class="tableau-donnees"><tbody>${lignes.map((l) => `<tr>${l.map((c) => (c === '?' ? '<td class="inconnue">?</td>' : `<td>${c}</td>`)).join('')}</tr>`).join('')}</tbody></table>`;
/** Tableau avec un titre à chaque ligne. */
export const releve = (...lignes: [string, ...string[]][]) =>
  `<table class="tableau-donnees"><tbody>${lignes.map(([t, ...l]) => `<tr><th scope="row">${t}</th>${l.map((c) => (c === '?' ? '<td class="inconnue">?</td>' : `<td>${c}</td>`)).join('')}</tr>`).join('')}</tbody></table>`;
