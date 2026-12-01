import type { Question } from '../types';
import { paliers, familles } from '../paliers';
import { nb, nbp, arrondi, MOINS } from '../format';
import { entier, parmi, pile, decimal, questionNombre, questionChoix, melanger, verifNombre } from '../outils';
import { piege } from '../pieges';
import { piegeAddition, piegesProduit } from './equations';

/** Équation x + b = c (b peut être négatif : x − 5 = c) ou a·x = c. */
type Equation = { t: 'add'; b: number; c: number } | { t: 'mul'; a: number; c: number };

interface Probleme {
  texte: string;
  /** Ce que représente x, avec l'unité de la réponse. */
  inconnue: string;
  unite: string;
  eq: Equation;
}

const ecrire = (e: Equation): string =>
  e.t === 'add' ? `x ${e.b < 0 ? MOINS : '+'} ${nb(Math.abs(e.b))} = ${nb(e.c)}` : `${nb(e.a)}x = ${nb(e.c)}`;

const solution = (e: Equation): number => (e.t === 'add' ? arrondi(e.c - e.b) : arrondi(e.c / e.a));

function resolution(e: Equation): string[] {
  const x = solution(e);
  if (e.t === 'mul') return [`On divise les deux membres par ${nb(e.a)} : x = ${nb(e.c)} ÷ ${nb(e.a)} = ${nb(x)}.`];
  return e.b > 0
    ? [`On soustrait ${nb(e.b)} aux deux membres : x = ${nb(e.c)} − ${nb(e.b)} = ${nb(x)}.`]
    : [`On ajoute ${nb(-e.b)} aux deux membres : x = ${nb(e.c)} + ${nb(-e.b)} = ${nb(x)}.`];
}

// ---------- Énoncés ----------

export function billes(b: number, x: number): Probleme {
  return { texte: `Sami avait des billes. Il en gagne ${b} à la récréation et en a maintenant ${x + b}.`, inconnue: 'le nombre de billes au départ', unite: 'billes', eq: { t: 'add', b, c: x + b } };
}
export function age(b: number, x: number): Probleme {
  return { texte: `Dans ${b} ans, Inès aura ${x + b} ans.`, inconnue: 'l’âge d’Inès aujourd’hui', unite: 'ans', eq: { t: 'add', b, c: x + b } };
}
export function depense(b: number, x: number): Probleme {
  return { texte: `Noa avait de l’argent. Après avoir dépensé ${nb(b)} €, il lui reste ${nb(arrondi(x - b))} €.`, inconnue: 'la somme de départ, en euros', unite: '€', eq: { t: 'add', b: -b, c: arrondi(x - b) } };
}
export function temperature(b: number, x: number): Probleme {
  return { texte: `Ce matin, la température a baissé de ${b} °C. Il fait maintenant ${nb(x - b)} °C.`, inconnue: 'la température avant la baisse, en °C', unite: '°C', eq: { t: 'add', b: -b, c: x - b } };
}
export function cahiers(a: number, x: number): Probleme {
  return { texte: `${a} cahiers identiques coûtent ${nb(arrondi(a * x))} € au total.`, inconnue: 'le prix d’un cahier, en euros', unite: '€', eq: { t: 'mul', a, c: arrondi(a * x) } };
}
export function rectangleAire(a: number, x: number): Probleme {
  return { texte: `Un rectangle a une largeur de ${a} cm et une aire de ${nb(arrondi(a * x))} cm².`, inconnue: 'sa longueur, en cm', unite: 'cm', eq: { t: 'mul', a, c: arrondi(a * x) } };
}
export function carrePerimetre(x: number): Probleme {
  return { texte: `Le périmètre d’un carré est ${nb(arrondi(4 * x))} cm.`, inconnue: 'la longueur de son côté, en cm', unite: 'cm', eq: { t: 'mul', a: 4, c: arrondi(4 * x) } };
}
export function triangle(x: number): Probleme {
  return { texte: `Un triangle équilatéral a un périmètre de ${nb(arrondi(3 * x))} cm.`, inconnue: 'la longueur d’un côté, en cm', unite: 'cm', eq: { t: 'mul', a: 3, c: arrondi(3 * x) } };
}
export function partage(a: number, x: number): Probleme {
  return { texte: `On partage ${a * x} bonbons équitablement entre ${a} enfants.`, inconnue: 'le nombre de bonbons par enfant', unite: 'bonbons', eq: { t: 'mul', a, c: a * x } };
}

// ---------- Questions ----------

export function resoudre(p: Probleme): Question {
  const x = solution(p.eq);
  return questionNombre(`${p.texte} On note x ${p.inconnue}. Trouve x.`, undefined, x, [
    `On traduit l’énoncé par une équation : ${ecrire(p.eq)}.`,
    ...resolution(p.eq),
    `Réponse : ${nb(x)} ${p.unite}.`,
  ], {
    prefixe: 'x =',
    verifier: verifNombre(x, { prefixe: true }),
    notion: 'probleme-resoudre',
    pieges: p.eq.t === 'add' ? [piegeAddition(p.eq.b, p.eq.c)] : piegesProduit(p.eq.a, p.eq.c).filter((x) => x.id !== 'signe-resultat'),
    indices: ['Traduis l’énoncé par une équation en x, puis résous-la avec l’opération inverse.', `L’équation est ${ecrire(p.eq)}.`],
  });
}

/** Choisir l'équation qui traduit le problème. */
export function modeliser(p: Probleme): Question {
  const juste = ecrire(p.eq);
  const e = p.eq;
  const leurres: Equation[] =
    e.t === 'add'
      ? [{ t: 'add', b: -e.b, c: e.c }, { t: 'mul', a: Math.abs(e.b), c: e.c }, { t: 'add', b: e.c, c: e.b }]
      : [{ t: 'add', b: e.a, c: e.c }, { t: 'mul', a: e.c, c: e.a }];
  const choix = melanger([juste, ...leurres.map(ecrire).filter((s) => s !== juste)]);
  return questionChoix(`${p.texte} On note x ${p.inconnue}. Quelle équation traduit ce problème ?`, undefined, choix, juste, [
    e.t === 'add'
      ? e.b > 0
        ? `On part de x et on ajoute ${nb(e.b)} pour obtenir ${nb(e.c)} : x + ${nb(e.b)} = ${nb(e.c)}.`
        : `On part de x et on enlève ${nb(-e.b)} pour obtenir ${nb(e.c)} : x − ${nb(-e.b)} = ${nb(e.c)}.`
      : `${nb(e.a)} fois x donne ${nb(e.c)} : ${nb(e.a)}x = ${nb(e.c)}.`,
    `Pour vérifier, on remplace x par la solution ${nbp(solution(e))} : l’égalité est vraie.`,
  ], {
    notion: 'mise-en-equation',
    pieges: leurres[0] && ecrire(leurres[0]) !== juste ? [piege('sens-operation', ecrire(leurres[0]), e.t === 'add'
      ? `Tu as choisi ${ecrire(leurres[0])} : dans l’histoire, on ${e.b > 0 ? 'ajoute' : 'enlève'} ${nb(Math.abs(e.b))} à x, l’équation doit dire la même chose.`
      : `Tu as choisi ${ecrire(leurres[0])} : dans l’histoire, x est pris ${nb(e.a)} fois, c’est une multiplication.`)] : [],
    indices: [
      'Suis l’histoire dans l’ordre : pars de x, applique ce qui se passe, et écris que c’est égal au résultat donné.',
      e.t === 'add' ? (e.b > 0 ? 'Dans l’histoire, on ajoute quelque chose à x.' : 'Dans l’histoire, on enlève quelque chose à x.') : 'Dans l’histoire, x est pris plusieurs fois : c’est une multiplication.',
    ],
  });
}

/** Découverte : une seule opération, résultats sous 20. */
const decouverte = familles(
  () => resoudre(billes(entier(2, 6), entier(2, 9))),
  () => resoudre(age(entier(2, 5), entier(5, 10))),
  () => resoudre(partage(parmi([2, 3]), entier(2, 6))),
);

function vert(): Question {
  const x = entier(5, 30);
  return resoudre(
    parmi([
      () => billes(entier(3, 15), x),
      () => age(entier(2, 10), entier(5, 12)),
      () => cahiers(entier(2, 6), entier(2, 5)),
      () => partage(entier(2, 8), entier(2, 9)),
      () => triangle(entier(2, 15)),
    ])(),
  );
}

function orange(): Question {
  const p = parmi([
    () => billes(entier(3, 20), entier(5, 40)),
    () => age(entier(2, 15), entier(5, 14)),
    () => temperature(entier(3, 12), entier(-5, 8)),
    () => rectangleAire(entier(3, 9), entier(4, 15)),
    () => carrePerimetre(entier(3, 20)),
    () => depense(entier(5, 30), entier(35, 80)),
  ])();
  return pile() ? modeliser(p) : resoudre(p);
}

function rouge(): Question {
  const p = parmi([
    () => cahiers(entier(3, 8), parmi([1.5, 2.5, 0.8, 1.2, 3.5])),
    () => carrePerimetre(decimal(2, 12)),
    () => depense(decimal(3, 20), decimal(25, 60)),
    () => temperature(entier(5, 15), entier(-8, 3)),
    () => triangle(decimal(2, 10)),
    () => rectangleAire(parmi([4, 5, 8]), decimal(3, 12)),
  ])();
  return pile() ? modeliser(p) : resoudre(p);
}

export const problemes = paliers({ decouverte, vert, orange, rouge });
