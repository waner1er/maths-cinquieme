/**
 * Dessin en pixels, comme sur une console 16 bits : on peint des formes simples (boules,
 * membres, polygones, petits motifs) sur une grille, chacune ombrée en quatre tons et cernée
 * d'un trait sombre. Le résultat est le contenu d'un <svg>, un carré par pixel.
 *
 * Module pur : sert aux dessins des univers rétro et science (charmes.ts).
 */

/** Du plus sombre au plus clair. */
export type Rampe = readonly [string, string, string, string];
export type Point = readonly [number, number];

/** Une forme : la lumière (0 à 3, le ton de la rampe) en un pixel, ou -1 si elle n'y est pas. */
interface Forme {
  ton(x: number, y: number): number;
  rampe: Rampe;
}

// La lumière vient d'en haut à gauche.
const eclairage = (nx: number, ny: number) => {
  const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
  const l = -0.5 * nx - 0.62 * ny + 0.6 * nz;
  return l < 0.02 ? 0 : l < 0.62 ? 1 : l < 0.9 ? 2 : 3;
};

export const boule = (cx: number, cy: number, rx: number, ry: number, rampe: Rampe): Forme => ({
  rampe,
  ton(x, y) {
    const nx = (x - cx) / rx;
    const ny = (y - cy) / ry;
    return nx * nx + ny * ny > 1 ? -1 : eclairage(nx, ny);
  },
});

/** Un membre : d'un point à un autre, d'une épaisseur à une autre. */
export const membre = ([x1, y1]: Point, [x2, y2]: Point, r1: number, r2: number, rampe: Rampe): Forme => ({
  rampe,
  ton(x, y) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const k = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy || 1)));
    const r = r1 + (r2 - r1) * k;
    const nx = (x - x1 - dx * k) / r;
    const ny = (y - y1 - dy * k) / r;
    return nx * nx + ny * ny > 1 ? -1 : eclairage(nx, ny);
  },
});

/** Un polygone : ton uni, ou dégradé de haut en bas (clair, moyen, sombre). */
export const polygone = (points: readonly Point[], rampe: Rampe, ton?: number): Forme => {
  const ys = points.map((p) => p[1]);
  const haut = Math.min(...ys);
  const bas = Math.max(...ys);
  return {
    rampe,
    ton(x, y) {
      let dedans = false;
      for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
        const [xi, yi] = points[i];
        const [xj, yj] = points[j];
        if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) dedans = !dedans;
      }
      if (!dedans) return -1;
      if (ton !== undefined) return ton;
      const k = (y - haut) / (bas - haut || 1);
      return k < 0.3 ? 2 : k < 0.72 ? 1 : 0;
    },
  };
};

export class Toile {
  private readonly pixels: (string | null)[];
  /** Décalage de tout ce qui se peint à partir de maintenant (saut, respiration). */
  dx = 0;
  dy = 0;

  constructor(
    readonly largeur: number,
    readonly hauteur: number,
    private readonly cerne: string,
  ) {
    this.pixels = new Array<string | null>(largeur * hauteur).fill(null);
  }

  point(x: number, y: number, couleur: string | null): void {
    const px = Math.round(x) + Math.round(this.dx);
    const py = Math.round(y) + Math.round(this.dy);
    if (px >= 0 && py >= 0 && px < this.largeur && py < this.hauteur) this.pixels[py * this.largeur + px] = couleur;
  }

  /** Peint des formes d'une seule pièce : un trait sombre les entoure ensemble. */
  peindre(formes: Forme[], cerne: string | null = this.cerne): this {
    const dx = Math.round(this.dx);
    const dy = Math.round(this.dy);
    const { largeur: l, hauteur: h } = this;
    const pris = new Array<string | null>(l * h).fill(null);
    for (const f of formes)
      for (let y = 0; y < h; y++)
        for (let x = 0; x < l; x++) {
          const ton = f.ton(x + 0.5 - dx, y + 0.5 - dy);
          if (ton >= 0) pris[y * l + x] = f.rampe[ton];
        }
    for (let y = 0; y < h; y++)
      for (let x = 0; x < l; x++) {
        const i = y * l + x;
        if (pris[i]) this.pixels[i] = pris[i];
        else if (cerne && ((x && pris[i - 1]) || (x < l - 1 && pris[i + 1]) || (y && pris[i - l]) || (y < h - 1 && pris[i + l]))) this.pixels[i] = cerne;
      }
    return this;
  }

  /** Efface ce qui est sous une forme. */
  gommer(f: Forme): this {
    for (let y = 0; y < this.hauteur; y++) for (let x = 0; x < this.largeur; x++) if (f.ton(x + 0.5 - Math.round(this.dx), y + 0.5 - Math.round(this.dy)) >= 0) this.pixels[y * this.largeur + x] = null;
    return this;
  }

  /** Un motif dessiné à la main, une lettre par couleur ; le point est transparent. */
  motif(x: number, y: number, lignes: readonly string[], palette: Record<string, string>): this {
    lignes.forEach((ligne, j) => [...ligne].forEach((c, i) => c !== '.' && palette[c] && this.point(x + i, y + j, palette[c])));
    return this;
  }

  /** Contenu du <svg viewBox="0 0 largeur hauteur">. */
  svg(): string {
    const traces = new Map<string, string>();
    for (let y = 0; y < this.hauteur; y++)
      for (let x = 0; x < this.largeur; ) {
        const c = this.pixels[y * this.largeur + x];
        let fin = x + 1;
        while (fin < this.largeur && this.pixels[y * this.largeur + fin] === c) fin++;
        if (c) traces.set(c, (traces.get(c) ?? '') + `M${x} ${y}h${fin - x}v1h${x - fin}z`);
        x = fin;
      }
    return `<g shape-rendering="crispEdges">${[...traces].map(([c, d]) => `<path fill="${c}" d="${d}"/>`).join('')}</g>`;
  }
}

/** Un motif seul, en image : `palette` donne la couleur de chaque lettre. */
export function motifSvg(lignes: readonly string[], palette: Record<string, string>): string {
  return new Toile(Math.max(...lignes.map((l) => l.length)), lignes.length, '').motif(0, 0, lignes, palette).svg();
}
