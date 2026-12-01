import type { Question } from '../types';
import { paliers, familles } from '../paliers';
import { nb, nbp, arrondi, poly as ecrirePoly } from '../format';
import { entier, parmi, pile, decimal, questionNombre, verifExpression, verifNombre } from '../outils';
import { piege } from '../pieges';
import type { Piege } from '../types';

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

/**
 * Expression écrite sans les parenthèses nécessaires : quand on multiplie (ou
 * élève au carré) une somme, seul un morceau est touché. `cible` : le terme en x
 * (« 5x + 3 ») ou le nombre ajouté (« x + 3 × 5 »).
 */
function sansParentheses(ops: Op[], cible: 'x' | 'nombre'): number[] {
  let p = [0, 1];
  let composee = false;
  for (const o of ops) {
    if (o.t === 'plus' || o.t === 'moins') {
      p = [...p];
      p[0] = arrondi(p[0] + (o.t === 'plus' ? o.k : -o.k));
      composee = true;
    } else if (o.t === 'fois') {
      p = p.map((c, i) => (!composee || (cible === 'x' ? i > 0 : i === 0) ? arrondi(c * o.k) : c));
      composee = false;
    } else {
      // carré terme à terme : (x + 3)² écrit x² + 3²
      const q = Array(p.length * 2 - 1).fill(0);
      if (composee) p.forEach((c, i) => (q[2 * i] = arrondi(c * c)));
      else p.forEach((a, i) => p.forEach((b, j) => (q[i + j] = arrondi(q[i + j] + a * b))));
      p = q;
      composee = false;
    }
  }
  return p;
}

function afficherProgramme(ops: Op[]): string {
  return `<ol class="programme"><li>Choisis un nombre.</li>${ops.map((o) => `<li>${texteOp(o)}</li>`).join('')}</ol>`;
}

export function calculer(ops: Op[], depart: number): Question {
  const lignes: string[] = [];
  let v = depart;
  let carreNegatif: number | null = null; // résultat si le carré d'un négatif est pris négatif
  let negatif = 0;
  for (const o of ops) {
    lignes.push(ligneCalcul(o, v));
    if (o.t === 'carre' && v < 0 && carreNegatif === null) negatif = v;
    if (o.t === 'carre' && v < 0 && carreNegatif === null) carreNegatif = ops.slice(ops.indexOf(o) + 1).reduce((w, x) => appliquer(x, w), arrondi(-v * v));
    v = appliquer(o, v);
  }
  const pieges: Piege[] = [];
  if (carreNegatif !== null) pieges.push(piege('carre-negatif', carreNegatif, `Tu as pris ${nbp(negatif)}² = ${nb(-negatif * negatif)} : le carré d’un nombre négatif est positif, ${nbp(negatif)} × ${nbp(negatif)} = ${nb(negatif * negatif)}.`));
  pieges.push(piege('ordre-etapes', [...ops].reverse().reduce((w, o) => appliquer(o, w), depart), 'Tu as appliqué les étapes dans le désordre : il faut les faire dans l’ordre, de haut en bas.'));
  return questionNombre(`Voici un programme de calcul.${afficherProgramme(ops)}Quel résultat obtient-on en choisissant <strong>${nb(depart)}</strong> ?`, undefined, v, [
    `On part de ${nb(depart)} et on applique les étapes dans l’ordre :`,
    ...lignes,
    `Le résultat est ${nb(v)}.`,
  ], { notion: 'programme-appliquer', pieges, indices: ['Applique les étapes dans l’ordre, une par une, en notant chaque résultat.', `Première étape : ${lignes[0].replace(/ = [^=]*$/, '')} = …`] });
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
    pieges: (['x', 'nombre'] as const).map((cible) => {
      const faux = ecrirePoly(sansParentheses(ops, cible));
      return ops.some((o) => o.t === 'carre')
        ? piege('carre-somme', faux, `Tu as écrit ${faux} : le carré porte sur toute la somme, il faut des parenthèses, ${finale}.`)
        : piege('parentheses-oubliees', faux, `Tu as écrit ${faux} : quand on multiplie une somme, la multiplication porte sur toute la somme. Il faut des parenthèses : ${finale}.`);
    }),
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
  const inverse = (o: Op, w: number) => (o.t === 'fois' ? arrondi(w / o.k) : o.t === 'plus' ? arrondi(w - o.k) : o.t === 'moins' ? arrondi(w + o.k) : w);
  const pieges = [
    piege('operation-non-inversee', [...ops].reverse().reduce((w, o) => appliquer(o, w), cible), 'Tu as refait les mêmes opérations en remontant : il faut les opérations inverses (diviser au lieu de multiplier, soustraire au lieu d’ajouter).'),
    piege('ordre-non-inverse', ops.reduce((w, o) => inverse(o, w), cible), 'Tu as fait les opérations inverses dans l’ordre du programme : en remontant, on part de la dernière étape.'),
  ];
  return {
    pieges,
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
