import type { Question, Verdict } from '../types';
import { paliers, familles } from '../paliers';
import { analyser, versPoly } from '../parser';
import { puissanceDeNombre } from '../forme';
import { nb, nbp, exposant, arrondi } from '../format';
import { entier, parmi, verifNombre, lire } from '../outils';

const p = (a: number, e: number) => nbp(a) + exposant(e);
const developpe = (a: number, e: number) => Array(e).fill(nbp(a)).join(' × ');

function calcul(expression: string, valeur: number, correction: string[]): Question {
  return {
    enonce: 'Calcule.',
    expression,
    reponseAttendue: nb(valeur),
    verifier: verifNombre(valeur),
    correction,
    variable: null,
  };
}

function puissanceSimple(a: number, e: number): Question {
  const v = arrondi(a ** e);
  return calcul(p(a, e), v, [`${p(a, e)} = ${developpe(a, e)}`, `${p(a, e)} = ${nb(v)}`]);
}

/** « Écris 49 sous la forme d'une puissance d'exposant 2. » */
function ecrirePuissance(a: number, e: number): Question {
  const n = a ** e;
  const verifier = (saisie: string): Verdict => {
    const r = lire(saisie, null);
    if ('statut' in r) return r;
    const pw = puissanceDeNombre(r.arbre);
    if (pw && pw.exp === e && Math.abs(pw.base ** e - n) < 1e-9) return { statut: 'juste' };
    if (Math.abs(r.poly[0] - n) < 1e-9 && r.poly.length === 1) {
      return { statut: 'presque', message: `Juste, mais écris-le comme une puissance d’exposant ${e}, par exemple 5${exposant(e)}.` };
    }
    return { statut: 'faux' };
  };
  return {
    enonce: `Écris ce nombre sous la forme d’une puissance d’exposant ${e}${e === 2 ? ' (un carré)' : ' (un cube)'}.`,
    expression: nb(n),
    reponseAttendue: p(a, e),
    verifier,
    correction: [`On cherche un nombre qui, multiplié ${e === 2 ? 'deux' : 'trois'} fois par lui-même, donne ${nb(n)}.`, `${developpe(a, e)} = ${nb(n)}`, `Donc ${nb(n)} = ${p(a, e)}`],
    variable: null,
  };
}

/** Calcule une expression écrite avec ², ³, ×, + et − et donne les étapes. */
function expressionPuissances(expr: string, etapes: string[]): Question {
  const v = arrondi(versPoly(analyser(expr.replace(/−/g, '-'), { variable: null }))[0]);
  return calcul(expr, v, [...etapes, `Résultat : ${nb(v)}`]);
}

/** Découverte : carrés de 2 à 6, écrire un petit carré, a² + b. */
const decouverte = familles(
  () => puissanceSimple(entier(2, 6), 2),
  () => ecrirePuissance(entier(2, 6), 2),
  () => {
    const a = entier(2, 4), b = entier(1, 5);
    return expressionPuissances(`${a}² + ${b}`, [`On calcule d’abord la puissance : ${a}² = ${a * a}`, `${a * a} + ${b} = ${a * a + b}`]);
  },
);

function vert(): Question {
  switch (entier(1, 4)) {
    case 1:
      return puissanceSimple(entier(2, 12), 2);
    case 2:
      return parmi([() => puissanceSimple(10, 3), () => puissanceSimple(10, 2), () => puissanceSimple(entier(2, 4), 3)])();
    case 3:
      return ecrirePuissance(entier(2, 12), 2);
    default: {
      const a = entier(2, 9);
      const b = entier(2, 20);
      return expressionPuissances(`${a}² + ${b}`, [`On calcule d’abord la puissance : ${a}² = ${a * a}`, `${a * a} + ${b} = ${a * a + b}`]);
    }
  }
}

function orange(): Question {
  switch (entier(1, 6)) {
    case 1: {
      const a = entier(2, 9), b = entier(2, 9), c = entier(2, 9);
      return expressionPuissances(`${a}² + ${b} × ${c}`, [
        'Priorités : d’abord la puissance, puis la multiplication, enfin l’addition.',
        `${a}² + ${b} × ${c} = ${a * a} + ${b} × ${c}`,
        `= ${a * a} + ${b * c}`,
      ]);
    }
    case 2: {
      const a = entier(2, 5), b = entier(2, 30);
      return expressionPuissances(`${a}³ − ${b}`, [`${a}³ = ${developpe(a, 3)} = ${a ** 3}`, `${a ** 3} − ${b} = ${nb(a ** 3 - b)}`]);
    }
    case 3: {
      const a = entier(2, 6), b = entier(2, 6);
      return expressionPuissances(`(${a} + ${b})²`, [`On calcule d’abord dans les parenthèses : ${a} + ${b} = ${a + b}`, `${a + b}² = ${a + b} × ${a + b} = ${(a + b) ** 2}`]);
    }
    case 4: {
      const a = entier(2, 6), b = entier(2, 20);
      return expressionPuissances(`10³ − ${a}² + ${b}`, [`10³ = 1000 et ${a}² = ${a * a}`, `1000 − ${a * a} + ${b} = ${1000 - a * a} + ${b}`]);
    }
    case 5:
      return ecrirePuissance(parmi([2, 3, 4, 5, 10]), 3);
    default:
      return puissanceSimple(entier(13, 15), 2);
  }
}

function rouge(): Question {
  switch (entier(1, 6)) {
    case 1: {
      const k = entier(2, 5), a = entier(2, 6);
      return expressionPuissances(`${k} × ${a}²`, [
        `Piège : la puissance s’applique seulement à ${a}, pas à ${k} × ${a}.`,
        `${k} × ${a}² = ${k} × ${a * a}`,
        `Ce n’est pas (${k} × ${a})² = ${(k * a) ** 2}.`,
      ]);
    }
    case 2: {
      const a = entier(2, 7), b = entier(2, 7);
      return expressionPuissances(`${a}² + ${b}²`, [
        `${a}² + ${b}² = ${a * a} + ${b * b}`,
        `Attention : ce n’est pas (${a} + ${b})² = ${(a + b) ** 2}.`,
      ]);
    }
    case 3: {
      const a = parmi([0.1, 0.2, 0.3, 0.5, 1.1, 1.2, 1.5]);
      const e = a < 1 && a !== 0.3 ? parmi([2, 3]) : 2;
      return puissanceSimple(a, e);
    }
    case 4: {
      const c = entier(10, 30), k = entier(2, 4), a = entier(3, 5);
      return expressionPuissances(`${c} − ${k} × ${a}²`, [
        `D’abord la puissance : ${a}² = ${a * a}`,
        `Puis la multiplication : ${k} × ${a * a} = ${k * a * a}`,
        `Enfin ${c} − ${k * a * a} = ${nb(c - k * a * a)}`,
      ]);
    }
    case 5: {
      const a = entier(2, 9);
      return expressionPuissances(`(−${a})²`, [`(−${a})² = (−${a}) × (−${a})`, `Le produit de deux nombres négatifs est positif : ${a * a}`]);
    }
    default: {
      const a = entier(2, 4), b = entier(2, 5), c = entier(2, 3);
      return expressionPuissances(`${a}³ + ${b}² × ${c}`, [
        `Les puissances d’abord : ${a}³ = ${a ** 3} et ${b}² = ${b * b}`,
        `Puis la multiplication : ${b * b} × ${c} = ${b * b * c}`,
        `Enfin ${a ** 3} + ${b * b * c}`,
      ]);
    }
  }
}

export const carres = paliers({ decouverte, vert, orange, rouge });
