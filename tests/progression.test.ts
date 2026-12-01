import { describe, expect, it } from 'vitest';
import { suggestion } from '../src/lib/progression';
import type { SerieJouee } from '../src/lib/stockage';
import type { Niveau } from '../src/lib/types';

const serie = (score: number, niveau: Niveau = 'vert', theme = 'reduire'): SerieJouee => ({ theme, niveau, score, total: 10, date: '2026-12-01T10:00:00Z', erreurs: [] });

describe('suggestion de palier', () => {
  it('rien sans historique ni pour un score moyen', () => {
    expect(suggestion([], 'reduire', 'vert')).toBeNull();
    expect(suggestion([serie(6)], 'reduire', 'vert')).toBeNull();
    expect(suggestion([serie(7), serie(9)], 'reduire', 'vert')).toBeNull();
  });

  it('une seule série à 8/10 ne suffit pas pour monter', () => {
    expect(suggestion([serie(9)], 'reduire', 'vert')).toBeNull();
  });

  it('deux séries de suite à 8/10 ou plus : palier suivant', () => {
    const s = suggestion([serie(8), serie(10)], 'reduire', 'vert')!;
    expect(s.type).toBe('monter');
    expect(s.paliers).toEqual(['orange']);
    expect(suggestion([serie(8, 'decouverte'), serie(9, 'decouverte')], 'reduire', 'decouverte')!.paliers).toEqual(['vert']);
    expect(suggestion([serie(9, 'rouge'), serie(8, 'rouge')], 'reduire', 'rouge')!.paliers).toEqual(['defi']);
  });

  it('ne compte que le même thème et le même palier', () => {
    const h = [serie(9), serie(9, 'orange'), serie(9, 'vert', 'carres')];
    expect(suggestion(h, 'reduire', 'vert')).toBeNull();
    expect(suggestion([serie(9), serie(9, 'orange'), serie(9)], 'reduire', 'vert')!.type).toBe('monter');
  });

  it('les deux dernières séries comptent, pas les plus anciennes', () => {
    expect(suggestion([serie(9), serie(9), serie(6)], 'reduire', 'vert')).toBeNull();
  });

  it('défi réussi deux fois : thème maîtrisé', () => {
    const s = suggestion([serie(8, 'defi'), serie(8, 'defi')], 'reduire', 'defi')!;
    expect(s.type).toBe('maitrise');
    expect(s.paliers).toEqual([]);
  });

  it('sous 5/10 : palier inférieur ou exemples résolus', () => {
    expect(suggestion([serie(4, 'rouge')], 'reduire', 'rouge')!.paliers).toEqual(['orange', 'decouverte']);
    expect(suggestion([serie(2, 'orange')], 'reduire', 'orange')!.paliers).toEqual(['vert', 'decouverte']);
    expect(suggestion([serie(4)], 'reduire', 'vert')!.paliers).toEqual(['decouverte']);
    const d = suggestion([serie(3, 'decouverte')], 'reduire', 'decouverte')!;
    expect(d.type).toBe('descendre');
    expect(d.paliers).toEqual([]);
    expect(suggestion([serie(5)], 'reduire', 'vert')).toBeNull();
  });

  it('la baisse l’emporte sur deux bonnes séries plus anciennes', () => {
    expect(suggestion([serie(9), serie(9), serie(3)], 'reduire', 'vert')!.type).toBe('descendre');
  });
});
