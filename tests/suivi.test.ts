/** Version locale : ce que les réponses d'un élève disent de lui, et les conseils. */
import { describe, expect, it } from 'vitest';
import { INFOS_THEMES } from '../src/lib/catalogue';
import { bilanNotions, conseils, difficultes, etatTheme, palierConseille, themeParId, type Reponse, type Serie, type Suivi } from '../src/lib/suivi';
import type { Niveau } from '../src/lib/types';

const JOUR = 86_400_000;
const LE = 1_000 * JOUR;
const reponses = (notion: string, points: number[], plus: Partial<Reponse> = {}): Reponse[] => points.map((p, i) => ({ serie: 's', notion, niveau: 'orange' as Niveau, points: p, piege: null, duree: 5000, le: LE + i, ...plus }));
const serie = (plus: Partial<Serie>): Serie => ({ id: 's', theme: 'priorites', niveau: 'vert', mode: 'theme', taille: 10, le: LE, ressenti: null, faites: 10, points: 10, ...plus });
const suivi = (plus: Partial<Suivi> = {}): Suivi => ({ reponses: [], series: [], cours: {}, ...plus });
const bilan = (s: Suivi, notion: string) => bilanNotions(s).get(notion)!;

describe('bilan des notions', () => {
  it('ne juge pas sur une ou deux réponses', () => {
    const b = bilan(suivi({ reponses: reponses('diviseurs', [1, 1]) }), 'diviseurs');
    expect([b.etat, b.difficulte]).toEqual(['nouveau', null]);
  });
  it('acquis : régulier, et au moins au palier Moyen', () => {
    expect(bilan(suivi({ reponses: reponses('diviseurs', [1, 1, 1, 1, 1]) }), 'diviseurs')).toMatchObject({ etat: 'acquis', difficulte: 1 });
    expect(bilan(suivi({ reponses: reponses('diviseurs', [1, 1, 1, 1, 1], { niveau: 'vert' }) }), 'diviseurs').etat).toBe('en-route');
  });
  it('à revoir : moins d’une réponse juste sur deux', () => {
    expect(bilan(suivi({ reponses: reponses('diviseurs', [0, 0, 1, 0]) }), 'diviseurs')).toMatchObject({ etat: 'a-revoir', difficulte: 5, erreurs: 3 });
  });
  it('un progrès efface les vieilles erreurs', () => {
    const avant = bilan(suivi({ reponses: reponses('diviseurs', [0, 0, 0, 0]) }), 'diviseurs');
    const apres = bilan(suivi({ reponses: reponses('diviseurs', [0, 0, 0, 0, ...Array(20).fill(1)]) }), 'diviseurs');
    expect(avant.etat).toBe('a-revoir');
    expect(apres.etat).toBe('acquis');
  });
  it('série trouvée difficile : la note monte d’un cran', () => {
    const r = reponses('diviseurs', [1, 1, 1, 1, 1]);
    expect(bilan(suivi({ reponses: r, series: [serie({ theme: 'arithmetique', ressenti: 3 })] }), 'diviseurs').difficulte).toBe(2);
  });
  it('retient l’erreur qui revient', () => {
    expect(bilan(suivi({ reponses: reponses('diviseurs', [0, 0, 1], { piege: 'diviseurs-oublies' }) }), 'diviseurs').piege).toEqual({ id: 'diviseurs-oublies', fois: 2 });
  });
  it('ignore une notion qui n’existe plus', () => {
    expect(bilanNotions(suivi({ reponses: reponses('inconnue', [1]) })).size).toBe(0);
  });
  it('un thème prend l’état de sa notion la plus fragile', () => {
    const t = themeParId('arithmetique')!;
    expect(etatTheme(t, bilanNotions(suivi()))).toBe('nouveau');
    const r = t.notions.flatMap((n) => reponses(n, [1, 1, 1, 1, 1]));
    expect(etatTheme(t, bilanNotions(suivi({ reponses: r })))).toBe('acquis');
    expect(etatTheme(t, bilanNotions(suivi({ reponses: [...r, ...reponses('diviseurs', [0, 0, 0, 0, 0, 0], { le: LE + JOUR })] })))).toBe('a-revoir');
  });
});

describe('difficultés', () => {
  it('de la plus difficile à la moins difficile, les incertaines à la fin', () => {
    const r = [...reponses('diviseurs', [1, 0, 1, 0]), ...reponses('relatifs-addition', [0, 0, 0]), ...reponses('multiples', [0, 0])];
    expect(difficultes(bilanNotions(suivi({ reponses: r }))).map((b) => b.notion)).toEqual(['relatifs-addition', 'diviseurs', 'multiples']);
  });
  it('trop dur : le palier d’en dessous ; jamais le Défi', () => {
    const palier = (points: number[], niveau: Niveau) => palierConseille(bilan(suivi({ reponses: reponses('diviseurs', points, { niveau }) }), 'diviseurs'));
    expect(palier([0, 0, 0], 'orange')).toBe('vert');
    expect(palier([1, 0, 1], 'orange')).toBe('orange');
    expect(palier([0, 0, 0], 'decouverte')).toBe('decouverte');
    expect(palier([1, 0, 1], 'defi')).toBe('rouge');
  });
});

describe('conseils', () => {
  it('élève tout neuf : commencer par le premier cours', () => {
    const c = conseils(suivi(), LE);
    expect(c).toHaveLength(1);
    expect(c[0]).toMatchObject({ type: 'decouvrir', theme: INFOS_THEMES[0], niveau: 'decouverte', cours: true });
  });
  it('une difficulté passe avant tout, cours d’abord', () => {
    const r = reponses('relatifs-addition', [0, 0, 1, 0]);
    expect(conseils(suivi({ reponses: r }), LE)[0]).toMatchObject({ type: 'revoir', notion: 'relatifs-addition', cours: true });
    // Cours relu depuis : place aux exercices.
    expect(conseils(suivi({ reponses: r, cours: { relatifs: LE + JOUR } }), LE)[0]).toMatchObject({ type: 'revoir', cours: false });
  });
  it('pas de cours conseillé pour un automatisme', () => {
    const r = reponses('tables', [0, 0, 0]);
    const c = conseils(suivi({ reponses: r }), LE).find((x) => x.theme.chapitre === 'Automatismes');
    if (c) expect(c.cours).toBe(false);
  });
  it('8 sur 10 à la dernière série complète : le palier suivant', () => {
    const monter = (s: Partial<Serie>) => conseils(suivi({ series: [serie(s)] }), LE).find((c) => c.type === 'monter')?.niveau;
    expect(monter({ points: 8 })).toBe('orange');
    expect(monter({ points: 7.5 })).toBeUndefined();
    expect(monter({ points: 8, faites: 9 })).toBeUndefined();
    expect(monter({ points: 5, taille: 5, faites: 5, mode: 'ciblee' })).toBeUndefined();
    expect(monter({ niveau: 'defi' })).toBeUndefined();
  });
  it('rafraîchir après deux semaines', () => {
    const r = reponses('diviseurs', [1, 1, 1, 1, 1]);
    const types = (apres: number) => conseils(suivi({ reponses: r }), LE + apres * JOUR).map((c) => c.type);
    expect(types(10)).not.toContain('rafraichir');
    expect(types(20)).toContain('rafraichir');
  });
  it('un seul conseil par thème, quatre au plus', () => {
    const r = INFOS_THEMES.flatMap((t) => t.notions.flatMap((n) => reponses(n, [0, 1, 0])));
    const c = conseils(suivi({ reponses: r }), LE + 30 * JOUR);
    expect(c.length).toBeLessThanOrEqual(4);
    expect(new Set(c.map((x) => x.theme.id)).size).toBe(c.length);
  });
});
