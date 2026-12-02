import { describe, expect, it } from 'vitest';
import { compterEtats, dateRelative, dernieresSeries, etatsNotions, notionsPosees, progressionParChapitre, DERNIERES_MAX, type NotionSuivie } from '../src/lib/tableau-de-bord';
import { appliquer, ajouterJours, reconstruire, type Suivi } from '../src/lib/revisions';
import { Stockage, type SerieJouee, type Support } from '../src/lib/stockage';
import { THEMES } from '../src/lib/themes';
import { CHAPITRES } from '../src/lib/types';
import { prochainExercice } from '../src/lib/prochain';

const AUJ = '2026-12-10';
const a = (j: string) => {
  const [y, m, d] = j.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
};
const iso = (j: string) => a(j).toISOString();
const MAINTENANT = a(AUJ);
const ilYa = (n: number) => ajouterJours(AUJ, -n);

function serie(theme: string, jours: number, o: Partial<SerieJouee> = {}): SerieJouee {
  return { theme, niveau: 'vert', score: 10, total: 10, date: iso(ilYa(jours)), erreurs: [], ...o };
}

const etat = (l: readonly NotionSuivie[], notion: string) => l.find((n) => n.notion === notion)!;

describe('Tableau de bord : état des notions', () => {
  it('profil vide : toutes les notions sont « pas encore travaillées »', () => {
    const l = etatsNotions([], {}, MAINTENANT);
    expect(l.length).toBe(THEMES.reduce((n, t) => n + t.notions.length, 0));
    expect(compterEtats(l)).toEqual({ 'a-revoir': 0, 'en-cours': 0, maitrisee: 0, nouvelle: l.length });
  });

  it('suit l’ordre des thèmes du programme', () => {
    const l = etatsNotions([], {}, MAINTENANT);
    expect(l.map((n) => n.notion)).toEqual(THEMES.flatMap((t) => t.notions));
  });

  it('maîtrisée après deux séries réussies sans erreur ni indice', () => {
    const h = [serie('reduire', 3, { notions: ['reduire'] })];
    expect(etat(etatsNotions(h, {}, MAINTENANT), 'reduire').etat).toBe('en-cours');
    h.push(serie('reduire', 1, { notions: ['reduire'] }));
    const n = etat(etatsNotions(h, {}, MAINTENANT), 'reduire');
    expect(n.etat).toBe('maitrisee');
    expect(n.reussites).toBe(2);
    expect(n.dernierJour).toBe(ilYa(1));
  });

  it('un indice dans la dernière série empêche la maîtrise', () => {
    const h = [serie('reduire', 3, { notions: ['reduire'] }), serie('reduire', 2, { notions: ['reduire'] }), serie('reduire', 1, { notions: ['reduire'], aides: ['reduire'], score: 9.5 })];
    const n = etat(etatsNotions(h, {}, MAINTENANT), 'reduire');
    expect(n.etat).toBe('en-cours');
    expect(n.reussites).toBe(0);
  });

  it('dans « Mes erreurs » : à revoir si due ou pas encore révisée, en cours sinon', () => {
    const suivi: Suivi = {};
    const h = [serie('reduire', 0, { notions: ['reduire'], erreurs: ['reduire'], score: 9 })];
    appliquer(suivi, [{ notion: 'reduire', niveau: 'vert', juste: false }], AUJ);
    // Ratée aujourd'hui (pas encore due) : à revoir.
    expect(etat(etatsNotions(h, suivi, MAINTENANT), 'reduire').etat).toBe('a-revoir');
    // Révisée avec succès : étape 1, à revoir dans 3 jours → en cours.
    const demain = ajouterJours(AUJ, 1);
    appliquer(suivi, [{ notion: 'reduire', niveau: 'vert', juste: true }], demain);
    expect(suivi.reduire.etape).toBe(1);
    expect(etat(etatsNotions(h, suivi, a(demain)), 'reduire').etat).toBe('en-cours');
    // Le jour de l'échéance : de nouveau à revoir.
    expect(etat(etatsNotions(h, suivi, a(ajouterJours(AUJ, 4))), 'reduire').etat).toBe('a-revoir');
  });

  it('la liste l’emporte sur les réussites : une notion de « Mes erreurs » n’est jamais maîtrisée', () => {
    const suivi: Suivi = {};
    appliquer(suivi, [{ notion: 'reduire', niveau: 'vert', juste: false }], ilYa(10));
    const h = [serie('reduire', 3, { notions: ['reduire'] }), serie('reduire', 2, { notions: ['reduire'] })];
    expect(etat(etatsNotions(h, suivi, MAINTENANT), 'reduire').etat).toBe('a-revoir');
  });

  it('sortie de « Mes erreurs » après trois révisions réussies : maîtrisée', () => {
    const suivi: Suivi = {};
    const h: SerieJouee[] = [];
    const jouer = (j: string, juste: boolean, revision: boolean) => {
      h.push({ theme: revision ? 'mes-erreurs' : 'reduire', niveau: revision ? 'revision' : 'vert', score: juste ? 1 : 0, total: 1, date: iso(j), erreurs: juste ? [] : ['reduire'], notions: ['reduire'], ...(revision ? { revision: true } : {}) });
      appliquer(suivi, [{ notion: 'reduire', niveau: 'vert', juste }], j);
    };
    const d0 = ilYa(20);
    jouer(d0, false, false);
    jouer(ajouterJours(d0, 1), true, true);
    jouer(ajouterJours(d0, 4), true, true);
    jouer(ajouterJours(d0, 11), true, true);
    expect(suivi.reduire).toBeUndefined();
    expect(etat(etatsNotions(h, suivi, MAINTENANT), 'reduire').etat).toBe('maitrisee');
  });

  it('une série de révision ne compte que pour les notions posées', () => {
    const h = [serie('mes-erreurs', 2, { niveau: 'revision', revision: true, notions: ['reduire', 'developper'] }), serie('mes-erreurs', 1, { niveau: 'revision', revision: true, notions: ['reduire'] })];
    const l = etatsNotions(h, {}, MAINTENANT);
    expect(etat(l, 'reduire').etat).toBe('maitrisee');
    expect(etat(l, 'developper').etat).toBe('en-cours');
    expect(etat(l, 'factoriser').etat).toBe('nouvelle');
  });

  it('une série ciblée sans `notions` compte pour sa notion', () => {
    const h = [serie('reduire', 2, { cible: 'reduire', total: 5, score: 5 }), serie('reduire', 1, { cible: 'reduire', total: 5, score: 5 })];
    expect(etat(etatsNotions(h, {}, MAINTENANT), 'reduire').etat).toBe('maitrisee');
  });

  it('anciennes séries complètes (sans pieges, aides ni notions) : notions du thème abordées, jamais réussies', () => {
    const anciennes: SerieJouee[] = [
      { theme: 'priorites', niveau: 'vert', score: 10, total: 10, date: iso(ilYa(5)), erreurs: [] },
      { theme: 'priorites', niveau: 'vert', score: 9, total: 10, date: iso(ilYa(4)), erreurs: ['division-decimal'] },
    ];
    const suivi = reconstruire(anciennes);
    const l = etatsNotions(anciennes, suivi, MAINTENANT);
    for (const n of ['priorites-produit', 'priorites-parentheses', 'priorites-gauche-droite']) {
      expect(etat(l, n).etat).toBe('en-cours');
      expect(etat(l, n).reussites).toBe(0);
    }
    expect(etat(l, 'division-decimal').etat).toBe('a-revoir');
    // Deux nouvelles séries (avec `notions`) suffisent ensuite à la maîtrise.
    const h = [...anciennes, serie('priorites', 2, { notions: ['priorites-produit'] }), serie('priorites', 1, { notions: ['priorites-produit'] })];
    expect(etat(etatsNotions(h, suivi, MAINTENANT), 'priorites-produit').etat).toBe('maitrisee');
  });

  it('ignore les notions inconnues et les dates illisibles', () => {
    const suivi: Suivi = {};
    appliquer(suivi, [{ notion: 'notion-disparue', niveau: 'vert', juste: false }], ilYa(2));
    const h = [serie('reduire', 1, { notions: ['notion-disparue', 'reduire'] }), { ...serie('reduire', 0, { notions: ['reduire'] }), date: 'pas une date' }];
    const l = etatsNotions(h, suivi, MAINTENANT);
    expect(l.some((n) => n.notion === 'notion-disparue')).toBe(false);
    expect(etat(l, 'reduire').reussites).toBe(1);
  });

  it('Défi : les notions des thèmes voisins posées dans la série comptent pour elles', () => {
    const h = [serie('reduire', 2, { niveau: 'defi', notions: ['reduire', 'developper'] }), serie('reduire', 1, { niveau: 'defi', notions: ['developper'] })];
    expect(etat(etatsNotions(h, {}, MAINTENANT), 'developper').etat).toBe('maitrisee');
  });
});

describe('Tableau de bord : notions posées', () => {
  it('champ `notions`, sinon notion ciblée, erreurs d’une ancienne révision, ou inconnu', () => {
    expect(notionsPosees(serie('reduire', 0, { notions: ['reduire'] }))).toEqual(['reduire']);
    expect(notionsPosees(serie('reduire', 0, { cible: 'reduire' }))).toEqual(['reduire']);
    expect(notionsPosees(serie('mes-erreurs', 0, { revision: true, erreurs: ['developper'] }))).toEqual(['developper']);
    expect(notionsPosees(serie('reduire', 0))).toBeNull();
  });
});

describe('Tableau de bord : progression par thème et par palier', () => {
  it('regroupe tous les thèmes par chapitre, dans l’ordre du programme', () => {
    const p = progressionParChapitre([], {});
    expect(p.map((c) => c.chapitre)).toEqual([...CHAPITRES]);
    expect(p.flatMap((c) => c.themes.map((t) => t.theme.id))).toEqual(THEMES.map((t) => t.id).sort((x, y) => CHAPITRES.indexOf(THEMES.find((t) => t.id === x)!.chapitre) - CHAPITRES.indexOf(THEMES.find((t) => t.id === y)!.chapitre)));
    for (const c of p) for (const t of c.themes) {
      expect(t.paliers.map((x) => x.niveau)).toEqual(['decouverte', 'vert', 'orange', 'rouge', 'defi']);
      expect(t.series).toBe(0);
      expect(t.derniereActivite).toBeNull();
    }
  });

  it('meilleur score, nombre de séries complètes et dernier jour par palier', () => {
    const h = [serie('reduire', 5, { score: 6 }), serie('reduire', 3, { score: 8.5 }), serie('reduire', 2, { niveau: 'orange', score: 7 }), serie('reduire', 1, { score: 7 })];
    const st = progressionParChapitre(h, { reduire: { vert: 8.5, orange: 7 } }).flatMap((c) => c.themes).find((t) => t.theme.id === 'reduire')!;
    const vert = st.paliers[1];
    expect(vert).toEqual({ niveau: 'vert', meilleur: 8.5, series: 3, dernierJour: ilYa(1) });
    expect(st.paliers[2]).toEqual({ niveau: 'orange', meilleur: 7, series: 1, dernierJour: ilYa(2) });
    expect(st.paliers[0]).toEqual({ niveau: 'decouverte', meilleur: null, series: 0, dernierJour: null });
    expect(st.series).toBe(4);
    expect(st.derniereActivite).toBe(ilYa(1));
  });

  it('records sans historique (anciennes données) : meilleur score sans série comptée', () => {
    const st = progressionParChapitre([], { carres: { rouge: 9 } }).flatMap((c) => c.themes).find((t) => t.theme.id === 'carres')!;
    expect(st.paliers[3]).toEqual({ niveau: 'rouge', meilleur: 9, series: 0, dernierJour: null });
  });

  it('séries ciblées et de révision : pas de séries ni de meilleur score, mais de l’activité', () => {
    const h = [serie('reduire', 4, { cible: 'reduire', total: 5, score: 5 }), serie('mes-erreurs', 2, { niveau: 'revision', revision: true, notions: ['developper'], total: 3, score: 3 })];
    const tous = progressionParChapitre(h, {}).flatMap((c) => c.themes);
    const reduire = tous.find((t) => t.theme.id === 'reduire')!;
    expect(reduire.series).toBe(0);
    expect(reduire.ciblees).toBe(1);
    expect(reduire.paliers.every((p) => p.meilleur === null && p.series === 0)).toBe(true);
    expect(reduire.derniereActivite).toBe(ilYa(4));
    const developper = tous.find((t) => t.theme.id === 'developper')!;
    expect(developper.series).toBe(0);
    expect(developper.derniereActivite).toBe(ilYa(2));
  });

  it('ignore les thèmes et paliers inconnus', () => {
    const h = [serie('theme-disparu', 1), serie('reduire', 1, { niveau: 'violet' })];
    const tous = progressionParChapitre(h, {}).flatMap((c) => c.themes);
    expect(tous.find((t) => t.theme.id === 'reduire')!.series).toBe(0);
  });
});

describe('Tableau de bord : dernières séries', () => {
  it('de la plus récente à la plus ancienne, au plus DERNIERES_MAX', () => {
    const h = Array.from({ length: 15 }, (_, i) => serie('reduire', 15 - i, { score: i % 11 }));
    const l = dernieresSeries(h);
    expect(l.length).toBe(DERNIERES_MAX);
    expect(l[0].jour).toBe(ilYa(1));
    expect(l.at(-1)!.jour).toBe(ilYa(10));
  });

  it('signale les séries ciblées et de révision', () => {
    const h = [
      serie('reduire', 3, { niveau: 'orange', score: 7.5 }),
      serie('reduire', 2, { cible: 'reduire', total: 5, score: 4 }),
      serie('mes-erreurs', 1, { niveau: 'revision', revision: true, notions: ['reduire', 'developper', 'notion-disparue'], total: 6, score: 5 }),
      serie('mes-erreurs', 0, { niveau: 'revision', revision: true, erreurs: ['reduire'], total: 3, score: 2 }),
    ];
    const l = dernieresSeries(h);
    expect(l.map((x) => x.type)).toEqual(['revision', 'revision', 'ciblee', 'complete']);
    expect(l[0].nbNotions).toBe(1); // ancienne révision : ses erreurs
    expect(l[1].nbNotions).toBe(2);
    expect(l[1].niveau).toBeUndefined();
    expect(l[2]).toMatchObject({ type: 'ciblee', notion: 'reduire', niveau: 'vert', score: 4, total: 5 });
    expect(l[2].theme!.id).toBe('reduire');
    expect(l[3]).toMatchObject({ type: 'complete', niveau: 'orange', score: 7.5, total: 10, jour: ilYa(3) });
  });
});

describe('Tableau de bord : dates', () => {
  it('aujourd’hui, hier, il y a n jours, puis la date', () => {
    expect(dateRelative(AUJ, AUJ)).toBe('aujourd’hui');
    expect(dateRelative(ilYa(1), AUJ)).toBe('hier');
    expect(dateRelative(ilYa(6), AUJ)).toBe('il y a 6 jours');
    expect(dateRelative('2026-12-01', AUJ)).toBe('le 1er déc.');
    expect(dateRelative('2026-11-20', AUJ)).toBe('le 20 nov.');
    expect(dateRelative('2025-12-20', '2026-01-05')).toBe('le 20 déc. 2025');
  });
});

describe('Tableau de bord : stockage', () => {
  function memoire(init: Record<string, string> = {}): Support {
    const m = new Map(Object.entries(init));
    return {
      getItem: (k) => m.get(k) ?? null,
      setItem: (k, v) => void m.set(k, v),
      key: (i) => [...m.keys()][i] ?? null,
      get length() {
        return m.size;
      },
    };
  }

  it('le champ `notions` des séries complètes est enregistré et relu, sans toucher aux records', () => {
    const support = memoire();
    const s1 = new Stockage(support);
    expect(s1.enregistrerSerie({ theme: 'reduire', niveau: 'vert', score: 10, total: 10, erreurs: [], notions: ['reduire'], date: iso(ilYa(2)) })).toBe(true);
    s1.enregistrerSerie({ theme: 'reduire', niveau: 'vert', score: 10, total: 10, erreurs: [], notions: ['reduire'], date: iso(ilYa(1)) });
    const s2 = new Stockage(support);
    expect(s2.profil.historique[0].notions).toEqual(['reduire']);
    expect(s2.record('reduire', 'vert')).toBe(10);
    expect(etat(etatsNotions(s2.profil.historique, s2.suivi, MAINTENANT), 'reduire').etat).toBe('maitrisee');
    // « Que faire maintenant ? » ne change pas pour autant.
    expect(prochainExercice(s2.profil.historique, s2.suivi, MAINTENANT)!.type).toBe('nouveau');
  });
});
