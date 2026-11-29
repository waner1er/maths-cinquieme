import type { Generateur, Niveau, Question } from '../types';
import { entier, coef, parmi, verifChoix } from '../outils';

export const SOMME = 'Somme';
export const PRODUIT = 'Produit';

interface Modele {
  expr: string;
  type: typeof SOMME | typeof PRODUIT;
  /** Termes (somme) ou facteurs (produit). */
  parties: string[];
  piege?: string;
}

const s = (expr: string, parties: string[], piege?: string): Modele => ({ expr, type: SOMME, parties, piege });
const p = (expr: string, parties: string[], piege?: string): Modele => ({ expr, type: PRODUIT, parties, piege });

function vert(): Modele {
  const a = coef(9), b = entier(1, 9);
  return parmi([
    () => p(`${a}(x + ${b})`, [`${a}`, `(x + ${b})`]),
    () => s(`${a}x + ${b}`, [`${a}x`, `${b}`]),
    () => p(`${a}x`, [`${a}`, 'x']),
    () => s(`x + ${b}`, ['x', `${b}`]),
    () => p(`${a} × (x + ${b})`, [`${a}`, `(x + ${b})`]),
  ])();
}

function orange(): Modele {
  const a = coef(9), b = entier(1, 9), c = entier(1, 9);
  return parmi([
    () => s(`x² + ${b}`, ['x²', `${b}`]),
    () => p(`(x + ${b})(x + ${c})`, [`(x + ${b})`, `(x + ${c})`]),
    () => p(`x(x + ${b})`, ['x', `(x + ${b})`]),
    () => s(`${b} + ${a}x`, [`${b}`, `${a}x`]),
    () => p(`${a}(x − ${b})`, [`${a}`, `(x − ${b})`]),
    () => p(`(x + ${b}) × ${a}`, [`(x + ${b})`, `${a}`]),
    () => s(`x² + ${a}x`, ['x²', `${a}x`]),
  ])();
}

function rouge(): Modele {
  const a = coef(9), b = entier(1, 9), c = coef(9);
  return parmi([
    () => s(`${a}(x + ${b}) + ${c}`, [`${a}(x + ${b})`, `${c}`], 'Il y a un produit, mais on fait l’addition en dernier.'),
    () => s(`${c} + ${a}(x − ${b})`, [`${c}`, `${a}(x − ${b})`], 'La multiplication est prioritaire : l’addition vient en dernier.'),
    () => p(`${a}x × ${c}`, [`${a}`, 'x', `${c}`]),
    () => p(`${a}x²`, [`${a}`, 'x²'], 'La puissance se calcule d’abord, puis on multiplie par ' + a + '.'),
    () => p(`(${a}x + ${b})(x + ${c})`, [`(${a}x + ${b})`, `(x + ${c})`], 'Il y a des additions, mais seulement dans les parenthèses.'),
    () => s(`${a}x + ${c}x`, [`${a}x`, `${c}x`]),
    () => s(`x(x + ${b}) + ${c}x`, [`x(x + ${b})`, `${c}x`], 'Les deux termes sont des produits, mais on les additionne à la fin.'),
    () => p(`${a}(x + ${b} + ${c}x)`, [`${a}`, `(x + ${b} + ${c}x)`], 'Les additions sont dans la parenthèse : on les fait avant de multiplier.'),
  ])();
}

export function modele(niveau: Niveau): Modele {
  return niveau === 'vert' ? vert() : niveau === 'orange' ? orange() : rouge();
}

export const sommeProduit: Generateur = {
  generate(niveau: Niveau): Question {
    const m = modele(niveau);
    const correction =
      m.type === SOMME
        ? [
            'On cherche la dernière opération à effectuer.',
            `Ici c’est une addition : on additionne ${m.parties.join(' et ')}.`,
            `C’est donc une somme. Ses termes sont ${m.parties.join(' et ')}.`,
          ]
        : [
            'On cherche la dernière opération à effectuer.',
            `Ici c’est une multiplication : on multiplie ${m.parties.join(' par ')}.`,
            `C’est donc un produit. Ses facteurs sont ${m.parties.join(', ')}.`,
          ];
    if (m.piege) correction.splice(1, 0, m.piege);
    return {
      enonce: 'Cette expression est-elle une somme ou un produit ?',
      expression: m.expr,
      reponseAttendue: m.type,
      verifier: verifChoix(m.type),
      correction,
      choix: [SOMME, PRODUIT],
    };
  },
};
