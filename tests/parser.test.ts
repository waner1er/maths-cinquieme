import { describe, expect, it } from 'vitest';
import { analyser, polynome, egaux, evaluer, ErreurSaisie } from '../src/lib/parser';
import { estReduite, estDeveloppee, factorisation, puissanceDeNombre } from '../src/lib/forme';

const P = (s: string, variable: 'x' | 'n' | null = 'x') => polynome(s, { variable });

describe('parseur : nombres', () => {
  it('entiers et décimaux, virgule ou point', () => {
    expect(P('12')).toEqual([12]);
    expect(P('3,5')).toEqual([3.5]);
    expect(P('3.5')).toEqual([3.5]);
    expect(P(',5')).toEqual([0.5]);
  });
  it('priorités opératoires', () => {
    expect(P('2+3*4')).toEqual([14]);
    expect(P('2×3²')).toEqual([18]);
    expect(P('(2×3)²')).toEqual([36]);
    expect(P('3² + 4²')).toEqual([25]);
    expect(P('10³')).toEqual([1000]);
    expect(P('10^3')).toEqual([1000]);
    expect(P('2^(3)')).toEqual([8]);
    expect(P('12 − 2 × 3')).toEqual([6]);
    expect(P('12 / 4 × 3')).toEqual([9]);
    expect(P('0,5²')[0]).toBeCloseTo(0.25);
  });
  it('signe moins : −3² = −9 mais (−3)² = 9', () => {
    expect(P('-3²')).toEqual([-9]);
    expect(P('(−3)²')).toEqual([9]);
    expect(P('2 × −3')).toEqual([-6]);
    expect(P('5 – 8')).toEqual([-3]);
  });
  it('en mode numérique, x est un signe de multiplication', () => {
    expect(P('2x3', null)).toEqual([6]);
    expect(P('4 X 5', null)).toEqual([20]);
  });
  it('les espaces sont ignorés', () => {
    expect(P('  2  +   3 ')).toEqual([5]);
  });
});

describe('parseur : expressions littérales', () => {
  it('multiplication implicite', () => {
    expect(P('3x')).toEqual([0, 3]);
    expect(P('2(x+1)')).toEqual([2, 2]);
    expect(P('x(x+3)')).toEqual([0, 3, 1]);
    expect(P('(x+1)(x+2)')).toEqual([2, 3, 1]);
    expect(P('3 × x')).toEqual([0, 3]);
    expect(P('3*x')).toEqual([0, 3]);
  });
  it('puissances de la variable', () => {
    expect(P('x²')).toEqual([0, 0, 1]);
    expect(P('x^2')).toEqual([0, 0, 1]);
    expect(P('2x² + 3')).toEqual([3, 0, 2]);
    expect(P('-x²')).toEqual([0, 0, -1]);
    expect(P('(2x)²')).toEqual([0, 0, 4]);
  });
  it('décimaux et majuscules', () => {
    const p = P('0,5X + 1.2x - 0,3');
    expect(p[0]).toBeCloseTo(-0.3);
    expect(p[1]).toBeCloseTo(1.7);
  });
  it('variable n', () => {
    expect(P('2n + 2', 'n')).toEqual([2, 2]);
    expect(P('n²+n', 'n')).toEqual([0, 1, 1]);
  });
  it('équivalence : 6 + 3x = 3x + 6 = 3(x + 2)', () => {
    expect(egaux(P('6 + 3x'), P('3x + 6'))).toBe(true);
    expect(egaux(P('6 + 3x'), P('3(x + 2)'))).toBe(true);
    expect(egaux(P('2(x+3)'), P('2x+3'))).toBe(false);
    expect(egaux(P('0,1x + 0,2x'), P('0,3x'))).toBe(true);
  });
  it('évaluation', () => {
    expect(evaluer(P('2x² + 3'), 4)).toBe(35);
    expect(evaluer(P('x² - 1'), -2)).toBe(3);
  });
});

describe('parseur : erreurs de saisie', () => {
  const invalides = ['', '   ', '3+', '(x+1', 'x+1)', '2..3', '3 4', '()', 'x^y', 'y + 2', '3 = x', '4/0', '1/x', 'x^9'];
  for (const s of invalides) {
    it(`refuse « ${s} »`, () => {
      expect(() => P(s)).toThrow(ErreurSaisie);
    });
  }
});

describe('forme réduite', () => {
  const R = (s: string) => estReduite(analyser(s));
  it('accepte les expressions réduites', () => {
    for (const s of ['5x', '8x + 3', '3 + 8x', '-x + 2', 'x² + 2x − 1', '0,5x', '0', '7', 'x', '2x²', 'x × 3']) {
      expect(R(s), s).toBe(true);
    }
  });
  it('refuse les expressions non réduites', () => {
    for (const s of ['3x + 2x', '2x + 3 + 1', '2 × 3x', '3(x+1)', 'x + x', '2x + 0', '(3x)²', '2³x', 'x·x']) {
      expect(R(s), s).toBe(false);
    }
  });
});

describe('forme développée', () => {
  it('sans parenthèses contenant une somme', () => {
    expect(estDeveloppee(analyser('3x + 6'))).toBe(true);
    expect(estDeveloppee(analyser('(−3)x + 6'))).toBe(true);
    expect(estDeveloppee(analyser('3(x + 2)'))).toBe(false);
    expect(estDeveloppee(analyser('1 + 2(x − 1)'))).toBe(false);
  });
});

describe('forme factorisée', () => {
  const F = (s: string) => factorisation(analyser(s));
  it('reconnaît un produit k(...)', () => {
    expect(F('3(x + 2)')).toBe('factorisee');
    expect(F('(x + 2) × 3')).toBe('factorisee');
    expect(F('−4(x − 3)')).toBe('factorisee');
    expect(F('x(x + 3)')).toBe('factorisee');
    expect(F('3x(2x − 3)')).toBe('factorisee');
    expect(F('0,5(x + 3)')).toBe('factorisee');
  });
  it('refuse ce qui n’est pas un produit', () => {
    expect(F('3x + 6')).toBe('non');
    expect(F('3(x + 1) + 3')).toBe('non');
    expect(F('3 × 2x')).toBe('non');
  });
  it('détecte une factorisation incomplète', () => {
    expect(F('3(2x + 4)')).toBe('incomplete');
    expect(F('3(x² + 2x)')).toBe('incomplete');
  });
});

describe('écriture en puissance', () => {
  it('reconnaît a² et a³', () => {
    expect(puissanceDeNombre(analyser('7²', { variable: null }))).toEqual({ base: 7, exp: 2 });
    expect(puissanceDeNombre(analyser('5^3', { variable: null }))).toEqual({ base: 5, exp: 3 });
    expect(puissanceDeNombre(analyser('49', { variable: null }))).toBeNull();
    expect(puissanceDeNombre(analyser('7 × 7', { variable: null }))).toBeNull();
  });
});
