/**
 * Petit parseur d'expressions d'une variable (x ou n).
 *
 * Accepte : entiers et décimaux (virgule ou point), + − × * · /,
 * multiplication implicite (3x, 2(x+1), x(x+3)), parenthèses,
 * puissances (x², x³, x^2).
 *
 * Produit un arbre (pour vérifier la forme d'une réponse) et sait le
 * ramener à un polynôme : tableau de coefficients [c, b, a] pour
 * c + b·x + a·x².
 */

import * as Q from './rationnel';

export type Noeud =
  | { k: 'num'; v: number }
  | { k: 'var' }
  | { k: 'somme'; termes: { signe: 1 | -1; n: Noeud }[] }
  | { k: 'produit'; facteurs: Noeud[] }
  | { k: 'quotient'; a: Noeud; b: Noeud }
  | { k: 'oppose'; a: Noeud }
  | { k: 'puissance'; base: Noeud; exp: number }
  | { k: 'parentheses'; a: Noeud };

/** Coefficients du polynôme, indice = degré. */
export type Poly = number[];

export class ErreurSaisie extends Error {}

export interface OptionsParseur {
  /**
   * Lettre de la variable. `null` : expression purement numérique, et
   * dans ce cas la lettre x est lue comme un signe de multiplication
   * (« 2x3 » = 2 × 3).
   */
  variable?: 'x' | 'n' | null;
}

const DEGRE_MAX = 6;
const EPS = 1e-9;

type Jeton =
  | { t: 'num'; v: number }
  | { t: 'var' }
  | { t: 'op'; v: '+' | '-' | '*' | '/' | '^' }
  | { t: 'exp'; v: number }
  | { t: '(' }
  | { t: ')' };

const EXPOSANTS: Record<string, number> = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6 };

export function decouper(saisie: string, variable: 'x' | 'n' | null): Jeton[] {
  const jetons: Jeton[] = [];
  const s = saisie.trim();
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    if (/[0-9]/.test(c) || ((c === ',' || c === '.') && /[0-9]/.test(s[i + 1] ?? ''))) {
      let j = i;
      while (j < s.length && /[0-9]/.test(s[j])) j++;
      if (s[j] === ',' || s[j] === '.') {
        j++;
        if (!/[0-9]/.test(s[j] ?? '')) throw new ErreurSaisie('Nombre mal écrit.');
        while (j < s.length && /[0-9]/.test(s[j])) j++;
      }
      const texte = s.slice(i, j).replace(',', '.');
      jetons.push({ t: 'num', v: Number(texte.startsWith('.') ? '0' + texte : texte) });
      i = j;
      continue;
    }
    const minuscule = c.toLowerCase();
    if (variable && minuscule === variable) {
      jetons.push({ t: 'var' });
      i++;
      continue;
    }
    if (minuscule === 'x' && variable !== 'x') {
      // « x » utilisé comme signe de multiplication
      jetons.push({ t: 'op', v: '*' });
      i++;
      continue;
    }
    if (c in EXPOSANTS) {
      jetons.push({ t: 'exp', v: EXPOSANTS[c] });
      i++;
      continue;
    }
    switch (c) {
      case '+':
        jetons.push({ t: 'op', v: '+' });
        break;
      case '-':
      case '−':
      case '–':
      case '—':
        jetons.push({ t: 'op', v: '-' });
        break;
      case '*':
      case '×':
      case '·':
      case '⋅':
        jetons.push({ t: 'op', v: '*' });
        break;
      case '/':
      case '÷':
      case ':':
        jetons.push({ t: 'op', v: '/' });
        break;
      case '^':
        jetons.push({ t: 'op', v: '^' });
        break;
      case '(':
      case '[':
        jetons.push({ t: '(' });
        break;
      case ')':
      case ']':
        jetons.push({ t: ')' });
        break;
      default:
        throw new ErreurSaisie(`Caractère inattendu : « ${c} ».`);
    }
    i++;
  }
  return jetons;
}

class Lecteur {
  private i = 0;
  constructor(private jetons: Jeton[]) {}

  private voir(): Jeton | undefined {
    return this.jetons[this.i];
  }

  private estOp(v: string): boolean {
    const j = this.voir();
    return j !== undefined && j.t === 'op' && j.v === v;
  }

  lire(): Noeud {
    if (this.jetons.length === 0) throw new ErreurSaisie('La réponse est vide.');
    const n = this.somme();
    if (this.i < this.jetons.length) {
      const j = this.voir()!;
      throw new ErreurSaisie(j.t === ')' ? 'Parenthèse fermante en trop.' : 'Expression mal construite.');
    }
    return n;
  }

  // somme := terme (('+' | '-') terme)*
  private somme(): Noeud {
    const termes: { signe: 1 | -1; n: Noeud }[] = [];
    let signe: 1 | -1 = 1;
    if (this.estOp('+') || this.estOp('-')) {
      signe = this.estOp('-') ? -1 : 1;
      this.i++;
    }
    termes.push({ signe, n: this.produit() });
    while (this.estOp('+') || this.estOp('-')) {
      signe = this.estOp('-') ? -1 : 1;
      this.i++;
      termes.push({ signe, n: this.produit() });
    }
    if (termes.length === 1 && termes[0].signe === 1) return termes[0].n;
    if (termes.length === 1) return { k: 'oppose', a: termes[0].n };
    return { k: 'somme', termes };
  }

  // produit := unaire (('*' | '/' | implicite) unaire)*
  private produit(): Noeud {
    let facteurs: Noeud[] = [this.unaire()];
    const fermer = (): Noeud => (facteurs.length === 1 ? facteurs[0] : { k: 'produit', facteurs });
    for (;;) {
      const j = this.voir();
      if (j === undefined) break;
      if (j.t === 'op' && j.v === '*') {
        this.i++;
        facteurs.push(this.unaire());
      } else if (j.t === 'op' && j.v === '/') {
        this.i++;
        facteurs = [{ k: 'quotient', a: fermer(), b: this.unaire() }];
      } else if (j.t === 'var' || j.t === '(') {
        // multiplication implicite : 3x, 2(x+1), x(x+2), (x+1)(x+2)
        facteurs.push(this.puissance());
      } else if (j.t === 'num') {
        throw new ErreurSaisie('Il manque un signe entre deux nombres.');
      } else {
        break;
      }
    }
    return fermer();
  }

  // unaire := ('-' | '+') unaire | puissance
  private unaire(): Noeud {
    if (this.estOp('-')) {
      this.i++;
      return { k: 'oppose', a: this.unaire() };
    }
    if (this.estOp('+')) {
      this.i++;
      return this.unaire();
    }
    return this.puissance();
  }

  // puissance := primaire ('²' | '³' | '^' entier)*
  private puissance(): Noeud {
    let base = this.primaire();
    for (;;) {
      const j = this.voir();
      if (j?.t === 'exp') {
        this.i++;
        base = { k: 'puissance', base, exp: j.v };
      } else if (j?.t === 'op' && j.v === '^') {
        this.i++;
        let e = this.voir();
        let parenthese = false;
        if (e?.t === '(') {
          parenthese = true;
          this.i++;
          e = this.voir();
        }
        if (e?.t !== 'num' || !Number.isInteger(e.v)) throw new ErreurSaisie('L’exposant doit être un nombre entier.');
        this.i++;
        if (parenthese) {
          if (this.voir()?.t !== ')') throw new ErreurSaisie('Il manque une parenthèse fermante.');
          this.i++;
        }
        base = { k: 'puissance', base, exp: e.v };
      } else {
        return base;
      }
    }
  }

  private primaire(): Noeud {
    const j = this.voir();
    if (j === undefined) throw new ErreurSaisie('L’expression est incomplète.');
    if (j.t === 'num') {
      this.i++;
      return { k: 'num', v: j.v };
    }
    if (j.t === 'var') {
      this.i++;
      return { k: 'var' };
    }
    if (j.t === '(') {
      this.i++;
      if (this.voir()?.t === ')') throw new ErreurSaisie('Parenthèses vides.');
      const a = this.somme();
      if (this.voir()?.t !== ')') throw new ErreurSaisie('Il manque une parenthèse fermante.');
      this.i++;
      return { k: 'parentheses', a };
    }
    if (j.t === ')') throw new ErreurSaisie('Parenthèse fermante mal placée.');
    if (j.t === 'exp') throw new ErreurSaisie('Exposant mal placé.');
    throw new ErreurSaisie('Expression mal construite.');
  }
}

/** Analyse une saisie et renvoie son arbre. Lève ErreurSaisie si elle est illisible. */
export function analyser(saisie: string, options: OptionsParseur = {}): Noeud {
  const variable = options.variable === undefined ? 'x' : options.variable;
  return new Lecteur(decouper(saisie, variable)).lire();
}

// ---------- Polynômes ----------

function nettoyer(p: Poly): Poly {
  const r = p.map((c) => (Math.abs(c) < EPS ? 0 : c + 0));
  while (r.length > 1 && r[r.length - 1] === 0) r.pop();
  return r.length ? r : [0];
}

function additionner(p: Poly, q: Poly, signe = 1): Poly {
  const r: Poly = [];
  for (let i = 0; i < Math.max(p.length, q.length); i++) r[i] = (p[i] ?? 0) + signe * (q[i] ?? 0);
  return nettoyer(r);
}

function multiplier(p: Poly, q: Poly): Poly {
  const r: Poly = new Array(p.length + q.length - 1).fill(0);
  p.forEach((a, i) => q.forEach((b, j) => (r[i + j] += a * b)));
  const n = nettoyer(r);
  if (n.length - 1 > DEGRE_MAX) throw new ErreurSaisie('Expression de degré trop élevé.');
  return n;
}

export function versPoly(n: Noeud): Poly {
  switch (n.k) {
    case 'num':
      return [n.v];
    case 'var':
      return [0, 1];
    case 'parentheses':
      return versPoly(n.a);
    case 'oppose':
      return nettoyer(versPoly(n.a).map((c) => -c));
    case 'somme':
      return n.termes.reduce<Poly>((acc, t) => additionner(acc, versPoly(t.n), t.signe), [0]);
    case 'produit':
      return n.facteurs.reduce<Poly>((acc, f) => multiplier(acc, versPoly(f)), [1]);
    case 'quotient': {
      const b = versPoly(n.b);
      if (b.length > 1) throw new ErreurSaisie('On ne peut diviser que par un nombre.');
      if (Math.abs(b[0]) < EPS) throw new ErreurSaisie('Division par zéro.');
      return nettoyer(versPoly(n.a).map((c) => c / b[0]));
    }
    case 'puissance': {
      if (n.exp < 0 || n.exp > DEGRE_MAX) throw new ErreurSaisie('Exposant trop grand.');
      let r: Poly = [1];
      const base = versPoly(n.base);
      for (let i = 0; i < n.exp; i++) r = multiplier(r, base);
      return r;
    }
  }
}

/** Raccourci : saisie → polynôme. */
export function polynome(saisie: string, options: OptionsParseur = {}): Poly {
  return versPoly(analyser(saisie, options));
}

export function degre(p: Poly): number {
  return nettoyer(p).length - 1;
}

export function egaux(p: Poly, q: Poly): boolean {
  const d = additionner(p, q, -1);
  return d.every((c) => Math.abs(c) < 1e-7);
}

export function evaluer(p: Poly, x: number): number {
  return p.reduce((acc, c, i) => acc + c * x ** i, 0);
}

// ---------- Polynômes exacts (fractions) ----------


/** Polynôme à coefficients rationnels exacts, indice = degré. */
export type PolyExact = Q.Rationnel[];

function nettoyerExact(p: PolyExact): PolyExact {
  const r = [...p];
  while (r.length > 1 && Q.estNul(r[r.length - 1])) r.pop();
  return r.length ? r : [Q.ZERO];
}

function multiplierExact(p: PolyExact, q: PolyExact): PolyExact {
  const r: PolyExact = new Array(p.length + q.length - 1).fill(Q.ZERO);
  p.forEach((a, i) => q.forEach((b, j) => (r[i + j] = Q.plus(r[i + j], Q.fois(a, b)))));
  const n = nettoyerExact(r);
  if (n.length - 1 > DEGRE_MAX) throw new ErreurSaisie('Expression de degré trop élevé.');
  return n;
}

function additionnerExact(p: PolyExact, q: PolyExact, signe: 1 | -1): PolyExact {
  const r: PolyExact = [];
  for (let i = 0; i < Math.max(p.length, q.length); i++) {
    const b = q[i] ?? Q.ZERO;
    r[i] = Q.plus(p[i] ?? Q.ZERO, signe === 1 ? b : Q.oppose(b));
  }
  return nettoyerExact(r);
}

/** Comme versPoly, mais en calcul exact : 1/3 + 1/6 donne exactement 1/2. */
export function versPolyExact(n: Noeud): PolyExact {
  switch (n.k) {
    case 'num':
      return [Q.depuisNombre(n.v)];
    case 'var':
      return [Q.ZERO, Q.UN];
    case 'parentheses':
      return versPolyExact(n.a);
    case 'oppose':
      return nettoyerExact(versPolyExact(n.a).map(Q.oppose));
    case 'somme':
      return n.termes.reduce<PolyExact>((acc, t) => additionnerExact(acc, versPolyExact(t.n), t.signe), [Q.ZERO]);
    case 'produit':
      return n.facteurs.reduce<PolyExact>((acc, f) => multiplierExact(acc, versPolyExact(f)), [Q.UN]);
    case 'quotient': {
      const b = versPolyExact(n.b);
      if (b.length > 1) throw new ErreurSaisie('On ne peut diviser que par un nombre.');
      if (Q.estNul(b[0])) throw new ErreurSaisie('Division par zéro.');
      return nettoyerExact(versPolyExact(n.a).map((c) => Q.divise(c, b[0])));
    }
    case 'puissance': {
      if (n.exp < 0 || n.exp > DEGRE_MAX) throw new ErreurSaisie('Exposant trop grand.');
      let r: PolyExact = [Q.UN];
      const base = versPolyExact(n.base);
      for (let i = 0; i < n.exp; i++) r = multiplierExact(r, base);
      return r;
    }
  }
}

export function egauxExact(p: PolyExact, q: PolyExact): boolean {
  const a = nettoyerExact(p), b = nettoyerExact(q);
  return a.length === b.length && a.every((c, i) => Q.egal(c, b[i]));
}

/** Valeur exacte d'une saisie numérique (lève ErreurSaisie si elle contient la variable). */
export function valeurExacte(saisie: string): Q.Rationnel {
  const p = versPolyExact(analyser(saisie, { variable: null }));
  if (p.length > 1) throw new ErreurSaisie('La réponse doit être un nombre.');
  return p[0];
}
