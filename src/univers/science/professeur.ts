/**
 * Le professeur, compagnon de l'univers scientifique : un vieux savant rond, à grosses
 * lunettes de cuivre, à la barbe en nuage, une mèche en tire-bouchon sur le crâne. Personnage
 * original, dessiné pour ce site à partir de formes simples, sans image de départ et sans
 * ressemblance recherchée avec un savant réel ou un personnage connu (voir CREDITS.md).
 *
 * Il joue les mêmes poses que le renard (renard.ts) : ce sont ses mouvements, habillés
 * autrement. Même repère : axe x = 548, sol y = 1300.
 */
import { C, EMOTIONS, VUE_RENARD, bouche, eclat, forme as formeRenard, g, glisser, goutte, ligne as ligneRenard, miroir, n, oeil, onde, ovale, plein, tourner, type Bras, type NomEmotion, type Pose } from '../../lib/renard';

export const VUE_PROFESSEUR = VUE_RENARD;

const T = '#2d3a45';
const P = {
  peau: '#f2c9a4',
  ombre: '#e3a97f',
  joue: '#ee9a86',
  blanc: '#fdfcf8',
  gris: '#dfe3e4',
  cuivre: '#b8702c',
  clair: '#e9a75c',
  verre: '#cfeef2',
  gilet: '#2f8f83',
  gilet2: '#24716a',
  moutarde: '#f2b83c',
  pantalon: '#7b6a8e',
  chausson: '#c9484a',
};
const ligne = (d: string, e = 11, c = T) => ligneRenard(d, e, c);
const forme = (d: string, c: string, e = 11) => formeRenard(d, c, e, T);

// ---------------------------------------------------------------- la tête

// Un œuf, la grosse partie en haut.
const CRANE = 'M548 236C716 236 838 356 850 528C858 700 760 884 548 884C336 884 238 700 246 528C258 356 380 236 548 236Z';
const REFLET = plein('M392 372C432 316 494 292 552 296C500 316 452 346 424 400C408 420 378 398 392 372Z', '#fbe2c8');
// La mèche en tire-bouchon.
const MECHE = (a: number) => g(tourner(a, 560, 244), forme('M540 250C520 176 572 108 640 124C700 140 700 214 648 218C612 220 602 180 630 172C586 168 570 210 584 248Z', P.blanc, 10));
/** Une touffe de cheveux, sur le côté : un petit nuage. `a` : elle se dresse ou retombe. */
const touffe = (a: number) => g(tourner(a, 262, 560), forme('M300 420C262 372 190 384 186 440C126 436 100 504 140 544C92 576 110 648 170 648C178 700 244 712 276 672C300 640 300 500 300 420Z', P.blanc) + ligne('M214 494C196 504 190 524 200 540M222 596C206 600 196 612 200 628', 8, '#b9c2c6'));
const OREILLE = (cote: number) => {
  const d = forme('M262 566C222 548 196 580 204 626C210 670 244 690 268 668Z', P.peau) + ligne('M248 600C230 600 226 624 238 640', 8, P.ombre);
  return cote < 0 ? d : miroir(d);
};
// La barbe, en nuage.
const BARBE = forme('M276 680C232 712 236 776 286 792C276 846 332 886 378 868C396 920 470 934 506 902C528 934 570 934 590 902C628 934 700 920 718 868C764 886 820 846 810 792C860 776 864 712 820 680C772 700 720 720 690 742C640 720 456 720 406 742C376 720 324 700 276 680Z', P.blanc);
const BOUCLES = ligne('M338 796C350 816 374 820 392 806M452 866C466 878 486 874 494 858M602 858C612 876 634 878 648 864M704 806C722 820 746 816 758 796', 8, '#b9c2c6');
const MOUSTACHE = forme('M548 750C516 720 448 728 420 768C452 774 474 788 500 788C524 788 540 776 548 764C556 776 572 788 596 788C622 788 644 774 676 768C648 728 580 720 548 750Z', P.blanc, 9);
const NEZ = forme('M548 664C592 664 612 694 606 722C600 752 576 760 548 760C520 760 496 752 490 722C484 694 504 664 548 664Z', P.ombre, 9) + ovale(526, 694, 16, 10, '#f5cfb2');

const VERRES =
  [386, 710].map((x) => ovale(x, 626, 128, 122, P.blanc) + ovale(x, 626, 128, 122, P.verre, ` fill-opacity=".45" stroke="${T}" stroke-width="32"`) + ovale(x, 626, 128, 122, 'none', ` stroke="${P.cuivre}" stroke-width="18"`)).join('') +
  ligne('M508 596Q548 566 588 596', 32) + ligne('M508 596Q548 566 588 596', 18, P.cuivre) +
  ligne('M256 604L226 590M840 604L870 590', 24) + ligne('M256 604L226 590M840 604L870 590', 12, P.cuivre);
// Les reflets passent par-dessus les yeux.
const REFLETS = [386, 710].map((x) => ligne(`M${x - 84} 590C${x - 74} 560 ${x - 56} 542 ${x - 32} 534`, 13, '#ffffff')).join('');

function sourcils([angle, haut]: [number, number]): string {
  const un = g(`${glisser(0, haut * 0.8)} ${tourner(angle, 384, 470)}`, forme('M282 494C274 452 322 422 366 440C396 420 470 432 482 470C486 490 460 496 440 486C400 500 350 494 320 504C302 510 286 510 282 494Z', P.blanc, 10));
  return un + miroir(un);
}

function tete(p: Pose): string {
  const [og, od] = p.oreilles ?? [0, 0];
  const joues = p.joues ?? 1;
  const joue = (x: number) => ovale(x, 776, 44 * Math.sqrt(joues), 22 * Math.sqrt(joues), P.joue, ` opacity="${n(Math.min(0.9, 0.35 + joues * 0.25))}"`);
  const regard = p.regard ?? [0, 0];
  const yeux = p.yeux ?? 'ouverts';
  const pau = p.paupieres ?? 0;
  const t = p.tete ?? {};
  return g(
    `${glisser(t.x ?? 0, (t.y ?? 0) + 24)} ${tourner(t.angle ?? 0, 548, 900)}`,
    touffe(og * -0.5) + miroir(touffe(od * -0.5)) + OREILLE(-1) + OREILLE(1) +
      forme(CRANE, P.peau) + REFLET + MECHE((og + od) * 0.5) +
      BARBE + BOUCLES + joue(312) + joue(784) +
      VERRES +
      g('translate(0 -24)', oeil(yeux, -1, regard, pau) + oeil(yeux, 1, regard, pau)).replaceAll(C.creme, '#eef9fa') +
      REFLETS + sourcils(p.sourcils ?? [0, 0]) +
      g('translate(0 34)', bouche(p.bouche ?? 'w')) +
      MOUSTACHE + NEZ,
  );
}

// ---------------------------------------------------------------- le corps

const JAMBE = forme('M-56 0L-50 96H50L56 0Z', P.pantalon) + forme('M-58 92C-84 100 -96 150 -70 152H58C70 130 66 100 52 92Z', P.chausson) + ligne('M-58 122C-40 112 -20 112 -4 122', 8, '#f2a0a0');
// La blouse blanche, ouverte sur un gilet vert.
const BLOUSE =
  forme('M430 872C352 950 322 1074 324 1196C420 1238 676 1238 772 1196C774 1074 744 950 666 872Z', P.blanc) +
  plein('M460 900C456 1000 462 1120 486 1222C526 1228 570 1228 610 1222C634 1120 640 1000 636 900Z', P.gilet) +
  plein('M548 900L604 900L548 1010Z', '#f5f1e6') + plein('M548 900L492 900L548 1010Z', '#e8e2d2') +
  ligne('M548 1010V1226', 8, P.gilet2) + [1060, 1120, 1180].map((y) => ovale(548, y, 10, 10, P.moutarde, ` stroke="${T}" stroke-width="5"`)).join('') +
  ligne('M460 900C456 1000 462 1120 486 1222M636 900C640 1000 634 1120 610 1222', 9) +
  // Les revers, et la poche aux stylos.
  forme('M452 884L420 960L462 990L448 1010L486 1060C470 1000 462 940 464 890Z', P.gris, 9) + forme('M644 884L676 960L634 990L648 1010L610 1060C626 1000 634 940 632 890Z', P.gris, 9) +
  ligne('M684 1078V1038', 14, '#2747c8') + ligne('M706 1078V1028', 14, '#e2484f') + forme('M662 1072H732V1130Q697 1146 662 1130Z', P.blanc, 8);
// Le nœud papillon à pois.
const NOEUD =
  forme('M548 956C520 930 480 918 456 930C446 962 448 996 460 1016C488 1020 522 1000 548 978C574 1000 608 1020 636 1016C648 996 650 962 640 930C616 918 576 930 548 956Z', P.moutarde) +
  [[482, 956], [488, 992], [516, 972], [614, 956], [608, 992], [580, 972]].map(([x, y]) => ovale(x, y, 8, 8, '#fff6dc')).join('') +
  forme('M548 940C568 940 576 952 576 968C576 986 566 996 548 996C530 996 520 986 520 968C520 952 528 940 548 940Z', '#d99a1e', 9);

/** Manche blanche, main au bout ; accrochée en (0, 0), vers le bas. */
const MANCHE =
  forme('M-34 130C-48 150 -50 196 -22 208C-4 216 12 216 28 206C50 190 48 152 34 130Z', P.peau) + ligne('M-4 208V184M14 208V186', 7, P.ombre) +
  forme('M-34 -6C-40 40 -50 92 -50 138C-30 152 30 152 50 138C50 92 40 40 34 -6Z', P.blanc) + ligne('M-49 112C-28 124 28 124 49 112', 8);
function bras(b: Bras): string {
  const x = 408 + (b.x ?? 0);
  const y = 990 + (b.y ?? 0);
  return g(`${glisser(x, y)} rotate(${n(b.angle)}) scale(1 ${n(b.long ?? 1)})`, MANCHE) + ovale(x + 8, y + 2, 27, 24, P.blanc);
}

function debout(p: Pose, main: string) {
  const [bg, bd] = p.bras ?? [{ angle: 8 }, { angle: 8 }];
  const [jg, jd] = p.jambes ?? [0, 0];
  const jambe = (a: number) => g(`${glisser(468, 1152)} rotate(${n(a)})`, JAMBE);
  // Ce qu'il tient est dans sa main gauche, sur l'image.
  const tenu = main && g(`${glisser(408 + (bg.x ?? 0), 990 + (bg.y ?? 0))} rotate(${n(bg.angle)})`, g(`translate(0 ${n(196 * (bg.long ?? 1))}) rotate(${n(-bg.angle)})`, main));
  const un = tenu + bras(bg);
  const deux = miroir(bras(bd));
  return {
    arriere: jambe(jg) + miroir(jambe(jd)) + BLOUSE,
    avant: (bg.devant ? '' : un) + (bd.devant ? '' : deux) + NOEUD,
    devantTete: (bg.devant ? un : '') + (bd.devant ? deux : ''),
  };
}

/** Assoupi dans son fauteuil. */
const FAUTEUIL = forme('M330 1300V930C330 800 420 760 548 760C676 760 766 800 766 930V1300Z', '#a9506a') + forme('M250 1300V1080C250 1010 360 1010 366 1080V1300ZM730 1300V1080C736 1010 846 1010 846 1080V1300Z', '#c06a82');
const ASSIS = forme('M400 1050C396 960 460 900 548 900C636 900 700 960 696 1050L716 1220H380Z', P.blanc) + forme('M392 1200C392 1150 704 1150 704 1200L724 1270C640 1300 456 1300 372 1270Z', P.pantalon) + ligne('M430 1090C480 1130 616 1130 666 1090', 9);
const PIEDS = forme('M372 1262C340 1270 330 1318 362 1322H470C486 1300 476 1272 456 1262Z', P.chausson);

function assembler(p: Pose, main: string): string {
  const saut = Math.min(0, p.y ?? 0);
  const ombre = `<ellipse cx="${n(548 + (p.x ?? 0))}" cy="1306" rx="${n(290 * (1 + saut / 500))}" ry="${n(20 * (1 + saut / 500))}" fill="#12242a" opacity="${n(0.18 * (1 + saut / 400))}"/>`;
  if (p.corps === 'couche') {
    const r = ((p.etire ?? 1) - 1) * 300;
    return ombre + FAUTEUIL + g(glisser(0, -r * 0.4), ASSIS) + PIEDS + miroir(PIEDS) + g('translate(0 60)', tete({ ...p, tete: { x: -14, y: 90 - r, angle: -12 } })) + (p.devant ?? '');
  }
  const etire = p.etire ?? 1;
  const c = debout(p, main);
  return (
    ombre + (p.derriere ?? '') +
    g(`${glisser(p.x ?? 0, p.y ?? 0)} ${tourner(p.penche ?? 0, 548, 1300)} translate(548 1300) scale(${n(1 / Math.sqrt(etire))} ${n(etire)}) translate(-548 -1300)`, c.arriere + c.avant + tete(p) + (p.tenu ?? '') + c.devantTete) +
    (p.devant ?? '')
  );
}

// -------------------------------------------------------------- les accessoires

/** Un erlenmeyer où ça bouillonne, tenu par le col. */
function fiole(t: number, couleur: string): string {
  const bulle = (d: number, x: number, r: number) => {
    const k = (t + d) % 1;
    return ovale(x + onde(k, 1) * 12, -70 - k * 210, r * (1 - k * 0.4), r * (1 - k * 0.4), couleur, ` opacity="${n((1 - k) * 0.9)}" stroke="${T}" stroke-width="6"`);
  };
  return bulle(0, -8, 24) + bulle(0.4, 14, 18) + bulle(0.75, 0, 14) + forme('M-30 -66H30V10L104 168C114 190 100 206 76 206H-76C-100 206 -114 190 -104 168L-30 10Z', '#eafafa') + plein('M-66 106C-30 92 30 120 66 106L96 170C104 188 92 196 76 196H-76C-92 196 -104 188 -96 170Z', couleur) + ligne('M-30 -66H30V10L104 168C114 190 100 206 76 206H-76C-100 206 -114 190 -104 168L-30 10ZM-42 -68H42') + ligne('M-64 160L-40 110', 10, '#ffffff');
}
const BAGUETTE = ligne('M0 40L-60 -220', 26) + ligne('M0 40L-60 -220', 12, '#e8c48a') + ovale(-62, -226, 15, 15, P.chausson, ` stroke="${T}" stroke-width="8"`);

/** Ce qu'il a en main, selon l'émotion. */
const MAINS: Partial<Record<NomEmotion, (t: number) => string>> = {
  content: (t) => fiole(t, '#5fd0a0'),
  explique: () => BAGUETTE,
};

function pose(nom: NomEmotion, t: number): Pose {
  const p: Pose = EMOTIONS[nom].pose(t) as Pose;
  switch (nom) {
    case 'content':
      // Il brandit sa fiole.
      return { ...p, bras: [{ angle: 100 + onde(t, 1) * 6, devant: true, long: 1.15 }, { angle: 60 }] };
    case 'neutre':
      return { ...p, bras: [{ angle: 8 }, { angle: 8 }] };
    case 'lecture':
      // Les pattes du renard restent au renard : il tient le livre à deux mains.
      return { ...p, surTete: '', bras: [{ angle: -18, y: 30 }, { angle: -18, y: 30 }], devant: grosLivre(t) };
    case 'determine':
      return { ...p, surTete: '', devant: eclat(1080, 300, 40 + onde(t, 2) * 14) };
    case 'triste':
      return { ...p, devant: goutte(250, 860 + t * 130, 28, Math.min(1, (1 - t) * 3)) };
    default:
      return p;
  }
}
function grosLivre(t: number): string {
  const y = 1120 - onde(t) * 4;
  const moitie = forme('M548 1030Q450 990 340 1026V1226Q450 1190 548 1232Z', P.cuivre);
  const main = forme('M318 1120C350 1096 396 1104 396 1132C396 1160 352 1172 318 1158Z', P.peau, 9);
  return g(glisser(0, y - 1120), moitie + miroir(moitie) + ligne('M548 1030V1232') + ovale(444, 1114, 44, 44, '#f6dcae', ` stroke="${T}" stroke-width="8"`) + ligne('M424 1114H464M444 1094V1134', 9) + ligne('M604 1086C640 1074 680 1072 712 1078M604 1126C640 1114 680 1112 712 1118', 9, '#f6dcae') + main + miroir(main));
}

/** Contenu SVG du professeur à l'instant `t` (0 à 1) de la boucle. */
export function dessinerProfesseur(nom: NomEmotion, t = 0): string {
  const k = ((t % 1) + 1) % 1;
  return assembler(pose(nom, k), MAINS[nom]?.(k) ?? '').replaceAll(C.trait, T);
}
/** Une pose à part, hors des émotions : la grimace de la Course aux nombres. */
export const svgPose = (p: Pose): string => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VUE_PROFESSEUR}">${assembler(p, '').replaceAll(C.trait, T)}</svg>`;
export const svgProfesseur = (nom: NomEmotion, t = 0): string => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VUE_PROFESSEUR}">${dessinerProfesseur(nom, t)}</svg>`;
export { EMOTIONS, GRIMACE, NOMS_EMOTIONS, portraitRenard } from '../../lib/renard';
