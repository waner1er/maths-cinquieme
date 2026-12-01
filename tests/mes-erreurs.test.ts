/** Phase 1 : « Mes erreurs » (répétition espacée). */
import { describe, expect, it } from 'vitest';
import { appliquer, ajouterJours, dues, ecartJours, jour, reconstruire, INTERVALLES, type Resultat, type Suivi } from '../src/lib/revisions';
import { creerSerieRevision, connues, questionsParNotion, MAX_REVISION, ADRESSE_REVISION } from '../src/lib/mes-erreurs';
import { Stockage, CLE, type Support, type Donnees } from '../src/lib/stockage';
import { ScoreSerie } from '../src/lib/score';
import { suggestion } from '../src/lib/progression';
import { THEMES, theme } from '../src/lib/themes';
import { cle } from '../src/lib/serie';
import { ORDRE_NIVEAUX } from '../src/lib/types';

/** Faux localStorage en mémoire. */
function memoire(initial: Record<string, string> = {}): Support & { donnees: Map<string, string> } {
  const donnees = new Map(Object.entries(initial));
  return {
    donnees,
    getItem: (k) => donnees.get(k) ?? null,
    setItem: (k, v) => void donnees.set(k, v),
    key: (i) => [...donnees.keys()][i] ?? null,
    get length() {
      return donnees.size;
    },
  };
}

/** Date simulée : 1er décembre 2026 + n jours, à 17 h (heure locale). */
const le = (n: number, heure = 17) => new Date(2026, 11, 1 + n, heure);
const J = (n: number) => jour(le(n));

const ok = (notion: string, niveau = 'vert'): Resultat => ({ notion, niveau, juste: true });
const ko = (notion: string, niveau = 'vert', piege: string | null = null): Resultat => ({ notion, niveau, juste: false, piege });

describe('calendrier des échéances (dates simulées)', () => {
  it('jours locaux, passage de mois et d’année', () => {
    expect(jour(le(0))).toBe('2026-12-01');
    expect(jour(new Date(2026, 11, 1, 0, 5))).toBe('2026-12-01');
    expect(jour(new Date(2026, 11, 1, 23, 55))).toBe('2026-12-01');
    expect(ajouterJours('2026-12-30', 3)).toBe('2027-01-02');
    expect(ajouterJours('2027-02-26', 7)).toBe('2027-03-05');
    expect(ecartJours('2026-12-30', '2027-01-06')).toBe(7);
    expect(INTERVALLES).toEqual([1, 3, 7]);
  });

  it('erreur → lendemain ; réussites → +3 jours, +7 jours, puis sortie', () => {
    const s: Suivi = {};
    expect(appliquer(s, [ko('reduire', 'orange', 'reduire-en-carre')], J(0))).toEqual([{ notion: 'reduire', issue: 'nouvelle', apres: s.reduire }]);
    expect(s.reduire).toMatchObject({ niveau: 'orange', etape: 0, echeance: J(1), erreur: J(0), piege: 'reduire-en-carre' });
    expect(dues(s, J(0))).toEqual([]);
    expect(dues(s, J(1)).map((r) => r.notion)).toEqual(['reduire']);

    expect(appliquer(s, [ok('reduire', 'orange')], J(1))[0].issue).toBe('avancee');
    expect(s.reduire).toMatchObject({ etape: 1, echeance: J(4) });
    expect(dues(s, J(3))).toEqual([]);

    expect(appliquer(s, [ok('reduire'), ok('reduire')], J(4))[0].issue).toBe('avancee');
    expect(s.reduire).toMatchObject({ etape: 2, echeance: J(11), niveau: 'orange' });

    expect(appliquer(s, [ok('reduire')], J(11))).toEqual([{ notion: 'reduire', issue: 'sortie' }]);
    expect(s).toEqual({});
  });

  it('ratée de nouveau : échéance remise au lendemain, à l’étape 0', () => {
    const s: Suivi = {};
    appliquer(s, [ko('developper')], J(0));
    appliquer(s, [ok('developper')], J(1));
    appliquer(s, [ok('developper')], J(4));
    expect(s.developper.etape).toBe(2);
    // une erreur sur trois questions suffit
    const ch = appliquer(s, [ok('developper'), ko('developper', 'rouge'), ok('developper')], J(11));
    expect(ch[0].issue).toBe('ratee');
    expect(s.developper).toMatchObject({ etape: 0, echeance: J(12), niveau: 'rouge', erreur: J(11) });
    expect(s.developper.piege).toBeUndefined();
  });

  it('une réussite avant l’échéance ne fait pas avancer ; une révision en retard compte', () => {
    const s: Suivi = {};
    appliquer(s, [ko('reduire')], J(0));
    expect(appliquer(s, [ok('reduire')], J(0))).toEqual([]); // le jour même (série ciblée)
    expect(s.reduire).toMatchObject({ etape: 0, echeance: J(1) });
    // revue 5 jours plus tard seulement : comptée, prochaine dans 3 jours à partir de ce jour
    appliquer(s, [ok('reduire')], J(5));
    expect(s.reduire).toMatchObject({ etape: 1, echeance: J(8) });
    expect(appliquer(s, [ok('reduire')], J(7))).toEqual([]);
    expect(s.reduire.etape).toBe(1);
  });

  it('réussie avec un indice : même étape, reproposée le lendemain', () => {
    const s: Suivi = {};
    appliquer(s, [ko('reduire')], J(0));
    appliquer(s, [ok('reduire')], J(1));
    const ch = appliquer(s, [ok('reduire'), { ...ok('reduire'), aide: true }], J(4));
    expect(ch[0].issue).toBe('aidee');
    expect(s.reduire).toMatchObject({ etape: 1, echeance: J(5) });
  });

  it('une notion juste qui n’est pas dans la liste n’y entre pas', () => {
    const s: Suivi = {};
    expect(appliquer(s, [ok('reduire'), ok('developper')], J(0))).toEqual([]);
    expect(s).toEqual({});
  });

  it('notions dues triées de la plus en retard à la moins en retard', () => {
    const s: Suivi = {};
    appliquer(s, [ko('reduire')], J(2));
    appliquer(s, [ko('developper')], J(0));
    appliquer(s, [ko('factoriser')], J(5));
    expect(dues(s, J(4)).map((r) => r.notion)).toEqual(['developper', 'reduire']);
  });
});

describe('enregistrement des séries et records', () => {
  const base = { score: 7, total: 10, aides: [] as string[] };

  it('une série complète ajoute ses erreurs ; séries ciblées et de révision mettent à jour la liste sans compter pour les records', () => {
    const m = memoire();
    const s = new Stockage(m);
    expect(s.enregistrerSerie({ ...base, theme: 'reduire', niveau: 'vert', erreurs: ['reduire'], pieges: ['reduire-en-carre'], date: le(0).toISOString() })).toBe(true);
    expect(s.suivi.reduire).toMatchObject({ niveau: 'vert', echeance: J(1), piege: 'reduire-en-carre' });
    expect(s.aRevoir(le(0))).toEqual([]);
    expect(s.aRevoir(le(1)).map((r) => r.notion)).toEqual(['reduire']);

    // série ciblée le lendemain, réussie : la notion avance, aucun record
    const cible = { ...base, score: 5, total: 5, theme: 'reduire', niveau: 'vert', erreurs: [], cible: 'reduire', date: le(1).toISOString() };
    expect(s.enregistrerSerie(cible, [ok('reduire'), ok('reduire'), ok('reduire'), ok('reduire'), ok('reduire')])).toBe(false);
    expect(s.suivi.reduire).toMatchObject({ etape: 1, echeance: J(4) });
    expect(s.record('reduire', 'vert')).toBe(7);

    // série de révision, ratée : remise au lendemain, aucun record, aucune suggestion
    const revision = { ...base, score: 10, total: 10, theme: ADRESSE_REVISION, niveau: 'revision', erreurs: ['reduire'], niveaux: ['orange'], pieges: [null], revision: true, date: le(4).toISOString() };
    expect(s.enregistrerSerie(revision, [ko('reduire', 'orange'), ok('reduire', 'orange')])).toBe(false);
    expect(s.derniersChangements).toEqual([{ notion: 'reduire', issue: 'ratee', apres: s.suivi.reduire }]);
    expect(s.suivi.reduire).toMatchObject({ etape: 0, echeance: J(5), niveau: 'orange' });
    expect(s.profil.records[ADRESSE_REVISION]).toBeUndefined();
    expect(s.record('reduire', 'vert')).toBe(7);
    expect(suggestion(s.profil.historique, 'reduire', 'vert')).toBeNull();

    // relu depuis le support
    const relu = new Stockage(m);
    expect(relu.suivi.reduire).toMatchObject({ etape: 0, echeance: J(5), niveau: 'orange' });
    expect(relu.profil.historique.at(-1)).toMatchObject({ revision: true, niveaux: ['orange'] });
  });

  it('ScoreSerie garde chaque réponse, avec son palier et l’aide', () => {
    const q = THEMES[0].generateur.generate('vert');
    const p = new ScoreSerie();
    p.repondre(q, true, 0, 'priorites', undefined, 'vert');
    p.repondre(q, true, 1, 'priorites', undefined, 'vert');
    p.repondre(q, false, 0, 'priorites', { id: 'droite-a-gauche', reponse: '1', message: 'm' }, 'rouge');
    expect(p.resultats).toEqual([
      { notion: q.notion, niveau: 'vert', juste: true },
      { notion: q.notion, niveau: 'vert', juste: true, aide: true },
      { notion: q.notion, niveau: 'rouge', juste: false, piege: 'droite-a-gauche' },
    ]);
  });
});

describe('migration depuis un historique existant', () => {
  const ancien = (): Donnees => ({
    version: 2,
    profilActif: 'defaut',
    profils: {
      defaut: {
        nom: 'défaut',
        records: { reduire: { vert: 8 }, priorites: { rouge: 6 } },
        historique: [
          // série d'avant les pièges et les indices (champs absents)
          { theme: 'reduire', niveau: 'vert', score: 8, total: 10, date: le(-10).toISOString(), erreurs: ['reduire', 'reduire'] },
          { theme: 'priorites', niveau: 'rouge', score: 6, total: 10, date: le(-3).toISOString(), erreurs: ['priorites-produit', 'division-decimal'], aides: [], pieges: ['puissance-produit', null] },
          { theme: 'priorites', niveau: 'orange', score: 9, total: 10, date: le(-1).toISOString(), erreurs: ['priorites-produit'], pieges: [null] },
          // notion inconnue (ancienne étiquette) : gardée dans la liste mais jamais proposée
          { theme: 'motifs', niveau: 'vert', score: 9, total: 10, date: le(-2).toISOString(), erreurs: ['motifs'] },
        ],
      },
    },
  });

  it('reconstruit la liste au premier chargement, sans toucher aux records ni à l’historique', () => {
    const m = memoire({ [CLE]: JSON.stringify(ancien()) });
    const s = new Stockage(m);
    expect(s.record('reduire', 'vert')).toBe(8);
    expect(s.record('priorites', 'rouge')).toBe(6);
    expect(s.profil.historique).toHaveLength(4);
    expect(s.suivi.reduire).toMatchObject({ niveau: 'vert', etape: 0, echeance: J(-9), erreur: J(-10) });
    expect(s.suivi['division-decimal']).toMatchObject({ niveau: 'rouge', echeance: J(-2) });
    // dernière erreur : palier Moyen, la veille
    expect(s.suivi['priorites-produit']).toMatchObject({ niveau: 'orange', echeance: J(0), erreur: J(-1) });
    expect(s.suivi['priorites-produit'].piege).toBeUndefined(); // piège de la dernière erreur seulement
    // la liste reconstruite est enregistrée
    const enregistre = JSON.parse(m.donnees.get(CLE)!) as Donnees;
    expect(Object.keys(enregistre.profils.defaut.revisions!).sort()).toEqual(['division-decimal', 'motifs', 'priorites-produit', 'reduire']);
    // aujourd'hui : tout est dû, la notion inconnue est écartée
    expect(connues(s.aRevoir(le(0))).map((r) => r.notion)).toEqual(['reduire', 'division-decimal', 'priorites-produit']);
  });

  it('ne reconstruit pas une liste déjà présente ; reconstruit une liste abîmée', () => {
    const d = ancien();
    d.profils.defaut.revisions = {};
    expect(Object.keys(new Stockage(memoire({ [CLE]: JSON.stringify(d) })).suivi)).toEqual([]);
    (d.profils.defaut as unknown as { revisions: unknown }).revisions = { reduire: { notion: 'reduire' } };
    expect(new Stockage(memoire({ [CLE]: JSON.stringify(d) })).suivi.reduire).toMatchObject({ etape: 0 });
  });

  it('anciens records (premier format) : liste vide ; historique vide ou dates illisibles : liste vide', () => {
    const s = new Stockage(memoire({ 'maths5e:record:reduire:rouge': '7' }));
    expect(s.record('reduire', 'rouge')).toBe(7);
    expect(s.suivi).toEqual({});
    expect(reconstruire([])).toEqual({});
    expect(reconstruire([{ niveau: 'vert', date: 'pas une date', erreurs: ['reduire'] }])).toEqual({});
    expect(new Stockage(null).suivi).toEqual({});
  });
});

describe('série de révision', { timeout: 60_000 }, () => {
  /** Liste avec des notions dues et d'autres non dues. */
  function liste(): Suivi {
    const s: Suivi = {};
    appliquer(s, [ko('reduire', 'orange'), ko('priorites-produit', 'rouge')], J(0));
    appliquer(s, [ko('fractions-addition', 'decouverte'), ko('relatifs-soustraction', 'defi')], J(1));
    appliquer(s, [ko('developper', 'vert'), ko('equation-produit', 'vert')], J(3)); // dues seulement à J(4)
    return s;
  }

  it('limitée aux notions dues, au palier de l’erreur, questions distinctes', () => {
    const s = liste();
    const due = dues(s, J(2));
    expect(due.map((r) => r.notion).sort()).toEqual(['fractions-addition', 'priorites-produit', 'reduire', 'relatifs-soustraction']);
    for (let essai = 0; essai < 30; essai++) {
      const serie = creerSerieRevision(due);
      expect(serie).toHaveLength(8); // 4 notions × 2 questions
      expect(new Set(serie.map((i) => cle(i.q))).size).toBe(serie.length);
      for (const i of serie) {
        const r = s[i.notion];
        expect(r, i.notion).toBeDefined();
        expect(due).toContain(r);
        expect(i.q.notion).toBe(i.notion);
        expect(i.niveau).toBe(r.niveau);
        expect(i.theme.notions).toContain(i.notion);
        expect(i.q.origine).toBeUndefined();
      }
      // mêlées : les quatre premières questions sont de quatre notions différentes
      expect(new Set(serie.slice(0, 4).map((i) => i.notion)).size).toBe(4);
    }
  });

  it('questions régénérées : jamais deux fois la même série', () => {
    const due = dues(liste(), J(2));
    const a = creerSerieRevision(due).map((i) => cle(i.q)).join();
    const b = creerSerieRevision(due).map((i) => cle(i.q)).join();
    expect(a).not.toBe(b);
  });

  it('au plus 10 questions ; au-delà de 10 notions, les plus en retard d’abord', () => {
    expect([1, 2, 3, 4, 5, 6, 10, 12].map(questionsParNotion)).toEqual([3, 3, 3, 2, 2, 1, 1, 1]);
    const s: Suivi = {};
    const toutes = THEMES.flatMap((t) => t.notions);
    toutes.slice(0, 14).forEach((n, i) => appliquer(s, [ko(n)], J(i)));
    const due = dues(s, J(20));
    expect(due).toHaveLength(14);
    const serie = creerSerieRevision(due);
    expect(serie).toHaveLength(MAX_REVISION);
    expect(new Set(serie.map((i) => i.notion))).toEqual(new Set(toutes.slice(0, 10)));
    expect(creerSerieRevision([])).toEqual([]);
  });

  it('chaque notion, à chaque palier : 3 questions de cette notion', () => {
    for (const t of THEMES) {
      for (const notion of t.notions) {
        for (const niveau of ORDRE_NIVEAUX) {
          const s: Suivi = {};
          appliquer(s, [ko(notion, niveau)], J(0));
          const serie = creerSerieRevision(dues(s, J(1)));
          expect(serie.length, `${notion} ${niveau}`).toBe(3);
          for (const i of serie) {
            expect(i.q.notion).toBe(notion);
            expect(i.theme).toBe(theme(t.id));
          }
        }
      }
    }
  });

  it('une notion inconnue n’est jamais proposée', () => {
    const s: Suivi = {};
    appliquer(s, [ko('notion-disparue'), ko('reduire')], J(0));
    const serie = creerSerieRevision(dues(s, J(1)));
    expect(serie.every((i) => i.notion === 'reduire')).toBe(true);
    expect(serie).toHaveLength(3);
  });
});
