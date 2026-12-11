/**
 * Le renard, avatar du site : un kitsune, le renard des contes japonais, reconnaissable à la
 * feuille posée sur sa tête et à son foulard indigo. Personnage original, dessiné pour ce
 * site à partir de formes simples, sans image de départ (voir CREDITS.md).
 *
 * C'est un pantin vectoriel : chaque émotion est une fonction du temps `t` (de 0 à 1, en
 * boucle) qui règle les articulations. `dessinerRenard('content', t)` renvoie le contenu
 * d'un <svg viewBox={VUE_RENARD}>.
 *
 * À t = 0, la pose est toujours la plus parlante : c'est l'image fixe à montrer
 * quand le visiteur préfère moins d'animations (prefers-reduced-motion).
 *
 * Module pur (pas de DOM, aucun import) : il sert au site et à l'export des
 * planches (scripts/renard.mjs). L'axe du renard est x = 548, le sol y = 1300.
 */

export const VUE_RENARD = '-230 -230 1580 1580';

export const C = {
  trait: '#5f3520',
  roux: '#ee8a5f',
  creme: '#fff1dc',
  rouille: '#b4532f',
  oeil: '#3a2230',
  blanc: '#ffffff',
  joue: '#ffaea6',
  rose: '#ffb7b2',
  indigo: '#5b62a8',
  feuille: '#8fd3b0',
  rouge: '#f2303c',
  bleu: '#5fb4ef',
  jaune: '#ffc93c',
  encre: '#2747c8',
  vert: '#2fa35c',
  violet: '#7c3aed',
};

// ---------------------------------------------------------------- petits outils

const TOUR = Math.PI * 2;
/** Va-et-vient doux entre -1 et 1. */
export const onde = (t: number, fois = 1, decalage = 0) => Math.sin(TOUR * (t * fois + decalage));
/** Bosse douce de 0 à 1 centrée sur `centre`, nulle au-delà de `largeur`. */
export const bosse = (t: number, centre: number, largeur: number) => {
  const d = Math.abs(t - centre) / largeur;
  return d >= 1 ? 0 : 0.5 + 0.5 * Math.cos(Math.PI * d);
};
export const n = (x: number) => String(Math.round(x * 100) / 100);
export const g = (transformation: string, contenu: string) => `<g transform="${transformation}">${contenu}</g>`;
export const tourner = (angle: number, x: number, y: number) => `rotate(${n(angle)} ${n(x)} ${n(y)})`;
export const glisser = (x: number, y: number) => `translate(${n(x)} ${n(y)})`;
/** Symétrie par rapport à l'axe du renard (x = 548). */
export const miroir = (contenu: string) => g('matrix(-1 0 0 1 1096 0)', contenu);

export const plein = (d: string, couleur: string) => `<path d="${d}" fill="${couleur}"/>`;
export const ligne = (d: string, epaisseur = 11, couleur = C.trait) =>
  `<path d="${d}" fill="none" stroke="${couleur}" stroke-width="${epaisseur}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const forme = (d: string, couleur: string, epaisseur = 11, trait = C.trait) =>
  `<path d="${d}" fill="${couleur}" stroke="${trait}" stroke-width="${epaisseur}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const ovale = (x: number, y: number, rx: number, ry: number, couleur: string, suite = '') =>
  `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${couleur}"${suite}/>`;
const texte = (x: number, y: number, taille: number, mot: string, couleur: string, opacite = 1) =>
  `<text x="${n(x)}" y="${n(y)}" font-family="Nunito, Verdana, sans-serif" font-size="${n(taille)}" font-weight="900" text-anchor="middle" fill="${couleur}" stroke="${C.blanc}" stroke-width="16" paint-order="stroke" stroke-linejoin="round" opacity="${n(opacite)}">${mot}</text>`;

// ------------------------------------------------------------------ description

type Yeux = 'ouverts' | 'joie' | 'serres' | 'dort' | 'coeurs' | 'etoiles' | 'grands' | 'tristes' | 'colere' | 'spirales' | 'clin' | 'miclos';
type Bouche = 'w' | 'sourire' | 'rire' | 'o' | 'triste' | 'ondule' | 'dents' | 'plate' | 'langue' | 'baille';

export interface Bras {
  /** 0 : le long du corps ; 90 : à l'horizontale vers l'extérieur ; 180 : vers le haut ; négatif : vers le ventre. */
  angle: number;
  /** Devant la tête (patte levée, au menton…) plutôt que dessous. */
  devant?: boolean;
  /** Déplacement de l'épaule. */
  x?: number;
  y?: number;
  long?: number;
}

export interface Pose {
  /** Tout le renard. */
  x?: number;
  y?: number;
  penche?: number;
  /** Étirement vertical (respiration, saut) : 1 = normal. Le volume est conservé. */
  etire?: number;
  tete?: { x?: number; y?: number; angle?: number };
  /** Oreilles : positif = couchées vers l'extérieur, négatif = dressées. */
  oreilles?: [number, number];
  queue?: number;
  bras?: [Bras, Bras];
  /** Écartement des jambes. */
  jambes?: [number, number];
  corps?: 'debout' | 'couche';
  yeux?: Yeux;
  /** Regard (déplacement des pupilles). */
  regard?: [number, number];
  /** Fermeture des paupières, de 0 (ouvert) à 1 (fermé). */
  paupieres?: number;
  /** Sourcils : angle (positif = froncés) et hauteur. */
  sourcils?: [number, number];
  bouche?: Bouche;
  /** Intensité des joues, 1 = normale. */
  joues?: number;
  /** Dessins ajoutés : sur la tête (suivent ses mouvements), devant, derrière. */
  surTete?: string;
  devant?: string;
  /** Objet tenu : devant la tête, derrière la patte. */
  tenu?: string;
  derriere?: string;
}

// ------------------------------------------------------------- pièces du pantin

// Une tête en châtaigne, lisse, aux joues rebondies.
const CONTOUR_TETE = 'M548 268C690 268 812 330 874 468C908 544 966 586 962 664C954 800 792 912 548 912C304 912 142 800 134 664C130 586 188 544 222 468C284 330 406 268 548 268Z';
// Le masque crème : un grand cœur, dont les deux lobes entourent les yeux.
const MASQUE = 'M548 628C580 516 722 478 806 556C852 600 884 648 962 664C954 800 792 912 548 912C304 912 142 800 134 664C212 648 244 600 290 556C374 478 516 516 548 628Z';

const TETE = plein(CONTOUR_TETE, C.roux) + plein(MASQUE, C.creme) + ligne(CONTOUR_TETE);

// Un museau minuscule, en goutte.
const NEZ = plein('M520 708C520 692 534 688 548 688C562 688 576 692 576 708C576 724 560 738 548 738C536 738 520 724 520 708Z', C.oeil) + ovale(540, 701, 8, 4, '#8a6878');

// La feuille des contes : posée sur la tête, le kitsune s'en sert pour se transformer.
const FEUILLE = g(
  tourner(-8, 548, 262),
  forme('M452 268C462 176 566 128 700 158C684 256 566 306 452 268Z', C.feuille) + ligne('M408 290C470 254 552 222 632 192', 9) + ligne('M524 240L536 204M576 218L622 226', 7),
);

/** Petite oreille ronde, rose à l'intérieur. */
const OREILLE = forme('M206 512C134 404 112 250 160 172C182 138 220 140 252 164C330 222 402 286 440 352Z', C.roux) + plein('M226 424C186 350 172 266 192 224C202 204 220 206 238 220C286 258 330 298 358 338Z', C.rose);

/** Couchée, l'oreille pivote sur le haut du crâne ; dressée, sur la joue : sa base reste cachée. */
const oreille = (angle: number) => g(angle > 0 ? tourner(-angle, 400, 340) : tourner(-angle, 220, 500), OREILLE);

/** Queue en flamme, au bout crème festonné ; elle pivote autour de (690, 1150). */
const QUEUE =
  plein('M640 1216C790 1282 1010 1246 1112 1112C1200 994 1208 836 1136 726C1118 700 1088 706 1086 736C1078 822 1020 868 936 912C820 968 700 1030 640 1110Z', C.roux) +
  plein('M1136 726C1194 814 1202 926 1164 1026C1148 988 1116 982 1096 1010C1082 964 1042 948 1014 976C1010 936 988 914 958 900C1030 862 1078 816 1086 736C1088 706 1118 700 1136 726Z', C.creme) +
  ligne('M640 1216C790 1282 1010 1246 1112 1112C1200 994 1208 836 1136 726C1118 700 1088 706 1086 736C1078 822 1020 868 936 912C820 968 700 1030 640 1110');

/** Membre vu de face, accroché en (0, 0) et pointant vers le bas : fin en haut, rond au bout, en chaussette crème. */
const membre = (longueur: number, demi: number) => {
  const l = longueur;
  const e = demi;
  const bout = `${e} ${l * 0.72}C${e * 1.06} ${l * 1.1} ${-e * 1.06} ${l * 1.1} ${-e} ${l * 0.72}`;
  const contour = `M${e * 0.62} 0C${e * 0.7} ${l * 0.3} ${e * 0.94} ${l * 0.5} ${bout}C${-e * 0.94} ${l * 0.5} ${-e * 0.7} ${l * 0.3} ${-e * 0.62} 0`;
  return (
    plein(`${contour}Z`, C.roux) +
    plein(`M${-e} ${l * 0.72}Q${-e / 2} ${l * 0.6} 0 ${l * 0.7}Q${e / 2} ${l * 0.6} ${bout}Z`, C.creme) +
    ligne(contour)
  ).replace(/-?\d+\.\d+/g, (x) => n(Number(x)));
};
const PATTE = membre(196, 50);
const JAMBE = membre(146, 66);

// Un corps en poire, avec un petit ventre rond.
const TORSE = forme('M452 860C376 950 352 1060 362 1146C374 1226 448 1252 548 1252C648 1252 722 1226 734 1146C744 1060 720 950 644 860Z', C.roux) + ovale(548, 1120, 104, 108, C.creme);

// Le foulard indigo à pois, noué sur le côté.
const pois = (points: [number, number][]) => points.map(([x, y]) => ovale(x, y, 9, 9, C.blanc)).join('');
const FOULARD =
  forme('M664 968C706 996 724 1042 722 1092L680 1070L650 1100C636 1052 636 1008 644 972Z', C.indigo) +
  forme('M392 886C424 950 672 950 704 886L722 944C672 1014 424 1014 374 944Z', C.indigo) +
  pois([[426, 952], [498, 974], [574, 974], [692, 1034], [670, 1054]]) +
  forme('M632 946C652 926 688 934 692 960C694 988 660 998 640 984C624 974 622 958 632 946Z', C.indigo);

function bras(b: Bras): string {
  const x = 418 + (b.x ?? 0);
  const y = 1004 + (b.y ?? 0);
  // La pièce ronde efface le trait à l'épaule : la patte se fond dans le corps.
  return g(`${glisser(x, y)} rotate(${n(b.angle)}) scale(1 ${n(b.long ?? 1)})`, PATTE) + ovale(x + 8, y + 4, 27, 27, C.roux);
}

// ------------------------------------------------------------------------ visage

export const etoile = (x: number, y: number, r: number, couleur: string, trait = C.trait, angle = 0) => {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = (TOUR * i) / 10 - Math.PI / 2 + (angle * Math.PI) / 180;
    const rayon = i % 2 ? r * 0.5 : r;
    d += `${i ? 'L' : 'M'}${n(x + rayon * Math.cos(a))} ${n(y + rayon * Math.sin(a))}`;
  }
  return forme(`${d}Z`, couleur, 9, trait);
};
export const coeur = (x: number, y: number, r: number, couleur = C.rouge, opacite = 1) =>
  `<g opacity="${n(opacite)}" transform="${glisser(x, y)} scale(${n(r / 50)})">${forme('M0 48C-70 0 -58 -44 -28 -44C-12 -44 -2 -32 0 -22C2 -32 12 -44 28 -44C58 -44 70 0 0 48Z', couleur, 11)}</g>`;

/** Un œil. Les yeux sont de hauts ovales, rapprochés, dans le masque. */
export function oeil(type: Yeux, cote: -1 | 1, regard: [number, number], paupieres: number): string {
  const X = 386;
  const x = cote < 0 ? X : 1096 - X;
  const y = 650;
  // Dessin de l'œil gauche, retourné pour l'œil droit.
  const sym = (c: string) => (cote < 0 ? c : miroir(c));
  const ferme = (courbe: string) => sym(ligne(courbe, 17, C.oeil));
  switch (type) {
    case 'joie':
      return ferme(`M${X - 50} 676C${X - 34} 610 ${X + 34} 610 ${X + 50} 676`);
    case 'clin':
      if (cote > 0) return ferme(`M${X - 50} 672C${X - 34} 616 ${X + 34} 616 ${X + 50} 672`);
      return oeil('ouverts', cote, regard, paupieres);
    case 'serres':
      return ferme(`M${X - 44} 606L${X + 40} 648L${X - 44} 690`);
    case 'dort':
      return ferme(`M${X - 50} 644C${X - 30} 688 ${X + 30} 688 ${X + 50} 644`);
    case 'miclos':
      return ferme(`M${X - 50} 650C${X - 24} 676 ${X + 30} 674 ${X + 50} 644`);
    case 'coeurs':
      return coeur(x, y, 60 + regard[0]);
    case 'etoiles':
      return etoile(x, y, 64 + regard[0], C.jaune, C.trait, regard[1]);
    case 'grands':
      return (
        ovale(x, y, 62, 76, C.blanc, ` stroke="${C.oeil}" stroke-width="9"`) +
        ovale(x + regard[0], y + regard[1], 27, 36, C.oeil) +
        ovale(x + regard[0] + 9, y - 14 + regard[1], 10, 12, C.blanc)
      );
    case 'spirales':
      return `<g transform="${glisser(x, y)} rotate(${n(regard[0])})">${ligne('M0 0C10 -12 24 2 12 16C-4 32 -32 14 -26 -10C-18 -42 30 -42 42 -6C52 34 14 60 -18 52', 11, C.oeil)}</g>`;
    default: {
      const ouvert = Math.max(0, 1 - paupieres);
      if (ouvert < 0.2) return ferme(`M${X - 44} 654Q${X} 680 ${X + 44} 654`);
      const [dx, dy] = regard;
      const px = x + dx * 0.6;
      const py = y + dy * 0.6;
      let dessin = ovale(px, py, 40, 60 * ouvert, C.oeil) + ovale(px + 12 + dx * 0.3, py + (-24 + dy * 0.3) * ouvert, 16, 21 * ouvert, C.blanc) + ovale(px - 12, py + 26 * ouvert, 8, 8 * ouvert, '#b98aa0');
      if (type === 'tristes') {
        dessin =
          ovale(px, py + 6, 42, 60, C.oeil) +
          ovale(px + 12, py - 14, 17, 19, C.blanc) +
          ovale(px - 8, py + 36, 20, 14, '#b9dcf5') +
          sym(plein('M322 634C340 596 380 578 440 572V560H322Z', C.creme) + ligne('M330 632C348 600 384 584 432 578', 13, C.oeil));
      }
      if (type === 'colere') {
        dessin += sym(plein('M330 570H452L446 640L336 598Z', C.creme) + ligne('M334 598L444 640', 16, C.oeil));
      }
      return dessin;
    }
  }
}

/** Deux touches de pinceau, hautes sur le front, comme les sourcils des poupées japonaises. */
function sourcils([angle, haut]: [number, number]): string {
  const un = g(`${glisser(0, haut)} ${tourner(angle, 384, 476)}`, ovale(384, 476, 36, 19, C.rouille));
  return un + miroir(un);
}

export function bouche(type: Bouche): string {
  const sourire = 'M506 762C520 792 576 792 590 762';
  const ouverte = (d: string, langue: string) => forme(d, '#8a2430', 10, C.oeil) + plein(langue, '#f2808a');
  switch (type) {
    case 'sourire':
      return ouverte('M494 764H602C602 820 580 842 548 842C516 842 494 820 494 764Z', 'M518 824C528 804 568 804 578 824C566 838 530 838 518 824Z');
    case 'rire':
      return ouverte('M470 760H626C626 836 594 868 548 868C502 868 470 836 470 760Z', 'M502 844C516 812 580 812 594 844C576 866 520 866 502 844Z');
    case 'o':
      return ouverte('M548 764C572 764 582 782 582 804C582 830 568 846 548 846C528 846 514 830 514 804C514 782 524 764 548 764Z', 'M526 828C534 816 562 816 570 828C562 842 534 842 526 828Z');
    case 'baille':
      return ouverte('M548 758C588 758 604 786 604 816C604 852 580 874 548 874C516 874 492 852 492 816C492 786 508 758 548 758Z', 'M514 850C526 824 570 824 582 850C566 870 530 870 514 850Z');
    case 'langue':
      return forme('M552 784C552 826 560 840 576 840C592 840 598 824 590 772Z', '#f2808a', 9, C.oeil) + ligne(sourire, 11, C.oeil);
    case 'triste':
      return ligne('M500 800C520 760 576 760 596 800', 11, C.oeil);
    case 'ondule':
      return ligne('M482 784Q498 764 516 784T548 784T582 784T614 780', 11, C.oeil);
    case 'dents':
      return forme('M488 766Q548 756 608 766L602 814Q548 824 494 814Z', C.blanc, 10, C.oeil) + ligne('M490 790L606 790M522 764L523 816M548 762L548 818M574 764L573 816', 7, C.oeil);
    case 'plate':
      return ligne('M508 780Q548 770 588 780', 11, C.oeil);
    default:
      return ligne(sourire, 11, C.oeil);
  }
}

function tete(p: Pose): string {
  const [og, od] = p.oreilles ?? [0, 0];
  const joues = p.joues ?? 1;
  const regard = p.regard ?? [0, 0];
  const pau = p.paupieres ?? 0;
  const yeux = p.yeux ?? 'ouverts';
  const joue = (x: number) => ovale(x, 752, 46 * Math.sqrt(joues), 25 * Math.sqrt(joues), joues > 1.8 ? '#ff8f8a' : C.joue, ` opacity="${n(Math.min(1, 0.6 + joues * 0.2))}"`) + ligne(`M${x - 12} 744L${x - 18} 760M${x + 14} 744L${x + 8} 760`, 6, '#e0776f');
  const contenu =
    oreille(og) +
    miroir(oreille(od)) +
    TETE +
    joue(262) + joue(834) +
    FEUILLE +
    sourcils(p.sourcils ?? [0, 0]) +
    oeil(yeux, -1, regard, pau) + oeil(yeux, 1, regard, pau) +
    bouche(p.bouche ?? 'w') + NEZ +
    (p.surTete ?? '');
  const t = p.tete ?? {};
  return g(`${glisser(t.x ?? 0, t.y ?? 0)} ${tourner(t.angle ?? 0, 548, 900)}`, contenu);
}

// ------------------------------------------------------------------------- corps

function corpsDebout(p: Pose): { arriere: string; avant: string; devantTete: string } {
  const [bg, bd] = p.bras ?? [{ angle: 8 }, { angle: 8 }];
  const [jg, jd] = p.jambes ?? [0, 0];
  const jambe = (a: number) => g(`${glisser(468, 1154)} rotate(${n(a)})`, JAMBE);
  const q = g(tourner(p.queue ?? 0, 690, 1150), QUEUE);
  const g1 = bras(bg);
  const d1 = miroir(bras(bd));
  const dessous = (bg.devant ? '' : g1) + (bd.devant ? '' : d1);
  return {
    arriere: q + jambe(jg) + miroir(jambe(jd)) + TORSE,
    avant: dessous + FOULARD,
    devantTete: (bg.devant ? g1 : '') + (bd.devant ? d1 : ''),
  };
}

/** Couché en boule : le dos fait une colline, la queue revient devant comme une couverture. */
function corpsCouche(p: Pose): { arriere: string; avant: string; devantTete: string } {
  const h = n(((p.etire ?? 1) - 1) * 420);
  return {
    arriere: g(`translate(0 ${n(-Number(h))})`, forme('M400 1300C390 1120 560 986 780 986C1000 986 1150 1130 1140 1300Z', C.roux)) + plein('M395 1262H1146V1300H395Z', C.roux) + ligne('M400 1300H1140'),
    avant: '',
    devantTete:
      plein('M1130 1170C1232 1210 1230 1322 1110 1336C960 1352 820 1350 712 1332C676 1326 668 1292 700 1276C730 1262 780 1274 840 1276C960 1280 1060 1266 1130 1170Z', C.roux) +
      plein('M712 1332C676 1326 668 1292 700 1276C730 1262 780 1274 852 1276C832 1290 836 1304 856 1306C836 1316 840 1334 862 1344C806 1342 756 1340 712 1332Z', C.creme) +
      ligne('M1130 1170C1232 1210 1230 1322 1110 1336C960 1352 820 1350 712 1332C676 1326 668 1292 700 1276C730 1262 780 1274 840 1276C930 1278 1010 1268 1070 1232'),
  };
}

function assembler(p: Pose): string {
  const type = p.corps ?? 'debout';
  const corps = type === 'couche' ? corpsCouche(p) : corpsDebout(p);
  const etire = type === 'couche' ? 1 : (p.etire ?? 1);
  const sx = 1 / Math.sqrt(etire);
  // Échelle et rotation autour du point d'appui au sol (548, 1300).
  const transformation = `${glisser(p.x ?? 0, p.y ?? 0)} ${tourner(p.penche ?? 0, 548, 1300)} translate(548 1300) scale(${n4(sx)} ${n4(etire)}) translate(-548 -1300)`;
  const saut = Math.min(0, p.y ?? 0);
  const ombre = `<ellipse cx="${n((type === 'couche' ? 700 : 560) + (p.x ?? 0))}" cy="${type === 'couche' ? 1332 : 1302}" rx="${n((type === 'couche' ? 430 : 250) * (1 + saut / 500))}" ry="${n(20 * (1 + saut / 500))}" fill="#3a2415" opacity="${n(0.16 * (1 + saut / 400))}"/>`;
  return ombre + (p.derriere ?? '') + g(transformation, corps.arriere + corps.avant + tete(p) + (p.tenu ?? '') + corps.devantTete) + (p.devant ?? '');
}
const n4 = (x: number) => String(Math.round(x * 10000) / 10000);

// ------------------------------------------------------------------- accessoires

export const goutte = (x: number, y: number, r: number, opacite = 1) =>
  `<g opacity="${n(opacite)}" transform="${glisser(x, y)} scale(${n(r / 40)})">${forme('M0 -56C26 -20 38 0 38 18C38 40 20 54 0 54C-20 54 -38 40 -38 18C-38 0 -26 -20 0 -56Z', C.bleu, 9, '#2c6fa8')}${ovale(-12, 20, 8, 13, '#d8effd')}</g>`;

/** Étincelle à quatre branches. */
export const eclat = (x: number, y: number, r: number, couleur = C.jaune) =>
  r < 4 ? '' : forme(`M${n(x)} ${n(y - r)}Q${n(x + r * 0.15)} ${n(y - r * 0.15)} ${n(x + r)} ${n(y)}Q${n(x + r * 0.15)} ${n(y + r * 0.15)} ${n(x)} ${n(y + r)}Q${n(x - r * 0.15)} ${n(y + r * 0.15)} ${n(x - r)} ${n(y)}Q${n(x - r * 0.15)} ${n(y - r * 0.15)} ${n(x)} ${n(y - r)}Z`, couleur, 8);

export function confettis(t: number): string {
  const couleurs = [C.rouge, C.jaune, C.encre, C.vert, C.violet];
  let s = '';
  for (let i = 0; i < 30; i++) {
    const colonne = (i * 0.7549) % 1;
    const chute = (t + i * 0.5698) % 1;
    const x = -200 + colonne * 1500 + onde(chute, 1, i / 7) * 30;
    const y = -210 + chute * 1400;
    s += `<rect x="-21" y="-13" width="42" height="26" rx="4" fill="${couleurs[i % 5]}" opacity="${n(chute > 0.85 ? (1 - chute) / 0.15 : 1)}" transform="${glisser(x, y)} rotate(${n((i * 47 + t * 360 * (i % 2 ? 1 : -1)) % 360)})"/>`;
  }
  return s;
}

export const coupe = (x: number, y: number, angle = 0) =>
  g(
    `${glisser(x, y)} rotate(${n(angle)})`,
    ligne('M-70 -120C-130 -125 -125 -50 -55 -45M70 -120C130 -125 125 -50 55 -45', 18, C.trait) +
      ligne('M-70 -120C-130 -125 -125 -50 -55 -45M70 -120C130 -125 125 -50 55 -45', 8, C.jaune) +
      forme('M-78 -150H78C78 -60 50 -10 0 -10C-50 -10 -78 -60 -78 -150Z', C.jaune) +
      forme('M-14 -10H14L18 30H-18ZM-52 30H52V62H-52Z', '#e0a21b') +
      etoile(0, -88, 34, C.blanc, '#e0a21b'),
  );

export const ampoule = (x: number, y: number, eclairage: number) =>
  g(
    glisser(x, y),
    [0, 45, 90, 135, 180, 225, 270, 315]
      .filter((a) => a !== 90)
      .map((a) => {
        const r = (a * Math.PI) / 180;
        const l = 128 + eclairage * 34;
        return ligne(`M${n(Math.cos(r) * 112)} ${n(Math.sin(r) * 112)}L${n(Math.cos(r) * l)} ${n(Math.sin(r) * l)}`, 13, '#f0a800');
      })
      .join('') +
      forme('M-30 72C-30 48 -78 30 -78 -22C-78 -64 -44 -92 0 -92C44 -92 78 -64 78 -22C78 30 30 48 30 72Z', eclairage > 0 ? '#ffdf5e' : '#fff3c4') +
      ligne('M-16 62L-24 0L0 18L24 0L16 62', 7) +
      forme('M-30 72H30V100C30 118 -30 118 -30 100Z', '#b9bfca'),
  );

const livre = (x: number, y: number, page: number) => {
  const dos = forme('M-190 -85Q-95 -120 0 -80Q95 -120 190 -85V95Q95 60 0 100Q-95 60 -190 95Z', C.encre);
  const plis = ligne('M0 -80V100', 11);
  const tourne = page > 0 && page < 1 ? forme(`M0 -80Q${n(80 - page * 160)} ${n(-150 - onde(page / 2) * 30)} ${n(170 - page * 340)} -105V70Q${n(80 - page * 160)} 40 0 90Z`, C.blanc, 8) : '';
  // Vu de dos : le renard lit, la couverture face à l'élève.
  return g(glisser(x, y), tourne + dos + plis + texte(-95, 32, 92, '√', C.blanc).replace(/stroke="[^"]*" stroke-width="16"/, '') + texte(95, 32, 92, 'π', C.blanc).replace(/stroke="[^"]*" stroke-width="16"/, ''));
};

const LUNETTES =
  ovale(386, 652, 100, 96, C.blanc, ` fill-opacity=".14" stroke="${C.trait}" stroke-width="13"`) +
  ovale(710, 652, 100, 96, C.blanc, ` fill-opacity=".14" stroke="${C.trait}" stroke-width="13"`) +
  ligne('M486 640Q548 606 610 640', 13) +
  ligne('M287 636L176 604M809 636L920 604', 13);

const BANDEAU = (f: number) =>
  g(tourner(f * 9, 872, 430), forme('M866 420C930 380 990 384 1046 350L1034 412L1066 444C1000 452 936 446 866 446Z', C.rouge)) +
  forme('M226 460C300 392 424 360 548 360C672 360 796 392 870 460L846 408C776 336 668 298 548 298C428 298 320 336 250 408Z', C.rouge) +
  texte(548, 350, 54, '5e', C.blanc).replace(/stroke="[^"]*" stroke-width="16"/, '');

export const chronometre = (x: number, y: number, t: number) => {
  const a = TOUR * t - Math.PI / 2;
  return g(
    `${glisser(x, y)} rotate(${n(onde(t, 4) * 5)})`,
    forme('M-18 -128H18V-92H-18Z', C.trait) +
      ovale(0, 0, 98, 98, C.blanc, ` stroke="${C.trait}" stroke-width="18"`) +
      plein(`M0 0L0 -80A80 80 0 ${t > 0.5 ? 1 : 0} 1 ${n(80 * Math.cos(a))} ${n(80 * Math.sin(a))}Z`, '#ffb3b8') +
      ligne(`M0 0L${n(66 * Math.cos(a))} ${n(66 * Math.sin(a))}`, 13, C.rouge) +
      ovale(0, 0, 12, 12, C.trait),
  );
};

const vapeur = (x: number, y: number, t: number, sens: number) => {
  const p = t % 1;
  const r = 24 + p * 34;
  return `<g opacity="${n(1 - p * p)}" transform="${glisser(x + sens * p * 130, y - p * 70)}">${forme(`M${n(-r)} ${n(r * 0.6)}A${n(r * 0.7)} ${n(r * 0.7)} 0 0 1 ${n(-r * 0.6)} ${n(-r * 0.5)}A${n(r * 0.8)} ${n(r * 0.8)} 0 0 1 ${n(r * 0.7)} ${n(-r * 0.45)}A${n(r * 0.7)} ${n(r * 0.7)} 0 0 1 ${n(r)} ${n(r * 0.6)}Z`, '#eef0f5', 8, '#8b90a3')}</g>`;
};

const VEINE = (k: number) =>
  g(`${glisser(790, 440)} scale(${n(k)})`, ligne('M-14 -62Q-14 -14 -62 -14M14 -62Q14 -14 62 -14M-14 62Q-14 14 -62 14M14 62Q14 14 62 14', 17, '#c8102e'));

// --------------------------------------------------------------------- émotions

export interface Emotion {
  /** Nom lisible. */
  nom: string;
  /** Quand l'utiliser sur le site. */
  usage: string;
  /** Durée d'une boucle, en secondes. */
  duree: number;
  /** Nombre d'images de la boucle dans la planche (multiple de 8). */
  images: number;
  pose(t: number): Pose;
}

/** Respiration : léger étirement, les épaules et la tête suivent. */
const souffle = (t: number, fois = 1, force = 1): Pose => ({
  etire: 1 + onde(t, fois) * 0.012 * force,
  tete: { y: -onde(t, fois) * 4 * force },
});

export const EMOTIONS = {
  neutre: {
    nom: 'Au repos',
    usage: 'En continu, quand rien ne se passe : il respire, cligne des yeux, regarde autour de lui',
    duree: 6,
    images: 24,
    pose(t) {
      // Deux respirations par boucle ; deux clignements, dont un double ; un coup
      // d'œil de côté avec la tête qui suit ; une oreille qui frémit.
      const r = onde(t, 2);
      const coup = bosse(t, 0.66, 0.14);
      const cligne = Math.max(bosse(t, 0.25, 0.045), bosse(t, 0.84, 0.045), bosse(t, 0.925, 0.04));
      const fremit = bosse(t, 0.42, 0.04) + bosse(t, 0.5, 0.04);
      return {
        etire: 1 + r * 0.014,
        tete: { x: coup * 8, y: -r * 5, angle: coup * 3.5 + onde(t) * 0.8 },
        oreilles: [2 - r * 1.5, 2 - r * 1.5 + fremit * 14],
        queue: onde(t, 2, 0.1) * 5,
        bras: [{ angle: 9 + r * 2.5 }, { angle: 9 + r * 2.5 }],
        regard: [coup * 24, -coup * 6],
        paupieres: cligne,
        sourcils: [0, -coup * 8],
      };
    },
  },
  salut: {
    nom: 'Salut !',
    usage: 'Arrivée sur le site, ouverture d’une page',
    duree: 1.4,
    images: 8,
    pose(t) {
      return {
        ...souffle(t, 1),
        tete: { angle: -4 + onde(t) * 2, y: onde(t) * -3 },
        queue: onde(t, 2) * 8,
        bras: [{ angle: 120 + onde(t, 2) * 14, devant: true, long: 1.28 }, { angle: 10 }],
        yeux: 'joie',
        bouche: 'sourire',
        sourcils: [0, -8],
        derriere: ligne('M30 560Q0 590 8 630M-30 530Q-76 580 -62 640', 12, C.jaune),
      };
    },
  },
  content: {
    nom: 'Content',
    usage: 'Bonne réponse',
    duree: 1,
    images: 8,
    pose(t) {
      const b = Math.abs(onde(t, 1, 0.25));
      return {
        y: -b * 46,
        etire: 0.975 + b * 0.04,
        tete: { angle: onde(t, 1, 0.25) * 4 },
        oreilles: [-2, -2],
        queue: onde(t, 2, 0.1) * 12,
        bras: [{ angle: 62 + b * 18 }, { angle: 62 + b * 18 }],
        jambes: [b * 8, b * 8],
        yeux: 'joie',
        bouche: 'sourire',
        sourcils: [0, -12],
        joues: 1.5,
        devant: eclat(1120, 130, 42 + onde(t) * 16) + eclat(1215, 250, 28 - onde(t) * 14) + eclat(-60, 180, 34 - onde(t) * 16),
      };
    },
  },
  victoire: {
    nom: 'Victoire',
    usage: 'Fin de série réussie',
    duree: 1.2,
    images: 8,
    pose(t) {
      const b = Math.pow(Math.abs(onde(t, 1, 0.25)), 0.8);
      return {
        y: -b * 130,
        etire: 0.95 + b * 0.08,
        tete: { angle: onde(t, 1, 0.25) * 5 },
        oreilles: [-4, -4],
        queue: -6 + onde(t, 2) * 12,
        bras: [{ angle: 116 + b * 14, devant: true, long: 1.28 }, { angle: 116 + b * 14, devant: true, long: 1.28 }],
        jambes: [6 + b * 22, 6 + b * 22],
        yeux: 'serres',
        bouche: 'rire',
        sourcils: [0, -14],
        joues: 1.5,
        derriere: confettis(t),
      };
    },
  },
  champion: {
    nom: 'Champion',
    usage: 'Série parfaite (10 sur 10), défi du jour réussi',
    duree: 1.6,
    images: 8,
    pose(t) {
      const b = 0.5 + 0.5 * onde(t, 1, 0.25);
      return {
        y: -b * 14,
        tete: { angle: 3 + onde(t) * 2 },
        oreilles: [-3, -3],
        queue: onde(t, 2) * 10,
        bras: [{ angle: 116, devant: true, long: 1.28 }, { angle: 58 }],
        yeux: 'etoiles',
        regard: [onde(t) * 6, onde(t) * 8],
        bouche: 'rire',
        sourcils: [0, -14],
        joues: 1.5,
        derriere: confettis(t),
        tenu: coupe(196, 872, -8 + onde(t) * 4),
        devant: eclat(-40, 560, 40 + onde(t) * 16) + eclat(-110, 690, 24 - onde(t) * 12),
      };
    },
  },
  fier: {
    nom: 'Fier',
    usage: 'Palier supérieur proposé, progrès',
    duree: 2.4,
    images: 8,
    pose(t) {
      return {
        ...souffle(t, 1, 1.6),
        tete: { y: -8 - onde(t) * 5, angle: -5 },
        queue: onde(t) * 6,
        bras: [{ angle: -74, y: 20 }, { angle: 34 }],
        yeux: 'miclos',
        bouche: 'w',
        sourcils: [-6, -16],
        joues: 1.6,
        devant: eclat(1090, 150, 44 + onde(t) * 18) + eclat(1180, 60, 24 - onde(t) * 12),
      };
    },
  },
  adore: {
    nom: 'Adore',
    usage: 'Notion maîtrisée, plusieurs bonnes réponses de suite',
    duree: 1.6,
    images: 8,
    pose(t) {
      const flotte = (d: number) => (t + d) % 1;
      const c = (x: number, d: number, r: number) => coeur(x + onde(t, 1, d) * 18, 420 - flotte(d) * 520, r, C.rouge, Math.min(1, (1 - flotte(d)) * 2.2));
      return {
        ...souffle(t, 2),
        tete: { angle: onde(t) * 4 },
        queue: onde(t, 2) * 10,
        bras: [{ angle: 196, devant: true, y: 40 }, { angle: 196, devant: true, y: 40 }],
        yeux: 'coeurs',
        regard: [onde(t, 2, 0.25) * 7, 0],
        sourcils: [0, -12],
        joues: 1.6,
        devant: c(1140, 0.35, 48) + c(1230, 0.75, 34) + c(-90, 0.5, 42) + c(-140, 0.1, 30),
      };
    },
  },
  encourage: {
    nom: 'Encourage',
    usage: 'Presque juste, « essaie encore »',
    duree: 1.2,
    images: 8,
    pose(t) {
      const b = Math.max(0, onde(t, 1, 0.25));
      return {
        etire: 1 + b * 0.02,
        tete: { angle: 5 - b * 3 },
        queue: onde(t) * 8,
        bras: [{ angle: 112 + b * 18, devant: true, long: 1.28 }, { angle: 14 }],
        yeux: 'clin',
        bouche: 'sourire',
        sourcils: [0, -10],
        derriere: ligne(`M${n(60 - b * 14)} 560L${n(20 - b * 26)} 520M-10 650L${n(-64 - b * 20)} 640M110 500L${n(96 - b * 6)} ${n(450 - b * 20)}`, 14, C.jaune),
      };
    },
  },
  reflechit: {
    nom: 'Réfléchit',
    usage: 'Pendant que l’élève cherche la réponse',
    duree: 3.2,
    images: 16,
    pose(t) {
      const bulle = (x: number, y: number, r: number, mot: string, taille: number, d: number) => {
        const k = bosse((t + 1 - d + 0.5) % 1, 0.5, 0.42);
        return k <= 0.02 ? '' : g(`${glisser(x, y - k * 16)} scale(${n(0.6 + 0.4 * k)})`, texte(0, r * 0.4, taille, mot, C.encre, k));
      };
      return {
        ...souffle(t, 1),
        tete: { angle: 7 + onde(t) * 1.5, y: -onde(t) * 3 },
        oreilles: [0, 6 + onde(t) * 4],
        queue: onde(t) * 5,
        bras: [{ angle: 4 }, { angle: 212 + onde(t, 2) * 3, devant: true, y: 40 }],
        regard: [-20, -24],
        paupieres: bosse(t, 0.6, 0.06),
        bouche: 'plate',
        sourcils: [-7, -14],
        devant: bulle(-70, 220, 60, '?', 260, 0) + bulle(1130, 60, 60, '×', 190, 0.33) + bulle(-110, 10, 60, 'π', 190, 0.66) + bulle(1210, 260, 60, '+', 170, 0.9),
      };
    },
  },
  idee: {
    nom: 'Idée',
    usage: 'Indice demandé',
    duree: 1.4,
    images: 8,
    pose(t) {
      const b = 0.5 + 0.5 * onde(t, 1, 0.25);
      return {
        y: -b * 12,
        tete: { angle: -3 },
        oreilles: [-5, -5],
        queue: onde(t) * 8,
        bras: [{ angle: 8 }, { angle: 122 + b * 6, devant: true, long: 1.28 }],
        regard: [16, -18],
        bouche: 'sourire',
        sourcils: [0, -18],
        devant: ampoule(1140, 330 - b * 14, b),
      };
    },
  },
  explique: {
    nom: 'Explique',
    usage: 'Correction affichée : il montre la consigne',
    duree: 2,
    images: 8,
    pose(t) {
      return {
        ...souffle(t),
        tete: { angle: -4, y: -onde(t) * 4 },
        queue: onde(t) * 5,
        bras: [{ angle: 100 + onde(t, 2) * 6, devant: true, long: 1.28 }, { angle: 12 }],
        regard: [-24, 4],
        bouche: 'sourire',
        sourcils: [0, -8],
        paupieres: bosse(t, 0.7, 0.08),
        derriere: '',
      };
    },
  },
  lecture: {
    nom: 'Lecture',
    usage: 'Fiche méthode ouverte',
    duree: 3.2,
    images: 16,
    pose(t) {
      return {
        ...souffle(t),
        tete: { y: 10 - onde(t) * 3, angle: onde(t) * 1.2 },
        queue: onde(t) * 4,
        bras: [{ angle: 6 }, { angle: 6 }],
        regard: [onde(t) * 14, 22],
        paupieres: Math.max(0.12, bosse(t, 0.5, 0.06)),
        surTete: LUNETTES,
        devant: livre(548, 1130 - onde(t) * 4, t > 0.55 && t < 0.95 ? (t - 0.55) / 0.4 : 0) + pattesLivre(t),
      };
    },
  },
  determine: {
    nom: 'Déterminé',
    usage: 'Palier Difficile ou Défi, début du défi du jour',
    duree: 1.6,
    images: 8,
    pose(t) {
      return {
        ...souffle(t, 2, 1.3),
        tete: { y: 4 - onde(t, 2) * 4 },
        oreilles: [-4, -4],
        queue: onde(t, 2) * 6,
        bras: [{ angle: 118 + onde(t, 2) * 5, devant: true, long: 1.28 }, { angle: 34 }],
        yeux: 'colere',
        bouche: 'sourire',
        sourcils: [16, 2],
        surTete: BANDEAU(onde(t)),
      };
    },
  },
  surpris: {
    nom: 'Surpris',
    usage: 'Défi relevé, résultat inattendu',
    duree: 1,
    images: 8,
    pose(t) {
      const b = Math.max(0, onde(t, 1, 0.25));
      return {
        y: -b * 34,
        etire: 1 + b * 0.03,
        oreilles: [-8, -8],
        queue: -10 + onde(t, 2) * 4,
        bras: [{ angle: 84 + b * 10 }, { angle: 84 + b * 10 }],
        jambes: [b * 10, b * 10],
        yeux: 'grands',
        regard: [onde(t, 2) * 2, 0],
        bouche: 'o',
        sourcils: [-6, -38],
        devant: g(`${glisser(1170, 160)} rotate(10) scale(${n(0.94 + b * 0.1)})`, texte(0, 80, 320, '!', C.rouge)),
      };
    },
  },
  oups: {
    nom: 'Oups',
    usage: 'Mauvaise réponse',
    duree: 2,
    images: 8,
    pose(t) {
      return {
        ...souffle(t),
        tete: { angle: 6 + onde(t) * 1.5 },
        oreilles: [20, 14],
        queue: 8 + onde(t) * 3,
        bras: [{ angle: 206 + onde(t) * 2, devant: true, y: 40 }, { angle: 6 }],
        regard: [22, 2],
        bouche: 'ondule',
        sourcils: [-14, -10],
        joues: 1.7,
        devant: goutte(1110, 370 + (t % 1) * 60, 50, Math.min(1, (1 - t) * 3)),
      };
    },
  },
  triste: {
    nom: 'Triste',
    usage: 'Plusieurs erreurs de suite',
    duree: 3,
    images: 8,
    pose(t) {
      const l = (t + 0.45) % 1;
      return {
        ...souffle(t, 1, 0.8),
        tete: { y: 14 - onde(t) * 4, angle: -5 + onde(t) },
        oreilles: [40, 40],
        queue: 12 + onde(t) * 2,
        bras: [{ angle: -12 }, { angle: -12 }],
        yeux: 'tristes',
        regard: [0, 10],
        bouche: 'triste',
        sourcils: [-22, -14],
        joues: 0.8,
        surTete: goutte(330, 740 + l * 130, 30, Math.min(1, (1 - l) * 3)) + goutte(766, 740 + ((l + 0.5) % 1) * 130, 26, Math.min(1, (1 - ((l + 0.5) % 1)) * 3)),
      };
    },
  },
  colere: {
    nom: 'En colère',
    usage: 'Clics au hasard, réponses envoyées sans lire',
    duree: 0.8,
    images: 8,
    pose(t) {
      return {
        x: onde(t, 3) * 5,
        etire: 0.975 + onde(t) * 0.01,
        tete: { y: 8 },
        oreilles: [26, 26],
        queue: -14 + onde(t, 2) * 10,
        bras: [{ angle: 34 }, { angle: 34 }],
        jambes: [6, 6],
        yeux: 'colere',
        bouche: 'dents',
        sourcils: [26, 6],
        joues: 2.2,
        surTete: VEINE(0.95 + onde(t, 1, 0.25) * 0.12),
        derriere: vapeur(30, 520, t, -1) + vapeur(30, 520, t + 0.5, -1) + vapeur(1066, 520, t + 0.2, 1) + vapeur(1066, 520, t + 0.7, 1),
      };
    },
  },
  boude: {
    nom: 'Boude',
    usage: 'Version douce de la colère : question passée, aide refusée',
    duree: 2.4,
    images: 8,
    pose(t) {
      return {
        ...souffle(t),
        tete: { angle: -8, y: 4 },
        oreilles: [18, 18],
        queue: onde(t, 2) * 9,
        bras: [{ angle: -70, y: 10 }, { angle: -64, y: 44 }],
        yeux: 'miclos',
        bouche: 'triste',
        sourcils: [18, 4],
        joues: 2,
      };
    },
  },
  confus: {
    nom: 'Perdu',
    usage: 'Réponse illisible, notion à revoir',
    duree: 1.6,
    images: 8,
    pose(t) {
      const orbite = (d: number, mot: string) => {
        const a = TOUR * (t + d);
        return texte(548 + Math.cos(a) * 500, 150 + Math.sin(a) * 70, 150, mot, [C.encre, C.violet, C.vert][Math.round(d * 3) % 3]);
      };
      return {
        x: onde(t) * 8,
        tete: { angle: onde(t) * 7, x: onde(t) * 10 },
        oreilles: [10 + onde(t) * 10, 10 - onde(t) * 10],
        queue: onde(t) * 8,
        bras: [{ angle: 40 + onde(t) * 8 }, { angle: 40 - onde(t) * 8 }],
        yeux: 'spirales',
        regard: [t * 360, 0],
        bouche: 'ondule',
        sourcils: [-12, -14],
        devant: g(glisser(0, -110), orbite(0, '?') + orbite(1 / 3, '÷') + orbite(2 / 3, 'x²')),
      };
    },
  },
  stresse: {
    nom: 'Stressé',
    usage: 'Chronomètre activé',
    duree: 1.2,
    images: 8,
    pose(t) {
      return {
        x: onde(t, 4) * 3,
        tete: { y: 4 },
        oreilles: [12, 12],
        queue: onde(t, 3) * 4,
        bras: [{ angle: 194 + onde(t, 4) * 3, devant: true, y: 40 }, { angle: 194 - onde(t, 4) * 3, devant: true, y: 40 }],
        yeux: 'grands',
        regard: [20, -14],
        bouche: 'dents',
        sourcils: [-18, -34],
        devant: chronometre(1180, 230, t) + goutte(110, 240 + t * 70, 42, Math.min(1, (1 - t) * 3)) + goutte(-20, 330 + ((t + 0.5) % 1) * 70, 34, Math.min(1, (1 - ((t + 0.5) % 1)) * 3)),
      };
    },
  },
  baille: {
    nom: 'Bâille',
    usage: 'Longue inactivité, avant de s’endormir',
    duree: 3,
    images: 8,
    pose(t) {
      const b = bosse(t < 0.5 ? t : 1 - t, 0, 0.45);
      return {
        etire: 1 + b * 0.025,
        tete: { angle: -b * 6, y: 6 - b * 10 },
        oreilles: [8 + b * 14, 8 + b * 14],
        queue: 6 + onde(t) * 3,
        bras: [{ angle: 6 }, b > 0.25 ? { angle: 212, devant: true, y: 90 - b * 50 } : { angle: 6 }],
        yeux: b > 0.25 ? 'dort' : 'ouverts',
        paupieres: 0.6,
        bouche: b > 0.25 ? 'baille' : 'w',
        sourcils: [-10, -8 * b],
        surTete: b > 0.5 ? goutte(300, 700, 22) : '',
      };
    },
  },
  dort: {
    nom: 'Dort',
    usage: 'Très longue inactivité ; se réveille au premier clic',
    duree: 4,
    images: 16,
    pose(t) {
      const r = onde(t);
      const z = (d: number, taille: number) => {
        const p = (t + d) % 1;
        return texte(900 + p * 260 + onde(p, 1) * 24, 470 - p * 500, taille * (0.5 + p * 0.6), 'z', C.encre, Math.min(1, p * 5, (1 - p) * 4));
      };
      return {
        corps: 'couche',
        etire: 1 + r * 0.03,
        tete: { x: -70, y: 352 - r * 7, angle: -7 + r * 0.6 },
        oreilles: [14 + bosse(t, 0.6, 0.06) * 16, 14],
        yeux: 'dort',
        bouche: 'w',
        sourcils: [0, 6],
        devant: z(0, 190) + z(0.33, 190) + z(0.66, 190),
      };
    },
  },
  marche: {
    nom: 'Marche',
    usage: 'Déplacement dans la page, entrée et sortie',
    duree: 0.8,
    images: 8,
    pose(t) {
      const b = Math.abs(onde(t));
      return {
        x: onde(t) * 10,
        y: -b * 16,
        penche: onde(t) * 2,
        tete: { angle: -onde(t) * 3, y: -b * 5 },
        oreilles: [b * 5, b * 5],
        queue: onde(t) * 7,
        bras: [{ angle: 12 + onde(t) * 22 }, { angle: 12 - onde(t) * 22 }],
        jambes: [onde(t) * 16, onde(t) * -16],
        bouche: 'w',
      };
    },
  },
} satisfies Record<string, Emotion>;

/** Pattes qui tiennent le livre, par-dessus la couverture. */
function pattesLivre(t: number): string {
  const y = 1135 - onde(t) * 4;
  const une = forme(`M330 ${n(y - 30)}C385 ${n(y - 44)} 412 ${n(y - 20)} 408 ${n(y + 8)}C404 ${n(y + 36)} 372 ${n(y + 48)} 330 ${n(y + 36)}Z`, C.creme);
  return une + miroir(une);
}

export type NomEmotion = keyof typeof EMOTIONS;
export const NOMS_EMOTIONS = Object.keys(EMOTIONS) as NomEmotion[];

/** Contenu SVG (sans la balise <svg>) du renard, à l'instant `t` (0 à 1) de la boucle. */
export function dessinerRenard(nom: NomEmotion, t = 0): string {
  return assembler((EMOTIONS[nom] as Emotion).pose(((t % 1) + 1) % 1));
}

/** La grimace du coureur qui se trompe, dans la Course aux nombres : yeux plissés, dents serrées. */
export const GRIMACE: Pose = { tete: { angle: 5 }, oreilles: [26, 22], yeux: 'serres', bouche: 'dents', sourcils: [16, 14], joues: 2 };
/** Sa tête seule, pour ses portraits (scripts/univers.py). */
export const portraitRenard = (p: Pose): string => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="110 60 900 900" width="96" height="96">${assembler(p)}</svg>`;

/** Image SVG complète, autonome. */
export function svgRenard(nom: NomEmotion, t = 0): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VUE_RENARD}">${dessinerRenard(nom, t)}</svg>`;
}
