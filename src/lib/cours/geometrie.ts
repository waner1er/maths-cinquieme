/** Fiches méthode du domaine « Espace et géométrie » (phase 5). */
import type { Fiche } from './fiche';
import { entier, parmi, pile } from '../outils';
import { lireAbscisse, placerAbscisse } from '../generators/abscisses';
import { lireCoord, placerCoord } from '../generators/coordonnees';
import { aireTriangle, aireParallelogramme, aireDisque } from '../generators/aires';
import { convertir, capacite } from '../generators/conversions';
import { volumePave, volumePrisme, volumeCylindre } from '../generators/volumes';
import { nommerSolide, compterSolide, patronCube, patronSolide, formeCube } from '../generators/solides';
import { troisiemeAngle, existe } from '../generators/triangles';
import { reconnaitre, mesurer, paire, AI, CO } from '../generators/angles';
import { symetriquePoint, centreSymetrie, motif } from '../generators/symetrie-centrale';
import { imageCentrale } from '../generators/auto-symetries';

const POSITIF = { xmin: 0, xmax: 6, ymin: 0, ymax: 5 };
const RELATIF = { xmin: -5, xmax: 5, ymin: -4, ymax: 4 };
const relatif = (): [number, number] => {
  for (;;) {
    const x = entier(-5, 5), y = entier(-4, 4);
    if (x < 0 || y < 0) return [x, y];
  }
};

export const FICHES_GEOMETRIE: Fiche[] = [
  {
    id: 'abscisse-lire',
    titre: 'Lire une abscisse',
    regle: 'On cherche d’abord ce que vaut une graduation (l’écart entre deux nombres écrits, divisé par le nombre d’intervalles qui les séparent). Puis on compte les graduations depuis un nombre connu : à gauche de 0, les abscisses sont négatives.',
    exemple: () => lireAbscisse(-entier(2, 6), 1, 1, entier(2, 10)),
  },
  {
    id: 'abscisse-placer',
    titre: 'Placer un point d’abscisse donnée',
    regle: 'On cherche ce que vaut une graduation, puis on compte combien de graduations séparent un nombre écrit du nombre à placer. Un nombre négatif se place à gauche de 0, un nombre positif à droite.',
    exemple: () => placerAbscisse(-2 * entier(1, 4), 2, 1, entier(2, 10)),
  },
  {
    id: 'coordonnees-lire',
    titre: 'Lire les coordonnées d’un point',
    regle: 'Les coordonnées d’un point s’écrivent (abscisse ; ordonnée) : l’abscisse se lit sur l’axe horizontal, l’ordonnée sur l’axe vertical. À gauche de l’axe vertical, l’abscisse est négative ; sous l’axe horizontal, l’ordonnée est négative.',
    exemple: () => (pile() ? lireCoord(POSITIF, entier(1, 6), entier(1, 5)) : lireCoord(RELATIF, ...relatif())),
  },
  {
    id: 'coordonnees-placer',
    titre: 'Placer un point dans un repère',
    regle: 'Pour placer B(3 ; −2), on part de l’origine, on avance de 3 sur l’axe horizontal (vers la droite), puis de 2 vers le bas. La première coordonnée se lit toujours sur l’axe horizontal.',
    exemple: () => placerCoord(RELATIF, ...relatif()),
  },
  {
    id: 'aire-triangle',
    titre: 'Aire d’un triangle',
    regle: 'Aire d’un triangle = base × hauteur ÷ 2, où la hauteur est perpendiculaire à la base et passe par le sommet opposé. C’est la moitié du rectangle de même base et de même hauteur.',
    exemple: () => aireTriangle(entier(3, 12), 2 * entier(2, 6)),
  },
  {
    id: 'aire-parallelogramme',
    titre: 'Aire d’un parallélogramme',
    regle: 'Aire d’un parallélogramme = base × hauteur, la hauteur étant perpendiculaire à la base (ce n’est pas le côté penché). En découpant un triangle et en le déplaçant, on obtient un rectangle de même aire.',
    exemple: () => {
      const h = entier(3, 9);
      return aireParallelogramme(entier(4, 12), h, h + entier(1, 3));
    },
  },
  {
    id: 'aire-disque',
    titre: 'Aire d’un disque',
    regle: 'Aire d’un disque = π × rayon × rayon ; la valeur exacte s’écrit avec π (rayon 3 cm : 9π cm²). Si on donne le diamètre, le rayon en est la moitié.',
    exemple: () => (pile() ? aireDisque(entier(2, 10), false, true) : aireDisque(2 * entier(2, 8), true, true)),
  },
  {
    id: 'conversion-longueur',
    titre: 'Convertir des longueurs',
    regle: 'km, hm, dam, m, dm, cm, mm : d’une unité à la suivante, on multiplie par 10 (vers une unité plus petite) ou on divise par 10 (vers une unité plus grande). 3,5 m = 350 cm.',
    exemple: () => {
      const i = entier(0, 4);
      return convertir(entier(2, 90), i, i + entier(1, 2), 'longueur');
    },
  },
  {
    id: 'conversion-aire',
    titre: 'Convertir des aires',
    regle: 'Pour les aires, d’une unité à la suivante on multiplie ou on divise par 100 : 1 m² = 100 dm² (un carré de 1 m de côté contient 10 × 10 carrés de 1 dm). 3 m² = 300 dm² = 30 000 cm².',
    exemple: () => {
      const i = entier(2, 5);
      return pile() ? convertir(entier(2, 30), i, i + 1, 'aire') : convertir(100 * entier(2, 30), i + 1, i, 'aire');
    },
  },
  {
    id: 'conversion-volume',
    titre: 'Convertir des volumes et des capacités',
    regle: 'Pour les volumes, d’une unité à la suivante on multiplie ou on divise par 1 000 : 1 m³ = 1 000 dm³. Pour les capacités : 1 dm³ = 1 L et 1 cm³ = 1 mL.',
    exemple: () => (pile() ? convertir(entier(2, 20), 3, 4, 'volume') : capacite(entier(2, 20), 'cm', 3, true)),
  },
  {
    id: 'volume-pave',
    titre: 'Volume d’un pavé droit, d’un cube',
    regle: 'Volume d’un pavé droit = longueur × largeur × hauteur ; volume d’un cube = côté × côté × côté. Si les longueurs sont en cm, le volume est en cm³.',
    exemple: () => volumePave(entier(3, 10), entier(2, 6), entier(2, 8)),
  },
  {
    id: 'volume-prisme',
    titre: 'Volume d’un prisme droit',
    regle: 'Volume d’un prisme droit = aire de la base × hauteur du prisme. Si la base est un triangle, son aire est base × hauteur ÷ 2.',
    exemple: () => volumePrisme(entier(2, 8), 2 * entier(1, 5), entier(3, 12)),
  },
  {
    id: 'volume-cylindre',
    titre: 'Volume d’un cylindre',
    regle: 'Volume d’un cylindre = aire du disque de base × hauteur = π × rayon × rayon × hauteur. La valeur exacte s’écrit avec π (rayon 2 cm, hauteur 5 cm : 20π cm³).',
    exemple: () => volumeCylindre(entier(2, 6), false, entier(2, 10), true),
  },
  {
    id: 'perspective',
    titre: 'Solides en perspective cavalière',
    regle: 'En perspective cavalière, la face avant est dessinée en vraie grandeur, les arêtes fuyantes sont obliques et les arêtes cachées sont en pointillés. Pour compter faces, arêtes et sommets, on n’oublie pas ce qui est caché : un pavé a 6 faces, 12 arêtes et 8 sommets.',
    exemple: () => (pile() ? nommerSolide(parmi(['cube', 'pave', 'prisme', 'cylindre'] as const)) : compterSolide(parmi(['cube', 'pave', 'prisme'] as const), parmi(['faces', 'arêtes', 'sommets'] as const))),
  },
  {
    id: 'patron',
    titre: 'Patrons de solides',
    regle: 'Un patron est une figure qu’on plie pour fabriquer un solide : chaque face du solide y apparaît une fois, sans se superposer. Un patron de cube a 6 carrés, jamais 4 carrés en carré (2 × 2) ni plus de 4 carrés alignés.',
    exemple: () => (pile() ? patronSolide(parmi(['cube', 'pave', 'prisme', 'cylindre'] as const)) : patronCube(formeCube(pile()))),
  },
  {
    id: 'somme-angles',
    titre: 'Somme des angles d’un triangle',
    regle: 'Dans tout triangle, la somme des trois angles vaut 180°. Si on connaît deux angles, le troisième vaut 180° moins leur somme.',
    exemple: () => troisiemeAngle(entier(30, 90), entier(20, 60)),
  },
  {
    id: 'inegalite-triangulaire',
    titre: 'L’inégalité triangulaire',
    regle: 'Un triangle existe si son plus grand côté est plus court que la somme des deux autres. Avec 3 cm, 4 cm et 9 cm : 9 est plus grand que 3 + 4 = 7, le triangle n’existe pas.',
    exemple: () => {
      const a = entier(2, 8), b = entier(2, 8);
      return existe(pile() ? [a, b, Math.max(a, b) + entier(0, Math.min(a, b) - 1)] : [a, b, a + b + entier(1, 4)]);
    },
  },
  {
    id: 'angles-reconnaitre',
    titre: 'Angles alternes-internes et correspondants',
    regle: 'Deux droites coupées par une sécante forment des angles. Alternes-internes : entre les deux droites, de part et d’autre de la sécante ; correspondants : du même côté de la sécante, à la même place sur chaque droite.',
    exemple: () => reconnaitre(...paire(pile() ? AI : CO)),
  },
  {
    id: 'angles-paralleles',
    titre: 'Angles et droites parallèles',
    regle: 'Si deux droites parallèles sont coupées par une sécante, les angles alternes-internes sont égaux, et les angles correspondants aussi. Inversement, si deux angles alternes-internes (ou correspondants) sont égaux, les droites sont parallèles.',
    exemple: () => mesurer(entier(30, 85), pile() ? AI : CO),
  },
  {
    id: 'symetrique-point',
    titre: 'Symétrique d’un point',
    regle: 'A′ est le symétrique de A par rapport au point I quand I est le milieu du segment [AA′]. On compte le déplacement de A jusqu’à I, puis on refait le même déplacement à partir de I.',
    exemple: () => {
      const I: [number, number] = [entier(3, 5), entier(2, 4)];
      return symetriquePoint({ xmin: 0, xmax: 8, ymin: 0, ymax: 6 }, I, [I[0] - entier(1, 2), I[1] + parmi([-2, -1, 1, 2])]);
    },
  },
  {
    id: 'symetrique-figure',
    titre: 'Image d’une figure par une symétrie centrale',
    regle: 'La symétrie de centre O fait faire un demi-tour à la figure autour de O. L’image a la même forme et les mêmes dimensions, mais elle est « tête en bas ».',
    exemple: () => imageCentrale(entier(2, 3), 10, 8, 'symetrique-figure'),
  },
  {
    id: 'centre-symetrie',
    titre: 'Centre de symétrie d’une figure',
    regle: 'Une figure a un centre de symétrie si, après un demi-tour autour de ce point, elle retombe exactement sur elle-même. Un axe de symétrie (effet miroir) ne suffit pas.',
    exemple: () => centreSymetrie(motif(parmi(['centre', 'axe'] as const), 3)),
  },
];
