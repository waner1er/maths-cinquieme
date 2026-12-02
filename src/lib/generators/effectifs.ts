/** Statistiques : effectifs, effectif total, fréquences (calcul exact). */
import type { Question } from '../types';
import { paliers, familles } from '../paliers';
import { nb } from '../format';
import { entier, parmi, pile, questionNombre, melanger } from '../outils';
import { piege } from '../pieges';
import { F, txt, questionExacte } from '../fractions';
import { tableau } from '../figures';

/** Un caractère étudié : sa question, le nom de la valeur, les valeurs possibles. */
export interface Caractere {
  sujet: string;
  valeur: string;
  valeurs: number[];
  individus: string;
}

export const CARACTERES: Caractere[] = [
  { sujet: 'le nombre de frères et sœurs de chaque élève', valeur: 'Frères et sœurs', valeurs: [0, 1, 2, 3, 4], individus: 'élèves' },
  { sujet: 'les notes sur 5 obtenues à une interrogation', valeur: 'Note', valeurs: [1, 2, 3, 4, 5], individus: 'élèves' },
  { sujet: 'le nombre de buts marqués à chaque match', valeur: 'Buts', valeurs: [0, 1, 2, 3, 4], individus: 'matchs' },
];

/** Effectifs tirés au hasard (au moins 1 chacun), de total `total` si donné. */
export function effectifsAuHasard(n: number, max: number, total?: number): number[] {
  for (;;) {
    const e = Array.from({ length: n }, () => entier(1, max));
    if (total === undefined || e.reduce((s, x) => s + x, 0) === total) return e;
  }
}

const somme = (t: number[]) => t.reduce((s, x) => s + x, 0);
const tabEffectifs = (c: Caractere, e: (number | string)[]) => tableau([
  { entete: c.valeur, valeurs: c.valeurs },
  { entete: 'Effectif', valeurs: e },
]);
const de = (c: Caractere, v: number) => (c.valeur === 'Note' ? `la note ${v}` : `la valeur ${v}`);

/** Effectif d'une valeur dans une liste de données brutes. */
export function compterListe(c: Caractere, liste: number[], v: number): Question {
  const n = liste.filter((x) => x === v).length;
  return questionNombre(`On a relevé ${c.sujet} : ${liste.join(' ; ')}. Quel est l’effectif de ${de(c, v)} ?`, undefined, n, [`L’effectif d’une valeur, c’est le nombre de fois où elle apparaît.`, `${v} apparaît ${n} fois : son effectif est ${n}.`], {
    notion: 'effectif',
    indices: ['L’effectif d’une valeur est le nombre de fois où on la trouve dans la liste.', `Barre les ${v} un par un en les comptant.`],
  });
}

/** Effectif total, ou effectif manquant connaissant le total, ou effectif d'une condition. */
export function lireTableau(c: Caractere, e: number[], type: 'total' | 'manquant' | 'plus-de'): Question {
  const N = somme(e);
  if (type === 'total') {
    return questionNombre(`Ce tableau donne ${c.sujet}. Combien de ${c.individus} y a-t-il en tout ?`, undefined, N, [`L’effectif total est la somme des effectifs.`, `${e.join(' + ')} = ${N}.`], {
      figure: tabEffectifs(c, e),
      notion: 'effectif',
      indices: ['L’effectif total est la somme de tous les effectifs.', 'Additionne les nombres de la ligne « Effectif ».'],
    });
  }
  if (type === 'manquant') {
    const j = entier(0, e.length - 1);
    const autres = e.filter((_, i) => i !== j);
    return questionNombre(`Ce tableau donne ${c.sujet}, pour ${N} ${c.individus} en tout. Quel est l’effectif manquant ?`, undefined, e[j], [`Somme des effectifs connus : ${autres.join(' + ')} = ${somme(autres)}.`, `Effectif manquant : ${N} − ${somme(autres)} = ${e[j]}.`], {
      figure: tabEffectifs(c, e.map((x, i) => (i === j ? '?' : x))),
      notion: 'effectif',
      indices: [`La somme de tous les effectifs fait ${N}.`, 'Additionne les effectifs connus, puis retire ce résultat du total.'],
    });
  }
  // « strictement plus de s » : les valeurs au-dessus de s, sans s
  const k = entier(1, c.valeurs.length - 3);
  const s = c.valeurs[k];
  const garde = e.filter((_, i) => c.valeurs[i] > s);
  const r = somme(garde);
  return questionNombre(`Ce tableau donne ${c.sujet}. Combien de ${c.individus} ont ${c.valeur === 'Note' ? 'une note strictement supérieure à' : 'strictement plus de'} ${s} ?`, undefined, r, [`« Strictement » : on ne compte pas ${s}, seulement ${c.valeurs.filter((x) => x > s).join(', ')}.`, `${garde.join(' + ')} = ${r}.`], {
    figure: tabEffectifs(c, e),
    notion: 'effectif',
    indices: [`Quelles valeurs sont strictement plus grandes que ${s} ?`, 'Additionne les effectifs de ces valeurs.'],
    pieges: [piege('bornes-incluses', r + e[k], `Tu as compté aussi la valeur ${s} : « strictement » veut dire qu’on l’exclut.`)],
  });
}

/** Écriture décimale et en pourcentage d'une fréquence, si elles tombent juste. */
function autresEcritures(n: number, N: number): string {
  return (1000 * n) % N === 0 ? ` = ${nb(n / N)} = ${nb((100 * n) / N)}\u00a0%` : '';
}

/** Fréquence d'une valeur (tableau d'effectifs ou liste brute). */
export function frequence(c: Caractere, e: number[], j: number, liste?: number[]): Question {
  const N = somme(e), n = e[j], v = c.valeurs[j];
  const f = F(n, N);
  const enonce = liste ? `On a relevé ${c.sujet} : ${liste.join(' ; ')}. Quelle est la fréquence de ${de(c, v)} ?` : `Ce tableau donne ${c.sujet}. Quelle est la fréquence de ${de(c, v)} ?`;
  const etapes = liste ? [`${v} apparaît ${n} fois sur ${N} valeurs.`] : [`Effectif de ${v} : ${n} ; effectif total : ${e.join(' + ')} = ${N}.`];
  etapes.push(`Fréquence = effectif ÷ effectif total = ${n}/${N}${txt(f) !== `${n}/${N}` ? ` = ${txt(f)}` : ''}${autresEcritures(n, N)}.`);
  return questionExacte(enonce, f, etapes, {
    ...(liste ? {} : { figure: tabEffectifs(c, e) }),
    notion: 'frequence',
    indices: ['La fréquence d’une valeur est son effectif divisé par l’effectif total.', 'Tu peux répondre par une fraction, un nombre décimal ou un pourcentage (avec le signe %).'],
    pieges: [piege('effectif-au-lieu-frequence', n, `${n}, c’est l’effectif de ${v} : la fréquence le compare à l’effectif total, c’est ${n}/${N}.`), piege('fraction-inversee', `${N}/${n}`, `Tu as écrit la fraction à l’envers : effectif de la valeur en haut, effectif total en bas.`)],
  });
}

/** Liste brute (mélangée) correspondant aux effectifs. */
export const listeDe = (c: Caractere, e: number[]) => melanger(e.flatMap((x, i) => Array(x).fill(c.valeurs[i]) as number[]));

const decouverte = familles(
  () => {
    const c = parmi(CARACTERES);
    const e = effectifsAuHasard(c.valeurs.length, 3);
    return compterListe(c, listeDe(c, e), c.valeurs[entier(0, c.valeurs.length - 1)]);
  },
  () => {
    const c = parmi(CARACTERES);
    return lireTableau(c, effectifsAuHasard(c.valeurs.length, 6), 'total');
  },
  () => {
    const c = parmi(CARACTERES);
    const e = effectifsAuHasard(c.valeurs.length, 4, 10);
    return frequence(c, e, entier(0, e.length - 1));
  },
);

function vert(): Question {
  const c = parmi(CARACTERES);
  switch (entier(1, 3)) {
    case 1: {
      const e = effectifsAuHasard(c.valeurs.length, 4);
      return compterListe(c, listeDe(c, e), c.valeurs[entier(0, c.valeurs.length - 1)]);
    }
    case 2:
      return lireTableau(c, effectifsAuHasard(c.valeurs.length, 12), 'total');
    default: {
      const e = effectifsAuHasard(c.valeurs.length, 8, parmi([10, 20]));
      return frequence(c, e, entier(0, e.length - 1));
    }
  }
}

function orange(): Question {
  const c = parmi(CARACTERES);
  switch (entier(1, 3)) {
    case 1:
      return lireTableau(c, effectifsAuHasard(c.valeurs.length, 12), 'manquant');
    case 2: {
      const e = effectifsAuHasard(c.valeurs.length, 3);
      return frequence(c, e, entier(0, e.length - 1), listeDe(c, e));
    }
    default: {
      const e = effectifsAuHasard(c.valeurs.length, 12, parmi([20, 25, 40]));
      return frequence(c, e, entier(0, e.length - 1));
    }
  }
}

function rouge(): Question {
  const c = parmi(CARACTERES);
  if (pile()) return lireTableau(c, effectifsAuHasard(c.valeurs.length, 15), pile() ? 'plus-de' : 'manquant');
  const e = effectifsAuHasard(c.valeurs.length, 15);
  return frequence(c, e, entier(0, e.length - 1));
}

export const effectifs = paliers({ decouverte, vert, orange, rouge });
