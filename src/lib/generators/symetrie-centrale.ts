/** Symétrie centrale : symétrique d'un point (clic), image d'une figure (cases), centre de symétrie (choix). */
import type { Piege, Question } from '../types';
import { paliers, familles } from '../paliers';
import { entier, parmi, pile, questionChoix } from '../outils';
import { piege } from '../pieges';
import { figureMotif, figureRepere } from '../figures-geo';
import { canoniqueCoord, texteCoord, texteCases, verifCoordonnees, type Noeud } from '../clic';
import type { Bornes } from './coordonnees';
import { forme, imageCentrale, parAxe, parCentre } from './auto-symetries';

/** Placer A′, symétrique de A par rapport au point I (repère gradué). */
export function symetriquePoint(b: Bornes, I: Noeud, A: Noeud): Question {
  const [x, y] = [2 * I[0] - A[0], 2 * I[1] - A[1]];
  const { svg, repere } = figureRepere(b, [{ nom: 'I', x: I[0], y: I[1] }, { nom: 'A', x: A[0], y: A[1] }]);
  const dx = I[0] - A[0], dy = I[1] - A[1];
  const pieges: Piege[] = [];
  for (const [u, v] of [[x, A[1]], [A[0], y]]) if ((u !== x || v !== y) && (u !== A[0] || v !== A[1])) pieges.push(piege('retournement', texteCoord(u, v), 'Tu as retourné le point comme dans un miroir : A, I et A′ doivent être alignés, avec I au milieu de [AA′].'));
  const pas = (d: number, h: boolean) => (d === 0 ? '' : `${Math.abs(d)} vers ${h ? (d > 0 ? 'la droite' : 'la gauche') : d > 0 ? 'le haut' : 'le bas'}`);
  const trajet = [pas(dx, true), pas(dy, false)].filter(Boolean).join(' et ') || 'nulle part';
  return {
    enonce: 'Place le point A′, symétrique de A par rapport au point I.',
    figure: svg,
    reponseAttendue: texteCoord(x, y),
    verifier: verifCoordonnees(x, y),
    canonique: canoniqueCoord,
    correction: ['A′ est le symétrique de A par rapport à I : I est le milieu du segment [AA′].', `Pour aller de A à I, on se déplace de ${trajet} ; on recommence à partir de I : A′${texteCoord(x, y)}.`],
    variable: null,
    notion: 'symetrique-point',
    indices: ['I doit être le milieu du segment [AA′].', 'Compte le déplacement de A jusqu’à I (horizontal, puis vertical), et refais le même à partir de I.'],
    pieges,
    clic: { mode: 'point', ...repere, solution: [[x, y]], nom: 'A′', texte: texteCoord, annonce: texteCoord },
  };
}

/** La figure a-t-elle un centre de symétrie (demi-tour autour du centre de son cadre) ? */
export function aUnCentre(cases: Noeud[]): boolean {
  const xs = cases.map((c) => c[0]), ys = cases.map((c) => c[1]);
  const sx = Math.min(...xs) + Math.max(...xs), sy = Math.min(...ys) + Math.max(...ys);
  return texteCases(cases.map(([i, j]) => [sx - i, sy - j])) === texteCases(cases);
}
const aUnAxe = (c: Noeud[]) => [parAxe(c, { sens: 'v', k: 0 }), parAxe(c, { sens: 'h', k: 0 })].some((im) => {
  const mi = Math.min(...im.map((x) => x[0])) - Math.min(...c.map((x) => x[0])), mj = Math.min(...im.map((x) => x[1])) - Math.min(...c.map((x) => x[1]));
  return texteCases(im.map(([i, j]) => [i - mi, j - mj])) === texteCases(c);
});

const normaliser = (c: Noeud[]): Noeud[] => {
  const mi = Math.min(...c.map((x) => x[0])), mj = Math.min(...c.map((x) => x[1]));
  const vus = new Set<string>();
  return c.map(([i, j]): Noeud => [i - mi, j - mj]).filter(([i, j]) => !vus.has(`${i}:${j}`) && vus.add(`${i}:${j}`));
};

/** Motif : avec un centre de symétrie, avec seulement un axe, ou ni l'un ni l'autre. */
export function motif(sorte: 'centre' | 'axe' | 'aucun', n: number): Noeud[] {
  for (;;) {
    const f = forme(n);
    const w = Math.max(...f.map((c) => c[0])) + 1, h = Math.max(...f.map((c) => c[1])) + 1;
    const c =
      sorte === 'centre' ? normaliser([...f, ...parCentre(f, [w, entier(1, h)])]) : sorte === 'axe' ? normaliser([...f, ...parAxe(f, { sens: pile() ? 'v' : 'h', k: pile() ? w : h })]) : normaliser(f);
    if (Math.max(...c.map((x) => x[0])) > 8 || Math.max(...c.map((x) => x[1])) > 6 || c.length < 3) continue;
    if (sorte === 'centre' ? aUnCentre(c) : !aUnCentre(c) && (sorte === 'aucun' || aUnAxe(c))) return c;
  }
}

export function centreSymetrie(cases: Noeud[]): Question {
  const oui = aUnCentre(cases), axe = aUnAxe(cases);
  const w = Math.max(...cases.map((c) => c[0])) + 3, h = Math.max(...cases.map((c) => c[1])) + 3;
  return questionChoix('Cette figure a-t-elle un centre de symétrie ?', undefined, ['Oui', 'Non'], oui ? 'Oui' : 'Non', ['Une figure a un centre de symétrie si, après un demi-tour autour de ce point, elle retombe exactement sur elle-même.', oui ? 'Après un demi-tour autour du centre du motif, chaque case vient sur une autre case de la figure : elle a un centre de symétrie.' : `Après un demi-tour, la figure ne retombe pas sur elle-même : elle n’a pas de centre de symétrie${axe ? ' (elle a seulement un axe de symétrie)' : ''}.`], {
    figure: figureMotif(w, h, cases.map(([i, j]) => [i + 1, j + 1])),
    notion: 'centre-symetrie',
    indices: ['Imagine la figure tournée d’un demi-tour (tête en bas) : est-elle la même ?', 'Le centre de symétrie, s’il existe, est au milieu de la figure.'],
    pieges: !oui && axe ? [piege('retournement', 'Oui', 'Cette figure a un axe de symétrie (comme dans un miroir), mais après un demi-tour, elle ne retombe pas sur elle-même : pas de centre de symétrie.')] : [],
  });
}

const PETIT: Bornes = { xmin: 0, xmax: 8, ymin: 0, ymax: 6 };
const RELATIF: Bornes = { xmin: -5, xmax: 5, ymin: -4, ymax: 4 };

/** I et A dans les bornes, A′ aussi, A ≠ I. `decalage` : écart maximal entre A et I. */
function pointEtCentre(b: Bornes, decalage: number, oblique: boolean): [Noeud, Noeud] {
  for (;;) {
    const I: Noeud = [entier(b.xmin + 1, b.xmax - 1), entier(b.ymin + 1, b.ymax - 1)];
    const dx = entier(-decalage, decalage), dy = oblique ? entier(-decalage, decalage) : 0;
    const A: Noeud = [I[0] + dx, I[1] + dy], B: Noeud = [I[0] - dx, I[1] - dy];
    if ((dx || dy) && [A, B].every(([x, y]) => x >= b.xmin && x <= b.xmax && y >= b.ymin && y <= b.ymax) && (!oblique || (dx && dy))) return [I, A];
  }
}

const decouverte = familles(
  () => symetriquePoint(PETIT, ...pointEtCentre(PETIT, 3, false)),
  () => imageCentrale(entier(1, 2), 8, 6, 'symetrique-figure'),
  () => centreSymetrie(motif(pile() ? 'centre' : 'aucun', 3)),
);

function vert(): Question {
  return parmi([() => symetriquePoint(PETIT, ...pointEtCentre(PETIT, 3, true)), () => imageCentrale(3, 10, 8, 'symetrique-figure'), () => centreSymetrie(motif(parmi(['centre', 'aucun'] as const), 3))])();
}

function orange(): Question {
  return parmi([() => symetriquePoint(RELATIF, ...pointEtCentre(RELATIF, 4, true)), () => imageCentrale(4, 10, 8, 'symetrique-figure'), () => centreSymetrie(motif(parmi(['centre', 'axe', 'aucun'] as const), 4))])();
}

function rouge(): Question {
  return parmi([() => symetriquePoint(RELATIF, ...pointEtCentre(RELATIF, 4, true)), () => imageCentrale(entier(5, 6), 10, 8, 'symetrique-figure'), () => centreSymetrie(motif(parmi(['centre', 'axe'] as const), entier(4, 5)))])();
}

export const symetrieCentrale = paliers({ decouverte, vert, orange, rouge });
