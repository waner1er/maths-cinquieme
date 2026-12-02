/** Automatismes : lire l'abscisse d'un point sur une droite graduée (figure SVG). */
import type { Piege, Question } from '../types';
import { paliers, familles } from '../paliers';
import { nb, nbp, arrondi, plus } from '../format';
import { entier, parmi, pile, verifNombre } from '../outils';
import { piege } from '../pieges';
import { F, fr, txt } from '../fractions';

/** Une droite graduée : `n` intervalles réguliers, deux graduations étiquetées, un point A. */
export interface Droite {
  /** Nombre d'intervalles entre la première et la dernière graduation. */
  n: number;
  /** Graduations étiquetées : rang (0 à n) et texte affiché. */
  etiquettes: { rang: number; texte: string }[];
  /** Rang de la graduation où se trouve le point A (aucun point : droite pour placer un point). */
  point?: number;
}

const L = 340, H = 74, G = 16, Y = 40;

/** Repère de la droite pour une réponse au clic : la graduation n° k est le nœud (k ; 0). */
export const repereDroite = (n: number) => ({ ox: G, oy: Y, u: (L - 2 * G - 10) / n, xmin: 0, xmax: n, ymin: 0, ymax: 0 });

/** Figure SVG de la droite graduée. L'abscisse de A n'y est jamais écrite. */
export function figureDroite(d: Droite): string {
  const x = (k: number) => G + ((L - 2 * G - 10) * k) / d.n;
  const traits = Array.from({ length: d.n + 1 }, (_, k) => {
    const long = d.etiquettes.some((e) => e.rang === k);
    return `<line x1="${x(k)}" y1="${Y - (long ? 9 : 6)}" x2="${x(k)}" y2="${Y + (long ? 9 : 6)}" class="graduation${long ? ' reperee' : ''}"/>`;
  }).join('');
  const textes = d.etiquettes.map((e) => `<text x="${x(e.rang)}" y="${Y + 27}" text-anchor="middle">${e.texte}</text>`).join('');
  const point = d.point === undefined ? '' : `<circle cx="${x(d.point)}" cy="${Y}" r="5.5" class="point"/><text x="${x(d.point)}" y="${Y - 15}" text-anchor="middle" class="nom-point">A</text>`;
  const fleche = `<line x1="${G - 8}" y1="${Y}" x2="${L - G}" y2="${Y}" class="axe"/><path d="M${L - G + 6} ${Y} l-10 -5 v10 z" class="fleche"/>`;
  const description = `Droite graduée de ${d.n} intervalles égaux. ${d.etiquettes.map((e) => `La graduation n° ${e.rang} porte le nombre ${e.texte}.`).join(' ')} ${d.point === undefined ? 'Aucun point n’est placé.' : `Le point A est sur la graduation n° ${d.point}.`}`;
  return `<svg class="droite" viewBox="0 0 ${L} ${H}" role="img" aria-label="${description}">${fleche}${traits}${textes}${point}</svg>`;
}

/**
 * Point A sur une droite dont les graduations valent `pas` à partir de `debut`.
 * Les étiquettes sont posées aux rangs 0 et `repere` (repere > 1 : il faut trouver le pas).
 */
export function lireDroite(debut: number, pas: number, n: number, repere: number, rangA: number): Question {
  const v = arrondi(debut + rangA * pas);
  const fin = arrondi(debut + repere * pas);
  const droite: Droite = { n, etiquettes: [{ rang: 0, texte: nb(debut) }, { rang: repere, texte: nb(fin) }], point: rangA };
  const correction = [
    repere === 1 ? `Une graduation vaut ${nb(fin)} − ${nbp(debut)} = ${nb(pas)}.` : `Entre ${nb(debut)} et ${nb(fin)}, il y a ${repere} intervalles : une graduation vaut ${nb(fin - debut)} ÷ ${repere} = ${nb(pas)}.`,
    `A est à ${rangA} graduation${rangA > 1 ? 's' : ''} de ${nb(debut)} : ${nb(debut)}${plus(rangA * pas)} = ${nb(v)}.`,
  ];
  const pieges: Piege[] = pas !== 1 ? [piege('pas-unite', arrondi(debut + rangA), `Tu as compté 1 par graduation : ici, une graduation vaut ${nb(pas)}.`)] : [];
  return {
    enonce: 'Quelle est l’abscisse du point A ?',
    figure: figureDroite(droite),
    reponseAttendue: nb(v),
    verifier: verifNombre(v),
    correction,
    variable: null,
    notion: 'droite-graduee-lire',
    indices: [repere === 1 ? `Trouve d’abord ce que vaut une graduation : regarde l’écart entre ${nb(debut)} et ${nb(fin)}.` : `Trouve d’abord ce que vaut une graduation : ${repere} intervalles séparent ${nb(debut)} et ${nb(fin)}.`, `Compte ensuite les graduations de ${nb(debut)} jusqu’au point A.`],
    pieges,
  };
}

/** Unité partagée en `d` parts : A est à `k` parts de 0. Réponse : une fraction (ou tout nombre égal). */
export function lireDroiteFraction(d: number, k: number): Question {
  const v = F(k, d);
  const droite: Droite = { n: 2 * d, etiquettes: [{ rang: 0, texte: '0' }, { rang: d, texte: '1' }], point: k };
  const correction = [`L’unité (de 0 à 1) est partagée en ${d} parts égales : une graduation vaut ${fr(1, d)}.`, `A est à ${k} graduation${k > 1 ? 's' : ''} de 0 : son abscisse est ${fr(k, d)}${txt(v) !== fr(k, d) ? ` = ${txt(v)}` : ''}.`];
  return {
    enonce: 'Quelle est l’abscisse du point A ? Tu peux répondre par une fraction.',
    figure: figureDroite(droite),
    reponseAttendue: txt(v),
    verifier: verifNombre(k / d),
    correction,
    variable: null,
    notion: 'droite-graduee-fraction',
    indices: [`Entre 0 et 1, combien y a-t-il de parts égales ?`, `Une graduation vaut 1 divisé par le nombre de parts. Compte ensuite les graduations de 0 jusqu’à A.`],
    pieges: [piege('pas-unite', k, `Tu as compté 1 par graduation : ici, l’unité est partagée en ${d} parts, une graduation vaut ${fr(1, d)}.`)],
  };
}

/** Rang du point A, différent des graduations étiquetées. */
function rangLibre(n: number, interdits: number[]): number {
  for (;;) {
    const k = entier(1, n);
    if (!interdits.includes(k)) return k;
  }
}

const decouverte = familles(
  () => lireDroite(0, 1, 10, 1, rangLibre(10, [0, 1])),
  () => lireDroite(10 * entier(1, 5), 1, 10, 1, rangLibre(10, [0, 1])),
);

function vert(): Question {
  const pas = parmi([1, 2, 5, 10]);
  const debut = pas * entier(0, 5);
  return lireDroite(debut, pas, 10, 1, rangLibre(10, [0, 1]));
}

function orange(): Question {
  const pas = parmi([0.1, 0.5, 2, 5, 10, 25]);
  const repere = parmi([2, 5, 10]);
  const debut = pas === 0.1 ? entier(0, 9) : pas === 0.5 ? entier(0, 5) : pas * entier(0, 4);
  return lireDroite(debut, pas, 10, repere, rangLibre(10, [0, repere]));
}

function rouge(): Question {
  if (pile()) {
    const d = parmi([3, 4, 5, 6]);
    return lireDroiteFraction(d, rangLibre(2 * d, [0, d]));
  }
  // Nombres relatifs : la droite commence avant 0.
  const pas = parmi([1, 2, 5, 0.5, 0.1]);
  const debut = arrondi(-pas * entier(3, 8));
  const repere = parmi([2, 5]);
  return lireDroite(debut, pas, 10, repere, rangLibre(10, [0, repere]));
}

export const autoDroites = paliers({ decouverte, vert, orange, rouge });
