/** Automatismes : placer un événement sur l'échelle des probabilités (de 0 à 1). */
import type { Question } from '../types';
import { paliers, familles } from '../paliers';
import { nb } from '../format';
import { entier, parmi, pile, questionChoix } from '../outils';
import { piege } from '../pieges';
import { F, txt, questionExacte, type Rationnel } from '../fractions';
import * as Q from '../rationnel';
import { figureDroite } from './auto-droites';
import { pc } from './auto-pourcentages';

export const ECHELLE = ['Impossible', 'Peu probable', 'Une chance sur deux', 'Probable', 'Certain'];

/** Mot de l'échelle pour une probabilité p. */
export function motEchelle(p: Rationnel): string {
  const demi = Q.compare(p, F(1, 2));
  return Q.estNul(p) ? ECHELLE[0] : Q.egal(p, Q.UN) ? ECHELLE[4] : demi < 0 ? ECHELLE[1] : demi === 0 ? ECHELLE[2] : ECHELLE[3];
}

/** Placer un événement de probabilité p (décrit par `texte`) sur l'échelle. */
export function placer(texte: string, p: Rationnel, calcul: string): Question {
  const mot = motEchelle(p);
  const situe = Q.estNul(p) ? 'aucune issue ne le réalise' : Q.egal(p, Q.UN) ? 'toutes les issues le réalisent' : Q.compare(p, F(1, 2)) === 0 ? 'c’est exactement 1/2' : Q.compare(p, F(1, 2)) < 0 ? 'c’est moins que 1/2' : 'c’est plus que 1/2, mais moins que 1';
  const presque = Q.compare(p, F(4, 5)) >= 0 && !Q.egal(p, Q.UN);
  return questionChoix(`${texte} Où se place cet événement sur l’échelle des probabilités ?`, undefined, ECHELLE, mot, [`${calcul} : ${situe}.`, `L’événement est « ${mot.toLowerCase()} ».`], {
    notion: 'echelle-probabilites',
    indices: ['Une probabilité va de 0 (impossible) à 1 (certain) ; 1/2, c’est une chance sur deux.', 'Compare la probabilité à 1/2.'],
    pieges: presque ? [piege('probable-certain', 'Certain', 'Cet événement est très probable, mais pas certain : il peut ne pas se produire.')] : [],
  });
}

const feminin = (c: string) => (c === 'bleu' ? 'bleue' : c === 'vert' ? 'verte' : c);

/** Urne de r boules rouges et b boules bleues : tirer une boule de couleur c. */
export function placerUrne(r: number, b: number, c: 'rouge' | 'bleu' | 'vert'): Question {
  const k = c === 'rouge' ? r : c === 'bleu' ? b : 0;
  const s = (n: number) => (n > 1 ? 's' : '');
  return placer(`Une urne contient ${r} boule${s(r)} rouge${s(r)} et ${b} boule${s(b)} bleue${s(b)}. On tire une boule au hasard : « tirer une boule ${feminin(c)} ».`, F(k, r + b), `Probabilité : ${k}/${r + b}`);
}

/** Événement donné par sa probabilité (fraction, décimal ou pourcentage). */
export function placerValeur(p: Rationnel, ecriture: 'fraction' | 'decimal' | 'pourcentage'): Question {
  const v = Q.versNombre(p);
  const t = ecriture === 'fraction' ? txt(p) : ecriture === 'decimal' ? nb(v) : pc(Number((v * 100).toFixed(2)));
  return placer(`Un événement a une probabilité égale à ${t}.`, p, `${t}${ecriture === 'fraction' ? '' : ` = ${txt(p)}`}`);
}

const DE: [string, Rationnel, string][] = [
  ['On lance un dé à 6 faces : « obtenir 7 ».', F(0), 'Aucune face ne porte 7, la probabilité est 0'],
  ['On lance un dé à 6 faces : « obtenir un nombre entre 1 et 6 ».', F(1), 'Toutes les faces conviennent, la probabilité est 1'],
  ['On lance une pièce : « obtenir pile ».', F(1, 2), 'Pile ou face : probabilité 1/2'],
  ['On lance un dé à 6 faces : « obtenir un nombre pair ».', F(1, 2), '3 faces sur 6 : probabilité 3/6 = 1/2'],
  ['On lance un dé à 6 faces : « obtenir 6 ».', F(1, 6), 'Une face sur 6 : probabilité 1/6'],
  ['On lance un dé à 6 faces : « obtenir un nombre plus grand que 1 ».', F(5, 6), '5 faces sur 6 : probabilité 5/6'],
];

/** Lire sur l'échelle (droite graduée de 0 à 1) la probabilité indiquée par le point A. */
export function lireEchelle(n: number, k: number): Question {
  const p = F(k, n);
  return questionExacte('Sur cette échelle des probabilités, quelle probabilité le point A indique-t-il ?', p, [`De 0 à 1, il y a ${n} intervalles : une graduation vaut 1/${n}.`, `A est à ${k} graduation${k > 1 ? 's' : ''} de 0 : ${k}/${n}${txt(p) !== `${k}/${n}` ? ` = ${txt(p)}` : ''}.`], {
    figure: figureDroite({ n, etiquettes: [{ rang: 0, texte: '0' }, { rang: n, texte: '1' }], point: k }),
    notion: 'echelle-lire',
    indices: [`Entre 0 et 1, combien y a-t-il d’intervalles ?`, 'Une graduation vaut 1 divisé par le nombre d’intervalles. Compte ensuite les graduations de 0 jusqu’à A.'],
    pieges: [piege('pas-unite', k, `Tu as compté 1 par graduation : de 0 à 1, il y a ${n} intervalles, une graduation vaut 1/${n}.`)],
  });
}

/** Probabilité p = k/n de l'urne : k et n tirés au hasard (n ≤ max). */
function urneAuHasard(max: number): Question {
  const n = entier(4, max);
  const r = entier(1, n - 1);
  return placerUrne(r, n - r, parmi(['rouge', 'bleu', 'rouge', 'bleu', 'vert'] as const));
}

const decouverte = familles(
  () => {
    const [t, p, c] = parmi(DE);
    return placer(t, p, c);
  },
  () => {
    const n = parmi([2, 4, 5, 10]);
    return lireEchelle(n, entier(1, n - 1));
  },
);

function vert(): Question {
  if (pile()) {
    const [t, p, c] = parmi(DE);
    return placer(t, p, c);
  }
  const n = parmi([2, 4, 10]);
  return lireEchelle(n, entier(1, n - 1));
}

function orange(): Question {
  if (pile()) return urneAuHasard(12);
  const n = parmi([4, 5, 8, 10]);
  return lireEchelle(n, entier(1, n - 1));
}

function rouge(): Question {
  switch (entier(1, 3)) {
    case 1:
      return urneAuHasard(20);
    case 2: {
      const n = parmi([4, 5, 10, 20]);
      return placerValeur(F(entier(1, n - 1), n), parmi(['fraction', 'decimal', 'pourcentage'] as const));
    }
    default: {
      const n = parmi([3, 6, 8, 12]);
      return lireEchelle(n, entier(1, n - 1));
    }
  }
}

export const autoProbabilites = paliers({ decouverte, vert, orange, rouge });
