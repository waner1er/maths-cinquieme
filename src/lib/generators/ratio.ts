/** Partage d'une quantité selon un ratio. */
import type { Question } from '../types';
import { paliers, familles } from '../paliers';
import { nb, arrondi } from '../format';
import { entier, parmi, pile, questionNombre } from '../outils';
import { piege } from '../pieges';

const PRENOMS = ['Léa', 'Tom', 'Inès', 'Noé', 'Sami', 'Jade', 'Hugo', 'Lina', 'Yanis', 'Chloé', 'Adam', 'Zoé'];
const OBJETS = ['billes', 'bonbons', 'cartes', 'images', 'euros'];

/** Deux prénoms différents. */
function deux(): [string, string] {
  const a = parmi(PRENOMS);
  let b = parmi(PRENOMS);
  while (b === a) b = parmi(PRENOMS);
  return [a, b];
}

/** Ratio écrit « 2 : 3 ». */
const ecrire = (r: number[]) => r.join(' : ');

/**
 * Partage de `total` selon le ratio `r` (deux ou trois nombres) ; on demande la
 * part de la personne `i`.
 */
export function partager(total: number, r: number[], i: number, objet = parmi(OBJETS)): Question {
  const noms = r.length === 2 ? deux() : (() => { const [a, b] = deux(); let c = parmi(PRENOMS); while (c === a || c === b) c = parmi(PRENOMS); return [a, b, c]; })();
  const parts = r.reduce((s, x) => s + x, 0);
  const une = arrondi(total / parts);
  const v = arrondi(r[i] * une);
  const autre = r.length === 2 ? 1 - i : (i + 1) % 3;
  const enonce = `${noms.slice(0, -1).join(', ')} et ${noms[noms.length - 1]} se partagent ${nb(total)} ${objet} selon le ratio ${ecrire(r)}. Combien ${objet === 'euros' ? 'd’euros' : `de ${objet}`} reçoit ${noms[i]} ?`;
  return questionNombre(enonce, undefined, v, [`Le ratio ${ecrire(r)} partage le tout en ${r.join(' + ')} = ${parts} parts égales. Une part : ${nb(total)} ÷ ${parts} = ${nb(une)}.`, `${noms[i]} reçoit ${r[i]} part${r[i] > 1 ? 's' : ''} : ${r[i]} × ${nb(une)} = ${nb(v)}.`], {
    notion: 'ratio-partager',
    indices: [`Combien y a-t-il de parts en tout ? Additionne les nombres du ratio.`, `Calcule la valeur d’une part, puis multiplie par ${r[i]}.`],
    pieges: [piege('ratio-inverse', arrondi(r[autre] * une), `Tu as calculé la part de ${noms[autre]} : dans le ratio ${ecrire(r)}, ${noms[i]} a ${r[i]} part${r[i] > 1 ? 's' : ''}.`)],
  });
}

/**
 * Ratio filles : garçons = a : b ; on connaît le nombre de filles (ou de garçons),
 * on demande l'autre nombre, ou l'effectif total.
 */
export function completerRatio(a: number, b: number, k: number, connuFilles: boolean, total: boolean): Question {
  const f = a * k, g = b * k;
  const [connu, nomConnu, nomCherche, rc, rx] = connuFilles ? [f, 'filles', 'garçons', a, b] : [g, 'garçons', 'filles', b, a];
  const v = total ? f + g : connuFilles ? g : f;
  const question = total ? 'Combien y a-t-il d’élèves dans la classe ?' : `Combien y a-t-il de ${nomCherche} ?`;
  const correction = [`Dans le ratio ${a} : ${b}, les ${nomConnu} ont ${rc} part${rc > 1 ? 's' : ''} ; ${rc > 1 ? 'elles font' : 'elle fait'} ${connu} élèves. Une part : ${connu} ÷ ${rc} = ${k} élèves.`, total ? `Le tout fait ${a} + ${b} = ${a + b} parts : ${a + b} × ${k} = ${v} élèves.` : `Les ${nomCherche} ont ${rx} part${rx > 1 ? 's' : ''} : ${rx} × ${k} = ${v}.`];
  const pieges = [piege('proportion-additive', total ? connu + (a + b - rc) : connu + rx - rc, `Tu as ajouté l’écart entre les nombres du ratio : un ratio se lit comme une multiplication (une part vaut ${k} élèves).`)];
  if (!total && Number.isInteger((connu / rx) * rc)) pieges.push(piege('ratio-inverse', arrondi((connu / rx) * rc), `Tu as échangé les parts : les ${nomConnu} ont ${rc} part${rc > 1 ? 's' : ''}, les ${nomCherche} ${rx}.`));
  return questionNombre(`Dans une classe, le ratio filles : garçons est ${a} : ${b}. Il y a ${connu} ${nomConnu}. ${question}`, undefined, v, correction, {
    notion: 'ratio-completer',
    indices: [`${a} : ${b} veut dire : ${a} part${a > 1 ? 's' : ''} de filles pour ${b} part${b > 1 ? 's' : ''} de garçons, toutes les parts étant égales.`, `Trouve d’abord combien d’élèves fait une part : ${connu} ÷ ${rc}.`],
    pieges,
  });
}

/** Ratio a : b sans facteur commun, a ≠ b. */
function ratio2(max: number): [number, number] {
  for (;;) {
    const a = entier(1, max), b = entier(1, max);
    if (a !== b && (a === 1 || b === 1 || (a % 2 || b % 2) && (a % 3 || b % 3))) return [a, b];
  }
}

const decouverte = familles(
  () => {
    const r = ratio2(4);
    return partager((r[0] + r[1]) * entier(2, 10), r, entier(0, 1));
  },
  () => {
    const [a, b] = ratio2(4);
    return completerRatio(a, b, entier(2, 5), pile(), false);
  },
);

function vert(): Question {
  const [a, b] = ratio2(5);
  if (pile()) return partager((a + b) * entier(3, 12), [a, b], entier(0, 1));
  return completerRatio(a, b, entier(2, 6), pile(), false);
}

function orange(): Question {
  const [a, b] = ratio2(7);
  if (pile()) return partager((a + b) * entier(5, 25), [a, b], entier(0, 1));
  return completerRatio(a, b, entier(2, 6), pile(), pile());
}

function rouge(): Question {
  if (pile()) {
    const r = parmi([[1, 2, 3], [1, 2, 4], [2, 3, 5], [1, 3, 4], [2, 3, 4]]);
    return partager(r.reduce((s, x) => s + x, 0) * entier(4, 30), r, entier(0, 2));
  }
  if (pile()) {
    const [a, b] = ratio2(9);
    // part non entière : 4,5 kg partagés en 2 : 7
    return partager(arrondi(((a + b) * entier(3, 19)) / 2), [a, b], entier(0, 1), 'euros');
  }
  const [a, b] = ratio2(9);
  return completerRatio(a, b, entier(2, 4), pile(), pile());
}

export const ratio = paliers({ decouverte, vert, orange, rouge });
