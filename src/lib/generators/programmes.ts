import type { Question } from '../types';
import { paliers, familles } from '../paliers';
import { nb, nbp, arrondi, poly as ecrirePoly } from '../format';
import { entier, parmi, pile, decimal, questionNombre, verifExpression, verifNombre } from '../outils';

/** Une étape de programme de calcul. */
type Op = { t: 'fois'; k: number } | { t: 'plus'; k: number } | { t: 'moins'; k: number } | { t: 'carre' };

const texteOp = (o: Op): string =>
  o.t === 'fois' ? `Multiplie par ${nb(o.k)}.` : o.t === 'plus' ? `Ajoute ${nb(o.k)}.` : o.t === 'moins' ? `Soustrais ${nb(o.k)}.` : 'Élève le résultat au carré.';

function appliquer(o: Op, v: number): number {
  switch (o.t) {
    case 'fois':
      return arrondi(v * o.k);
    case 'plus':
      return arrondi(v + o.k);
    case 'moins':
      return arrondi(v - o.k);
    case 'carre':
      return arrondi(v * v);
  }
}

function ligneCalcul(o: Op, v: number): string {
  const r = appliquer(o, v);
  switch (o.t) {
    case 'fois':
      return `${nb(v)} × ${nbp(o.k)} = ${nb(r)}`;
    case 'plus':
      return `${nb(v)} + ${nb(o.k)} = ${nb(r)}`;
    case 'moins':
      return `${nb(v)} − ${nb(o.k)} = ${nb(r)}`;
    case 'carre':
      return `${nbp(v)}² = ${nb(r)}`;
  }
}

/** Expression littérale construite étape par étape (écriture « naturelle » avec parenthèses). */
function expression(ops: Op[], v = 'x'): { etapes: string[]; finale: string; poly: number[] } {
  let e = v;
  let composee = false; // l'expression courante est-elle une somme ?
  let p = [0, 1];
  const etapes = [v];
  for (const o of ops) {
    if (o.t === 'fois') {
      e = composee ? `${nb(o.k)}(${e})` : `${nb(o.k)}${e}`;
      p = p.map((c) => arrondi(c * o.k));
      composee = false;
    } else if (o.t === 'carre') {
      e = composee || e !== v ? `(${e})²` : `${e}²`;
      const q = [...p];
      p = Array(q.length * 2 - 1).fill(0);
      q.forEach((a, i) => q.forEach((b, j) => (p[i + j] = arrondi(p[i + j] + a * b))));
      composee = false;
    } else {
      e = `${e} ${o.t === 'plus' ? '+' : '−'} ${nb(o.k)}`;
      p = [...p];
      p[0] = arrondi(p[0] + (o.t === 'plus' ? o.k : -o.k));
      composee = true;
    }
    etapes.push(e);
  }
  return { etapes, finale: e, poly: p };
}

function afficherProgramme(ops: Op[]): string {
  return `<ol class="programme"><li>Choisis un nombre.</li>${ops.map((o) => `<li>${texteOp(o)}</li>`).join('')}</ol>`;
}

export function calculer(ops: Op[], depart: number): Question {
  const lignes: string[] = [];
  let v = depart;
  for (const o of ops) {
    lignes.push(ligneCalcul(o, v));
    v = appliquer(o, v);
  }
  return questionNombre(`Voici un programme de calcul.${afficherProgramme(ops)}Quel résultat obtient-on en choisissant <strong>${nb(depart)}</strong> ?`, undefined, v, [
    `On part de ${nb(depart)} et on applique les étapes dans l’ordre :`,
    ...lignes,
    `Le résultat est ${nb(v)}.`,
  ], { notion: 'programme-appliquer', indices: ['Applique les étapes dans l’ordre, une par une, en notant chaque résultat.', `Première étape : ${lignes[0].replace(/ = [^=]*$/, '')} = …`] });
}

export function ecrire(ops: Op[]): Question {
  const { etapes, finale, poly } = expression(ops);
  const reduite = ecrirePoly(poly);
  return {
    enonce: `Voici un programme de calcul.${afficherProgramme(ops)}On choisit le nombre <strong>x</strong>. Écris le résultat en fonction de x.`,
    reponseAttendue: finale,
    verifier: verifExpression(poly, 'libre'),
    correction: [`On applique chaque étape à x : ${etapes.join(' → ')}.`, finale === reduite ? `Le résultat est ${finale}.` : `Le résultat est ${finale}, qu’on peut aussi écrire ${reduite}.`],
    variable: 'x',
    notion: 'programme-expression',
    indices: ['Applique chaque étape à x, comme si c’était un nombre. Mets des parenthèses quand tu multiplies une somme.', `Après la première étape : ${etapes[1]}.`],
  };
}

/** Remonter le programme : quel nombre choisir pour obtenir `cible` ? */
export function remonter(ops: Op[], depart: number): Question {
  let v = depart;
  for (const o of ops) v = appliquer(o, v);
  const cible = v;
  const lignes: string[] = [];
  for (const o of [...ops].reverse()) {
    if (o.t === 'carre') throw new Error('Un programme avec un carré ne se remonte pas en 5e.');
    const avant =
      o.t === 'fois' ? arrondi(v / o.k) : o.t === 'plus' ? arrondi(v - o.k) : arrondi(v + o.k);
    const inverse = o.t === 'fois' ? `${nb(v)} ÷ ${nbp(o.k)}` : o.t === 'plus' ? `${nb(v)} − ${nb(o.k)}` : `${nb(v)} + ${nb(o.k)}`;
    const nom = o.t === 'fois' ? `On divise par ${nb(o.k)}` : o.t === 'plus' ? `On soustrait ${nb(o.k)}` : `On ajoute ${nb(o.k)}`;
    lignes.push(`${nom} : ${inverse} = ${nb(avant)}`);
    v = avant;
  }
  return {
    enonce: `Voici un programme de calcul.${afficherProgramme(ops)}Quel nombre faut-il choisir pour obtenir <strong>${nb(cible)}</strong> ?`,
    reponseAttendue: nb(depart),
    verifier: verifNombre(depart),
    correction: ['On remonte le programme en partant de la fin, avec les opérations inverses.', ...lignes, `Il faut choisir ${nb(depart)}. Vérification : le programme donne bien ${nb(cible)}.`],
    variable: null,
    notion: 'programme-remonter',
    indices: ['Pars du résultat et remonte les étapes de la fin vers le début, avec les opérations inverses.', `Pour défaire la dernière étape, ${lignes[0].replace(/ : .*$/, '').replace(/^On/, 'on')}.`],
  };
}

export const fois = (k: number): Op => ({ t: 'fois', k });
export const plusOuMoins = (k: number): Op => (pile() ? { t: 'plus', k } : { t: 'moins', k });

/** Découverte : deux étapes, multiplier par 2 ou 3 et ajouter un petit nombre, départ de 1 à 5. */
const decouverte = familles(
  () => calculer([fois(entier(2, 3)), { t: 'plus', k: entier(1, 5) }], entier(1, 5)),
  () => calculer([{ t: 'plus', k: entier(1, 4) }, fois(entier(2, 3))], entier(1, 5)),
);

function vert(): Question {
  // Résultats intermédiaires toujours positifs : on ne soustrait jamais plus que le départ.
  const depart = entier(5, 10);
  const ops = pile() ? [fois(entier(2, 9)), plusOuMoins(entier(2, 5))] : [plusOuMoins(entier(2, 4)), fois(entier(2, 9))];
  return calculer(ops, depart);
}

function orange(): Question {
  const ops = parmi([
    [fois(entier(2, 9)), plusOuMoins(entier(2, 9))],
    [plusOuMoins(entier(2, 9)), fois(entier(2, 9))],
    [plusOuMoins(entier(2, 9)), fois(entier(2, 6)), plusOuMoins(entier(2, 9))],
  ]);
  switch (entier(1, 3)) {
    case 1:
      return ecrire(ops);
    case 2:
      return calculer(ops, -entier(2, 9));
    default:
      return remonter(ops, entier(2, 12));
  }
}

function rouge(): Question {
  switch (entier(1, 4)) {
    case 1:
      return calculer([{ t: 'carre' }, fois(entier(2, 5)), plusOuMoins(entier(2, 9))], parmi([-3, -2, 0.5, 1.5, entier(3, 6)]));
    case 2:
      return ecrire([plusOuMoins(entier(1, 6)), { t: 'carre' }]);
    case 3:
      return remonter([plusOuMoins(entier(2, 9)), fois(entier(2, 6)), plusOuMoins(entier(2, 15))], parmi([entier(-6, -1), decimal(1, 6)]));
    default:
      return calculer([fois(parmi([0.5, 1.5, 2.5])), plusOuMoins(decimal(0, 5)), fois(entier(2, 4))], entier(2, 10));
  }
}

export const programmes = paliers({ decouverte, vert, orange, rouge });
