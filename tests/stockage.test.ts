import { describe, expect, it } from 'vitest';
import { Stockage, CLE, HISTORIQUE_MAX, valider, type Support } from '../src/lib/stockage';
import { THEMES } from '../src/lib/themes';
import { DOMAINES } from '../src/lib/types';

/** Faux localStorage en mémoire. */
function memoire(initial: Record<string, string> = {}, bloque = false): Support & { donnees: Map<string, string> } {
  const donnees = new Map(Object.entries(initial));
  return {
    donnees,
    getItem: (k) => donnees.get(k) ?? null,
    setItem: (k, v) => {
      if (bloque) throw new Error('QuotaExceededError');
      donnees.set(k, v);
    },
    key: (i) => [...donnees.keys()][i] ?? null,
    get length() {
      return donnees.size;
    },
  };
}

const serie = (theme: string, niveau: string, score: number) => ({ theme, niveau, score, total: 10, erreurs: [] });

describe('stockage v2', () => {
  it('reprend les records de l’ancien format', () => {
    const m = memoire({ 'maths5e:record:reduire:rouge': '7', 'maths5e:record:carres:vert': '10', autre: 'x' });
    const s = new Stockage(m);
    expect(s.record('reduire', 'rouge')).toBe(7);
    expect(s.record('carres', 'vert')).toBe(10);
    expect(s.record('carres', 'orange')).toBeNull();
    expect(valider(JSON.parse(m.donnees.get(CLE)!))).not.toBeNull();
  });

  it('enregistre une série, garde le meilleur score et signale le record', () => {
    const m = memoire();
    const s = new Stockage(m);
    expect(s.enregistrerSerie(serie('reduire', 'vert', 6))).toBe(true);
    expect(s.enregistrerSerie(serie('reduire', 'vert', 4))).toBe(false);
    expect(s.enregistrerSerie(serie('reduire', 'vert', 9))).toBe(true);
    expect(s.record('reduire', 'vert')).toBe(9);
    expect(s.profil.historique).toHaveLength(3);
    // relu depuis le support
    expect(new Stockage(m).record('reduire', 'vert')).toBe(9);
  });

  it('limite la taille de l’historique', () => {
    const s = new Stockage(memoire());
    for (let i = 0; i < HISTORIQUE_MAX + 20; i++) s.enregistrerSerie(serie('carres', 'vert', i % 11));
    expect(s.profil.historique).toHaveLength(HISTORIQUE_MAX);
  });

  it('fonctionne sans stockage, ou avec un stockage plein', () => {
    const sans = new Stockage(null);
    expect(sans.enregistrerSerie(serie('carres', 'vert', 5))).toBe(true);
    expect(sans.record('carres', 'vert')).toBe(5);
    const plein = new Stockage(memoire({}, true));
    expect(plein.enregistrerSerie(serie('carres', 'vert', 5))).toBe(true);
    expect(plein.record('carres', 'vert')).toBe(5);
  });

  it('ignore des données corrompues', () => {
    const s = new Stockage(memoire({ [CLE]: '{pas du json', 'maths5e:record:carres:vert': '3' }));
    expect(s.record('carres', 'vert')).toBe(3);
    expect(valider({ version: 1 })).toBeNull();
  });
});

describe('registre', () => {
  it('chaque thème est relié au programme et à un domaine', () => {
    const chapitres = DOMAINES.flatMap((d) => d.chapitres);
    for (const t of THEMES) {
      expect(t.attendus.length, t.id).toBeGreaterThan(0);
      expect(chapitres).toContain(t.chapitre);
    }
    expect(new Set(THEMES.map((t) => t.id)).size).toBe(THEMES.length);
  });
});
