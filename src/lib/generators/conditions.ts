/** Pensée informatique : « si … alors … sinon » (branche prise, valeur après la condition). */
import type { Piege, Question } from '../types';
import { paliers, familles } from '../paliers';
import { nb } from '../format';
import { entier, entierSauf, parmi, pile, questionChoix, questionNombre } from '../outils';
import { piege } from '../pieges';
import { REPONSE, guil, ajouter, cond, demander, direTexte, executer, journal, mettre, op, programmeHtml, si, type Comparaison, type Instr, type Variante } from '../blocs';
import { valeurFinale } from './variables';

const PAIRES: [string, string][] = [
  ['Grand', 'Petit'],
  ['Gagné', 'Perdu'],
  ['Oui', 'Non'],
  ['Chaud', 'Froid'],
  ['Bravo', 'Encore'],
];
const TRIPLES: [string, string, string][] = [
  ['Chaud', 'Tiède', 'Froid'],
  ['Or', 'Argent', 'Bronze'],
  ['Grand', 'Moyen', 'Petit'],
];

const INDICES_BRANCHE = ['Calcule d’abord la valeur de la variable au moment où la condition est testée.', 'Si la condition est vraie, on fait seulement la partie « alors » ; sinon, seulement la partie « sinon ».'];
const INDICES_VALEUR = ['La condition est-elle vraie ou fausse ? Remplace la variable par sa valeur.', 'Une seule des deux parties est exécutée, puis le programme continue après le bloc « si ».'];

/** Dernier mot dit par le lutin (null : il ne dit rien, ou le programme est illisible ainsi). */
function dernierMot(prog: readonly Instr[], v: Variante): string | null {
  try {
    return executer(prog, v).dits.at(-1) ?? null;
  } catch {
    return null;
  }
}

/** Le programme compare-t-il une valeur égale au seuil (là où « > » et « ≥ » diffèrent) ? */
const bornePiegee = (prog: readonly Instr[], v: Variante, lire: (p: readonly Instr[], v: Variante) => unknown) => lire(prog, { ...v, conditions: 'larges' }) !== lire(prog, v);

// ---------- Quelle branche ? ----------

/** « Que dit le lutin ? » : choix parmi les messages du programme. */
export function quelleBranche(prog: Instr[], messages: string[], entree?: number): Question {
  const v: Variante = entree === undefined ? {} : { entree };
  const mot = dernierMot(prog, v)!;
  const pieges: Piege[] = [];
  if (bornePiegee(prog, v, dernierMot)) pieges.push(piege('bornes-incluses', dernierMot(prog, { ...v, conditions: 'larges' })!, 'Attention à l’égalité : avec « > » ou « < », la condition est fausse quand les deux nombres sont égaux.'));
  const envers = dernierMot(prog, { ...v, conditions: 'inversees' });
  if (envers) pieges.push(piege('condition-inversee', envers, 'Tu as lu la condition à l’envers : quand elle est vraie, c’est la partie « alors » qui est exécutée.'));
  const enonce = entree === undefined ? 'On clique sur le drapeau vert. Que dit le lutin ?' : `On clique sur le drapeau vert et on répond ${nb(entree)}. Que dit le lutin ?`;
  return questionChoix(enonce, undefined, messages, mot, [...journal(prog, { entree }), `Le lutin dit ${guil(mot)}.`], {
    figure: programmeHtml(prog),
    notion: 'condition-branche',
    indices: INDICES_BRANCHE,
    pieges,
  });
}

const comparaison = (): Comparaison => (pile() ? '>' : '<');

/** a reçoit une valeur, puis « si a > seuil alors dire M1 sinon dire M2 ». */
export function brancheSimple(x: number, o: Comparaison, seuil: number, paire: [string, string], demande = false): Question {
  const debut: Instr[] = demande ? [demander(), mettre('a', REPONSE)] : [mettre('a', x)];
  const prog = [...debut, si(cond('a', o, seuil), [direTexte(paire[0])], [direTexte(paire[1])])];
  return quelleBranche(prog, [...paire], demande ? x : undefined);
}

function brancheVert(): Question {
  const seuil = entier(5, 20);
  const x = pile() ? entier(seuil + 2, seuil + 15) : entier(1, seuil - 2);
  return brancheSimple(x, comparaison(), seuil, parmi(PAIRES), pile());
}

function brancheOrange(): Question {
  // valeur calculée avant le test, égalité possible
  const seuil = entier(8, 30);
  const o: Comparaison = parmi(['>', '<', '=']);
  const y = entier(2, 9);
  const x = parmi([seuil - y, seuil - y, seuil - y + entier(-4, 4)]);
  const paire = parmi(PAIRES);
  const prog = [mettre('a', x), ajouter(y, 'a'), si(cond('a', o, seuil), [direTexte(paire[0])], [direTexte(paire[1])])];
  return quelleBranche(prog, [...paire], undefined);
}

function brancheRouge(): Question {
  if (pile()) {
    // deux conditions emboîtées : trois messages
    const haut = entier(15, 30), bas = entier(5, haut - 5);
    const x = parmi([haut, bas, entier(bas + 1, haut - 1), entier(haut + 1, haut + 10), entier(0, bas - 1)]);
    const [m1, m2, m3] = parmi(TRIPLES);
    const prog = [demander(), mettre('a', REPONSE), si(cond('a', '>', haut), [direTexte(m1)], [si(cond('a', '>', bas), [direTexte(m2)], [direTexte(m3)])])];
    return quelleBranche(prog, [m1, m2, m3], x);
  }
  // deux variables comparées après un calcul
  const a = entier(2, 12), b = entier(2, 12), k = entier(2, 4);
  const paire = parmi(PAIRES);
  const prog = [mettre('a', a), mettre('b', b), mettre('a', op('a', '×', k)), ajouter(entier(2, 9), 'b'), si(cond('a', comparaison(), 'b'), [direTexte(paire[0])], [direTexte(paire[1])])];
  return quelleBranche(prog, [...paire], undefined);
}

// ---------- Quelle valeur ? ----------

/** « Que vaut a à la fin ? » après un « si … alors … sinon ». */
export function valeurApresSi(prog: Instr[], v: string): Question {
  const x = valeurFinale(prog, v)!;
  const pieges: Piege[] = [];
  if (bornePiegee(prog, {}, (p, w) => valeurFinale(p, v, w))) pieges.push(piege('bornes-incluses', valeurFinale(prog, v, { conditions: 'larges' })!, 'Attention à l’égalité : avec « > » ou « < », la condition est fausse quand les deux nombres sont égaux.'));
  const envers = valeurFinale(prog, v, { conditions: 'inversees' });
  if (envers !== null) pieges.push(piege('condition-inversee', envers, 'Tu as lu la condition à l’envers : quand elle est vraie, c’est la partie « alors » qui est exécutée, sinon la partie « sinon ».'));
  const deux = valeurFinale(prog, v, { conditions: 'deux-branches' });
  if (deux !== null) pieges.push(piege('deux-branches', deux, 'Tu as exécuté les deux parties : une seule est exécutée, « alors » si la condition est vraie, « sinon » si elle est fausse.'));
  return questionNombre(`Que vaut la variable ${v} à la fin du programme ?`, undefined, x, [...journal(prog), `À la fin, ${v} vaut ${nb(x)}.`], {
    figure: programmeHtml(prog),
    notion: 'condition-valeur',
    indices: INDICES_VALEUR,
    pieges,
  });
}

/** mettre a à x ; si a OP seuil alors ajouter k à a sinon mettre a à a × m. */
export function siValeur(x: number, o: Comparaison, seuil: number, k: number, m: number): Question {
  return valeurApresSi([mettre('a', x), si(cond('a', o, seuil), [ajouter(k, 'a')], [mettre('a', op('a', '×', m))])], 'a');
}

function valeurVert(): Question {
  const seuil = entier(5, 20);
  const x = pile() ? entier(seuil + 1, seuil + 10) : entier(1, seuil - 1);
  return siValeur(x, comparaison(), seuil, entier(2, 9), entier(2, 5));
}

function valeurOrange(): Question {
  const seuil = entier(6, 20);
  const x = parmi([seuil, entier(1, seuil - 1), entier(seuil + 1, seuil + 9)]);
  const o = comparaison();
  const prog = [mettre('a', x), si(cond('a', o, seuil), [ajouter(-entier(2, 9), 'a')], [mettre('a', op('a', '×', 2))]), ajouter(entier(1, 9), 'a')];
  return valeurApresSi(prog, 'a');
}

function valeurRouge(): Question {
  if (pile()) {
    // écart entre deux nombres : c = a − b ou b − a
    const a = entier(-9, 20), b = entierSauf(-9, 20, [a]);
    return valeurApresSi([mettre('a', a), mettre('b', b), si(cond('a', '>', 'b'), [mettre('c', op('a', '−', 'b'))], [mettre('c', op('b', '−', 'a'))])], 'c');
  }
  const x = entier(-10, 15), s2 = 2 * entier(-3, 8);
  const p2 = [mettre('a', x), mettre('b', entier(1, 5)), si(cond(op('a', '×', 2), comparaison(), s2), [mettre('b', op('a', '−', 'b'))], [ajouter('a', 'b')]), mettre('b', op('b', '×', 2))];
  return valeurApresSi(p2, 'b');
}

const decouverte = familles(
  () => brancheSimple(entierSauf(1, 20, [10]), comparaison(), 10, parmi(PAIRES)),
  () => siValeur(entier(1, 20), comparaison(), 10, entier(1, 9), 2),
);

export const conditions = paliers({
  decouverte,
  vert: () => (pile() ? brancheVert() : valeurVert()),
  orange: () => (pile() ? brancheOrange() : valeurOrange()),
  rouge: () => (pile() ? brancheRouge() : valeurRouge()),
});
