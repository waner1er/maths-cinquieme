/** Fonctions (première approche) : formules « en fonction de », tableaux de valeurs. */
import type { Piege, Question } from '../types';
import { paliers, familles } from '../paliers';
import { nb, arrondi } from '../format';
import { entier, parmi, pile, melanger, questionNombre, questionChoix } from '../outils';
import { piege } from '../pieges';
import { tableau } from '../figures';

/** Formule y = a·x + b (b peut être nul), ou y = x² (carre). */
export interface Formule {
  a: number;
  b: number;
  carre?: boolean;
}

const f = (F: Formule, x: number) => arrondi(F.carre ? x * x : F.a * x + F.b);

/** « 3n + 5 », « 4n », « n² », « 2n − 1 ». */
export function ecrire(F: Formule, v = 'x'): string {
  if (F.carre) return `${v}²`;
  const ax = `${F.a === 1 ? '' : nb(F.a)}${v}`;
  return F.b === 0 ? ax : `${ax} ${F.b > 0 ? '+' : '−'} ${nb(Math.abs(F.b))}`;
}

/** Situations : grandeur calculée, lettre et texte de la formule. */
function contexte(F: Formule): { texte: string; G: string; v: string } {
  if (F.carre) return { texte: 'L’aire A (en cm²) d’un carré de côté c (en cm) est donnée par la formule', G: 'A', v: 'c' };
  if (F.b === 0) return { texte: `Une place de cinéma coûte ${nb(F.a)} €. Le prix P (en €) à payer pour n places est donné en fonction de n par la formule`, G: 'P', v: 'n' };
  if (F.b > 0) return { texte: `Un club demande ${nb(F.b)} € d’inscription, puis ${nb(F.a)} € par séance. Le prix P (en €) pour n séances est donné en fonction de n par la formule`, G: 'P', v: 'n' };
  return { texte: 'Le nombre y est donné en fonction du nombre x par la formule', G: 'y', v: 'x' };
}

/** Calculer la valeur de la formule pour une valeur donnée. */
export function calculerFormule(F: Formule, x: number): Question {
  const c = contexte(F);
  const y = f(F, x);
  const remplace = F.carre ? `${nb(x)}²` : `${nb(F.a)} × ${nb(x)}${F.b ? ` ${F.b > 0 ? '+' : '−'} ${nb(Math.abs(F.b))}` : ''}`;
  const pieges: Piege[] = [];
  if (F.carre) pieges.push(piege('carre-double', 2 * x, `Tu as calculé 2 × ${nb(x)} : ${nb(x)}², c’est ${nb(x)} × ${nb(x)}.`));
  else {
    if (Number.isInteger(x) && x < 10 && Number.isInteger(F.a)) pieges.push(piege('juxtaposition', arrondi(F.a * 10 + x + F.b), `Tu as écrit ${nb(F.a)}${nb(x)} : ${ecrire({ ...F, b: 0 }, c.v)} veut dire ${nb(F.a)} × ${c.v}.`));
    if (F.b) pieges.push(piege('ordre-etapes', arrondi(F.a * (x + F.b)), `Tu as ajouté avant de multiplier : la multiplication est prioritaire, on calcule d’abord ${nb(F.a)} × ${nb(x)}.`));
  }
  return questionNombre(`${c.texte} ${c.G} = ${ecrire(F, c.v)}. Calcule ${c.G} pour ${c.v} = ${nb(x)}.`, undefined, y, [`On remplace ${c.v} par ${nb(x)} : ${c.G} = ${remplace}.`, `${c.G} = ${nb(y)}.`], {
    notion: 'fonction-calculer',
    indices: [`Remplace la lettre ${c.v} par ${nb(x)} dans la formule.`, F.carre ? `${nb(x)}², c’est ${nb(x)} × ${nb(x)}.` : 'Attention aux priorités : la multiplication d’abord.'],
    pieges,
  });
}

/** Tableau de valeurs de y = formule avec une case « ? » (ligne 2 : on calcule ; ligne 1 : on remonte). */
export function completerTableau(F: Formule, xs: number[], j: number, ligne: 1 | 2): Question {
  const ys = xs.map((x) => f(F, x));
  const v = ligne === 2 ? ys[j] : xs[j];
  const figure = tableau([
    { entete: 'x', valeurs: xs.map((x, i) => (ligne === 1 && i === j ? '?' : x)) },
    { entete: `y = ${ecrire(F)}`, valeurs: ys.map((y, i) => (ligne === 2 && i === j ? '?' : y)) },
  ]);
  const correction =
    ligne === 2
      ? [`On remplace x par ${nb(xs[j])} : y = ${F.carre ? `${nb(xs[j])}²` : `${nb(F.a)} × ${nb(xs[j])}${F.b ? ` ${F.b > 0 ? '+' : '−'} ${nb(Math.abs(F.b))}` : ''}`}.`, `y = ${nb(v)}.`]
      : [`On cherche x tel que ${ecrire(F)} = ${nb(ys[j])}.`, F.b ? `${nb(F.a)}x = ${nb(ys[j])} ${F.b > 0 ? '−' : '+'} ${nb(Math.abs(F.b))} = ${nb(ys[j] - F.b)}, donc x = ${nb(ys[j] - F.b)} ÷ ${nb(F.a)} = ${nb(v)}.` : `x = ${nb(ys[j])} ÷ ${nb(F.a)} = ${nb(v)}.`];
  const pieges: Piege[] = [];
  if (ligne === 2 && F.b && !F.carre) pieges.push(piege('ordre-etapes', arrondi(F.a * (xs[j] + F.b)), 'Tu as ajouté avant de multiplier : la multiplication est prioritaire.'));
  if (ligne === 1) pieges.push(piege('image-antecedent', f(F, ys[j]), `Tu as remplacé x par ${nb(ys[j])} : ici, ${nb(ys[j])} est la valeur de y, on cherche la valeur de x qui la donne.`));
  return questionNombre(`Ce tableau donne des valeurs de y en fonction de x. Quel nombre remplace le « ? » ?`, undefined, v, correction, {
    figure,
    notion: 'fonction-calculer',
    indices: ligne === 2 ? ['Chaque nombre de la 2e ligne se calcule avec la formule, à partir du nombre du dessus.', `Remplace x par ${nb(xs[j])}.`] : ['Cette fois, on connaît y : on cherche le x qui le donne.', 'Essaie des valeurs de x, ou fais les opérations inverses.'],
    pieges,
  });
}

/** Trouver la formule d'un tableau parmi des propositions. */
export function retrouverFormule(F: Formule, xs: number[]): Question {
  const ys = xs.map((x) => f(F, x));
  const vrai = `y = ${ecrire(F)}`;
  // formules fausses : chacune ne doit pas convenir à tout le tableau
  const y0 = ys[0], x0 = xs[0];
  const candidats: { F: Formule; piege?: [string, string] }[] = [];
  if (Number.isInteger(y0 / x0)) candidats.push({ F: { a: y0 / x0, b: 0 }, piege: ['une-seule-colonne', `Cette formule marche pour x = ${nb(x0)}, mais pas pour les autres colonnes : il faut vérifier chaque colonne.`] });
  if (y0 - x0 !== 0) candidats.push({ F: { a: 1, b: y0 - x0 }, piege: ['une-seule-colonne', `Cette formule marche pour x = ${nb(x0)}, mais pas pour les autres colonnes : il faut vérifier chaque colonne.`] });
  if (F.b) candidats.push({ F: { a: F.a, b: 0 }, piege: ['constante-oubliee', `Il manque le nombre ajouté : avec y = ${ecrire({ a: F.a, b: 0 })}, on obtiendrait ${nb(F.a * x0)} pour x = ${nb(x0)}, pas ${nb(y0)}.`] });
  candidats.push({ F: { a: F.a + 1, b: F.b - x0 } }, { F: { a: F.b || F.a + 2, b: F.a } }, { F: { a: F.a, b: F.b + 1 } }, { F: { a: F.a + 1, b: F.b } });
  const faux: { texte: string; piege?: [string, string] }[] = [];
  for (const c of candidats) {
    const t = `y = ${ecrire(c.F)}`;
    if (c.F.a <= 0 || t === vrai || faux.some((x) => x.texte === t) || xs.every((x, i) => f(c.F, x) === ys[i])) continue;
    faux.push({ texte: t, piege: c.piege });
  }
  const retenus = faux.slice(0, 3);
  const choix = melanger([vrai, ...retenus.map((x) => x.texte)]);
  return questionChoix('Quelle formule donne y en fonction de x dans ce tableau ?', undefined, choix, vrai, [`On vérifie chaque colonne avec ${vrai} : ${xs.map((x, i) => `pour x = ${nb(x)}, ${ecrire(F).replace('x', ` × ${nb(x)}`).replace(/^ × /, '')} = ${nb(ys[i])}`).join(' ; ')}.`, 'La formule convient pour toutes les colonnes ; les autres se trompent dans au moins une colonne.'], {
    figure: tableau([
      { entete: 'x', valeurs: xs },
      { entete: 'y', valeurs: ys },
    ]),
    notion: 'fonction-formule',
    indices: ['Teste chaque formule sur toutes les colonnes, pas seulement la première.', 'Regarde de combien y augmente quand x augmente de 1 : c’est le nombre qui multiplie x.'],
    pieges: retenus.filter((x) => x.piege).map((x) => piege(x.piege![0], x.texte, x.piege![1])),
  });
}

const suite = (debut: number, n: number) => Array.from({ length: n }, (_, i) => debut + i);

const decouverte = familles(
  () => calculerFormule({ a: entier(2, 9), b: 0 }, entier(2, 10)),
  () => completerTableau({ a: entier(2, 5), b: 0 }, suite(1, 4), entier(0, 3), 2),
  () => retrouverFormule({ a: entier(2, 5), b: 0 }, suite(1, 4)),
);

function vert(): Question {
  switch (entier(1, 3)) {
    case 1:
      return calculerFormule(pile() ? { a: entier(2, 12), b: 0 } : { a: entier(2, 9), b: entier(5, 30) }, entier(2, 12));
    case 2:
      return completerTableau({ a: entier(2, 9), b: pile() ? 0 : entier(1, 9) }, suite(entier(0, 2), 5), entier(0, 4), 2);
    default:
      return retrouverFormule({ a: entier(2, 6), b: pile() ? 0 : entier(1, 5) }, suite(1, 4));
  }
}

function orange(): Question {
  switch (entier(1, 3)) {
    case 1:
      return calculerFormule(pile() ? { a: 0, b: 0, carre: true } : { a: entier(2, 9), b: entier(5, 30) }, entier(3, 12));
    case 2:
      return completerTableau({ a: entier(2, 9), b: parmi([-3, -2, -1, 1, 2, 3, 5]) }, suite(entier(1, 3), 5), entier(0, 4), 2);
    default:
      return retrouverFormule({ a: entier(2, 9), b: parmi([-3, -2, -1, 1, 2, 3, 4]) }, suite(entier(1, 3), 4));
  }
}

function rouge(): Question {
  switch (entier(1, 3)) {
    case 1:
      return pile() ? calculerFormule({ a: 0, b: 0, carre: true }, parmi([1.5, 2.5, 0.5, 1.2, 13, 15, 20])) : calculerFormule({ a: parmi([1.5, 2.5, 3.5]), b: entier(2, 9) }, entier(3, 15));
    case 2:
      return completerTableau({ a: entier(2, 9), b: parmi([-4, -3, -1, 1, 2, 3, 5]) }, [1, 2, 4, 5, 7, 10].slice(0, 5), entier(0, 4), 1);
    default:
      return retrouverFormule({ a: entier(2, 12), b: parmi([-5, -3, -1, 2, 4, 7]) }, melanger([0, 1, 2, 3, 5, 10]).slice(0, 4).sort((a, b) => a - b));
  }
}

export const tableauxValeurs = paliers({ decouverte, vert, orange, rouge });
