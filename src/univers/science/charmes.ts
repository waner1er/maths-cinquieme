/**
 * Les dessins du laboratoire, à la place des charmes japonais (lib/decors.ts) : les objets
 * découpés dans la planche par scripts/univers.py (public/univers/science/), et quelques
 * autres, en pixels, dessinés pour ce site.
 */
import { Toile, boule, polygone, type Rampe } from '../../lib/pixels';

/** Charme → fichier. Les cinq premiers : les appareils des paliers, du plus simple au plus fort. */
export const OBJETS: Record<string, string> = {
  mochi: 'fiole',
  onigiri: 'microscope',
  dango: 'ordinateur',
  daruma: 'cuve',
  maneki: 'bras',
  etoile: 'robot',
  sakura: 'plante',
  nuage: 'tableau',
  grue: 'chariot',
  lanterne: 'lampe',
  momiji: 'arbre',
  the: 'bouteille',
  rouleau: 'biblio',
  lievre: 'robot',
};

const CONTOUR = '#2c2638';
const VERRE: Rampe = ['#a9d3df', '#d3eef5', '#eefafd', '#ffffff'];
const VERT: Rampe = ['#1f8a57', '#35b673', '#62d998', '#b4f2cf'];
const OR: Rampe = ['#b86a00', '#f5a916', '#ffd35a', '#fff0b8'];
const BLEU: Rampe = ['#1c6f92', '#2fa4cf', '#66cdec', '#c2f0fc'];
const image = (cote: number, t: Toile) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${cote} ${cote}">${t.svg()}</svg>`;
const boite = (x1: number, y1: number, x2: number, y2: number, rampe: Rampe, ton?: number) => polygone([[x1, y1], [x2, y1], [x2, y2], [x1, y2]], rampe, ton);

/** Une éprouvette, plus ou moins pleine (0 à 1). */
function eprouvette(plein: number, contenu: Rampe, bulles = false): string {
  const t = new Toile(24, 24, CONTOUR);
  t.peindre([boite(8, 3, 16, 18, VERRE, 2), boule(12, 18.5, 4, 4.5, VERRE)]);
  if (plein > 0) {
    const haut = 21 - plein * 15;
    t.peindre([boite(9, haut, 15, 19, contenu, 1), boule(12, 19, 3, 3, contenu)], null);
    t.peindre([boite(9, haut, 15, haut + 1.2, contenu, 3)], null);
  }
  t.peindre([boite(7, 1, 17, 4, VERRE, 1)]);
  t.motif(9, 6, ['w', 'w', 'w', '.', 'w'], { w: '#ffffff' });
  if (bulles) t.motif(1, 2, ['.o.', 'oyo', '.o.'], { o: OR[1], y: OR[3] }).motif(19, 6, ['.o.', 'oyo', '.o.'], { o: OR[1], y: OR[3] }).motif(11, 12, ['w..', '..w', '.w.'], { w: VERT[3] });
  return image(24, t);
}
/** La médaille du laboratoire : un atome. */
const medaille = (() => {
  const t = new Toile(32, 32, CONTOUR);
  t.peindre([polygone([[9, 1], [16, 1], [18, 12], [12, 12]], BLEU, 1), polygone([[23, 1], [16, 1], [14, 12], [20, 12]], BLEU, 2)]);
  t.peindre([boule(16, 20, 11, 11, OR)]).peindre([boule(16, 20, 8.5, 8.5, [OR[2], OR[2], OR[3], OR[3]])], null);
  t.motif(10, 14, ['....kkkk....', '..kk....kk..', '.k..kkkk..k.', 'k.kk....kk.k', 'k.k..rr..k.k', 'kk..rrrr..kk', 'kk..rrrr..kk', 'k.k..rr..k.k', 'k.kk....kk.k', '.k..kkkk..k.', '..kk....kk..', '....kkkk....'], { k: OR[0], r: BLEU[1] });
  return image(32, t);
})();

export const CHARMES: Record<string, string> = {
  graine: eprouvette(0, BLEU),
  pousse: eprouvette(0.3, OR),
  bouton: eprouvette(0.6, BLEU),
  fleur: eprouvette(0.92, VERT, true),
  medaille,
  // Un atome, pour une réponse juste.
  atome: (() => {
    const t = new Toile(24, 24, CONTOUR);
    for (let a = 0; a < 3; a++) {
      const angle = (a * Math.PI) / 3;
      for (let i = 0; i < 120; i++) {
        const u = (i / 120) * Math.PI * 2;
        const x = 10 * Math.cos(u);
        const y = 4 * Math.sin(u);
        t.point(11.5 + x * Math.cos(angle) - y * Math.sin(angle), 11.5 + x * Math.sin(angle) + y * Math.cos(angle), BLEU[a === 1 ? 1 : 0]);
      }
    }
    t.peindre([boule(12, 12, 3.2, 3.2, [OR[0], OR[1], OR[2], OR[3]])]);
    return image(24, t);
  })(),
};
