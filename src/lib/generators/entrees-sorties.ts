/** Pensée informatique : entrées (demander, réponse) et sorties (dire) d'un programme. */
import type { Piege, Question } from '../types';
import { paliers, familles } from '../paliers';
import { nb, nbp } from '../format';
import { entier, parmi, pile, questionNombre } from '../outils';
import { piege } from '../pieges';
import { REPONSE, ajouter, demander, dire, executer, journal, mettre, op, programmeHtml, guil, type Instr } from '../blocs';

/** Une étape de calcul sur n : ajouter, multiplier ou soustraire un nombre. */
export interface Etape {
  k: '+' | '×' | '−';
  n: number;
}

const bloc = (e: Etape): Instr => (e.k === '+' ? ajouter(e.n, 'n') : mettre('n', op('n', e.k, e.n)));
const appliquer = (e: Etape, x: number) => (e.k === '+' ? x + e.n : e.k === '×' ? x * e.n : x - e.n);
const inverser = (e: Etape, x: number) => (e.k === '+' ? x - e.n : e.k === '×' ? x / e.n : x + e.n);
const texteInverse = (e: Etape, x: number) => (e.k === '+' ? `${nb(x)} − ${nbp(e.n)}` : e.k === '×' ? `${nb(x)} ÷ ${nbp(e.n)}` : `${nb(x)} + ${nbp(e.n)}`);
const texteBloc = (e: Etape) => (e.k === '+' ? `ajouter ${nb(e.n)} à n` : `mettre n à n ${e.k} ${nb(e.n)}`);

/** Programme : demander un nombre, le mettre dans n, les étapes, dire n. */
export const programmeEtapes = (etapes: readonly Etape[]): Instr[] => [demander(), mettre('n', REPONSE), ...etapes.map(bloc), dire('n')];

/** Ce que dit le lutin à la fin (un nombre). */
const sortie = (prog: readonly Instr[], entree: number, figer = false) => Number(executer(prog, { entree, figer }).dits.at(-1)!.replace('−', '-').replace(',', '.'));
/** Sortie d'un programme remanié (piège) ; null s'il lit une variable pas encore définie. */
function sortieOuNull(prog: readonly Instr[], entree: number): number | null {
  try {
    return sortie(prog, entree);
  } catch {
    return null;
  }
}

const INDICES_SORTIE = ['Le nombre répondu va dans la variable n, puis chaque bloc transforme n, de haut en bas.', 'Note la valeur de n après chaque bloc : le lutin dit la dernière.'];
const INDICES_RETROUVER = ['Pars de la fin : avant le dernier calcul, que valait n ?', 'Remonte les blocs avec les opérations inverses : soustraire au lieu d’ajouter, diviser au lieu de multiplier.'];

/** « On répond x. Que dit le lutin ? » */
export function quelleSortie(prog: Instr[], entree: number): Question {
  const x = sortie(prog, entree);
  const pieges: Piege[] = [];
  const etapes = prog.slice(2, -1);
  if (etapes.length > 1 && prog[1].k === 'mettre' && prog.at(-1)!.k === 'dire') {
    const desordre: Instr[] = [...prog.slice(0, 2), ...[...etapes].reverse(), prog.at(-1)!];
    const faux = sortieOuNull(desordre, entree);
    if (faux !== null) pieges.push(piege('ordre-etapes', faux, 'Tu as fait les calculs dans le désordre : les blocs s’exécutent un par un, de haut en bas.'));
  }
  pieges.push(piege('variable-non-mise-a-jour', sortie(prog, entree, true), 'Tu n’as pas mis la variable à jour : après chaque bloc, elle garde sa nouvelle valeur, et le bloc suivant part de cette valeur.'));
  return questionNombre(`On clique sur le drapeau vert et on répond ${nb(entree)}. Que dit le lutin à la fin ?`, undefined, x, [...journal(prog, { entree }), `Le lutin dit ${nb(x)}.`], {
    figure: programmeHtml(prog),
    notion: 'entree-sortie',
    indices: INDICES_SORTIE,
    pieges,
  });
}

/** « Le lutin a dit y. Quel nombre avait-on répondu ? » (les étapes sont inversibles en entiers). */
export function retrouverEntree(etapes: Etape[], entree: number): Question {
  const prog = programmeEtapes(etapes);
  const y = sortie(prog, entree);
  const correction = ['On remonte le programme à partir de la fin, avec les opérations inverses.'];
  let w = y;
  for (const e of [...etapes].reverse()) {
    const avant = inverser(e, w);
    correction.push(`Avant ${guil(texteBloc(e))}, n valait ${texteInverse(e, w)} = ${nb(avant)}.`);
    w = avant;
  }
  correction.push(`On avait répondu ${nb(entree)}. Vérification, avec ${nb(entree)} le lutin dit bien ${nb(etapes.reduce((s, e) => appliquer(e, s), entree))}.`);
  const pieges: Piege[] = [];
  const memes = [...etapes].reverse().reduce((s, e) => appliquer(e, s), y);
  pieges.push(piege('operation-non-inversee', memes, 'Tu as refait les mêmes calculs en remontant : il faut les opérations inverses (soustraire au lieu d’ajouter, diviser au lieu de multiplier).'));
  const ordre = etapes.reduce((s, e) => inverser(e, s), y);
  if (Number.isInteger(ordre)) pieges.push(piege('ordre-non-inverse', ordre, 'Tu as fait les opérations inverses dans l’ordre du programme : en remontant, on part du dernier bloc.'));
  return questionNombre(`Le lutin a dit ${nb(y)} à la fin. Quel nombre avait-on répondu ?`, undefined, entree, correction, {
    figure: programmeHtml(prog),
    notion: 'entree-retrouver',
    indices: INDICES_RETROUVER,
    pieges,
  });
}

const plus = (a: number, b: number): Etape => ({ k: '+', n: entier(a, b) });
const fois = (a: number, b: number): Etape => ({ k: '×', n: entier(a, b) });
const moins = (a: number, b: number): Etape => ({ k: '−', n: entier(a, b) });

const decouverte = familles(
  () => quelleSortie(programmeEtapes([fois(2, 5), plus(1, 9)]), entier(1, 9)),
  () => quelleSortie(programmeEtapes([plus(1, 9)]), entier(1, 20)),
  () => retrouverEntree([plus(1, 9), fois(2, 3)], entier(1, 9)),
);

function vert(): Question {
  if (pile()) return quelleSortie(programmeEtapes(parmi([[fois(2, 5), plus(2, 9)], [plus(2, 9), fois(2, 5)], [fois(2, 9), moins(1, 9)]])), entier(2, 12));
  return retrouverEntree(parmi([[plus(2, 15)], [fois(2, 5), plus(1, 9)]]), entier(2, 12));
}

function orange(): Question {
  if (pile()) return quelleSortie(programmeEtapes([parmi([plus(2, 9), moins(2, 9)]), fois(2, 6), parmi([plus(2, 20), moins(2, 20)])]), entier(2, 15));
  return retrouverEntree(parmi([[plus(2, 9), fois(2, 5)], [fois(2, 6), moins(2, 15)], [moins(1, 5), fois(3, 6), plus(2, 9)]]), entier(6, 15));
}

function rouge(): Question {
  if (pile()) {
    // deux variables, et parfois un nombre négatif répondu
    const x = pile() ? entier(-9, -1) : entier(2, 15);
    const k = entier(2, 5), j = entier(2, 9);
    const prog = parmi<Instr[]>([
      [demander(), mettre('n', REPONSE), mettre('m', op('n', '×', k)), ajouter(j, 'n'), dire(op('n', '+', 'm'))],
      [demander(), mettre('n', REPONSE), mettre('m', op('n', '−', j)), mettre('n', op('n', '×', 'm')), dire('n')],
      [demander(), mettre('n', REPONSE), ajouter(j, 'n'), mettre('n', op('n', '×', k)), ajouter(-entier(2, 20), 'n'), dire('n')],
    ]);
    return quelleSortie(prog, x);
  }
  return retrouverEntree([fois(2, 5), plus(2, 20), fois(2, 4)].slice(0, parmi([2, 3])), entier(-6, 15));
}

export const entreesSorties = paliers({ decouverte, vert, orange, rouge });
