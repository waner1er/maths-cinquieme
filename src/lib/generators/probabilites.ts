/** Probabilités en situation d'équiprobabilité : dés, urnes, roues (calcul exact). */
import type { Piege, Question } from '../types';
import { paliers, familles } from '../paliers';
import { entier, parmi, pile, melanger } from '../outils';
import { piege } from '../pieges';
import { F, txt, questionExacte } from '../fractions';
import { figureUrne, figureRoue, COULEURS, type Couleur } from '../figures';

/** Un événement sur les nombres de 1 à n. `borne` : inégalité stricte (piège de la borne). */
export interface Evenement {
  texte: string;
  test: (x: number) => boolean;
  borne?: number;
}

const premier = (x: number) => x > 1 && [2, 3, 5, 7, 11, 13, 17, 19].includes(x);

/** Événements possibles avec un dé (ou des cartes) numéroté de 1 à n. */
export function evenements(n: number, difficile: boolean): Evenement[] {
  const k = entier(2, n - 2);
  const l: Evenement[] = [
    { texte: 'un nombre pair', test: (x) => x % 2 === 0 },
    { texte: 'un nombre impair', test: (x) => x % 2 === 1 },
    { texte: `un nombre strictement supérieur à ${k}`, test: (x) => x > k, borne: k },
    { texte: `un nombre inférieur ou égal à ${k}`, test: (x) => x <= k },
  ];
  if (difficile) {
    const d = parmi(n >= 12 ? [12, 18, 20] : [6, 8, 10].filter((v) => v <= n + 2));
    l.push({ texte: 'un multiple de 3', test: (x) => x % 3 === 0 }, { texte: 'un nombre premier', test: premier }, { texte: `un diviseur de ${d}`, test: (x) => d % x === 0 }, { texte: `un nombre strictement inférieur à ${k}`, test: (x) => x < k, borne: k });
  }
  return l;
}

/** Issues de 1 à n qui réalisent l'événement. */
export const issues = (n: number, e: Evenement) => Array.from({ length: n }, (_, i) => i + 1).filter(e.test);

/** Pièges communs : nombre d'issues favorables, issues défavorables au dénominateur. */
function piegesProba(k: number, n: number): Piege[] {
  const p = [piege('favorables-au-lieu-proba', k, `${k}, c’est le nombre d’issues favorables : la probabilité le divise par le nombre total d’issues (${n}).`)];
  if (k < n) p.push(piege('proba-defavorables', `${k}/${n - k}`, `Tu as divisé par le nombre d’issues défavorables (${n - k}) : on divise par le nombre total d’issues, ${n}.`));
  return p;
}

const etapeProba = (k: number, n: number) => {
  const f = F(k, n);
  return `Probabilité : ${k}/${n}${txt(f) !== `${k}/${n}` ? ` = ${txt(f)}` : ''}.`;
};

const INDICES_PROBA = ['Les issues ont toutes la même probabilité : compte les issues favorables et toutes les issues.', 'Probabilité = nombre d’issues favorables ÷ nombre total d’issues.'];

/** Dé équilibré à n faces ; `contraire` : probabilité de ne pas réaliser l'événement. */
export function probaDe(n: number, e: Evenement, contraire = false): Question {
  const fav = issues(n, e);
  const liste = contraire ? Array.from({ length: n }, (_, i) => i + 1).filter((x) => !e.test(x)) : fav;
  const k = liste.length;
  const pieges = piegesProba(k, n);
  if (e.borne !== undefined && !contraire) pieges.push(piege('bornes-incluses', `${k + 1}/${n}`, `Tu as compté le ${e.borne} : « strictement » veut dire qu’on ne le compte pas.`));
  return questionExacte(`On lance un dé équilibré à ${n} faces, numérotées de 1 à ${n}. Quelle est la probabilité ${contraire ? 'de ne pas obtenir' : 'd’obtenir'} ${e.texte} ?`, F(k, n), [
    `Le dé est équilibré : les ${n} issues (1 à ${n}) ont la même probabilité.`,
    `${contraire ? `Ne pas obtenir ${e.texte}` : 'Issues favorables'} : ${liste.join(', ')}, soit ${k} issue${k > 1 ? 's' : ''}. ${etapeProba(k, n)}`,
  ], { notion: 'probabilite-de', indices: INDICES_PROBA, pieges });
}

const feminin = (c: Couleur) => (c === 'bleu' ? 'bleue' : c === 'vert' ? 'verte' : c);
const liste = (cs: string[]) => (cs.length === 1 ? cs[0] : `${cs.slice(0, -1).join(', ')} ou ${cs[cs.length - 1]}`);

/** Effectifs par couleur → tirage (mélangé) des objets. */
const etaler = (n: Partial<Record<Couleur, number>>) => melanger(COULEURS.flatMap((c) => Array(n[c] ?? 0).fill(c) as Couleur[]));

/**
 * Urne : probabilité de tirer une boule de l'une des couleurs `voulues`
 * (`contraire` : de ne pas tirer la première couleur voulue).
 */
export function probaUrne(n: Partial<Record<Couleur, number>>, voulues: Couleur[], contraire = false): Question {
  const contenu = etaler(n);
  const N = contenu.length;
  const k = contraire ? N - (n[voulues[0]] ?? 0) : voulues.reduce((s, c) => s + (n[c] ?? 0), 0);
  const quoi = contraire ? `de ne pas tirer une boule ${feminin(voulues[0])}` : `de tirer une boule ${liste(voulues.map(feminin))}`;
  return questionExacte(`On tire une boule au hasard dans cette urne. Quelle est la probabilité ${quoi} ?`, F(k, N), [
    `Les ${N} boules ont la même chance d’être tirées.`,
    `${contraire ? `Boules qui ne sont pas ${feminin(voulues[0])}s` : 'Boules favorables'} : ${k} sur ${N}. ${etapeProba(k, N)}`,
  ], { figure: figureUrne(contenu), notion: 'probabilite-urne', indices: ['Compte les boules qui conviennent, puis toutes les boules.', 'Probabilité = nombre de boules qui conviennent ÷ nombre total de boules.'], pieges: piegesProba(k, N) });
}

/** Roue à secteurs égaux : probabilité de tomber sur l'une des couleurs voulues. */
export function probaRoue(n: Partial<Record<Couleur, number>>, voulues: Couleur[], contraire = false): Question {
  const secteurs = etaler(n);
  const N = secteurs.length;
  const k = contraire ? N - (n[voulues[0]] ?? 0) : voulues.reduce((s, c) => s + (n[c] ?? 0), 0);
  const quoi = contraire ? `ne soit pas sur un secteur ${voulues[0]}` : `s’arrête sur un secteur ${liste(voulues)}`;
  return questionExacte(`On fait tourner la roue. Quelle est la probabilité que la flèche ${quoi} ?`, F(k, N), [
    `Les ${N} secteurs ont la même taille : ils ont la même chance d’être obtenus.`,
    `Secteurs qui conviennent : ${k} sur ${N}. ${etapeProba(k, N)}`,
  ], { figure: figureRoue(secteurs), notion: 'probabilite-roue', indices: ['Compte les secteurs qui conviennent, puis tous les secteurs.', 'Probabilité = nombre de secteurs qui conviennent ÷ nombre total de secteurs.'], pieges: piegesProba(k, N) });
}

/** Répartition de `total` objets entre `k` couleurs (au moins un chacune). */
export function repartition(total: number, k: number): Partial<Record<Couleur, number>> {
  const cs = melanger(COULEURS).slice(0, k);
  const r: Partial<Record<Couleur, number>> = {};
  cs.forEach((c) => (r[c] = 1));
  for (let i = total - k; i > 0; i--) r[parmi(cs)]!++;
  return r;
}

const couleursDe = (r: Partial<Record<Couleur, number>>) => COULEURS.filter((c) => r[c]);

function urne(total: number, k: number, difficile = false): Question {
  const r = repartition(total, k);
  const cs = couleursDe(r);
  if (difficile && pile()) return probaUrne(r, [parmi(cs)], true);
  if (difficile) return probaUrne(r, melanger(cs).slice(0, 2));
  return probaUrne(r, [parmi(cs)]);
}

function roue(total: number, k: number, difficile = false): Question {
  const r = repartition(total, k);
  const cs = couleursDe(r);
  if (difficile && pile()) return probaRoue(r, [parmi(cs)], true);
  if (difficile) return probaRoue(r, melanger(cs).slice(0, 2));
  return probaRoue(r, [parmi(cs)]);
}

const decouverte = familles(
  () => probaDe(6, pile() ? leNombre(entier(1, 6)) : parmi(evenements(6, false).slice(0, 2))),
  () => urne(entier(4, 8), 2),
  () => roue(4, 2),
);

/** « le k » : un seul nombre (le test se fait sur k, connu à la création). */
const leNombre = (k: number): Evenement => ({ texte: `le ${k}`, test: (x) => x === k });

function vert(): Question {
  switch (entier(1, 3)) {
    case 1:
      return probaDe(6, pile() ? leNombre(entier(1, 6)) : parmi(evenements(6, false)));
    case 2:
      return urne(entier(5, 12), 2);
    default:
      return roue(parmi([4, 6]), 2);
  }
}

function orange(): Question {
  switch (entier(1, 3)) {
    case 1: {
      const n = parmi([8, 10, 12]);
      return probaDe(n, parmi(evenements(n, false)));
    }
    case 2:
      return urne(entier(8, 20), 3);
    default:
      return roue(8, 3);
  }
}

function rouge(): Question {
  switch (entier(1, 3)) {
    case 1: {
      const n = parmi([6, 8, 10, 12, 20]);
      return probaDe(n, parmi(evenements(n, true)), pile());
    }
    case 2:
      return urne(entier(10, 24), parmi([3, 4]), true);
    default:
      return roue(parmi([8, 10, 12]), parmi([3, 4]), true);
  }
}

export const probabilites = paliers({ decouverte, vert, orange, rouge });
