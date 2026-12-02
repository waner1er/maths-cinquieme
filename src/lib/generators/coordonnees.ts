/** Repérage dans le plan : lire les coordonnées d'un point, placer un point au clic. */
import type { Piege, Question } from '../types';
import { paliers, familles } from '../paliers';
import { nb } from '../format';
import { entier, parmi, pile } from '../outils';
import { piege } from '../pieges';
import { figureRepere, type PointNomme } from '../figures-geo';
import { canoniqueCoord, texteCoord, verifCoordonnees } from '../clic';

export interface Bornes {
  xmin: number;
  xmax: number;
  ymin: number;
  ymax: number;
}

const dans = (b: Bornes, x: number, y: number) => x >= b.xmin && x <= b.xmax && y >= b.ymin && y <= b.ymax;

/** Pièges des coordonnées : abscisse et ordonnée échangées, signe oublié. */
function piegesCoord(b: Bornes, x: number, y: number, place: boolean): Piege[] {
  const p: Piege[] = [];
  if (x !== y && dans(b, y, x)) p.push(piege('coordonnees-inversees', texteCoord(y, x), place ? `Tu as placé le point (${nb(y)} ; ${nb(x)}) : l’abscisse (${nb(x)}) se lit sur l’axe horizontal, l’ordonnée (${nb(y)}) sur l’axe vertical.` : `Tu as échangé les coordonnées : on donne d’abord l’abscisse (axe horizontal), puis l’ordonnée (axe vertical).`));
  if ((x < 0 || y < 0) && dans(b, Math.abs(x), Math.abs(y))) p.push(piege('signe-oppose', texteCoord(Math.abs(x), Math.abs(y)), `Le signe − compte : ${x < 0 ? 'à gauche de l’axe vertical, l’abscisse est négative' : 'sous l’axe horizontal, l’ordonnée est négative'}.`));
  return p;
}

const etapes = (x: number, y: number, nom: string) => [
  `L’abscisse se lit sur l’axe horizontal : ${nom} est ${x === 0 ? 'sur l’axe vertical, son abscisse est 0' : `${Math.abs(x)} unité${Math.abs(x) > 1 ? 's' : ''} à ${x > 0 ? 'droite' : 'gauche'} de l’origine, son abscisse est ${nb(x)}`}.`,
  `L’ordonnée se lit sur l’axe vertical : ${nom} est ${y === 0 ? 'sur l’axe horizontal, son ordonnée est 0' : `${Math.abs(y)} unité${Math.abs(y) > 1 ? 's' : ''} ${y > 0 ? 'au-dessus' : 'au-dessous'} de l’origine, son ordonnée est ${nb(y)}`}. Donc ${nom}${texteCoord(x, y)}.`,
];

/** Lire les coordonnées du point A (d'autres points peuvent être dessinés). */
export function lireCoord(b: Bornes, x: number, y: number, autres: PointNomme[] = []): Question {
  return {
    enonce: 'Quelles sont les coordonnées du point A ? Écris-les ainsi : (abscisse ; ordonnée).',
    figure: figureRepere(b, [{ nom: 'A', x, y }, ...autres]).svg,
    reponseAttendue: texteCoord(x, y),
    verifier: verifCoordonnees(x, y),
    canonique: canoniqueCoord,
    correction: etapes(x, y, 'A'),
    variable: null,
    notion: 'coordonnees-lire',
    indices: ['L’abscisse se lit sur l’axe horizontal, l’ordonnée sur l’axe vertical.', 'Pars de l’origine : de combien d’unités faut-il aller à droite ou à gauche, puis en haut ou en bas ?'],
    pieges: piegesCoord(b, x, y, false),
  };
}

/** Placer le point B de coordonnées données. */
export function placerCoord(b: Bornes, x: number, y: number): Question {
  const { svg, repere } = figureRepere(b);
  return {
    enonce: `Place le point B${texteCoord(x, y)} dans le repère.`,
    figure: svg,
    reponseAttendue: texteCoord(x, y),
    verifier: verifCoordonnees(x, y),
    canonique: canoniqueCoord,
    correction: etapes(x, y, 'B'),
    variable: null,
    notion: 'coordonnees-placer',
    indices: ['La première coordonnée (l’abscisse) se lit sur l’axe horizontal, la seconde (l’ordonnée) sur l’axe vertical.', `Pars de l’origine : va de ${Math.abs(x)} vers la ${x < 0 ? 'gauche' : 'droite'}, puis de ${Math.abs(y)} vers le ${y < 0 ? 'bas' : 'haut'}.`],
    pieges: piegesCoord(b, x, y, true),
    clic: { mode: 'point', ...repere, solution: [[x, y]], nom: 'B', texte: texteCoord, annonce: texteCoord },
  };
}

const POSITIF: Bornes = { xmin: 0, xmax: 6, ymin: 0, ymax: 5 };
const RELATIF: Bornes = { xmin: -5, xmax: 5, ymin: -4, ymax: 4 };

/** Point au hasard dans les bornes, hors de l'origine ; `negatif` : au moins une coordonnée négative. */
function point(b: Bornes, negatif = false): [number, number] {
  for (;;) {
    const x = entier(b.xmin, b.xmax), y = entier(b.ymin, b.ymax);
    if ((x || y) && (!negatif || x < 0 || y < 0)) return [x, y];
  }
}

const decouverte = familles(
  () => placerCoord(POSITIF, entier(1, 6), entier(1, 5)),
  () => lireCoord(POSITIF, entier(1, 6), entier(1, 5)),
);

function vert(): Question {
  const [x, y] = point(POSITIF);
  return pile() ? placerCoord(POSITIF, x, y) : lireCoord(POSITIF, x, y);
}

function orange(): Question {
  const [x, y] = point(RELATIF, true);
  return pile() ? placerCoord(RELATIF, x, y) : lireCoord(RELATIF, x, y);
}

function rouge(): Question {
  // Points sur les axes, ou plusieurs points dessinés.
  const [x, y] = pile() ? (pile() ? [0, parmi([-4, -3, -2, 2, 3])] : [parmi([-5, -3, -2, 3, 4]), 0]) : point(RELATIF, true);
  if (pile()) return placerCoord(RELATIF, x, y);
  const autres: PointNomme[] = [];
  for (const nom of ['C', 'D']) {
    const [a, c] = point(RELATIF);
    if (![[x, y], ...autres.map((p) => [p.x, p.y])].some(([u, v]) => u === a && v === c) && !(a === y && c === x)) autres.push({ nom, x: a, y: c });
  }
  return lireCoord(RELATIF, x, y, autres);
}

export const coordonnees = paliers({ decouverte, vert, orange, rouge });
