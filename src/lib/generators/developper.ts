import type { Question } from '../types';
import { paliers, familles } from '../paliers';
import { nb, termes, monome, arrondi, MOINS } from '../format';
import { entier, coef, parmi, pile, verifExpression } from '../outils';
import { piege } from '../pieges';
import type { Piege } from '../types';

type Terme = [number, number]; // [coefficient, degré]

function pgcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}

/** Facteur k·xᵈ écrit devant une parenthèse : 3, −2, x, 3x. */
function facteur(k: number, d: number): string {
  if (d === 0) return nb(k);
  return (k < 0 ? MOINS : '') + monome(k, d);
}

/** Écriture factorisée : 3(x + 2), x(x + 5), −2(3x − 1). */
function ecritFacteur(k: number, d: number, inter: Terme[]): string {
  return `${facteur(k, d)}(${termes(inter)})`;
}

function produitTermes(k: number, d: number, inter: Terme[]): Terme[] {
  return inter.map(([c, e]) => [arrondi(k * c), e + d] as Terme);
}

/** Ligne « k × a + k × b » de la distributivité. */
function ligneDistribution(k: number, d: number, inter: Terme[]): string {
  const f = facteur(k, d);
  const fp = k < 0 ? `(${f})` : f;
  return inter
    .map(([c, e], i) => {
      const t = monome(c, e) || nb(Math.abs(c));
      const signe = i === 0 ? (c < 0 ? MOINS : '') : c < 0 ? ` ${MOINS} ` : ' + ';
      return `${signe}${fp} × ${t}`;
    })
    .join('');
}

/** Pièges du développement : seul le premier terme multiplié, erreur de signe sur le second. */
function piegesDeveloppement(k: number, d: number, inter: Terme[]): Piege[] {
  const f = facteur(k, d);
  const juste = produitTermes(k, d, inter);
  const premier: Terme[] = [juste[0], ...inter.slice(1)];
  const pieges = [piege('distribuer-premier-terme', termes(premier), `Tu as écrit ${termes(premier)} : tu as multiplié seulement le premier terme par ${f}. Il multiplie chaque terme de la parenthèse.`)];
  if (k < 0 || inter.some(([c]) => c < 0)) {
    const signe: Terme[] = juste.map(([c, e], i) => [i === 1 ? -c : c, e] as Terme);
    pieges.push(piege('signe-distribution', termes(signe), `Erreur de signe sur le deuxième terme : ${k < 0 ? `(${f})` : f} × ${inter[1][0] < 0 ? `(${MOINS}${monome(inter[1][0], inter[1][1])})` : monome(inter[1][0], inter[1][1])} = ${termes([juste[1]])}.`));
  }
  return pieges;
}

/** Développer k·xᵈ(inter). */
export function developper(k: number, d: number, inter: Terme[]): Question {
  const depart = ecritFacteur(k, d, inter);
  const resultat = produitTermes(k, d, inter);
  const fin = termes(resultat);
  return {
    enonce: 'Développe et réduis.',
    expression: depart,
    reponseAttendue: fin,
    verifier: verifExpression(depart.replace(/−/g, '-'), 'developpee'),
    correction: [
      `On multiplie ${facteur(k, d)} par chaque terme de la parenthèse : k(a + b) = ka + kb.`,
      `${depart} = ${ligneDistribution(k, d, inter)}`,
      `${depart} = ${fin}`,
    ],
    variable: 'x',
    notion: 'developper',
    pieges: piegesDeveloppement(k, d, inter),
    indices: [`Multiplie ${facteur(k, d)} par chaque terme de la parenthèse : k(a + b) = ka + kb.`, `${depart} = ${ligneDistribution(k, d, inter)}`],
  };
}

/** Factoriser : on donne la forme développée de k·xᵈ(inter). */
export function factoriser(k: number, d: number, inter: Terme[]): Question {
  const depart = termes(produitTermes(k, d, inter));
  const fin = ecritFacteur(k, d, inter);
  const f = facteur(k, d);
  const decompo = inter
    .map(([c, e], i) => {
      const t = monome(c, e) || nb(Math.abs(c));
      const signe = i === 0 ? (c < 0 ? MOINS : '') : c < 0 ? ` ${MOINS} ` : ' + ';
      return `${signe}${f} × ${t}`;
    })
    .join('');
  return {
    enonce: 'Factorise.',
    expression: depart,
    reponseAttendue: fin,
    verifier: verifExpression(depart.replace(/−/g, '-'), 'factorisee'),
    correction: [
      `On cherche le facteur commun à tous les termes : c’est ${f}.`,
      `${depart} = ${decompo}`,
      `On utilise ka + kb = k(a + b) : ${depart} = ${fin}`,
    ],
    variable: 'x',
    notion: 'factoriser',
    pieges: d > 0 ? [] : (() => {
      const reste = produitTermes(k, d, inter).slice(1);
      const faux = ecritFacteur(k, d, [inter[0], ...reste]);
      return [piege('facteur-non-divise', faux, `Tu as écrit ${faux} : ${termes(reste)} est resté tel quel dans la parenthèse. Chaque terme doit être divisé par le facteur commun ${f}.`)];
    })(),
    indices: ['Cherche le plus grand facteur commun à tous les termes, puis utilise ka + kb = k(a + b).', `Le facteur commun est ${f}.`],
  };
}

/** a(x + b) + c(x + d) : deux développements puis réduction. */
function doubleDeveloppement(): Question {
  const a = coef(6), b = entier(1, 9), c = coef(6, true), d = entier(1, 9) * (pile() ? 1 : -1);
  const e1: Terme[] = [[1, 1], [b, 0]], e2: Terme[] = [[1, 1], [d, 0]];
  const depart = `${ecritFacteur(a, 0, e1)} ${c < 0 ? MOINS : '+'} ${ecritFacteur(Math.abs(c), 0, e2)}`;
  const t1 = termes(produitTermes(a, 0, e1));
  const p2 = produitTermes(c, 0, e2);
  const t2 = termes(p2);
  const fin = termes([[a + c, 1], [a * b + c * d, 0]]);
  const deuxiemePartie = c < 0 ? ` ${MOINS} ${nb(-c)}x ${c * d < 0 ? MOINS : '+'} ${nb(Math.abs(c * d))}` : ` + ${t2}`;
  return {
    enonce: 'Développe et réduis.',
    expression: depart,
    reponseAttendue: fin,
    verifier: verifExpression(depart.replace(/−/g, '-'), 'developpee'),
    correction: [
      `On développe chaque produit : ${ecritFacteur(a, 0, e1)} = ${t1} et ${ecritFacteur(c, 0, e2)} = ${t2}.`,
      `${depart} = ${t1}${deuxiemePartie}`,
      `On regroupe les termes en x et les nombres : ${depart} = ${fin}`,
    ],
    variable: 'x',
    notion: 'developper',
    pieges: [piege('distribuer-premier-terme', termes([[a + c, 1], [b + d, 0]]), `Tu as multiplié seulement les x : ${ecritFacteur(a, 0, e1)} = ${t1}, le nombre aussi est multiplié.`)],
    indices: ['Développe chaque produit séparément, puis regroupe les termes en x et les nombres.', `${ecritFacteur(a, 0, e1)} = ${t1}`],
  };
}

export const lin = (a: number, b: number): Terme[] => [[a, 1], [b, 0]];

/** Paire (a, b) premiers entre eux, pour que k soit bien le plus grand facteur commun. */
function premiers(max: number): [number, number] {
  for (;;) {
    const a = entier(2, max), b = entier(1, max);
    if (pgcd(a, b) === 1) return [a, b];
  }
}

/** Découverte : 2(x + b) ou 3(x + b), b de 1 à 5, dans les deux sens. */
const decouverte = familles(
  () => developper(parmi([2, 3]), 0, lin(1, entier(1, 5))),
  () => factoriser(parmi([2, 3]), 0, lin(1, entier(1, 5))),
);

function vert(): Question {
  const k = coef(9), b = entier(2, 9) * (pile() ? 1 : -1);
  return pile() ? developper(k, 0, lin(1, b)) : factoriser(k, 0, lin(1, b));
}

function orange(): Question {
  switch (entier(1, 4)) {
    case 1: {
      const [a, b] = premiers(7);
      return developper(coef(6, true), 0, lin(a, pile() ? b : -b));
    }
    case 2: {
      const b = entier(2, 9);
      return developper(coef(6), 0, [[b, 0], [-1, 1]]);
    }
    case 3: {
      const [a, b] = premiers(7);
      return factoriser(coef(6), 0, lin(a, pile() ? b : -b));
    }
    default:
      return factoriser(coef(9), 0, [[entier(2, 9), 0], [1, 1]]);
  }
}

function rouge(): Question {
  switch (entier(1, 6)) {
    case 1:
      return developper(parmi([0.5, 1.5, 2.5, 1.2]), 0, lin(entier(1, 4), entier(2, 9) * (pile() ? 1 : -1)));
    case 2:
      return developper(1, 1, lin(1, entier(2, 9) * (pile() ? 1 : -1)));
    case 3: {
      const [a, b] = premiers(5);
      return developper(coef(5), 1, lin(a, -b));
    }
    case 4:
      return doubleDeveloppement();
    case 5:
      return factoriser(1, 1, lin(1, entier(2, 9) * (pile() ? 1 : -1)));
    default: {
      const [a, b] = premiers(5);
      return factoriser(coef(5), 1, lin(a, pile() ? b : -b));
    }
  }
}

export const developperFactoriser = paliers({ decouverte, vert, orange, rouge });
