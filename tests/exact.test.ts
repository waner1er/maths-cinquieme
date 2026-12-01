import { describe, expect, it } from 'vitest';
import * as Q from '../src/lib/rationnel';
import { analyser, versPolyExact, egauxExact, valeurExacte, polynome, ErreurSaisie } from '../src/lib/parser';
import { ecritureFraction, estIrreductible } from '../src/lib/forme';
import { avecGraine, alea } from '../src/lib/hasard';
import { creerSerie, cle } from '../src/lib/serie';
import { THEMES } from '../src/lib/themes';

const V = (s: string) => Q.texte(valeurExacte(s));

describe('rationnels', () => {
  it('réduit et normalise le signe', () => {
    expect(Q.texte(Q.rat(6, 8))).toBe('3/4');
    expect(Q.texte(Q.rat(3, -6))).toBe('−1/2');
    expect(Q.texte(Q.rat(10, 5))).toBe('2');
    expect(() => Q.rat(1, 0)).toThrow();
  });
  it('convertit les décimaux sans erreur binaire', () => {
    expect(Q.texte(Q.depuisNombre(0.1))).toBe('1/10');
    expect(Q.texte(Q.depuisNombre(-2.25))).toBe('−9/4');
    expect(Q.texte(Q.depuisNombre(1e-7))).toBe('1/10000000');
  });
  it('compare', () => {
    expect(Q.compare(Q.rat(2, 3), Q.rat(3, 4))).toBe(-1);
    expect(Q.compare(Q.rat(-1, 2), Q.rat(-2, 3))).toBe(1);
  });
});

describe('calcul exact dans le parseur', () => {
  it('fractions', () => {
    expect(V('1/3 + 1/6')).toBe('1/2');
    expect(V('2/3 - 3/4')).toBe('−1/12');
    expect(V('3/4 × 2/9')).toBe('1/6');
    expect(V('(1/2)²')).toBe('1/4');
    expect(V('0,1 + 0,2')).toBe('3/10');
    expect(V('5 : 4')).toBe('5/4');
  });
  it('1/3 × 3 vaut exactement 1, là où les décimaux approchent', () => {
    expect(V('1/3 × 3')).toBe('1');
    expect(egauxExact(versPolyExact(analyser('x/3 + x/6')), versPolyExact(analyser('x/2')))).toBe(true);
    expect(egauxExact(versPolyExact(analyser('x/3')), versPolyExact(analyser('0,33x')))).toBe(false);
  });
  it('les expressions littérales restent refusées comme nombres', () => {
    expect(() => valeurExacte('2/x')).toThrow(ErreurSaisie);
  });
  it('reste cohérent avec le calcul décimal', () => {
    for (const s of ['2x² + 3x - 1', '3(x+2) - 4(x-1)', '0,5x + 1,2']) {
      const exact = versPolyExact(analyser(s)).map(Q.versNombre);
      polynome(s).forEach((c, i) => expect(exact[i]).toBeCloseTo(c));
    }
  });
});

describe('écriture fractionnaire', () => {
  const F = (s: string) => ecritureFraction(analyser(s, { variable: null }));
  const I = (s: string) => estIrreductible(analyser(s, { variable: null }));
  it('reconnaît a/b, −a/b et les entiers', () => {
    expect(F('3/4')).toEqual({ num: 3, den: 4 });
    expect(F('-3/4')).toEqual({ num: -3, den: 4 });
    expect(F('7')).toEqual({ num: 7, den: 1 });
    expect(F('0,75')).toBeNull();
    expect(F('1/2 + 1/4')).toBeNull();
  });
  it('irréductible', () => {
    expect(I('3/4')).toBe(true);
    expect(I('6/8')).toBe(false);
    expect(I('−5/15')).toBe(false);
    expect(I('2')).toBe(true);
    expect(I('4/2')).toBe(false);
  });
});

describe('hasard avec graine', () => {
  it('la même graine donne la même série', () => {
    const t = THEMES.find((x) => x.id === 'reduire')!;
    const a = avecGraine('2026-12-01', () => creerSerie(t.generateur, 'rouge').map(cle));
    const b = avecGraine('2026-12-01', () => creerSerie(t.generateur, 'rouge').map(cle));
    const c = avecGraine('2026-12-02', () => creerSerie(t.generateur, 'rouge').map(cle));
    expect(a).toEqual(b);
    expect(a).not.toEqual(c);
  });
  it('la source par défaut est rétablie', () => {
    const v = avecGraine(1, () => alea());
    expect(avecGraine(1, () => alea())).toBe(v);
    expect(alea()).not.toBe(v);
  });
});
