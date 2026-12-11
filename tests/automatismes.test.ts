/** Phase 4 : automatismes, série mélangée, défi du jour, chronomètre. */
import { describe, expect, it } from 'vitest';
import { AUTOMATISMES, THEMES, TOUS_LES_THEMES, theme, themeDeNotion } from '../src/lib/themes';
import { creerSerieAutomatismes, dateDuJour, defiDuJour, PALIERS_DU_JOUR } from '../src/lib/automatismes';
import { Chronometre, formatCourt, formatLong, parQuestion, reglages } from '../src/lib/chrono';
import { cle, difficulte } from '../src/lib/serie';
import { alea, avecGraine } from '../src/lib/hasard';
import { analyser, versPoly } from '../src/lib/parser';
import { ORDRE_NIVEAUX, type Question } from '../src/lib/types';

const N = 400;
const gen = (id: string) => theme(id)!.generateur;
const texte = (html: string) => html.replace(/<[^>]+>/g, ' ');
const valeur = (s: string) => versPoly(analyser(s.replace(/−/g, '-'), { variable: null }))[0];

describe('registre des automatismes', () => {
  it('neuf automatismes, identifiants « auto- », hors de la grille des chapitres', () => {
    expect(AUTOMATISMES.map((t) => t.id)).toEqual(['auto-tables', 'auto-carres', 'auto-decimaux', 'auto-fractions', 'auto-pourcentages', 'auto-divisibilite', 'auto-droites', 'auto-probabilites', 'auto-symetries']);
    for (const t of AUTOMATISMES) {
      expect(t.chapitre).toBe('Automatismes');
      expect(THEMES).not.toContain(t);
      expect(theme(t.id)).toBe(t);
      for (const n of t.notions) expect(themeDeNotion(n)).toBe(t);
    }
    const ids = TOUS_LES_THEMES.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('les identifiants des thèmes existants ne changent pas', () => {
    expect(THEMES.map((t) => t.id)).toEqual(['priorites', 'arithmetique', 'relatifs', 'fractions-egales', 'fractions-comparer', 'fractions-addition', 'fractions-quantite', 'carres', 'formules', 'programmes', 'substitution', 'somme-produit', 'vrai-faux', 'demontrer', 'developper', 'reduire', 'equations', 'problemes', 'motifs', 'proportionnalite', 'pourcentages', 'ratio', 'effectifs', 'moyenne', 'diagrammes', 'probabilites-vocabulaire', 'probabilites', 'tableaux-valeurs', 'courbes', 'abscisses', 'coordonnees', 'aires', 'conversions', 'volumes', 'solides', 'triangles', 'angles', 'symetrie-centrale', 'variables', 'entrees-sorties', 'boucles', 'conditions', 'boucles-conditions', 'lutin', 'lutin-boucles']);
    expect(ORDRE_NIVEAUX).toEqual(['decouverte', 'vert', 'orange', 'rouge', 'defi']);
  });

  it('les questions sont courtes : une ou deux étapes de correction', () => {
    for (const t of AUTOMATISMES) {
      for (const niveau of ORDRE_NIVEAUX) {
        for (let i = 0; i < N; i++) {
          const q = t.generateur.generate(niveau);
          expect(q.correction.length, q.enonce).toBeLessThanOrEqual(2);
        }
      }
    }
  });
});

describe('justesse des réponses, recalculées autrement', () => {
  const tirages = (id: string, f: (q: Question) => void) => {
    for (const niveau of ORDRE_NIVEAUX) for (let i = 0; i < N; i++) {
      const q = gen(id).generate(niveau);
      if (!q.origine) f(q);
    }
  };

  it('tables : produit, facteur manquant, division', () => {
    tirages('auto-tables', (q) => {
      const e = q.expression!;
      const m = e.match(/^(\d+) × \? = (\d+)$/);
      if (m) expect(Number(m[1]) * valeur(q.reponseAttendue)).toBe(Number(m[2]));
      else expect(valeur(q.reponseAttendue)).toBeCloseTo(valeur(e), 9);
    });
  });

  it('carrés : a² et ?² = n', () => {
    tirages('auto-carres', (q) => {
      const m = q.expression!.match(/^\?² = (.+)$/);
      const r = valeur(q.reponseAttendue);
      if (m) {
        expect(r).toBeGreaterThan(0);
        expect(r * r).toBeCloseTo(valeur(m[1]), 9);
      } else expect(r).toBeCloseTo(valeur(q.expression!), 9);
    });
  });

  it('pourcentages : p % de q = q × p ÷ 100', () => {
    tirages('auto-pourcentages', (q) => {
      const [, p, x] = q.expression!.match(/^(\d+)\s%\sde\s(.+)$/u)!;
      expect(valeur(q.reponseAttendue)).toBeCloseTo((valeur(x) * Number(p)) / 100, 9);
      expect([1, 2, 5, 10, 20, 25, 30, 50, 75]).toContain(Number(p));
    });
  });

  it('divisibilité : la réponse correspond à la vraie division ; le chiffre manquant convient', () => {
    tirages('auto-divisibilite', (q) => {
      const m = texte(q.enonce).match(/^(\d+) est-il divisible par (\d+)/);
      if (m) {
        expect(q.reponseAttendue).toBe(Number(m[1]) % Number(m[2]) === 0 ? 'Oui' : 'Non');
        return;
      }
      const d = q.enonce.includes('par 9') ? 9 : 3;
      const ok = (c: number) => Number(q.expression!.replace('■', String(c))) % d === 0;
      const c = Number(q.reponseAttendue);
      expect(ok(c), q.expression).toBe(true);
      // 9 : un seul chiffre convient ; 3 : c'est le plus petit
      for (let k = 0; k < 10; k++) if (k !== c && (d === 9 || k < c)) expect(ok(k), `${q.expression} ${k}`).toBe(false);
    });
  });

  it('droites graduées : figure SVG, abscisse de A jamais écrite, réponse = étiquette + rang × pas', () => {
    tirages('auto-droites', (q) => {
      const fig = q.figure!;
      expect(fig).toMatch(/^<svg [^>]*role="img"[^>]*aria-label="[^"]+"/);
      const etiquettes = [...fig.matchAll(/<text[^>]*>([^<]+)<\/text>/g)].map((m) => m[1]).filter((t) => t !== 'A');
      expect(etiquettes).toHaveLength(2);
      expect(etiquettes).not.toContain(q.reponseAttendue);
      const rangs = [...fig.matchAll(/graduation n° (\d+) porte/g)].map((m) => Number(m[1]));
      const rangA = Number(fig.match(/point A est sur la graduation n° (\d+)/)![1]);
      const [v0, v1] = etiquettes.map(valeur);
      const pas = (v1 - v0) / (rangs[1] - rangs[0]);
      expect(valeur(q.reponseAttendue)).toBeCloseTo(v0 + (rangA - rangs[0]) * pas, 9);
    });
  });

  it('fractions : l’écriture décimale doit utiliser une virgule', () => {
    const q = avecGraine(1, () => {
      for (;;) {
        const x = gen('auto-fractions').generate('vert');
        if (x.notion === 'fraction-decimale') return x;
      }
    });
    expect(q.verifier(q.reponseAttendue).statut).toBe('juste');
    expect(q.verifier(q.expression!).statut).toBe('presque');
  });
});

describe('série mélangée', () => {
  for (const niveau of ORDRE_NIVEAUX) {
    it(`${niveau} : 10 questions distinctes, tous les automatismes, de la plus simple à la plus difficile`, () => {
      for (let i = 0; i < 40; i++) {
        const serie = creerSerieAutomatismes(niveau);
        expect(serie).toHaveLength(10);
        expect(new Set(serie.map((x) => cle(x.q))).size).toBe(10);
        const familles = serie.map((x) => x.famille.id);
        expect(new Set(familles).size).toBe(AUTOMATISMES.length);
        for (const f of new Set(familles)) expect(familles.filter((x) => x === f).length).toBeLessThanOrEqual(2);
        for (const x of serie) {
          expect(x.q.origine).toBe(x.famille.id);
          expect(x.famille.notions).toContain(x.q.notion);
          expect(x.niveau).toBe(niveau);
          expect(Boolean(x.q.exemple)).toBe(niveau === 'decouverte');
        }
        const rangs = serie.map((x) => (x.q.rang ?? 0) * 1000 + difficulte(x.q));
        expect(rangs).toEqual([...rangs].sort((a, b) => a - b));
      }
    });
  }
});

describe('défi du jour', () => {
  const resume = (date: string) => defiDuJour(date).map((x) => `${x.famille.id}|${x.niveau}|${cle(x.q)}|${x.q.reponseAttendue}`);

  it('identique pour une même date, quel que soit le hasard autour', () => {
    const a = resume('2026-12-02');
    alea();
    alea();
    const b = avecGraine('autre graine', () => resume('2026-12-02'));
    expect(b).toEqual(a);
    expect(resume('2026-12-02')).toEqual(a);
  });

  it('différent d’un jour à l’autre (sur deux mois)', () => {
    const vues = new Set<string>();
    for (let j = 0; j < 60; j++) {
      const d = new Date(2026, 11, 1 + j);
      const r = resume(dateDuJour(d)).join('\n');
      expect(vues.has(r), dateDuJour(d)).toBe(false);
      vues.add(r);
    }
  });

  it('3 faciles, 4 moyennes, 3 difficiles, dans cet ordre, sur tous les automatismes', () => {
    for (let j = 0; j < 30; j++) {
      const serie = defiDuJour(dateDuJour(new Date(2027, 0, 1 + j)));
      expect(serie.map((x) => x.niveau)).toEqual([...PALIERS_DU_JOUR]);
      expect(serie.map((x) => x.q.rang)).toEqual([1, 1, 1, 2, 2, 2, 2, 3, 3, 3]);
      expect(new Set(serie.map((x) => x.famille.id)).size).toBe(AUTOMATISMES.length);
      expect(new Set(serie.map((x) => cle(x.q))).size).toBe(10);
      for (const x of serie) expect(x.q.verifier(x.q.reponseAttendue).statut).toBe('juste');
    }
  });

  it('ne fige pas le hasard du reste de l’application', () => {
    defiDuJour('2026-12-02');
    const apres = Array.from({ length: 5 }, () => alea());
    defiDuJour('2026-12-02');
    const encore = Array.from({ length: 5 }, () => alea());
    expect(encore).not.toEqual(apres);
  });

  it('date locale au format AAAA-MM-JJ', () => {
    expect(dateDuJour(new Date(2026, 11, 2, 23, 59))).toBe('2026-12-02');
    expect(dateDuJour(new Date(2027, 0, 5, 0, 1))).toBe('2027-01-05');
  });
});

describe('chronomètre', () => {
  it('désactivé par défaut', () => {
    expect(reglages.chronometre).toBe(false);
  });

  it('compte seulement le temps où il tourne', () => {
    let t = 1000;
    const c = new Chronometre(() => t);
    expect(c.ecoule()).toBe(0);
    c.demarrer();
    t += 4000;
    expect(c.ecoule()).toBe(4000);
    c.demarrer(); // déjà lancé : ne repart pas de zéro
    t += 1000;
    c.arreter();
    expect(c.enMarche).toBe(false);
    t += 60_000; // lecture de la correction : non comptée
    expect(c.ecoule()).toBe(5000);
    c.arreter();
    c.demarrer();
    t += 2500;
    expect(c.ecoule()).toBe(7500);
  });

  it('affichages', () => {
    expect(formatCourt(0)).toBe('0:00');
    expect(formatCourt(7_900)).toBe('0:07');
    expect(formatCourt(102_000)).toBe('1:42');
    expect(formatLong(42_000)).toBe('42 s');
    expect(formatLong(65_000)).toBe('1 min 05 s');
    expect(formatLong(120_000)).toBe('2 min');
    expect(parQuestion(42_000, 10)).toBe('4,2 s');
    expect(parQuestion(40_000, 10)).toBe('4 s');
    expect(parQuestion(1000, 0)).toBe('0 s');
  });
});

describe('décision 8 : rien n’est enregistré dans le navigateur', () => {
  // Tout le code source de l'application, lu comme du texte par Vite.
  const sources = import.meta.glob('../src/**/*.{ts,astro}', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
  // Décision 10 : seule la progression de l'élève, s'il a créé son jardin (version d'essai).
  it('deux choses seulement gardées dans le navigateur : la progression et l’univers choisi', () => {
    expect(Object.keys(sources).length).toBeGreaterThan(40);
    for (const [f, code] of Object.entries(sources)) {
      if (f.endsWith('/scripts/suivi.ts')) continue;
      // L'univers (décision 11) : sa clé, et rien d'autre.
      const permis = /\/(scripts\/univers\.ts|layouts\/Layout\.astro)$/.test(f) ? code.replace(/localStorage\.(getItem\(cle\)|setItem\(cle, demande\)|setItem\(CLE_UNIVERS, u\))/g, '') : code;
      expect(permis, f).not.toMatch(/localStorage|sessionStorage|indexedDB|document\.cookie/);
    }
  });
});
