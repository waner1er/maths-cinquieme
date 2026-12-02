/** Pensée informatique : boucle « répéter n fois » (nombre de tours, valeur après la boucle). */
import type { Piege, Question } from '../types';
import { paliers, familles } from '../paliers';
import { nb } from '../format';
import { entier, entierSauf, parmi, pile, questionNombre } from '../outils';
import { piege } from '../pieges';
import { ajouter, direTexte, executer, guil, journal, mettre, op, programmeHtml, repeter, type Instr, type Variante } from '../blocs';
import { valeurFinale } from './variables';

/** Nombre de fois où le lutin dit un mot, en exécutant le programme d'une certaine façon. */
export const compterDits = (prog: readonly Instr[], mot: string, v: Variante = {}) => executer(prog, v).dits.filter((d) => d === mot).length;

const MOTS = ['Hop', 'Bonjour', 'Miaou', 'Coucou', 'Youpi'];
const INDICES_TOURS = ['Repère les blocs qui sont dans la boucle : seuls eux sont répétés.', 'Une boucle dans une boucle : la boucle intérieure refait tous ses tours à chaque tour de la boucle extérieure.'];
const INDICES_VALEUR = ['Note la valeur de la variable au départ, puis après chaque tour de la boucle.', 'La boucle « répéter n fois » fait exactement n tours, ni plus ni moins.'];

// ---------- Nombre de tours ----------

/** « Combien de fois le lutin dit-il « mot » ? », avec la correction propre à la forme du programme. */
function combienDeFois(prog: Instr[], mot: string, correction: string[], pieges: Piege[]): Question {
  const n = compterDits(prog, mot);
  return questionNombre(`Combien de fois le lutin dit-il ${guil(mot)} ?`, undefined, n, [...correction, `Le lutin dit ${guil(mot)} ${n} fois.`], {
    figure: programmeHtml(prog),
    notion: 'boucle-tours',
    indices: INDICES_TOURS,
    pieges,
  });
}

const deTrop = (n: number) => piege('boucle-un-tour-de-trop', n, 'Tu as compté un tour de trop : « répéter n fois » fait exactement n tours.');

/** Une boucle, avec un bloc avant et parfois un bloc après (qui ne sont pas répétés). */
export function toursSimple(n: number, mot: string, apres: boolean): Question {
  const prog: Instr[] = [direTexte('Salut'), repeter(n, direTexte(mot)), ...(apres ? [direTexte('Fini')] : [])];
  return combienDeFois(prog, mot, [`Le bloc ${guil(`dire ${guil(mot)}`)} est dans la boucle, qui fait ${n} tours : il est exécuté ${n} fois.`, `Les blocs ${guil(`dire ${guil('Salut')}`)}${apres ? ` et ${guil(`dire ${guil('Fini')}`)}` : ''} sont hors de la boucle : ils ne sont pas répétés.`], [deTrop(n + 1), piege('boucle-une-seule-fois', 1, 'Tu as compté le bloc une seule fois : tout ce qui est dans la boucle est exécuté à chaque tour.')]);
}

/** Deux blocs dans la même boucle, ou deux boucles à la suite. */
export function toursDouble(a: number, b: number, mot: string, suite: boolean): Question {
  if (!suite) {
    const prog: Instr[] = [repeter(a, direTexte(mot), direTexte(mot))];
    return combienDeFois(prog, mot, [`À chaque tour, le lutin dit ${guil(mot)} 2 fois, et la boucle fait ${a} tours.`, `En tout, ${a} × 2 = ${2 * a}.`], [deTrop(2 * (a + 1)), piege('boucle-une-seule-fois', a, `Tu as compté un seul ${guil(mot)} par tour : il y a deux blocs ${guil(`dire ${guil(mot)}`)} dans la boucle.`)]);
  }
  const prog: Instr[] = [repeter(a, direTexte(mot)), repeter(b, direTexte(mot))];
  return combienDeFois(prog, mot, [`La première boucle fait ${a} tours, la seconde ${b} tours, l’une après l’autre.`, `En tout, ${a} + ${b} = ${a + b}.`], [deTrop(a + b + 2)]);
}

/** Boucles imbriquées, avec parfois un bloc dans la boucle extérieure. */
export function toursImbriques(a: number, b: number, mot: string, exterieur: boolean): Question {
  const interieure = repeter(b, direTexte(mot));
  const prog: Instr[] = [repeter(a, ...(exterieur ? [direTexte(mot)] : []), interieure)];
  const n = a * (b + (exterieur ? 1 : 0));
  const correction = exterieur
    ? [`À chaque tour de la grande boucle, le lutin dit ${guil(mot)} 1 fois, puis ${b} fois dans la petite boucle, soit ${1 + b} fois.`, `La grande boucle fait ${a} tours : ${a} × ${1 + b} = ${n}.`]
    : [`À chaque tour de la grande boucle, la petite boucle fait ses ${b} tours.`, `La grande boucle fait ${a} tours : ${a} × ${b} = ${n}.`];
  return combienDeFois(prog, mot, correction, [piege('boucles-imbriquees-additionnees', a + b + (exterieur ? 1 : 0), `Tu as additionné les tours : la petite boucle refait ses ${b} tours à chacun des ${a} tours de la grande, il faut multiplier.`), ...(exterieur ? [piege('boucle-une-seule-fois', a * b, `Tu as oublié le bloc ${guil(`dire ${guil(mot)}`)} de la grande boucle : il est exécuté une fois à chaque tour.`)] : [])]);
}

// ---------- Valeur après la boucle ----------

/** « Que vaut s à la fin ? » ; correction : valeur de s après chaque tour. */
export function valeurApresBoucle(prog: Instr[], v: string): Question {
  const x = valeurFinale(prog, v)!;
  const pieges: Piege[] = [];
  const trop = valeurFinale(prog, v, { tours: (n) => n + 1 });
  if (trop !== null) pieges.push(piege('boucle-un-tour-de-trop', trop, 'Tu as fait un tour de trop : « répéter n fois » fait exactement n tours.'));
  const une = valeurFinale(prog, v, { tours: () => 1 });
  if (une !== null) pieges.push(piege('boucle-une-seule-fois', une, 'Tu as fait un seul tour : les blocs de la boucle sont exécutés à chaque tour.'));
  const fige = valeurFinale(prog, v, { figer: true });
  if (fige !== null) pieges.push(piege('variable-non-mise-a-jour', fige, 'Tu n’as pas mis les variables à jour : à chaque tour, on part des valeurs obtenues au tour précédent.'));
  return questionNombre(`Que vaut la variable ${v} à la fin du programme ?`, undefined, x, [...journal(prog), `À la fin, ${v} vaut ${nb(x)}.`], {
    figure: programmeHtml(prog),
    notion: 'boucle-valeur',
    indices: INDICES_VALEUR,
    pieges,
  });
}

export const ajoutsRepetes = (depart: number, n: number, k: number) => valeurApresBoucle([mettre('s', depart), repeter(n, ajouter(k, 's'))], 's');
export const doublements = (depart: number, n: number, k: number) => valeurApresBoucle([mettre('s', depart), repeter(n, mettre('s', op('s', '×', k)))], 's');
/** Compteur : s reçoit 1, 2, 3… */
export const compteur = (n: number, debut: number, pas: number, quoi: 's' | 'i') => valeurApresBoucle([mettre('s', 0), mettre('i', debut), repeter(n, ajouter('i', 's'), ajouter(pas, 'i'))], quoi);

const decouverte = familles(
  () => toursSimple(entier(2, 6), parmi(MOTS), false),
  () => ajoutsRepetes(0, entier(2, 5), entier(1, 10)),
);

function vert(): Question {
  if (pile()) return pile() ? toursSimple(entier(3, 10), parmi(MOTS), pile()) : toursDouble(entier(2, 6), entier(2, 6), parmi(MOTS), pile());
  return ajoutsRepetes(entier(0, 10), entier(3, 8), entier(2, 9));
}

function orange(): Question {
  if (pile()) return toursImbriques(entier(2, 5), entier(2, 6), parmi(MOTS), false);
  return parmi([
    () => doublements(entier(1, 3), entier(3, 5), 2),
    () => ajoutsRepetes(entier(20, 60), entier(3, 6), -entier(2, 9)),
    () => compteur(entier(3, 5), 1, 1, 's'),
  ])();
}

function rouge(): Question {
  if (pile()) return toursImbriques(entier(3, 6), entier(2, 8), parmi(MOTS), pile());
  return parmi([
    () => compteur(entier(4, 7), entier(1, 3), entier(1, 3), pile() ? 's' : 'i'),
    () => doublements(entierSauf(-3, 3, [0]), entier(3, 5), parmi([2, 3, -2])),
    () => valeurApresBoucle([mettre('s', entier(1, 9)), repeter(entier(3, 5), mettre('s', op(op('s', '×', 2), '−', entier(1, 5))))], 's'),
  ])();
}

export const boucles = paliers({ decouverte, vert, orange, rouge });
