/**
 * Le renard, avatar du site : un pantin vectoriel redessiné d'après
 * images/renard.jpg. Chaque émotion est une fonction du temps `t` (de 0 à 1, en
 * boucle) qui règle les articulations : `dessinerRenard('content', t)` renvoie
 * le contenu d'un <svg viewBox={VUE_RENARD}>.
 *
 * À t = 0, la pose est toujours la plus parlante : c'est l'image fixe à montrer
 * quand le visiteur préfère moins d'animations (prefers-reduced-motion).
 *
 * Module pur (pas de DOM, aucun import) : il sert au site et à l'export des
 * planches (scripts/renard.mjs). Les coordonnées sont celles de l'image
 * d'origine agrandie quatre fois.
 */

export const VUE_RENARD = '-230 -230 1580 1580';

const C = {
  trait: '#5f3520',
  roux: '#f29a52',
  brun: '#8b4729',
  oeil: '#5a2d1a',
  blanc: '#ffffff',
  joue: '#f98837',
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
const onde = (t: number, fois = 1, decalage = 0) => Math.sin(TOUR * (t * fois + decalage));
/** Bosse douce de 0 à 1 centrée sur `centre`, nulle au-delà de `largeur`. */
const bosse = (t: number, centre: number, largeur: number) => {
  const d = Math.abs(t - centre) / largeur;
  return d >= 1 ? 0 : 0.5 + 0.5 * Math.cos(Math.PI * d);
};
const n = (x: number) => String(Math.round(x * 100) / 100);
const g = (transformation: string, contenu: string) => `<g transform="${transformation}">${contenu}</g>`;
const tourner = (angle: number, x: number, y: number) => `rotate(${n(angle)} ${n(x)} ${n(y)})`;
const glisser = (x: number, y: number) => `translate(${n(x)} ${n(y)})`;
/** Symétrie par rapport à l'axe du renard (x = 548). */
const miroir = (contenu: string) => g('matrix(-1 0 0 1 1096 0)', contenu);

const plein = (d: string, couleur: string) => `<path d="${d}" fill="${couleur}"/>`;
const ligne = (d: string, epaisseur = 11, couleur = C.trait) =>
  `<path d="${d}" fill="none" stroke="${couleur}" stroke-width="${epaisseur}" stroke-linecap="round" stroke-linejoin="round"/>`;
const forme = (d: string, couleur: string, epaisseur = 11, trait = C.trait) =>
  `<path d="${d}" fill="${couleur}" stroke="${trait}" stroke-width="${epaisseur}" stroke-linecap="round" stroke-linejoin="round"/>`;
const ovale = (x: number, y: number, rx: number, ry: number, couleur: string, suite = '') =>
  `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${couleur}"${suite}/>`;
const texte = (x: number, y: number, taille: number, mot: string, couleur: string, opacite = 1) =>
  `<text x="${n(x)}" y="${n(y)}" font-family="Nunito, Verdana, sans-serif" font-size="${n(taille)}" font-weight="900" text-anchor="middle" fill="${couleur}" stroke="${C.blanc}" stroke-width="16" paint-order="stroke" stroke-linejoin="round" opacity="${n(opacite)}">${mot}</text>`;

// ------------------------------------------------------------------ description

type Yeux = 'ouverts' | 'joie' | 'serres' | 'dort' | 'coeurs' | 'etoiles' | 'grands' | 'tristes' | 'colere' | 'spirales' | 'clin' | 'miclos';
type Bouche = 'w' | 'sourire' | 'rire' | 'o' | 'triste' | 'ondule' | 'dents' | 'plate' | 'langue' | 'baille';

interface Bras {
  /** 0 : le long du corps ; 90 : à l'horizontale vers l'extérieur ; 180 : vers le haut ; négatif : vers le ventre. */
  angle: number;
  /** Devant la tête (patte levée, au menton…) plutôt que dessous. */
  devant?: boolean;
  /** Déplacement de l'épaule. */
  x?: number;
  y?: number;
  long?: number;
}

interface Pose {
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
  corps?: 'debout' | 'quatre' | 'couche';
  /** Phase de la marche (corps à quatre pattes). */
  pas?: number;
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

const CONTOUR_TETE =
  'M400 232C450 222 475 212 500 190C520 172 531 152 541 128C567 148 580 172 580 188C605 170 636 162 665 163C664 187 655 204 645 215C655 216 660 220 663 221C688 233 704 237 730 222' +
  'C775 228 809 248 830 290L832 305C872 292 913 315 915 348C916 376 898 390 881 402C904 424 911 442 902 464C897 486 908 514 941 540C942 570 950 602 965 628C985 609 1014 607 1018 628C1017 658 988 680 972 702C990 698 1010 699 1014 712' +
  'C1005 745 982 775 958 800C905 872 830 906 660 916';
const CONTOUR_TETE_GAUCHE =
  'C266 906 191 872 138 800C114 775 91 745 82 712C86 699 106 698 124 702C108 680 79 658 78 628C82 607 111 609 131 628C146 602 154 570 155 540C188 514 199 486 194 464C185 442 192 424 215 402C198 390 180 376 181 348C183 315 224 292 264 305L266 290C287 248 321 228 360 222Q385 236 400 232';

const TETE =
  plein(`${CONTOUR_TETE}L436 916${CONTOUR_TETE_GAUCHE}Z`, C.roux) +
  // Museau blanc, un peu en retrait du contour que le trait recouvre.
  plein('M138 799C220 800 240 783 310 783C360 785 385 797 410 793C440 785 455 755 490 750L606 750C641 755 656 785 686 793C711 797 736 785 786 783C856 783 876 800 958 799C905 872 830 906 660 916L436 916C266 906 191 872 138 799Z', C.blanc) +
  // Le menton n'a pas de trait : le blanc de la tête se fond dans celui du poitrail.
  ligne('M446 914H650', 6, C.blanc) +
  ligne(CONTOUR_TETE) +
  ligne(`M436 916${CONTOUR_TETE_GAUCHE}`) +
  ligne('M580 188C582 235 565 266 541 279M645 215L628 221', 9) +
  ligne('M265 292C282 325 297 350 309 384M831 292C814 325 799 350 787 384', 8);

const NEZ = plein('M495 709C495 687 528 683 548 683C568 683 601 687 601 709C600 727 575 747 548 747C521 747 496 727 495 709Z', C.oeil) + ovale(530, 699, 13, 6, '#8d5a43');

const OREILLE =
  forme('M395 232C340 200 262 90 160 86C110 86 95 130 95 190C97 260 106 320 120 375C128 420 138 450 150 478C156 500 152 520 155 540L300 430Z', C.brun) +
  forme('M150 194C196 190 246 246 268 300L290 400L160 538C156 500 152 482 148 470C134 438 126 410 122 375C134 310 138 250 143 205Q145 195 150 194Z', C.blanc, 8) +
  ligne('M120 375C128 420 138 450 150 478C156 500 152 520 155 540');

/** Couchée, l'oreille pivote sur le haut du crâne ; dressée, sur la joue : sa base reste cachée. */
const oreille = (angle: number) => g(angle > 0 ? tourner(-angle, 350, 285) : tourner(-angle, 160, 530), OREILLE);

/** Queue, en position de repos ; elle pivote autour de (690, 1130). */
const QUEUE = g(
  `${glisser(690, 1130)} scale(.8) ${glisser(-760, -1100)}`,
  plein('M640 1060L700 900C800 860 900 680 965 595C1020 530 1130 492 1262 502L1222 530C1300 508 1380 525 1432 558L1376 570C1410 576 1438 590 1450 613C1390 622 1330 645 1288 685L1330 684C1262 728 1243 780 1228 835C1205 910 1180 1000 1130 1050C1090 1088 1030 1098 970 1092L1010 1112C960 1125 910 1115 860 1096L680 1140Z', C.roux) +
    plein('M965 595C1020 530 1130 492 1262 502L1222 530C1300 508 1380 525 1432 558L1376 570C1410 576 1438 590 1450 613C1390 622 1330 645 1288 685L1330 684C1275 720 1250 760 1235 800C1210 812 1190 828 1176 850C1172 815 1185 790 1200 762C1172 775 1155 790 1142 812C1142 790 1140 772 1135 755C1118 762 1105 772 1094 788C1094 765 1102 745 1112 727C1092 730 1075 738 1060 750C1064 715 1060 680 1054 648C1035 668 1020 690 1005 720L930 650Z', C.blanc) +
    ligne('M930 640L965 595C1020 530 1130 492 1262 502L1222 530C1300 508 1380 525 1432 558L1376 570C1410 576 1438 590 1450 613C1390 622 1330 645 1288 685L1330 684C1262 728 1243 780 1228 835C1205 910 1180 1000 1130 1050C1090 1088 1030 1098 970 1092L1010 1112C960 1125 910 1115 860 1096L680 1120', 14),
);

/** Membre vu de face, accroché en (0, 0) et pointant vers le bas. */
const membre = (longueur: number, demi: number) => {
  const l = longueur;
  const e = demi;
  const contour = `M${-e * 0.8} 0C${-e} ${l * 0.35} ${-e} ${l * 0.6} ${-e} ${l * 0.78}C${-e} ${l * 1.06} ${e} ${l * 1.06} ${e} ${l * 0.78}C${e} ${l * 0.6} ${e} ${l * 0.35} ${e * 0.8} 0`;
  return (
    plein(`${contour}Z`, C.roux) +
    plein(`M${-e} ${l * 0.62}Q0 ${l * 0.76} ${e} ${l * 0.62}L${e} ${l * 0.78}C${e} ${l * 1.06} ${-e} ${l * 1.06} ${-e} ${l * 0.78}Z`, C.brun) +
    ligne(contour)
  ).replace(/-?\d+\.\d+/g, (x) => n(Number(x)));
};
const PATTE = membre(205, 54);
const JAMBE = membre(160, 64);

const TORSE =
  forme('M430 880C390 950 372 1050 380 1140C388 1216 450 1238 548 1238C646 1238 708 1216 716 1140C724 1050 706 950 666 880Z', C.roux) +
  plein('M428 900C436 975 478 1042 548 1082C618 1042 660 975 668 900Z', C.blanc);

function bras(b: Bras): string {
  const x = 412 + (b.x ?? 0);
  const y = 990 + (b.y ?? 0);
  // La pièce ronde efface le trait à l'épaule : la patte se fond dans le corps.
  return g(`${glisser(x, y)} rotate(${n(b.angle)}) scale(1 ${n(b.long ?? 1)})`, PATTE) + ovale(x + 4, y + 2, 34, 32, C.roux);
}

// ------------------------------------------------------------------------ visage

const etoile = (x: number, y: number, r: number, couleur: string, trait = C.trait, angle = 0) => {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = (TOUR * i) / 10 - Math.PI / 2 + (angle * Math.PI) / 180;
    const rayon = i % 2 ? r * 0.5 : r;
    d += `${i ? 'L' : 'M'}${n(x + rayon * Math.cos(a))} ${n(y + rayon * Math.sin(a))}`;
  }
  return forme(`${d}Z`, couleur, 9, trait);
};
const coeur = (x: number, y: number, r: number, couleur = C.rouge, opacite = 1) =>
  `<g opacity="${n(opacite)}" transform="${glisser(x, y)} scale(${n(r / 50)})">${forme('M0 48C-70 0 -58 -44 -28 -44C-12 -44 -2 -32 0 -22C2 -32 12 -44 28 -44C58 -44 70 0 0 48Z', couleur, 11)}</g>`;

/** Un œil (côté gauche de l'image ; l'autre est obtenu par symétrie si besoin). */
function oeil(type: Yeux, cote: -1 | 1, regard: [number, number], paupieres: number): string {
  const x = 548 + cote * 249;
  const y = 714;
  // Dessin d'un œil gauche, retourné pour l'œil droit.
  const sym = (c: string) => (cote < 0 ? c : miroir(c));
  const ferme = (courbe: string) => sym(ligne(courbe, 17, C.oeil));
  const X = 299;
  switch (type) {
    case 'joie':
      return ferme(`M${X - 48} 738Q${X} 654 ${X + 48} 738`);
    case 'clin':
      if (cote > 0) return ferme(`M${X - 48} 734Q${X} 664 ${X + 48} 734`);
      return oeil('ouverts', cote, regard, paupieres);
    case 'serres':
      return ferme('M246 662Q300 672 338 696Q280 712 236 748');
    case 'dort':
      return ferme(`M${X - 46} 708Q${X} 758 ${X + 46} 708`);
    case 'miclos':
      return ferme(`M${X - 50} 716Q${X} 744 ${X + 48} 708`);
    case 'coeurs':
      return coeur(x, y, 60 + regard[0]);
    case 'etoiles':
      return etoile(x, y, 62 + regard[0], C.jaune, C.trait, regard[1]);
    case 'grands':
      return (
        ovale(x, y - 8, 64, 72, C.blanc, ` stroke="${C.oeil}" stroke-width="9"`) +
        ovale(x + regard[0], y - 8 + regard[1], 33, 39, C.oeil) +
        ovale(x + regard[0] + 11, y - 22 + regard[1], 12, 13, C.blanc)
      );
    case 'spirales':
      return `<g transform="${glisser(x, y)} rotate(${n(regard[0])})">${ligne('M0 0C10 -12 24 2 12 16C-4 32 -32 14 -26 -10C-18 -42 30 -42 42 -6C52 34 14 60 -18 52', 11, C.oeil)}</g>`;
    default: {
      const ouvert = Math.max(0, 1 - paupieres);
      if (ouvert < 0.2) return ferme(`M${X - 44} 716Q${X} 738 ${X + 44} 716`);
      const [dx, dy] = regard;
      const px = x + dx * 0.6;
      const py = y + dy * 0.6;
      let dessin =
        ovale(px, py, 43, 50 * ouvert, C.oeil) +
        ovale(px + 13 + dx * 0.3, py + (-14 + dy * 0.3) * ouvert, 15, 16 * ouvert, C.blanc) +
        ovale(px - 14, py + 18 * ouvert, 7, 7 * ouvert, '#a0694c');
      if (type === 'tristes') {
        dessin =
          ovale(px, py + 4, 46, 52 * ouvert, C.oeil) +
          ovale(px + 13, py - 10, 18, 18, C.blanc) +
          ovale(px - 10, py + 26, 22, 14, '#b9dcf5') +
          sym(plein('M238 712Q250 664 352 640L238 640Z', C.roux) + ligne('M246 704Q280 668 346 660', 13, C.oeil));
      }
      if (type === 'colere') {
        dessin += sym(plein('M236 640L366 640L360 708L246 664Z', C.roux) + ligne('M240 658L356 706', 16, C.oeil));
      }
      return dessin;
    }
  }
}

function sourcils([angle, haut]: [number, number]): string {
  const un = g(`${glisser(0, haut)} ${tourner(angle, 312, 600)}`, plein('M271 601C282 580 312 571 338 580C358 590 355 614 344 627C325 616 290 619 271 601Z', C.blanc));
  return un + miroir(un);
}

function bouche(type: Bouche): string {
  const levres = 'M478 758C477 780 493 787 512 787C532 787 547 778 548 758C549 778 564 787 584 787C603 787 619 780 618 758';
  const ouverte = (d: string, langue: string) => {
    return forme(d, '#8a2430', 10, C.oeil) + plein(langue, '#f2808a');
  };
  switch (type) {
    case 'sourire':
      return ouverte('M500 780Q548 790 596 780C596 832 574 852 548 852C522 852 500 832 500 780Z', 'M522 836C530 818 566 818 574 836C562 850 534 850 522 836Z') + ligne(levres, 10, C.oeil);
    case 'rire':
      return ouverte('M482 774Q548 792 614 774C616 850 582 884 548 884C514 884 480 850 482 774Z', 'M508 858C520 826 576 826 588 858C570 884 526 884 508 858Z') + ligne('M470 764Q548 798 626 764', 10, C.oeil);
    case 'o':
      return ouverte('M548 776C576 776 584 798 584 818C584 842 568 856 548 856C528 856 512 842 512 818C512 798 520 776 548 776Z', 'M526 838C534 826 562 826 570 838C560 850 536 850 526 838Z');
    case 'baille':
      return ouverte('M548 768C592 768 606 800 606 832C606 870 580 892 548 892C516 892 490 870 490 832C490 800 504 768 548 768Z', 'M514 868C526 842 570 842 582 868C566 886 530 886 514 868Z');
    case 'langue':
      return forme('M552 780C552 832 562 846 580 846C598 846 606 828 602 782Z', '#f2808a', 9, C.oeil) + ligne(levres, 10, C.oeil);
    case 'triste':
      return ligne('M490 822Q548 762 606 822', 11, C.oeil);
    case 'ondule':
      return ligne('M478 800Q496 774 514 798T550 798T586 798T620 794', 11, C.oeil);
    case 'dents':
      return forme('M486 778Q548 764 610 778L606 830Q548 842 490 830Z', C.blanc, 10, C.oeil) + ligne('M488 803L608 803M520 776L521 832M548 772L548 836M576 776L575 832', 7, C.oeil);
    case 'plate':
      return ligne('M506 794Q548 782 590 794', 11, C.oeil);
    default:
      return ligne(levres, 10, C.oeil);
  }
}

function tete(p: Pose): string {
  const [og, od] = p.oreilles ?? [0, 0];
  const joues = p.joues ?? 1;
  const regard = p.regard ?? [0, 0];
  const pau = p.paupieres ?? 0;
  const yeux = p.yeux ?? 'ouverts';
  const joue = (x: number) => ovale(x, 784, 25 * Math.sqrt(joues), 18 * Math.sqrt(joues), joues > 1.5 ? '#f4603c' : C.joue, ` opacity="${n(Math.min(1, 0.65 + joues * 0.2))}"`);
  const contenu =
    oreille(og) +
    miroir(oreille(od)) +
    TETE +
    joue(262) + joue(834) +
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
  const jambe = (a: number) => g(`${glisser(466, 1140)} rotate(${n(a)})`, JAMBE);
  const q = g(tourner(p.queue ?? 0, 690, 1130), QUEUE);
  const g1 = bras(bg);
  const d1 = miroir(bras(bd));
  const dessous = (bg.devant ? '' : g1) + (bd.devant ? '' : d1);
  return {
    arriere: q + jambe(jg) + miroir(jambe(jd)) + TORSE,
    avant: dessous,
    devantTete: (bg.devant ? g1 : '') + (bd.devant ? d1 : ''),
  };
}

/** À quatre pattes, comme la pose de marche de l'image d'origine. */
function corpsQuatre(p: Pose): { arriere: string; avant: string; devantTete: string } {
  const a = onde(p.pas ?? 0) * 24;
  const patte = (x: number, y: number, angle: number) => g(`${glisser(x, y)} rotate(${n(angle)})`, membre(190, 56));
  const q = g(`${glisser(70, -40)} ${tourner(p.queue ?? 0, 690, 1130)}`, QUEUE);
  return {
    arriere:
      q + patte(420, 1085, 14 - a) + patte(690, 1085, a) +
      forme('M400 890C362 960 360 1050 386 1120C410 1180 500 1196 640 1196C770 1196 838 1180 852 1100C866 1010 826 930 770 890Z', C.roux) +
      patte(480, 1095, a) + ovale(480, 1085, 62, 40, C.roux) +
      patte(784, 1090, -a) + ovale(784, 1078, 58, 40, C.roux) +
      plein('M396 900C420 980 460 1030 505 1068C545 1010 690 1030 697 900Z', C.blanc),
    avant: '',
    devantTete: '',
  };
}

/** Couché en boule, la queue ramenée devant. */
function corpsCouche(p: Pose): { arriere: string; avant: string; devantTete: string } {
  const r = p.etire ?? 1;
  const h = n((r - 1) * 420);
  return {
    arriere:
      g(`translate(0 ${n(-Number(h))})`, forme('M420 1290C400 1080 560 930 790 940C1020 950 1150 1120 1110 1290Z', C.roux)) +
      plein('M415 1240H1115V1292H415Z', C.roux) + ligne('M418 1292H1105') +
      ligne('M985 1268C905 1268 880 1170 935 1110', 10),
    avant: '',
    devantTete:
      plein('M1096 1150C1180 1200 1180 1310 1070 1330C900 1356 700 1330 560 1322L600 1240C760 1262 950 1262 1000 1230Z', C.roux) +
      plein('M760 1254C690 1248 600 1238 540 1228C470 1216 400 1226 340 1262L380 1266C350 1276 320 1292 306 1312C380 1300 420 1322 470 1332C570 1346 680 1342 770 1338C745 1325 730 1318 716 1314C735 1308 752 1306 768 1304C745 1292 730 1284 718 1274C738 1268 750 1260 760 1254Z', C.blanc) +
      ligne('M1096 1150C1180 1200 1180 1310 1070 1330C900 1356 620 1350 470 1332C420 1322 380 1300 306 1312C320 1292 350 1276 380 1266L340 1262C400 1226 470 1216 540 1228C700 1252 900 1268 1010 1226'),
  };
}

function assembler(p: Pose): string {
  const type = p.corps ?? 'debout';
  const corps = type === 'quatre' ? corpsQuatre(p) : type === 'couche' ? corpsCouche(p) : corpsDebout(p);
  const etire = type === 'couche' ? 1 : (p.etire ?? 1);
  const sx = 1 / Math.sqrt(etire);
  // Échelle et rotation autour du point d'appui au sol (548, 1300).
  const transformation = `${glisser(p.x ?? 0, p.y ?? 0)} ${tourner(p.penche ?? 0, 548, 1300)} translate(548 1300) scale(${n4(sx)} ${n4(etire)}) translate(-548 -1300)`;
  const saut = Math.min(0, p.y ?? 0);
  const ombre = `<ellipse cx="${n((type === 'couche' ? 700 : 560) + (p.x ?? 0))}" cy="${type === 'couche' ? 1332 : 1302}" rx="${n((type === 'couche' ? 430 : 270) * (1 + saut / 500))}" ry="${n(20 * (1 + saut / 500))}" fill="#3a2415" opacity="${n(0.16 * (1 + saut / 400))}"/>`;
  return ombre + (p.derriere ?? '') + g(transformation, corps.arriere + corps.avant + tete(p) + (p.tenu ?? '') + corps.devantTete) + (p.devant ?? '');
}
const n4 = (x: number) => String(Math.round(x * 10000) / 10000);

// ------------------------------------------------------------------- accessoires

const goutte = (x: number, y: number, r: number, opacite = 1) =>
  `<g opacity="${n(opacite)}" transform="${glisser(x, y)} scale(${n(r / 40)})">${forme('M0 -56C26 -20 38 0 38 18C38 40 20 54 0 54C-20 54 -38 40 -38 18C-38 0 -26 -20 0 -56Z', C.bleu, 9, '#2c6fa8')}${ovale(-12, 20, 8, 13, '#d8effd')}</g>`;

/** Étincelle à quatre branches. */
const eclat = (x: number, y: number, r: number, couleur = C.jaune) =>
  r < 4 ? '' : forme(`M${n(x)} ${n(y - r)}Q${n(x + r * 0.15)} ${n(y - r * 0.15)} ${n(x + r)} ${n(y)}Q${n(x + r * 0.15)} ${n(y + r * 0.15)} ${n(x)} ${n(y + r)}Q${n(x - r * 0.15)} ${n(y + r * 0.15)} ${n(x - r)} ${n(y)}Q${n(x - r * 0.15)} ${n(y - r * 0.15)} ${n(x)} ${n(y - r)}Z`, couleur, 8);

function confettis(t: number): string {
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

const coupe = (x: number, y: number, angle = 0) =>
  g(
    `${glisser(x, y)} rotate(${n(angle)})`,
    ligne('M-70 -120C-130 -125 -125 -50 -55 -45M70 -120C130 -125 125 -50 55 -45', 18, C.trait) +
      ligne('M-70 -120C-130 -125 -125 -50 -55 -45M70 -120C130 -125 125 -50 55 -45', 8, C.jaune) +
      forme('M-78 -150H78C78 -60 50 -10 0 -10C-50 -10 -78 -60 -78 -150Z', C.jaune) +
      forme('M-14 -10H14L18 30H-18ZM-52 30H52V62H-52Z', '#e0a21b') +
      etoile(0, -88, 34, C.blanc, '#e0a21b'),
  );

const ampoule = (x: number, y: number, eclairage: number) =>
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
  ovale(299, 714, 88, 84, C.blanc, ` fill-opacity=".12" stroke="${C.trait}" stroke-width="14"`) +
  ovale(797, 714, 88, 84, C.blanc, ` fill-opacity=".12" stroke="${C.trait}" stroke-width="14"`) +
  ligne('M387 705Q548 640 709 705', 14) +
  ligne('M212 700L140 680M884 700L956 680', 14);

const BANDEAU = (f: number) =>
  g(tourner(f * 9, 925, 505), forme('M915 490C985 455 1050 460 1105 425L1090 490L1120 520C1050 530 985 520 915 520Z', C.rouge)) +
  forme('M160 520C260 462 420 440 548 440C676 440 836 462 936 520L918 462C820 402 676 378 548 378C420 378 276 402 178 462Z', C.rouge) +
  texte(548, 432, 62, '5e', C.blanc).replace(/stroke="[^"]*" stroke-width="16"/, '');

const chronometre = (x: number, y: number, t: number) => {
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
        tenu: coupe(128, 850, -8 + onde(t) * 4),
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
        surTete: goutte(268, 780 + l * 130, 30, Math.min(1, (1 - l) * 3)) + goutte(838, 780 + ((l + 0.5) % 1) * 130, 26, Math.min(1, (1 - ((l + 0.5) % 1)) * 3)),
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
        surTete: b > 0.5 ? goutte(196, 740, 22) : '',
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
        surTete: ligne('M436 916Q548 924 660 916'),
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
        corps: 'quatre',
        x: -40,
        pas: t,
        y: -b * 16,
        tete: { angle: onde(t) * 2, y: -b * 5 },
        oreilles: [b * 5, b * 5],
        queue: onde(t) * 7,
        bouche: 'w',
      };
    },
  },
} satisfies Record<string, Emotion>;

/** Pattes qui tiennent le livre, par-dessus la couverture. */
function pattesLivre(t: number): string {
  const y = 1135 - onde(t) * 4;
  const une = forme(`M330 ${n(y - 30)}C385 ${n(y - 44)} 412 ${n(y - 20)} 408 ${n(y + 8)}C404 ${n(y + 36)} 372 ${n(y + 48)} 330 ${n(y + 36)}Z`, C.brun);
  return une + miroir(une);
}

export type NomEmotion = keyof typeof EMOTIONS;
export const NOMS_EMOTIONS = Object.keys(EMOTIONS) as NomEmotion[];

/** Contenu SVG (sans la balise <svg>) du renard, à l'instant `t` (0 à 1) de la boucle. */
export function dessinerRenard(nom: NomEmotion, t = 0): string {
  return assembler((EMOTIONS[nom] as Emotion).pose(((t % 1) + 1) % 1));
}

/** Image SVG complète, autonome. */
export function svgRenard(nom: NomEmotion, t = 0): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VUE_RENARD}">${dessinerRenard(nom, t)}</svg>`;
}
