/**
 * Automatismes : symétries sur quadrillage. On coche au clic les cases de
 * l'image d'une figure par une symétrie axiale (axe vertical ou horizontal) ou
 * centrale (centre O sur un nœud du quadrillage).
 */
import type { Piege, Question } from '../types';
import { paliers, familles } from '../paliers';
import { entier, parmi, pile } from '../outils';
import { piege } from '../pieges';
import { figureQuadrillage, type Quadrillage } from '../figures-geo';
import { canoniqueCases, texteCases, verifCases, type Noeud } from '../clic';

export type Axe = { sens: 'v' | 'h'; k: number };

const cle = ([i, j]: Noeud) => `${i}:${j}`;
const memes = (a: Noeud[], b: Noeud[]) => texteCases(a) === texteCases(b);

/** Image par la symétrie de centre O (nœud du quadrillage) : demi-tour. */
export const parCentre = (cases: Noeud[], [ox, oy]: Noeud): Noeud[] => cases.map(([i, j]) => [2 * ox - i - 1, 2 * oy - j - 1]);
/** Image par la symétrie d'axe vertical x = k ou horizontal y = k (trait du quadrillage). */
export const parAxe = (cases: Noeud[], a: Axe): Noeud[] => cases.map(([i, j]) => (a.sens === 'v' ? [2 * a.k - i - 1, j] : [i, 2 * a.k - j - 1]));
/** La figure déplacée telle quelle (sans la retourner) à l'emplacement de l'image. */
export function glisser(cases: Noeud[], image: Noeud[]): Noeud[] {
  const min = (t: Noeud[], k: 0 | 1) => Math.min(...t.map((c) => c[k]));
  const dx = min(image, 0) - min(cases, 0), dy = min(image, 1) - min(cases, 1);
  return cases.map(([i, j]) => [i + dx, j + dy]);
}

/** Forme de `n` cases voisines, au hasard, ramenée en (0 ; 0). */
export function forme(n: number): Noeud[] {
  const cases: Noeud[] = [[0, 0]];
  while (cases.length < n) {
    const [i, j] = parmi(cases), [dx, dy] = parmi([[1, 0], [-1, 0], [0, 1], [0, -1]]);
    const c: Noeud = [i + dx, j + dy];
    if (!cases.some((x) => cle(x) === cle(c))) cases.push(c);
  }
  const mi = Math.min(...cases.map((c) => c[0])), mj = Math.min(...cases.map((c) => c[1]));
  return cases.map(([i, j]) => [i - mi, j - mj]);
}

/** Une forme de `n` cases placée dans le quadrillage, son image comprise et sans chevauchement. */
function placer(n: number, colonnes: number, lignes: number, image: (c: Noeud[]) => Noeud[]): Noeud[] {
  for (;;) {
    const f = forme(n), dx = entier(0, colonnes - 1), dy = entier(0, lignes - 1);
    const cases = f.map(([i, j]): Noeud => [i + dx, j + dy]), im = image(cases);
    const dedans = (c: Noeud) => c[0] >= 0 && c[0] < colonnes && c[1] >= 0 && c[1] < lignes;
    if (!cases.every(dedans) || !im.every(dedans)) continue;
    if (im.some((c) => cases.some((x) => cle(x) === cle(c)))) continue;
    // Dès 3 cases : une figure qui ne se retrouve pas telle quelle (le glissement serait juste).
    if (n > 2 && memes(glisser(cases, im), im)) continue;
    return cases;
  }
}

/** Question « coche les cases de l'image » (axiale si `axe`, centrale sinon). */
export function questionImage(q: Quadrillage, image: Noeud[], notion: string, centrale: boolean): Question {
  const { svg, repere } = figureQuadrillage(q);
  const pieges: Piege[] = [piege('glissement', texteCases(glisser(q.cases, image)), centrale ? 'Tu as fait glisser la figure sans la tourner : la symétrie centrale est un demi-tour, la figure se retrouve tête en bas.' : 'Tu as fait glisser la figure sans la retourner : dans une symétrie axiale, la figure se retourne comme dans un miroir.')];
  if (centrale && q.centre) {
    const [ox, oy] = q.centre;
    pieges.push(piege('retournement', texteCases(parAxe(q.cases, { sens: 'v', k: ox })), 'Tu as retourné la figure comme dans un miroir : la symétrie centrale est un demi-tour autour du point O.'));
    pieges.push(piege('retournement', texteCases(parAxe(q.cases, { sens: 'h', k: oy })), 'Tu as retourné la figure comme dans un miroir : la symétrie centrale est un demi-tour autour du point O.'));
  }
  return {
    enonce: centrale ? 'Coche les cases de l’image de la figure grisée par la symétrie de centre O.' : 'Coche les cases de l’image de la figure grisée par la symétrie d’axe tracé en couleur.',
    figure: svg,
    reponseAttendue: texteCases(image),
    verifier: verifCases(image),
    canonique: canoniqueCases,
    correction: centrale
      ? ['La symétrie de centre O est un demi-tour autour de O : chaque case et son image sont de part et d’autre de O, à la même distance.', 'L’image (en vert sur la figure) est la figure tournée d’un demi-tour : elle a la même forme, tête en bas.']
      : ['Dans la symétrie axiale, la figure se retourne comme dans un miroir : chaque case et son image sont de part et d’autre de l’axe, à la même distance.', 'L’image (en vert sur la figure) a la même forme, retournée.'],
    variable: null,
    notion,
    indices: centrale ? ['Pour chaque case, compte les carreaux jusqu’à O, puis continue d’autant de l’autre côté de O.', 'L’image est la figure tournée d’un demi-tour : ce qui était en haut à gauche se retrouve en bas à droite.'] : ['Pour chaque case, compte les carreaux jusqu’à l’axe, puis autant de l’autre côté.', 'Les cases collées à l’axe ont leur image collée à l’axe, de l’autre côté.'],
    pieges,
    clic: { mode: 'cases', ...repere, solution: image, fixes: q.cases },
  };
}

/** Image d'une figure de `n` cases par une symétrie centrale, sur un quadrillage `colonnes` × `lignes`. */
export function imageCentrale(n: number, colonnes: number, lignes: number, notion: string): Question {
  const centre: Noeud = [entier(Math.floor(colonnes / 2) - 1, Math.ceil(colonnes / 2) + 1), entier(Math.floor(lignes / 2) - 1, Math.ceil(lignes / 2))];
  const cases = placer(n, colonnes, lignes, (c) => parCentre(c, centre));
  return questionImage({ colonnes, lignes, cases, centre }, parCentre(cases, centre), notion, true);
}

/** Image d'une figure de `n` cases par une symétrie d'axe vertical ou horizontal. */
export function imageAxiale(n: number, colonnes: number, lignes: number, sens: 'v' | 'h'): Question {
  const axe: Axe = { sens, k: sens === 'v' ? entier(Math.floor(colonnes / 2) - 1, Math.ceil(colonnes / 2) + 1) : entier(Math.floor(lignes / 2) - 1, Math.ceil(lignes / 2)) };
  const cases = placer(n, colonnes, lignes, (c) => parAxe(c, axe));
  return questionImage({ colonnes, lignes, cases, axe }, parAxe(cases, axe), 'symetrie-axiale-cases', false);
}

const C = 8, L = 6;
const NOTION = 'symetrie-centrale-cases';

const decouverte = familles(
  () => imageAxiale(entier(1, 2), C, L, 'v'),
  () => imageCentrale(entier(1, 2), C, L, NOTION),
);

function vert(): Question {
  return pile() ? imageAxiale(entier(2, 3), C, L, pile() ? 'v' : 'h') : imageCentrale(2, C, L, NOTION);
}

function orange(): Question {
  return pile() ? imageAxiale(entier(3, 4), C, L, pile() ? 'v' : 'h') : imageCentrale(3, C, L, NOTION);
}

function rouge(): Question {
  return pile() ? imageAxiale(4, C, L, 'h') : imageCentrale(entier(4, 5), C, L, NOTION);
}

export const autoSymetries = paliers({ decouverte, vert, orange, rouge });
