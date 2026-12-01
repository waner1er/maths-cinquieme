import type { Niveau, NiveauBase, Question } from '../types';
import { paliers, niveauDefi } from '../paliers';
import { entier, coef, parmi, verifChoix } from '../outils';
import { piege } from '../pieges';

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

/** Découverte : quatre formes de base, nombres de 2 à 5. */
const FAMILLES_DECOUVERTE: (() => Modele)[] = [
  () => { const a = entier(2, 5), b = entier(1, 5); return p(`${a}(x + ${b})`, [`${a}`, `(x + ${b})`]); },
  () => { const b = entier(1, 9); return s(`x + ${b}`, ['x', `${b}`]); },
  () => { const a = entier(2, 9); return p(`${a}x`, [`${a}`, 'x']); },
  () => { const a = entier(2, 5), b = entier(1, 5); return s(`${a}x + ${b}`, [`${a}x`, `${b}`]); },
];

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

const BASE: Record<NiveauBase, () => Modele> = { vert, orange, rouge };

export function modele(niveau: Niveau): Modele {
  if (niveau === 'decouverte') return parmi(FAMILLES_DECOUVERTE)();
  return BASE[niveau === 'defi' ? niveauDefi() : niveau]();
}

export function question(m: Modele): Question {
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
  // Piège : se fier à une opération visible plutôt qu'à la dernière effectuée.
  const autre = m.type === SOMME ? PRODUIT : SOMME;
  const voitAutre = m.type === SOMME ? /[×(]|\dx/.test(m.expr) : /[+−]/.test(m.expr);
  const pieges = voitAutre
    ? [piege('derniere-operation', autre, m.type === SOMME
        ? 'Il y a bien une multiplication, mais elle se fait avant : la dernière opération est une addition, c’est une somme.'
        : 'Il y a bien une addition, mais elle est dans les parenthèses et se fait avant : la dernière opération est une multiplication, c’est un produit.')]
    : [];
  return {
    enonce: 'Cette expression est-elle une somme ou un produit ?',
    expression: m.expr,
    reponseAttendue: m.type,
    verifier: verifChoix(m.type),
    correction,
    choix: [SOMME, PRODUIT],
    notion: 'somme-produit',
    pieges,
    indices: ['Cherche la dernière opération à effectuer si on calculait l’expression.', 'Si la dernière opération est une addition ou une soustraction, c’est une somme ; si c’est une multiplication, c’est un produit. Ce qui est entre parenthèses se calcule avant.'],
  };
}

export const sommeProduit = paliers({
  decouverte: () => {
    const famille = parmi(FAMILLES_DECOUVERTE);
    return () => question(famille());
  },
  vert: () => question(vert()),
  orange: () => question(orange()),
  rouge: () => question(rouge()),
});
