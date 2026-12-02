/** Pensée informatique : variables (mettre, ajouter) et suivi de plusieurs variables. */
import type { Piege, Question } from '../types';
import { paliers, familles } from '../paliers';
import { nb } from '../format';
import { entier, entierSauf, parmi, pile, questionNombre } from '../outils';
import { piege } from '../pieges';
import { ajouter, executer, journal, mettre, op, programmeHtml, type Instr, type Variante } from '../blocs';

/** Valeur d'une variable à la fin, en exécutant le programme d'une certaine façon (null : impossible). */
export function valeurFinale(prog: readonly Instr[], v: string, variante: Variante = {}): number | null {
  try {
    const x = executer(prog, variante).vars[v];
    return x === undefined ? null : x;
  } catch {
    return null;
  }
}

const INDICES_AFFECTER = ['Exécute les blocs un par un, de haut en bas, et note la valeur de la variable après chacun.', '« mettre … à … » remplace la valeur de la variable, « ajouter … à … » l’augmente.'];
const INDICES_SUIVRE = ['Fais un tableau avec une colonne par variable, et écris les valeurs après chaque bloc.', 'Quand une variable change, c’est sa nouvelle valeur qu’on utilise dans les blocs suivants.'];

/** Pièges sur la valeur finale d'une variable. */
export function piegesVariable(prog: readonly Instr[], v: string): Piege[] {
  const p: Piege[] = [];
  const am = valeurFinale(prog, v, { confondre: 'ajouter-comme-mettre' });
  if (am !== null) p.push(piege('ajouter-mettre', am, `Tu as remplacé la valeur de la variable : « ajouter … à ${v} » augmente ${v}, sans effacer ce qu’elle valait.`));
  const ma = valeurFinale(prog, v, { confondre: 'mettre-comme-ajouter' });
  if (ma !== null) p.push(piege('ajouter-mettre', ma, `Tu as ajouté au lieu de remplacer : « mettre ${v} à … » efface l’ancienne valeur de ${v}.`));
  const fige = valeurFinale(prog, v, { figer: true });
  if (fige !== null) p.push(piege('variable-non-mise-a-jour', fige, 'Tu as gardé une ancienne valeur : après chaque bloc, une variable garde sa nouvelle valeur, et c’est elle qu’on utilise ensuite.'));
  return p;
}

/** « Que vaut la variable v à la fin du programme ? » */
export function questionVariable(prog: Instr[], v: string, notion: 'variable-affecter' | 'variable-suivre'): Question {
  const x = valeurFinale(prog, v)!;
  return questionNombre(`Que vaut la variable ${v} à la fin du programme ?`, undefined, x, [...journal(prog), `À la fin, ${v} vaut ${nb(x)}.`], {
    figure: programmeHtml(prog),
    notion,
    indices: notion === 'variable-affecter' ? INDICES_AFFECTER : INDICES_SUIVRE,
    pieges: piegesVariable(prog, v),
  });
}

// ---------- Une seule variable : mettre, ajouter ----------

export const affecterSimple = (x: number, y: number) => questionVariable([mettre('a', x), ajouter(y, 'a')], 'a', 'variable-affecter');
export const affecterRemplacer = (x: number, y: number) => questionVariable([mettre('a', x), mettre('a', y)], 'a', 'variable-affecter');

function affecterVert(): Question {
  const x = entier(2, 20);
  if (pile()) return questionVariable([mettre('a', x), ajouter(entier(2, 15), 'a'), ajouter(entier(2, 15), 'a')], 'a', 'variable-affecter');
  return questionVariable([mettre('a', x), ajouter(entier(2, 15), 'a'), mettre('a', entierSauf(2, 20, [x])), ajouter(entier(2, 9), 'a')], 'a', 'variable-affecter');
}

function affecterOrange(): Question {
  const x = entier(2, 12);
  const prog = parmi<Instr[]>([
    [mettre('a', x), mettre('a', op('a', '×', entier(2, 4))), ajouter(-entier(2, 9), 'a')],
    [mettre('a', x), ajouter(entier(2, 9), 'a'), mettre('a', op('a', '×', entier(2, 3)))],
    [mettre('a', x), mettre('a', op('a', '−', entier(3, 15))), ajouter(entier(2, 9), 'a')],
  ]);
  return questionVariable(prog, 'a', 'variable-affecter');
}

function affecterRouge(): Question {
  const x = entierSauf(-9, 9, [0, 1]);
  const prog = parmi<Instr[]>([
    [mettre('a', x), mettre('a', op('a', '×', entierSauf(-3, 3, [0, 1]))), ajouter(-entier(2, 12), 'a'), mettre('a', op(op('a', '×', 2), '+', entier(1, 9)))],
    [mettre('a', x), ajouter(entier(-12, -2), 'a'), mettre('a', op(entier(5, 20), '−', 'a')), ajouter(entier(2, 9), 'a')],
    [mettre('a', x), mettre('a', op('a', '×', 'a')), ajouter(-entier(2, 20), 'a')],
  ]);
  return questionVariable(prog, 'a', 'variable-affecter');
}

// ---------- Plusieurs variables ----------

export const suivreSimple = (x: number, y: number, z: number) => questionVariable([mettre('a', x), ajouter(y, 'a'), mettre('b', op('a', '+', z))], 'b', 'variable-suivre');

function suivreVert(): Question {
  const x = entier(2, 15), y = entier(2, 10);
  if (pile()) return questionVariable([mettre('a', x), ajouter(y, 'a'), mettre('b', op('a', '×', 2))], 'b', 'variable-suivre');
  return questionVariable([mettre('a', x), mettre('b', y), ajouter('b', 'a'), ajouter(entier(2, 9), 'b')], pile() ? 'a' : 'b', 'variable-suivre');
}

function suivreOrange(): Question {
  const x = entier(2, 15), y = entier(2, 15);
  const prog = parmi<Instr[]>([
    [mettre('a', x), mettre('b', y), mettre('a', op('a', '+', 'b')), mettre('b', op('a', '−', 'b'))],
    [mettre('a', x), mettre('b', op('a', '×', 3)), ajouter(entier(2, 9), 'a'), mettre('b', op('b', '−', 'a'))],
    [mettre('a', x), mettre('b', y), ajouter('a', 'b'), mettre('a', op('b', '×', 2))],
  ]);
  return questionVariable(prog, pile() ? 'a' : 'b', 'variable-suivre');
}

function suivreRouge(): Question {
  const x = entierSauf(-9, 15, [0]), y = entierSauf(-9, 15, [0, x]);
  const prog = parmi<Instr[]>([
    // échange de a et b avec une troisième variable, puis un calcul
    [mettre('a', x), mettre('b', y), mettre('c', 'a'), mettre('a', 'b'), mettre('b', 'c'), ajouter(entier(2, 9), 'b')],
    [mettre('a', x), mettre('b', y), mettre('c', op('a', '+', 'b')), mettre('a', op('c', '×', 2)), mettre('b', op('a', '−', 'c'))],
    [mettre('a', x), mettre('b', op('a', '×', 'a')), ajouter(-entier(2, 9), 'a'), mettre('c', op('b', '−', 'a'))],
  ]);
  const lues = new Set(prog.filter((i) => i.k === 'mettre' || i.k === 'ajouter').map((i) => (i as { v: string }).v));
  return questionVariable(prog, parmi([...lues]), 'variable-suivre');
}

const decouverte = familles(
  () => affecterSimple(entier(1, 10), entier(1, 10)),
  () => {
    const x = entier(1, 10);
    return affecterRemplacer(x, entierSauf(1, 10, [x]));
  },
  () => suivreSimple(entier(1, 10), entier(1, 9), entier(1, 9)),
);

export const variables = paliers({
  decouverte,
  vert: () => (pile() ? affecterVert() : suivreVert()),
  orange: () => (pile() ? affecterOrange() : suivreOrange()),
  rouge: () => (pile() ? affecterRouge() : suivreRouge()),
});
