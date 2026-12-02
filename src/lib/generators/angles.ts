/** Angles formés par deux droites et une sécante : alternes-internes, correspondants, parallélisme. */
import type { Question } from '../types';
import { paliers, familles } from '../paliers';
import { nb } from '../format';
import { entier, parmi, pile, questionChoix, questionNombre } from '../outils';
import { piege } from '../pieges';
import { figureAngles, type Coin } from '../figures-geo';

export const AI = 'Alternes-internes', CO = 'Correspondants', NI = 'Ni l’un ni l’autre';
const COINS: Coin[] = ['hd', 'hg', 'bg', 'bd'];
/** Côté de la sécante (g ou d) et position par rapport à la droite (h ou b). */
const cote = (c: Coin) => c[1], haut = (c: Coin) => c[0] === 'h';
/** Sur la figure, les angles « en haut à droite » et « en bas à gauche » sont aigus, les deux autres obtus. */
const aigu = (c: Coin) => c === 'hd' || c === 'bg';

/** Nature d'une paire d'angles : angle 1 sur (d) en haut, angle 2 sur (d′) en bas. */
export function nature(c1: Coin, c2: Coin): string {
  if (c1 === c2) return CO;
  // Entre les deux droites : sous (d) et au-dessus de (d′) ; de part et d'autre de la sécante.
  if (!haut(c1) && haut(c2) && cote(c1) !== cote(c2)) return AI;
  return NI;
}

/** Paire d'angles d'une nature donnée. */
export function paire(n: string): [Coin, Coin] {
  for (;;) {
    const c1 = parmi(COINS), c2 = parmi(COINS);
    if (nature(c1, c2) === n) return [c1, c2];
  }
}

const DEF_AI = 'Alternes-internes : entre les deux droites, et de part et d’autre de la sécante.';
const DEF_CO = 'Correspondants : du même côté de la sécante, et placés de la même façon par rapport à chaque droite (tous les deux au-dessus, ou tous les deux au-dessous).';

export function reconnaitre(c1: Coin, c2: Coin): Question {
  const n = nature(c1, c2);
  const pourquoi = n === AI ? 'Les angles 1 et 2 sont entre les deux droites, et de part et d’autre de la sécante : ils sont alternes-internes.' : n === CO ? 'Les angles 1 et 2 sont du même côté de la sécante et placés de la même façon par rapport à leur droite : ils sont correspondants.' : 'Les angles 1 et 2 ne sont ni tous les deux entre les droites de part et d’autre de la sécante, ni placés de la même façon du même côté : ils ne sont ni alternes-internes, ni correspondants.';
  return questionChoix('Les angles 1 et 2 sont-ils alternes-internes, correspondants, ou ni l’un ni l’autre ?', undefined, [AI, CO, NI], n, [`${DEF_AI} ${DEF_CO}`, pourquoi], {
    figure: figureAngles(c1, c2),
    notion: 'angles-reconnaitre',
    indices: ['Regarde d’abord si les deux angles sont du même côté de la sécante, ou de part et d’autre.', 'Alternes-internes : tous les deux entre les droites. Correspondants : à la même place sur chaque droite.'],
    pieges: n === AI ? [piege('alternes-correspondants', CO, 'Des angles correspondants sont du même côté de la sécante ; ici, ils sont de part et d’autre : ils sont alternes-internes.')] : n === CO ? [piege('alternes-correspondants', AI, 'Des angles alternes-internes sont de part et d’autre de la sécante ; ici, ils sont du même côté, à la même place : ils sont correspondants.')] : [],
  });
}

/** (d) et (d′) parallèles : l'angle 1 mesure `a` ; combien mesure l'angle 2 (alternes-internes ou correspondants) ? */
export function mesurer(a: number, n: string, coins: [Coin, Coin] = paire(n)): Question {
  const [c1, c2] = coins;
  const v1 = aigu(c1) ? a : 180 - a, v2 = aigu(c2) ? a : 180 - a;
  return questionNombre(`Les droites (d) et (d′) sont parallèles. L’angle 1 mesure ${nb(v1)}°. Combien mesure l’angle 2, en degrés ?`, undefined, v2, [`Les angles 1 et 2 sont ${n === AI ? 'alternes-internes' : 'correspondants'}.`, `Quand deux droites parallèles sont coupées par une sécante, deux angles ${n === AI ? 'alternes-internes' : 'correspondants'} ont la même mesure : l’angle 2 mesure ${nb(v2)}°.`], {
    figure: figureAngles(c1, c2, 0, [`${nb(v1)}°`, '?']),
    notion: 'angles-paralleles',
    indices: ['Les angles 1 et 2 sont-ils alternes-internes ou correspondants ?', 'Avec des droites parallèles, ces angles-là ont la même mesure.'],
    pieges: [piege('angle-supplementaire', 180 - v2, `Tu as calculé 180 − ${nb(v1)} : c’est l’angle voisin. Deux angles ${n === AI ? 'alternes-internes' : 'correspondants'} formés par des parallèles sont égaux.`)],
  });
}

/** Deux angles alternes-internes (ou correspondants) de mesures données : les droites sont-elles parallèles ? */
export function paralleles(aigu1: number, aigu2: number, n: string): Question {
  const [c1, c2] = paire(n);
  const a = aigu(c1) ? aigu1 : 180 - aigu1, b = aigu(c2) ? aigu2 : 180 - aigu2;
  const oui = a === b;
  return questionChoix(`L’angle 1 mesure ${nb(a)}° et l’angle 2 mesure ${nb(b)}°. Les droites (d) et (d′) sont-elles parallèles ?`, undefined, ['Oui', 'Non'], oui ? 'Oui' : 'Non', [`Les angles 1 et 2 sont ${n === AI ? 'alternes-internes' : 'correspondants'}. Si deux angles ${n === AI ? 'alternes-internes' : 'correspondants'} ont la même mesure, les droites sont parallèles ; sinon, elles ne le sont pas.`, oui ? `${nb(a)}° = ${nb(b)}° : les droites (d) et (d′) sont parallèles.` : `${nb(a)}° ≠ ${nb(b)}° : les droites (d) et (d′) ne sont pas parallèles (même si elles semblent l’être sur le dessin).`], {
    figure: figureAngles(c1, c2, oui ? 0 : aigu2 > aigu1 ? 3 : -3, [`${nb(a)}°`, `${nb(b)}°`]),
    notion: 'angles-paralleles',
    indices: ['Quelle est la position des angles 1 et 2 : alternes-internes ou correspondants ?', 'Les droites sont parallèles seulement si ces deux angles ont exactement la même mesure.'],
  });
}

/** Deux mesures d'angles aigus, égales ou presque, pour la question du parallélisme. */
function deuxMesures(oui: boolean): [number, number] {
  const a = entier(35, 80);
  return [a, oui ? a : a + parmi([-2, -1, 1, 2])];
}

const decouverte = familles(
  () => reconnaitre(...paire(pile() ? AI : CO)),
  // Découverte : deux angles aigus seulement (nombres jusqu'à 100).
  () => (pile() ? mesurer(10 * entier(3, 8), AI, ['bg', 'hd']) : mesurer(10 * entier(3, 8), CO, parmi([['hd', 'hd'], ['bg', 'bg']] as [Coin, Coin][]))),
);

function vert(): Question {
  return pile() ? reconnaitre(...paire(parmi([AI, CO]))) : mesurer(entier(30, 85), parmi([AI, CO]));
}

function orange(): Question {
  return parmi([() => reconnaitre(...paire(parmi([AI, CO, NI]))), () => mesurer(entier(30, 85), parmi([AI, CO]))])();
}

function rouge(): Question {
  return parmi([
    () => reconnaitre(...paire(parmi([AI, CO, NI]))),
    () => {
      const [a, b] = deuxMesures(pile());
      return paralleles(a, b, parmi([AI, CO]));
    },
    () => mesurer(entier(30, 85), parmi([AI, CO])),
  ])();
}

export const angles = paliers({ decouverte, vert, orange, rouge });
