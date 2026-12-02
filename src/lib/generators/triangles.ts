/** Triangles : somme des angles (180°), inégalité triangulaire. */
import type { Piege, Question } from '../types';
import { paliers, familles } from '../paliers';
import { nb, arrondi } from '../format';
import { decimal, entier, parmi, pile, questionChoix, questionNombre } from '../outils';
import { piege } from '../pieges';
import { figureAnglesTriangle } from '../figures-geo';

const deg = (v: number) => `${nb(v)}°`;
const regle = 'La somme des trois angles d’un triangle est toujours égale à 180°.';
const piege360 = (v: number, somme: string): Piege => piege('somme-angles-360', v, `Tu as utilisé 360° : la somme des angles d’un triangle vaut 180° (360°, c’est pour un quadrilatère). Ici : 180 − ${somme}.`);

/** Troisième angle d'un triangle dont on connaît deux angles. */
export function troisiemeAngle(a: number, b: number): Question {
  const c = arrondi(180 - a - b);
  return questionNombre('Dans le triangle ABC, combien mesure l’angle en C, en degrés ?', undefined, c, [regle, `180 − ${nb(a)} − ${nb(b)} = ${nb(c)} : l’angle en C mesure ${deg(c)}.`], {
    figure: figureAnglesTriangle(deg(a), deg(b), '?'),
    notion: 'somme-angles',
    indices: [regle, `Ajoute les deux angles connus, puis enlève le résultat de 180.`],
    pieges: [piege360(arrondi(360 - a - b), `(${nb(a)} + ${nb(b)})`)],
  });
}

/** Triangle isocèle en C : on donne l'angle au sommet C (cherche un angle de la base) ou un angle de la base (cherche C). */
export function isocele(angle: number, sommetDonne: boolean): Question {
  const r = sommetDonne ? arrondi((180 - angle) / 2) : arrondi(180 - 2 * angle);
  const codage = ', isocèle en C (CA = CB)';
  return questionNombre(sommetDonne ? `ABC est isocèle en C. Combien mesure l’angle en A, en degrés ?` : `ABC est isocèle en C. Combien mesure l’angle en C, en degrés ?`, undefined, r, [`Dans un triangle isocèle, les deux angles de la base sont égaux (ici, en A et en B). ${regle}`, sommetDonne ? `(180 − ${nb(angle)}) ÷ 2 = ${nb(180 - angle)} ÷ 2 = ${nb(r)} : l’angle en A mesure ${deg(r)}.` : `180 − 2 × ${nb(angle)} = 180 − ${nb(2 * angle)} = ${nb(r)} : l’angle en C mesure ${deg(r)}.`], {
    figure: sommetDonne ? figureAnglesTriangle('?', '', deg(angle), codage) : figureAnglesTriangle(deg(angle), '', '?', codage),
    notion: 'somme-angles',
    indices: ['Dans un triangle isocèle, les deux angles à la base sont égaux.', regle],
    pieges: [sommetDonne ? piege360(arrondi((360 - angle) / 2), nb(angle)) : piege360(arrondi(360 - 2 * angle), `2 × ${nb(angle)}`)],
  });
}

/** Triangle rectangle en C : l'angle en A est connu, on cherche l'angle en B. */
export function rectangle(a: number): Question {
  const b = 90 - a;
  return questionNombre('ABC est rectangle en C. Combien mesure l’angle en B, en degrés ?', undefined, b, [`L’angle droit mesure 90°. ${regle}`, `180 − 90 − ${nb(a)} = ${nb(b)} : l’angle en B mesure ${deg(b)}.`], {
    figure: figureAnglesTriangle(deg(a), '?', '90°', ', rectangle en C'),
    notion: 'somme-angles',
    indices: ['Un angle droit mesure 90°.', regle],
    pieges: [piege360(arrondi(270 - a), `90 − ${nb(a)}`)],
  });
}

/** Trois longueurs : peut-on construire un triangle ? Le cas d'égalité (triangle aplati) n'est jamais proposé. */
export function existe(cotes: [number, number, number]): Question {
  const [a, b, c] = [...cotes].sort((x, y) => x - y);
  const oui = c < a + b;
  const t = cotes.map((x) => `${nb(x)}\u00a0cm`);
  return questionChoix(`Peut-on construire un triangle dont les côtés mesurent ${t[0]}, ${t[1]} et ${t[2]} ?`, undefined, ['Oui', 'Non'], oui ? 'Oui' : 'Non', [`Inégalité triangulaire : le plus grand côté doit être plus court que la somme des deux autres.`, `Le plus grand côté mesure ${nb(c)}\u00a0cm et ${nb(a)} + ${nb(b)} = ${nb(arrondi(a + b))} : ${oui ? `${nb(c)} < ${nb(arrondi(a + b))}, le triangle existe` : `${nb(c)} > ${nb(arrondi(a + b))}, les deux petits côtés sont trop courts pour se rejoindre : le triangle n’existe pas`}.`], {
    notion: 'inegalite-triangulaire',
    indices: ['Repère le plus grand des trois côtés.', 'Compare-le à la somme des deux autres.'],
    pieges: oui ? [] : [piege('plus-grand-cote', 'Oui', `Il faut comparer le plus grand côté, ${nb(c)}\u00a0cm, à la somme des deux autres : ${nb(a)} + ${nb(b)} = ${nb(arrondi(a + b))}, c’est trop court.`)],
  });
}

/** Plus grande longueur entière possible du troisième côté. */
export function troisiemeCote(a: number, b: number): Question {
  const r = a + b - 1;
  return questionNombre(`Un triangle a deux côtés de ${nb(a)}\u00a0cm et ${nb(b)}\u00a0cm. Le troisième côté mesure un nombre entier de centimètres. Quelle est sa plus grande longueur possible ?`, undefined, r, [`Inégalité triangulaire : chaque côté est plus court que la somme des deux autres. Donc le troisième côté est plus court que ${nb(a)} + ${nb(b)} = ${nb(a + b)}\u00a0cm.`, `Avec ${nb(a + b)}\u00a0cm, le triangle serait aplati (les trois sommets alignés) : la plus grande longueur entière est ${nb(r)}\u00a0cm.`], {
    notion: 'inegalite-triangulaire',
    indices: ['Le troisième côté doit être plus court que la somme des deux autres.', `Avec exactement ${nb(a)} + ${nb(b)}\u00a0cm, les trois sommets seraient alignés.`],
  });
}

/** Trois longueurs entières (ou décimales) : triangle possible ou non, jamais aplati. */
function cotes(oui: boolean, max: number, dec = false): [number, number, number] {
  for (;;) {
    const a = dec ? decimal(1, max) : entier(1, max), b = dec ? decimal(1, max) : entier(1, max);
    const c = oui ? arrondi(Math.max(a, b) + (dec ? decimal(0, Math.min(a, b)) : entier(0, Math.min(a, b) - 1))) : arrondi(a + b + (dec ? decimal(0, 3) : entier(1, 4)));
    if (c <= 0 || Math.abs(c - (a + b)) < 1e-9 || Math.abs(a - (b + c)) < 1e-9 || Math.abs(b - (a + c)) < 1e-9) continue;
    const t: [number, number, number] = [a, b, c];
    return pile() ? t : [c, a, b];
  }
}

const decouverte = familles(
  () => troisiemeAngle(10 * entier(2, 8), 10 * entier(1, 8)),
  () => existe(cotes(pile(), 9)),
);

function vert(): Question {
  return pile() ? troisiemeAngle(entier(20, 100), entier(20, 59)) : existe(cotes(pile(), 12));
}

function orange(): Question {
  return parmi([() => (pile() ? isocele(2 * entier(10, 60), true) : isocele(entier(20, 80), false)), () => rectangle(entier(15, 75)), () => existe(cotes(pile(), 15))])();
}

function rouge(): Question {
  return parmi([
    () => troisiemeAngle(decimal(20, 90), entier(20, 60)),
    () => isocele(entier(20, 80), false),
    () => existe(cotes(pile(), 12, true)),
    () => troisiemeCote(entier(3, 15), entier(3, 15)),
  ])();
}

export const triangles = paliers({ decouverte, vert, orange, rouge });
