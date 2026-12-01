/**
 * Vérification de la FORME d'une réponse (en plus de sa valeur) :
 * réduite, développée, factorisée, écrite comme une puissance.
 */
import { versPoly, type Noeud } from './parser';

/** Retire les signes « − » de tête et les parenthèses inutiles autour de tout. */
function sansOppose(n: Noeud): Noeud {
  while (n.k === 'oppose' || (n.k === 'parentheses' && n.a.k !== 'somme')) n = n.a;
  return n;
}

function termesDe(n: Noeud): Noeud[] {
  return n.k === 'somme' ? n.termes.map((t) => t.n) : [n];
}

/** Partie littérale : x, x², x³ (pas de parenthèses). Renvoie le degré, ou -1. */
function degreLitteral(n: Noeud): number {
  if (n.k === 'var') return 1;
  if (n.k === 'puissance' && n.base.k === 'var') return n.exp;
  return -1;
}

/**
 * Monôme écrit simplement : 5, x, 3x, −2x², 0,5x, x × 3 (au plus un
 * nombre et une partie littérale, pas de parenthèses ni de calcul à faire).
 * Renvoie le degré, ou -1 si ce n'est pas un monôme simple.
 */
export function degreMonome(n: Noeud): number {
  n = sansOppose(n);
  if (n.k === 'num') return 0;
  const d = degreLitteral(n);
  if (d >= 0) return d;
  if (n.k === 'produit' && n.facteurs.length === 2) {
    const [a, b] = n.facteurs;
    if (a.k === 'num' && degreLitteral(b) >= 0) return degreLitteral(b);
    if (b.k === 'num' && degreLitteral(a) >= 0) return degreLitteral(a);
  }
  return -1;
}

/**
 * Réduite : une somme de monômes simples, au plus un par degré,
 * sans terme nul (sauf l'expression « 0 » elle-même).
 */
export function estReduite(n: Noeud): boolean {
  const termes = termesDe(sansOppose(n));
  const vus = new Set<number>();
  for (const t of termes) {
    const d = degreMonome(t);
    if (d < 0 || vus.has(d)) return false;
    vus.add(d);
    if (termes.length > 1 && versPoly(t).every((c) => c === 0)) return false;
  }
  return true;
}

function contientParentheses(n: Noeud): boolean {
  switch (n.k) {
    case 'parentheses':
      return n.a.k === 'somme' || contientParentheses(n.a);
    case 'somme':
      return n.termes.some((t) => contientParentheses(t.n));
    case 'produit':
      return n.facteurs.some(contientParentheses);
    case 'quotient':
      return contientParentheses(n.a) || contientParentheses(n.b);
    case 'oppose':
      return contientParentheses(n.a);
    case 'puissance':
      return contientParentheses(n.base);
    default:
      return false;
  }
}

/** Développée : plus aucune parenthèse contenant une somme. */
export function estDeveloppee(n: Noeud): boolean {
  return !contientParentheses(n);
}

function pgcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}

export type ResultatFactorisation = 'factorisee' | 'incomplete' | 'non';

/**
 * Factorisée : l'expression est un produit dont au moins un facteur est
 * une somme entre parenthèses, les autres facteurs étant des monômes.
 * « incomplete » : produit correct mais on peut encore sortir un facteur
 * commun de la parenthèse (3(2x + 4) ou 3(x² + 2x)).
 */
export function factorisation(n: Noeud): ResultatFactorisation {
  n = sansOppose(n);
  if (n.k !== 'produit') return 'non';
  const groupes = n.facteurs.filter((f) => f.k === 'parentheses' && f.a.k === 'somme');
  if (groupes.length === 0) return 'non';
  const autres = n.facteurs.filter((f) => !groupes.includes(f));
  if (!autres.every((f) => degreMonome(f) >= 0)) return 'non';
  for (const g of groupes) {
    const p = versPoly(g);
    if (p.every((c) => Number.isInteger(c))) {
      const nonNuls = p.filter((c) => c !== 0);
      if (nonNuls.length > 1 && nonNuls.reduce(pgcd) > 1) return 'incomplete';
    }
    if (p.length > 2 && p[0] === 0) return 'incomplete';
  }
  return 'factorisee';
}

/** Écriture a² ou a³ : renvoie { base, exp } si la saisie est exactement une puissance d'un nombre. */
export function puissanceDeNombre(n: Noeud): { base: number; exp: number } | null {
  if (n.k !== 'puissance') return null;
  let b = n.base;
  if (b.k === 'parentheses') b = b.a;
  if (b.k === 'num') return { base: b.v, exp: n.exp };
  if (b.k === 'oppose' && b.a.k === 'num') return { base: -b.a.v, exp: n.exp };
  return null;
}

/**
 * Écriture fractionnaire simple : a/b, −a/b, ou un entier seul.
 * Renvoie { num, den } (den = 1 pour un entier), ou null si l'écriture est autre
 * (calcul non effectué, décimal, etc.).
 */
export function ecritureFraction(n: Noeud): { num: number; den: number } | null {
  let signe = 1;
  while (n.k === 'oppose') {
    signe = -signe;
    n = n.a;
  }
  const entier = (x: Noeud) => (x.k === 'num' && Number.isInteger(x.v) ? x.v : null);
  if (n.k === 'num') return entier(n) === null ? null : { num: signe * n.v, den: 1 };
  if (n.k !== 'quotient') return null;
  const a = entier(n.a), b = entier(n.b);
  if (a === null || b === null || b === 0) return null;
  return { num: signe * a, den: b };
}

/** Fraction irréductible : numérateur et dénominateur sans diviseur commun autre que 1, dénominateur ≠ 1. */
export function estIrreductible(n: Noeud): boolean {
  const f = ecritureFraction(n);
  if (!f) return false;
  if (f.den === 1) return true;
  return pgcd(f.num, f.den) === 1;
}
