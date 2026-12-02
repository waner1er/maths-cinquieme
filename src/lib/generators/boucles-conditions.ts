/** Pensée informatique : une condition testée à chaque tour d'une boucle. */
import type { Piege, Question } from '../types';
import { paliers, familles } from '../paliers';
import { nb } from '../format';
import { entier, parmi, pile, questionNombre } from '../outils';
import { piege } from '../pieges';
import { ajouter, cond, direTexte, guil, journal, mettre, programmeHtml, repeter, si, type Comparaison, type Instr, type Variante } from '../blocs';
import { valeurFinale } from './variables';
import { compterDits } from './boucles';

const MOTS = ['Hop', 'Bip', 'Ding', 'Ouaf'];
const INDICES_COMPTER = ['À chaque tour, calcule la nouvelle valeur de la variable, puis teste la condition.', 'Fais un tableau : numéro du tour, valeur de la variable, condition vraie ou fausse.'];
const INDICES_VALEUR = ['La condition est testée à chaque tour, avec la valeur de ce tour-là.', 'Fais un tableau : numéro du tour, valeurs des variables, condition vraie ou fausse.'];

/** Pièges communs : condition ignorée, à l'envers, comparaison large, un tour de trop, deux branches. */
function piegesBoucle(calcul: (v: Variante) => number | null, aSinon: boolean, unite: string): Piege[] {
  const p: Piege[] = [];
  const juste = calcul({});
  const ajout = (id: string, v: Variante, message: string) => {
    const x = calcul(v);
    if (x !== null && x !== juste) p.push(piege(id, x, message));
  };
  ajout('bornes-incluses', { conditions: 'larges' }, 'Attention à l’égalité : avec « > » ou « < », la condition est fausse au tour où les deux nombres sont égaux.');
  ajout('condition-ignoree', { conditions: 'ignorees' }, `Tu as fait le bloc à chaque tour : il est dans un « si », il n’est fait que lorsque la condition est vraie.`);
  ajout('condition-inversee', { conditions: 'inversees' }, `Tu as lu la condition à l’envers : ${unite} quand elle est vraie, pas quand elle est fausse.`);
  if (aSinon) ajout('deux-branches', { conditions: 'deux-branches' }, 'Tu as exécuté les deux parties du « si » : à chaque tour, une seule est faite.');
  ajout('boucle-un-tour-de-trop', { tours: (n) => n + 1 }, 'Tu as compté un tour de trop : « répéter n fois » fait exactement n tours.');
  return p;
}

// ---------- Compter ----------

/** mettre n à d ; répéter t fois : ajouter k à n, si n OP seuil alors dire « mot ». */
export function compterAvecCondition(d: number, t: number, k: number, o: Comparaison, seuil: number, mot: string): Question {
  const prog: Instr[] = [mettre('n', d), repeter(t, ajouter(k, 'n'), si(cond('n', o, seuil), [direTexte(mot)]))];
  const c = compterDits(prog, mot);
  return questionNombre(`Combien de fois le lutin dit-il ${guil(mot)} ?`, undefined, c, [...journal(prog), `Le lutin dit ${guil(mot)} ${c} fois.`], {
    figure: programmeHtml(prog),
    notion: 'boucle-condition-compter',
    indices: INDICES_COMPTER,
    pieges: piegesBoucle((v) => compterDits(prog, mot, v), false, 'le lutin parle'),
  });
}

/** Tire un programme où la condition est vraie à certains tours seulement. */
function tirerCompter(t: number, k: number, d: number): Question {
  for (;;) {
    const o: Comparaison = pile() ? '>' : '<';
    const seuil = d + k * entier(1, t - 1);
    const q = compterAvecCondition(d, t, k, o, seuil, parmi(MOTS));
    const n = Number(q.reponseAttendue);
    if (n > 0 && n < t) return q;
  }
}

// ---------- Valeur ----------

/** Valeur d'une variable après une boucle contenant un « si ». */
export function valeurBoucleSi(prog: Instr[], v: string): Question {
  const x = valeurFinale(prog, v)!;
  const aSinon = JSON.stringify(prog).includes('"sinon"');
  return questionNombre(`Que vaut la variable ${v} à la fin du programme ?`, undefined, x, [...journal(prog), `À la fin, ${v} vaut ${nb(x)}.`], {
    figure: programmeHtml(prog),
    notion: 'boucle-condition-valeur',
    indices: INDICES_VALEUR,
    pieges: piegesBoucle((w) => valeurFinale(prog, v, w), aSinon, 'on fait la partie « alors »'),
  });
}

/** mettre p à 0, n à 0 ; répéter t fois : ajouter 1 à n, si n OP c alors ajouter k à p [sinon ajouter j à p]. */
export function boucleSi(t: number, o: Comparaison, c: number, k: number | 'n', j?: number | 'n'): Question {
  const prog: Instr[] = [mettre('p', 0), mettre('n', 0), repeter(t, ajouter(1, 'n'), si(cond('n', o, c), [ajouter(k, 'p')], j === undefined ? undefined : [ajouter(j, 'p')]))];
  return valeurBoucleSi(prog, 'p');
}

const decouverte = familles(
  () => compterAvecCondition(0, entier(4, 6), 1, '>', entier(1, 3), parmi(MOTS)),
  () => boucleSi(entier(4, 6), '>', entier(1, 3), entier(2, 10)),
);

function vert(): Question {
  const t = entier(4, 8);
  if (pile()) return tirerCompter(t, 1, 0);
  return boucleSi(t, pile() ? '>' : '<', entier(2, t - 1), entier(2, 10));
}

function orange(): Question {
  const t = entier(5, 8);
  if (pile()) return tirerCompter(t, entier(2, 5), entier(0, 10));
  return boucleSi(t, pile() ? '>' : '<', entier(2, t - 1), entier(2, 9), entier(1, 3));
}

function rouge(): Question {
  const t = entier(5, 8);
  if (pile()) return tirerCompter(t, -entier(2, 5), entier(10, 30));
  return pile() ? boucleSi(t, pile() ? '>' : '<', entier(2, t - 1), 'n', 1) : boucleSi(t, '=', entier(2, t - 1), 10, 'n');
}

export const bouclesConditions = paliers({ decouverte, vert, orange, rouge });
