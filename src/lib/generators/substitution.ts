import type { Piege, Question } from '../types';
import { piege } from '../pieges';
import { paliers, familles } from '../paliers';
import { nb, nbp, termes, arrondi, MOINS } from '../format';
import { entier, entierSauf, coef, parmi, decimal, verifNombre } from '../outils';

type Terme = [number, number]; // [coefficient, degré]

/** Terme après remplacement : 2 × 4², 3 × (−2), 5. */
function remplace([c, d]: Terme, v: string): string {
  const a = Math.abs(c);
  if (d === 0) return nb(a);
  const base = d === 2 ? `${v}²` : v;
  return a === 1 ? base : `${nb(a)} × ${base}`;
}

function enchaine(morceaux: [number, string][]): string {
  return morceaux
    .map(([signe, s], i) => (i === 0 ? (signe < 0 ? MOINS : '') + s : (signe < 0 ? ` ${MOINS} ` : ' + ') + s))
    .join('');
}

/** Pièges de la substitution : 3x lu « 3 suivi de x », carré mal placé, carré d'un négatif. */
function piegesTermes(liste: Terme[], x: number): Piege[] {
  const v = nbp(x);
  const somme = (f: (c: number, d: number) => number) => arrondi(liste.reduce((s, [c, d]) => s + f(c, d), 0));
  const vrai = (c: number, d: number) => c * x ** d;
  const pieges: Piege[] = [];
  const lineaire = liste.find(([c, d]) => d === 1 && Math.abs(c) !== 1);
  if (lineaire && Number.isInteger(x) && x > 0) {
    const a = Math.abs(lineaire[0]);
    const colle = (c: number) => Math.sign(c) * Number(`${nb(Math.abs(c))}${x}`);
    pieges.push(piege('juxtaposition', somme((c, d) => (d === 1 && Math.abs(c) !== 1 && Number.isInteger(c) ? colle(c) : vrai(c, d))), `Tu as lu ${nb(a)}x comme le nombre ${nb(a)}${x} : ${nb(a)}x veut dire ${nb(a)} × ${v}.`));
  }
  const carre = liste.find(([, d]) => d === 2);
  if (carre) {
    const a = Math.abs(carre[0]);
    if (a !== 1) pieges.push(piege('puissance-produit', somme((c, d) => (d === 2 ? Math.sign(c) * (Math.abs(c) * x) ** 2 : vrai(c, d))), `Tu as calculé (${nb(a)} × ${v})² au lieu de ${nb(a)} × ${v}² : le carré porte seulement sur x.`));
    pieges.push(piege('puissance-fois-exposant', somme((c, d) => (d === 2 ? c * 2 * x : vrai(c, d))), `Tu as calculé ${v} × 2 au lieu de ${v}² = ${v} × ${v}.`));
    if (x < 0) pieges.push(piege('carre-negatif', somme((c, d) => (d === 2 ? -c * x * x : vrai(c, d))), `Tu as pris ${v}² = ${nb(-x * x)} : le carré d’un nombre négatif est positif, ${v} × ${v} = ${nb(x * x)}.`));
  }
  return pieges;
}

/** Question sur un polynôme écrit sous forme de somme de termes. */
export function depuisTermes(liste: Terme[], x: number): Question {
  const v = nbp(x);
  const valeurs = liste.map(([c, d]) => arrondi(Math.abs(c * x ** d)));
  const total = arrondi(liste.reduce((s, [c, d]) => s + c * x ** d, 0));
  const etapes = [`On remplace x par ${nb(x)} :`, enchaine(liste.map((t) => [Math.sign(t[0]), remplace(t, v)]))];
  if (liste.some(([, d]) => d === 2)) {
    etapes.push(
      '= ' +
        enchaine(
          liste.map(([c, d]) => {
            const a = Math.abs(c);
            if (d !== 2) return [Math.sign(c), remplace([c, d], v)];
            const carre = nb(arrondi(x * x));
            return [Math.sign(c), a === 1 ? carre : `${nb(a)} × ${carre}`];
          }),
        ),
    );
    if (x < 0) etapes.push(`Rappel : ${v}² = ${v} × ${v} = ${nb(x * x)}, le carré est positif.`);
  }
  // valeurs des termes : attention au signe de x pour les termes de degré 1
  const signes = liste.map(([c, d]) => Math.sign(c) * Math.sign(x ** d || 1));
  etapes.push('= ' + enchaine(valeurs.map((val, i) => [signes[i], nb(val)])));
  etapes.push(`= ${nb(total)}`);
  return {
    enonce: `Calcule la valeur de l’expression pour <strong>x = ${nb(x)}</strong>.`,
    expression: termes(liste),
    reponseAttendue: nb(total),
    verifier: verifNombre(total),
    correction: etapes,
    variable: null,
    pieges: piegesTermes(liste, x),
    ...(liste.some(([, d]) => d === 2)
      ? {
          notion: 'substitution-carre',
          indices: ['Remplace x par sa valeur. x² = x × x : calcule le carré avant de multiplier.', `${v}² = ${v} × ${v}`],
        }
      : {
          notion: 'substitution',
          indices: ['Remplace x par sa valeur : 3x veut dire 3 × x.', `On obtient ${etapes[1]}.`],
        }),
  };
}

/** k(x + b) */
export function factorisee(k: number, b: number, x: number): Question {
  const s = arrondi(x + b);
  const total = arrondi(k * s);
  const inter = b < 0 ? `x ${MOINS} ${nb(-b)}` : `x + ${nb(b)}`;
  const kTxt = k === -1 ? MOINS : nb(k);
  return {
    enonce: `Calcule la valeur de l’expression pour <strong>x = ${nb(x)}</strong>.`,
    expression: `${kTxt}(${inter})`,
    reponseAttendue: nb(total),
    verifier: verifNombre(total),
    correction: [
      `On remplace x par ${nb(x)} :`,
      `${nb(k)} × (${nb(x)}${b < 0 ? ` ${MOINS} ${nb(-b)}` : ` + ${nb(b)}`})`,
      `On calcule d’abord la parenthèse : ${nb(k)} × ${nbp(s)}`,
      `= ${nb(total)}`,
    ],
    variable: null,
    notion: 'substitution',
    pieges: [piege('distribuer-premier-terme', arrondi(k * x + b), `Tu as calculé ${nb(k)} × ${nbp(x)} ${b < 0 ? MOINS : '+'} ${nb(Math.abs(b))} : ${nb(k)} multiplie toute la parenthèse, calcule d’abord ${nb(x)}${b < 0 ? ` ${MOINS} ${nb(-b)}` : ` + ${nb(b)}`}.`)],
    indices: ['Remplace x par sa valeur, puis calcule d’abord la parenthèse.', `On obtient ${nb(k)} × (${nb(x)}${b < 0 ? ` ${MOINS} ${nb(-b)}` : ` + ${nb(b)}`}).`],
  };
}

/** Découverte : ax + b et x² + b, avec x de 1 à 4. */
const decouverte = familles(
  () => depuisTermes([[parmi([2, 3]), 1], [entier(1, 5), 0]], entier(1, 4)),
  () => depuisTermes([[1, 2], [entier(1, 5), 0]], entier(2, 4)),
);

function vert(): Question {
  const x = entier(2, 10);
  switch (entier(1, 3)) {
    case 1:
      return depuisTermes([[coef(9), 1], [entier(1, 20), 0]], x);
    case 2:
      return depuisTermes([[1, 2], [entier(1, 15), 0]], entier(2, 6));
    default: {
      const a = coef(9);
      return depuisTermes([[a, 1], [-entier(1, a * x - 1), 0]], x);
    }
  }
}

function orange(): Question {
  switch (entier(1, 4)) {
    case 1:
      return depuisTermes([[coef(5), 2], [entierSauf(-15, 15, [0]), 0]], entier(2, 5));
    case 2:
      return factorisee(coef(6), entierSauf(-8, 8, [0]), entier(2, 10));
    case 3:
      return depuisTermes([[1, 2], [-coef(6), 1]], -entier(1, 5));
    default:
      return depuisTermes([[coef(9), 1], [entierSauf(-15, 15, [0]), 0]], -entier(2, 9));
  }
}

function rouge(): Question {
  switch (entier(1, 5)) {
    case 1:
      return depuisTermes([[coef(5), 2], [coef(6, true), 1], [entierSauf(-10, 10, [0]), 0]], entierSauf(-4, 4));
    case 2:
      // piège : 2x² pour x = 3 ne vaut pas 6² = 36
      return depuisTermes([[coef(4), 2]], entier(3, 6));
    case 3:
      return depuisTermes([[coef(6), 1], [entierSauf(-9, 9, [0]), 0]], parmi([0.5, 1.5, 2.5, 0.1, 0.2, decimal(1, 4)]));
    case 4:
      return depuisTermes([[coef(4), 2], [entier(1, 9), 0]], parmi([0.5, 1.5, 0.1, 0.3, 1.2]));
    default:
      return factorisee(coef(5, true), entierSauf(-6, 6, [0]), parmi([-3, -2, 0.5, 1.5, 2.5]));
  }
}

export const substitution = paliers({ decouverte, vert, orange, rouge });
