/** Conversions de longueurs, d'aires, de volumes et de capacités. */
import type { Piege, Question } from '../types';
import { paliers, familles } from '../paliers';
import { nb, arrondi, milliers } from '../format';
import { decimal, entier, parmi, pile, questionNombre } from '../outils';
import { piege } from '../pieges';
import { CAPACITES, EXPOSANT, LONGUEURS, unite, type Sorte } from '../mesures';

const NOTION: Record<Sorte, string> = { longueur: 'conversion-longueur', aire: 'conversion-aire', volume: 'conversion-volume' };
const PAR_RANG: Record<Sorte, string> = { longueur: '10', aire: '100', volume: '1 000' };

/** Convertit v de l'unité de longueur n° i à l'unité n° j (rangs dans LONGUEURS), pour une sorte de grandeur. */
export function convertir(v: number, i: number, j: number, s: Sorte): Question {
  const e = EXPOSANT[s], ecart = j - i;
  const facteur = 10 ** (e * Math.abs(ecart));
  const r = arrondi(ecart > 0 ? v * facteur : v / facteur);
  const a = unite(LONGUEURS[i], s), b = unite(LONGUEURS[j], s);
  const pieges: Piege[] = [piege('virgule-sens', arrondi(ecart > 0 ? v / facteur : v * facteur), `${ecart > 0 ? 'On passe à une unité plus petite : le nombre doit être plus grand' : 'On passe à une unité plus grande : le nombre doit être plus petit'}.`)];
  if (e > 1) pieges.push(piege('conversion-facteur-10', arrondi(ecart > 0 ? v * 10 ** Math.abs(ecart) : v / 10 ** Math.abs(ecart)), `Pour les ${s === 'aire' ? 'aires' : 'volumes'}, on ne multiplie pas par 10 à chaque unité, mais par ${PAR_RANG[s]} : 1 ${unite('m', s)} = ${PAR_RANG[s]} ${unite('dm', s)}.`));
  const sens = ecart > 0 ? 'multiplie' : 'divise';
  return questionNombre('Convertis.', `${nb(v)} ${a} = ? ${b}`, r, [`Pour les ${s === 'longueur' ? 'longueurs' : s === 'aire' ? 'aires' : 'volumes'}, on passe d’une unité à la suivante en multipliant ou en divisant par ${PAR_RANG[s]}.`, `De ${a} à ${b}, il y a ${Math.abs(ecart)} rang${Math.abs(ecart) > 1 ? 's' : ''} : on ${sens} par ${milliers(facteur)}. ${milliers(v)} ${a} = ${milliers(r)} ${b}.`], {
    notion: NOTION[s],
    indices: [`Pour les ${s === 'longueur' ? 'longueurs' : s === 'aire' ? 'aires' : 'volumes'}, chaque rang d’unité compte pour ${PAR_RANG[s]}.`, `L’unité ${b} est plus ${ecart > 0 ? 'petite' : 'grande'} que ${a} : le nombre doit être plus ${ecart > 0 ? 'grand' : 'petit'}.`],
    pieges,
  });
}

/** Volume ↔ capacité : 1 dm³ = 1 L, 1 cm³ = 1 mL. `versCapacite` : de cm³ ou dm³ vers une capacité. */
export function capacite(v: number, volume: 'dm' | 'cm', cap: number, versCapacite: boolean): Question {
  const c = CAPACITES[cap];
  const enDm3 = volume === 'dm' ? 1 : 0.001;
  const k = arrondi(enDm3 / c.dm3); // 1 (volume) = k (capacité)
  const r = arrondi(versCapacite ? v * k : v / k);
  const [a, b] = versCapacite ? [`${volume}³`, c.u] : [c.u, `${volume}³`];
  const pieges: Piege[] = k === 1 ? [] : [piege('virgule-sens', arrondi(versCapacite ? v / k : v * k), `Le nombre doit être plus ${(versCapacite ? k > 1 : k < 1) ? 'grand' : 'petit'} : l’unité ${b} est plus ${(versCapacite ? k > 1 : k < 1) ? 'petite' : 'grande'} que ${a}.`)];
  return questionNombre('Convertis.', `${nb(v)} ${a} = ? ${b}`, r, [`1 dm³ = 1 L et 1 cm³ = 1 mL : donc 1 ${volume}³ = ${nb(k)} ${c.u}.`, `${milliers(v)} ${a} = ${milliers(r)} ${b}.`], {
    notion: 'conversion-volume',
    indices: ['1 dm³ = 1 L (un cube de 10 cm de côté contient un litre) et 1 cm³ = 1 mL.', 'Convertis d’abord dans l’unité qui correspond (dm³ en L, cm³ en mL), puis change d’unité de capacité.'],
    pieges,
  });
}

/** Deux rangs d'unités, à `ecart` rangs l'un de l'autre (dans un sens ou l'autre). */
function rangs(ecart: number, min = 0, max = 6): [number, number] {
  const i = entier(min, max - ecart);
  return pile() ? [i, i + ecart] : [i + ecart, i];
}

const decouverte = familles(
  () => {
    const [i, j] = rangs(1, 3, 6);
    return convertir(i < j ? entier(1, 9) : 10 * entier(1, 9), i, j, 'longueur');
  },
  () => {
    const i = entier(3, 5);
    return convertir(entier(1, 9), i, i + 1, 'aire');
  },
  () => capacite(entier(1, 9), 'dm', 0, true),
);

function vert(): Question {
  return parmi([
    () => convertir(entier(2, 90), ...rangs(entier(1, 3)), 'longueur'),
    () => convertir(entier(2, 30), ...rangs(1, 2, 6), 'aire'),
    () => convertir(entier(2, 30), ...rangs(1, 3, 6), 'volume'),
    () => capacite(entier(2, 20), parmi(['dm', 'cm'] as const), pile() ? 0 : 3, true),
  ])();
}

function orange(): Question {
  return parmi([
    () => convertir(decimal(1, 50), ...rangs(entier(1, 3)), 'longueur'),
    () => convertir(decimal(1, 20), ...rangs(entier(1, 2), 2, 6), 'aire'),
    () => convertir(decimal(1, 9), ...rangs(1, 3, 6), 'volume'),
    () => capacite(entier(2, 50), parmi(['dm', 'cm'] as const), entier(0, 3), pile()),
  ])();
}

function rouge(): Question {
  return parmi([
    () => convertir(arrondi(entier(1, 999) / 100), ...rangs(entier(2, 4)), 'longueur'),
    () => convertir(decimal(1, 9), ...rangs(entier(2, 3), 1, 6), 'aire'),
    () => convertir(arrondi(entier(10, 99) / 10), ...rangs(2, 3, 6), 'volume'),
    () => capacite(decimal(1, 9), parmi(['dm', 'cm'] as const), entier(0, 3), pile()),
  ])();
}

export const conversions = paliers({ decouverte, vert, orange, rouge });
