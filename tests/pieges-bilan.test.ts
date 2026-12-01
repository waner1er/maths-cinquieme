/** Phase 1, second lot : pièges reconnus, série ciblée, bilan de cours, historique. */
import { describe, expect, it } from 'vitest';
import { THEMES, themeDeNotion } from '../src/lib/themes';
import { PIEGES, piege, reconnaitrePiege, nettoyerPieges } from '../src/lib/pieges';
import { bilanSerie, fiche, exempleFiche } from '../src/lib/cours';
import { creerSerieCiblee, TAILLE_CIBLEE, cle } from '../src/lib/serie';
import { ScoreSerie } from '../src/lib/score';
import { Stockage, CLE, type Support } from '../src/lib/stockage';
import { suggestion } from '../src/lib/progression';
import { ORDRE_NIVEAUX, type Question } from '../src/lib/types';
import { avecGraine } from '../src/lib/hasard';
import { questionNombre, verifNombre } from '../src/lib/outils';

const N = 400;
const PROPRE = /NaN|undefined|Infinity|\bnull\b|\[object/;

// Tirages communs à plusieurs tests : 400 questions par thème et par palier (graine fixe).
const TIRAGES: { theme: string; niveau: string; q: Question }[] = avecGraine('pieges', () =>
  THEMES.flatMap((t) => ORDRE_NIVEAUX.flatMap((niveau) => Array.from({ length: N }, () => ({ theme: t.id, niveau, q: t.generateur.generate(niveau) })))),
);

describe('pièges déclarés par les générateurs', { timeout: 60_000 }, () => {
  it('chaque piège est du catalogue, a un message propre, et sa réponse est fausse', () => {
    for (const { q } of TIRAGES) {
      for (const p of q.pieges ?? []) {
        expect(PIEGES, p.id).toHaveProperty(p.id);
        expect(p.message.length, p.id).toBeGreaterThan(20);
        expect(p.message, p.message).not.toMatch(PROPRE);
        expect(p.reponse, p.message).not.toMatch(PROPRE);
        expect(q.verifier(p.reponse).statut, `${q.expression ?? q.enonce} → ${p.reponse}`).toBe('faux');
        if (q.choix) expect(q.choix).toContain(p.reponse);
      }
    }
  });

  it('chaque piège déclaré est reconnu quand l’élève tape sa réponse, et jamais sur la bonne réponse', () => {
    const reconnus = new Map<string, number>();
    for (const { q } of TIRAGES) {
      expect(reconnaitrePiege(q, q.reponseAttendue), q.expression ?? q.enonce).toBeUndefined();
      for (const p of q.pieges ?? []) {
        const r = reconnaitrePiege(q, p.reponse);
        expect(r?.id, `${q.expression ?? q.enonce} → ${p.reponse}`).toBe(p.id);
        expect(r?.message).toBe(p.message);
        reconnus.set(p.id, (reconnus.get(p.id) ?? 0) + 1);
      }
    }
    // Tous les pièges du catalogue servent, et sont reconnus sur de nombreux tirages.
    for (const id of Object.keys(PIEGES)) expect(reconnus.get(id) ?? 0, id).toBeGreaterThan(0);
    const total = [...reconnus.values()].reduce((a, b) => a + b, 0);
    expect(total).toBeGreaterThan(10000);
  });

  it('les bonnes réponses écrites autrement ne sont jamais prises pour un piège', () => {
    for (const { q } of TIRAGES) {
      if (q.choix || !q.pieges?.length || q.variable) continue;
      // même valeur, écrite comme un calcul : « 12 » → « 12 + 0 »
      expect(reconnaitrePiege(q, `${q.reponseAttendue.replace(/^[a-z] = /, '')} + 0`)).toBeUndefined();
    }
  });

  it('au moins un piège pour la plupart des notions', () => {
    const avec = new Set<string>();
    for (const { q } of TIRAGES) if (q.pieges?.length && q.notion) avec.add(q.notion);
    const notions = THEMES.flatMap((t) => t.notions);
    const sans = notions.filter((n) => !avec.has(n));
    expect(avec.size, `sans piège : ${sans.join(', ')}`).toBeGreaterThanOrEqual(42);
  });

  it('exemples de la demande', () => {
    const exemples: [string, string, string][] = [];
    for (const { q } of TIRAGES) for (const p of q.pieges ?? []) exemples.push([q.expression ?? '', p.id, p.reponse]);
    const trouve = (re: RegExp, id: string, f: (expr: string, rep: string) => boolean) =>
      expect(exemples.some(([e, i, r]) => re.test(e) && i === id && f(e, r)), id).toBe(true);
    // k × a² → (k × a)²
    trouve(/^\d+ × \d+²$/, 'puissance-produit', (e, r) => {
      const [k, a] = e.match(/\d+/g)!.map(Number);
      return Number(r) === (k * a) ** 2;
    });
    // k(x + b) → kx + b
    trouve(/^\d+\(x \+ \d+\)$/, 'distribuer-premier-terme', (e, r) => {
      const [k, b] = e.match(/\d+/g)!.map(Number);
      return r === `${k}x + ${b}`;
    });
    // a − b + c → a − (b + c)
    trouve(/^\d+ − \d+ \+ \d+$/, 'droite-a-gauche', (e, r) => {
      const [a, b, c] = e.match(/\d+/g)!.map(Number);
      return Number(r) === a - (b + c);
    });
    // −3 − 5 → 2
    trouve(/^−\d+ − \d+$/, 'soustraction-signe', (e, r) => {
      const [a, b] = e.match(/\d+/g)!.map(Number);
      return Number(r.replace('−', '-')) === -a + b;
    });
    // a/b + c/d → (a + c)/(b + d)
    trouve(/^\d+\/\d+ \+ \d+\/\d+$/, 'terme-a-terme', (e, r) => {
      const [a, b, c, d] = e.match(/\d+/g)!.map(Number);
      return r === `${a + c}/${b + d}`;
    });
  });

  it('message affiché pour 2 × 3²', () => {
    const q = nettoyerPieges(questionNombre('Calcule.', '2 × 3²', 18, [], { pieges: [piege('puissance-produit', 36, 'Tu as calculé (2 × 3)² au lieu de 2 × 3².')] }));
    expect(reconnaitrePiege(q, '36')?.message).toBe('Tu as calculé (2 × 3)² au lieu de 2 × 3².');
    expect(reconnaitrePiege(q, '6²')?.id).toBe('puissance-produit'); // même valeur, autre écriture
    expect(reconnaitrePiege(q, '35')).toBeUndefined();
    expect(reconnaitrePiege(q, '18')).toBeUndefined();
    expect(reconnaitrePiege(q, 'n’importe quoi')).toBeUndefined();
  });

  it('un piège égal à la bonne réponse, illisible ou en double est écarté', () => {
    const q = nettoyerPieges({
      enonce: 'Calcule.',
      reponseAttendue: '4',
      verifier: verifNombre(4),
      correction: [],
      pieges: [piege('puissance-fois-exposant', 4, 'égal à la réponse'), piege('carre-somme', '((', 'illisible'), piege('carre-negatif', -4, 'gardé'), piege('signe-resultat', '−4', 'doublon')],
    });
    expect(q.pieges?.map((p) => p.message)).toEqual(['gardé']);
  });

  it('un identifiant inconnu est refusé', () => {
    expect(() => piege('inconnu', 1, 'x')).toThrow();
  });
});

describe('série ciblée « M’entraîner sur ce point »', { timeout: 60_000 }, () => {
  it('chaque notion appartient à un seul thème', () => {
    const toutes = THEMES.flatMap((t) => t.notions);
    expect(new Set(toutes).size).toBe(toutes.length);
    for (const n of toutes) expect(themeDeNotion(n)?.notions).toContain(n);
  });

  describe.each(THEMES.map((t) => [t.id, t] as const))('%s', (_id, t) => {
    it('5 questions distinctes, toutes de la notion demandée, à chaque palier', () => {
      for (const niveau of ORDRE_NIVEAUX) {
        for (const notion of t.notions) {
          for (let k = 0; k < 3; k++) {
            const serie = creerSerieCiblee(t.generateur, niveau, notion);
            expect(serie.length, `${niveau} ${notion}`).toBe(TAILLE_CIBLEE);
            expect(new Set(serie.map(cle)).size).toBe(TAILLE_CIBLEE);
            for (const q of serie) {
              expect(q.notion, `${niveau} ${notion}`).toBe(notion);
              expect(q.origine).toBeUndefined();
            }
          }
        }
      }
    });
  });

  it('au palier joué quand il produit la notion (Découverte : avec un exemple résolu)', () => {
    const t = THEMES.find((x) => x.id === 'priorites')!;
    const serie = creerSerieCiblee(t.generateur, 'decouverte', 'priorites-parentheses');
    for (const q of serie) expect(q.exemple?.notion).toBe('priorites-parentheses');
    const rouge = creerSerieCiblee(t.generateur, 'rouge', 'priorites-gauche-droite');
    for (const q of rouge) expect(q.expression).toMatch(/^\d+ (− \d+ \+|÷ \d+ ×) \d+$/);
  });
});

describe('bilan de fin de série', () => {
  const q = (notion: string) => ({ notion }) as Question;
  const p = (id: string, message = id) => ({ id, reponse: '0', message });

  it('notions ratées de la plus ratée à la moins ratée, trois au plus, avec le piège le plus fréquent', () => {
    const b = bilanSerie([
      { notion: 'relatifs-addition', piege: p('signe-resultat', 'a') },
      { notion: 'priorites-puissance' },
      { notion: 'relatifs-addition', piege: p('distances-additionnees', 'b') },
      { notion: 'relatifs-addition', piege: p('distances-additionnees', 'c') },
      { notion: 'reduire', piege: p('reduire-en-carre') },
      { notion: 'priorites-puissance', piege: p('puissance-produit') },
      { notion: 'developper' },
      { notion: 'inconnue' },
    ]);
    expect(b.map((x) => x.fiche.id)).toEqual(['relatifs-addition', 'priorites-puissance', 'reduire']);
    expect(b.map((x) => x.erreurs)).toEqual([3, 2, 1]);
    expect(b[0].piege?.id).toBe('distances-additionnees');
    expect(b[0].piege?.message).toBe('b'); // le premier rencontré de ce piège
    expect(b[1].piege?.id).toBe('puissance-produit');
    expect(b[2].fiche.regle.length).toBeGreaterThan(10);
  });

  it('sans piège reconnu, pas de piège ; sans erreur, bilan vide', () => {
    expect(bilanSerie([{ notion: 'reduire' }])[0].piege).toBeUndefined();
    expect(bilanSerie([])).toEqual([]);
  });

  it('égalité : on garde le premier piège rencontré', () => {
    const b = bilanSerie([{ notion: 'reduire', piege: p('tout-regrouper') }, { notion: 'reduire', piege: p('reduire-en-carre') }]);
    expect(b[0].piege?.id).toBe('tout-regrouper');
  });

  it('l’exemple du bilan est différent des questions ratées', () => {
    const t = THEMES.find((x) => x.id === 'relatifs')!;
    const ratees = Array.from({ length: 40 }, () => t.generateur.generate('decouverte')).filter((x) => x.notion === 'relatifs-oppose');
    const f = fiche('relatifs-oppose')!;
    for (let i = 0; i < 100; i++) {
      const ex = exempleFiche(f, ratees);
      expect(ratees.map(cle)).not.toContain(cle(ex));
    }
  });

  it('le score de série garde le piège de chaque erreur, dans l’ordre', () => {
    const s = new ScoreSerie();
    const piegeA = p('signe-resultat');
    s.repondre(q('relatifs-addition'), false, 0, 'relatifs', piegeA);
    s.repondre(q('relatifs-addition'), true, 0, 'relatifs');
    s.repondre(q('relatifs-soustraction'), false, 1, 'relatifs');
    expect(s.erreurs).toEqual(['relatifs-addition', 'relatifs-soustraction']);
    expect(s.pieges).toEqual(['signe-resultat', null]);
    expect(s.detail.map((e) => e.piege)).toEqual([piegeA, undefined]);
    expect(bilanSerie(s.detail).map((x) => x.piege?.id)).toEqual(['signe-resultat', undefined]);
  });
});

describe('historique : pièges et séries ciblées', () => {
  function memoire(init: Record<string, string> = {}): Support & { donnees: Record<string, string> } {
    const donnees = { ...init };
    return {
      donnees,
      getItem: (k) => donnees[k] ?? null,
      setItem: (k, v) => void (donnees[k] = v),
      key: (i) => Object.keys(donnees)[i] ?? null,
      get length() {
        return Object.keys(donnees).length;
      },
    };
  }

  it('enregistre le piège de chaque erreur et relit les séries plus anciennes', () => {
    const ancienne = { version: 2, profilActif: 'defaut', profils: { defaut: { nom: 'défaut', records: { reduire: { vert: 7 } }, historique: [{ theme: 'reduire', niveau: 'vert', score: 7, total: 10, date: '2026-11-30T10:00:00Z', erreurs: ['reduire'] }] } } };
    const support = memoire({ [CLE]: JSON.stringify(ancienne) });
    const s = new Stockage(support);
    expect(s.profil.historique[0].pieges).toBeUndefined();
    s.enregistrerSerie({ theme: 'reduire', niveau: 'vert', score: 8, total: 10, erreurs: ['reduire', 'reduire'], pieges: ['reduire-en-carre', null] });
    const relu = new Stockage(support);
    expect(relu.profil.historique).toHaveLength(2);
    expect(relu.profil.historique[1].pieges).toEqual(['reduire-en-carre', null]);
    expect(relu.record('reduire', 'vert')).toBe(8);
  });

  it('une série ciblée est enregistrée mais ne compte ni pour les records ni pour les suggestions', () => {
    const s = new Stockage(memoire());
    const base = { theme: 'reduire', niveau: 'vert', total: 10, erreurs: [] as string[] };
    s.enregistrerSerie({ ...base, score: 9 });
    s.enregistrerSerie({ ...base, score: 9 });
    expect(suggestion(s.profil.historique, 'reduire', 'vert')?.type).toBe('monter');
    expect(s.enregistrerSerie({ ...base, score: 5, total: 5, cible: 'reduire' })).toBe(false);
    expect(s.record('reduire', 'vert')).toBe(9);
    expect(s.profil.historique.at(-1)?.cible).toBe('reduire');
    // la série ciblée (5/5) ne remplace pas les deux séries à 9/10 dans la suggestion
    expect(suggestion(s.profil.historique, 'reduire', 'vert')?.type).toBe('monter');
    const t = new Stockage(memoire());
    t.enregistrerSerie({ ...base, score: 1, total: 5, cible: 'reduire' });
    expect(suggestion(t.profil.historique, 'reduire', 'vert')).toBeNull();
    expect(t.record('reduire', 'vert')).toBeNull();
  });
});
