import { describe, expect, it } from 'vitest';
import { suggestion } from '../src/lib/progression';

describe('suggestion de palier (série jouée seulement)', () => {
  it('rien pour un score moyen ou une série vide', () => {
    expect(suggestion(6, 10, 'vert')).toBeNull();
    expect(suggestion(7.5, 10, 'vert')).toBeNull();
    expect(suggestion(5, 10, 'vert')).toBeNull();
    expect(suggestion(0, 0, 'vert')).toBeNull();
    expect(suggestion(Number.NaN, 10, 'vert')).toBeNull();
  });

  it('8/10 ou plus : palier suivant', () => {
    expect(suggestion(8, 10, 'vert')).toMatchObject({ type: 'monter', paliers: ['orange'] });
    expect(suggestion(10, 10, 'decouverte')).toMatchObject({ type: 'monter', paliers: ['vert'] });
    expect(suggestion(9, 10, 'rouge')).toMatchObject({ type: 'monter', paliers: ['defi'] });
    expect(suggestion(8, 10, 'vert')!.message).toMatch(/Moyen/);
  });

  it('Défi réussi : thème maîtrisé', () => {
    expect(suggestion(8.5, 10, 'defi')).toMatchObject({ type: 'maitrise', paliers: [] });
  });

  it('sous 5/10 : bilan et palier inférieur', () => {
    expect(suggestion(4.5, 10, 'orange')).toMatchObject({ type: 'descendre', paliers: ['vert'], methode: true });
    expect(suggestion(2, 10, 'decouverte')).toMatchObject({ type: 'descendre', paliers: [], methode: true });
  });

  it('fonctionne sur une courte série (5 questions)', () => {
    expect(suggestion(4, 5, 'vert')?.type).toBe('monter');
    expect(suggestion(2, 5, 'vert')?.type).toBe('descendre');
  });
});
