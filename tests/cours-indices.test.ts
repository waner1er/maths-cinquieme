/** Phase 1, premier lot : notions fines, fiches méthode, indices, demi-point, typographie. */
import { describe, expect, it } from 'vitest';
import { TOUS_LES_THEMES as THEMES, theme as trouverTheme } from '../src/lib/themes';
import { FICHES, fiche, exempleFiche, notionsARevoir } from '../src/lib/cours';
import { ScoreSerie, points, ecrireScore, DEMI_POINT } from '../src/lib/score';
import { typo, ESPACE_FINE } from '../src/lib/format';
import { ORDRE_NIVEAUX, type Question } from '../src/lib/types';
import { cle } from '../src/lib/serie';

const N = 400;
const PROPRE = /NaN|undefined|Infinity|\bnull\b|\[object/;

/** Tous les textes affichés d'une question (sans les balises HTML). */
const textes = (q: Question) => [q.enonce, ...q.correction, ...(q.indices ?? []), ...(q.choix ?? [])].map((t) => t.replace(/<[^>]+>/g, ''));

describe('notions et indices de chaque question', () => {
  describe.each(THEMES.map((t) => [t.id, t] as const))('%s', (_id, t) => {
    for (const niveau of ORDRE_NIVEAUX) {
      it(`${niveau} : notion du thème avec sa fiche, un ou deux indices`, () => {
        for (let i = 0; i < N; i++) {
          const q = t.generateur.generate(niveau);
          for (const x of q.exemple ? [q, q.exemple] : [q]) {
            const source = x.origine ? trouverTheme(x.origine)! : t;
            expect(x.notion, x.enonce).toBeDefined();
            expect(source.notions, `${x.notion} dans ${source.id}`).toContain(x.notion);
            expect(fiche(x.notion!), x.notion).toBeDefined();
            expect(x.indices?.length ?? 0, x.enonce).toBeGreaterThanOrEqual(1);
            expect(x.indices!.length).toBeLessThanOrEqual(2);
            for (const ind of x.indices!) {
              expect(ind.trim().length, x.enonce).toBeGreaterThan(5);
              expect(ind, ind).not.toMatch(PROPRE);
              // un indice ne donne pas la réponse toute faite
              expect(ind.replace(/<[^>]+>/g, '').trim()).not.toBe(x.reponseAttendue);
            }
          }
        }
      });
    }

    it('chaque notion annoncée par le thème est bien travaillée', () => {
      const vues = new Set<string>();
      for (const niveau of ['decouverte', 'vert', 'orange', 'rouge'] as const) {
        for (let i = 0; i < 1500; i++) vues.add(t.generateur.generate(niveau).notion!);
      }
      expect([...vues].sort()).toEqual([...t.notions].sort());
    });
  });
});

describe('fiches de cours', () => {
  it('identifiants uniques, et chaque fiche sert au moins un thème', () => {
    const ids = FICHES.map((f) => f.id);
    expect(new Set(ids).size).toBe(ids.length);
    const utilisees = new Set(THEMES.flatMap((t) => t.notions));
    for (const id of ids) expect(utilisees, id).toContain(id);
    for (const id of utilisees) expect(fiche(id), id).toBeDefined();
  });

  describe.each(FICHES.map((f) => [f.id, f] as const))('%s', (_id, f) => {
    it('règle en une ou deux phrases, exemple résolu juste et de la bonne notion', () => {
      expect(f.titre.length).toBeGreaterThan(3);
      const phrases = f.regle.split(/(?<=[.!?])\s+(?=[A-ZÉÀ0-9])/).length;
      expect(phrases, f.regle).toBeLessThanOrEqual(2);
      const vus = new Set<string>();
      for (let i = 0; i < 100; i++) {
        const ex = f.exemple();
        vus.add(cle(ex));
        expect(ex.notion).toBe(f.id);
        expect(ex.verifier(ex.reponseAttendue).statut).toBe('juste');
        expect(ex.correction.length).toBeGreaterThan(0);
        for (const txt of textes(ex)) expect(txt, txt).not.toMatch(PROPRE);
      }
      // nombres tirés au hasard : plusieurs exemples différents
      expect(vus.size).toBeGreaterThan(1);
    });
  });

  it('l’exemple d’une fiche évite la question en cours', () => {
    const f = fiche('reduire')!;
    for (let i = 0; i < 50; i++) {
      const q = f.exemple();
      expect(cle(exempleFiche(f, q))).not.toBe(cle(q));
    }
  });

  it('notions à revoir : de la plus ratée à la moins ratée, trois au plus, inconnues ignorées', () => {
    expect(notionsARevoir(['reduire', 'developper', 'developper', 'inconnue', 'factoriser', 'developper', 'reduire', 'equation-produit'])).toEqual(['developper', 'reduire', 'factoriser']);
    expect(notionsARevoir([])).toEqual([]);
  });
});

describe('demi-point après un indice', () => {
  const q = { notion: 'reduire' } as Question;

  it('un point sans indice, un demi-point avec, rien si faux', () => {
    expect(points(true, 0)).toBe(1);
    expect(points(true, 1)).toBe(DEMI_POINT);
    expect(points(true, 2)).toBe(DEMI_POINT);
    expect(points(false, 0)).toBe(0);
    expect(points(false, 2)).toBe(0);
  });

  it('une série : score, erreurs et réponses aidées', () => {
    const s = new ScoreSerie();
    s.repondre(q, true, 0, 'reduire'); // 1
    s.repondre(q, true, 1, 'reduire'); // 0,5
    s.repondre({ notion: 'developper' } as Question, true, 2, 'developper'); // 0,5
    s.repondre(q, false, 1, 'reduire'); // 0
    s.repondre({ origine: 'carres' } as Question, false, 0, 'reduire'); // 0, notion = thème d'origine
    for (let i = 0; i < 5; i++) s.repondre(q, true, 0, 'reduire'); // 5
    expect(s.score).toBe(7);
    expect(ecrireScore(s.score)).toBe('7');
    expect(s.erreurs).toEqual(['reduire', 'carres']);
    expect(s.aides).toEqual(['reduire', 'developper']);
    s.repondre(q, true, 1, 'reduire');
    expect(ecrireScore(s.score)).toBe('7,5');
  });
});

describe('typographie : espace fine insécable', () => {
  const F = ESPACE_FINE;
  it('devant ? ! : ; et dans les guillemets', () => {
    expect(typo('Que peut-on conclure ?')).toBe(`Que peut-on conclure${F}?`);
    expect(typo('Bravo !')).toBe(`Bravo${F}!`);
    expect(typo('Vérification : 3 + 4 = 7')).toBe(`Vérification${F}: 3 + 4 = 7`);
    expect(typo('Étape 1 : 4 ; étape 2')).toBe(`Étape 1${F}: 4${F}; étape 2`);
    expect(typo('Choisis:')).toBe(`Choisis${F}:`);
    expect(typo('remplacer « ? » pour')).toBe(`remplacer «${F}?${F}» pour`);
    expect(typo(' ?', true)).toBe(`${F}?`);
  });

  it('ne touche pas aux écritures mathématiques', () => {
    for (const s of ['3/4 = ?/20', 'x + ? = 7', '3:4', '2,5 × 4']) expect(typo(s)).toBe(s);
    expect(typo(typo('Que peut-on conclure ?'))).toBe(typo('Que peut-on conclure ?'));
  });

  it('aucun texte généré ne garde une espace ordinaire devant ? ! : ;', { timeout: 60_000 }, () => {
    for (const t of THEMES) {
      for (const niveau of ORDRE_NIVEAUX) {
        for (let i = 0; i < 100; i++) {
          const q = t.generateur.generate(niveau);
          for (const txt of textes(q)) expect(typo(txt), txt).not.toMatch(/[  ][?!:;](?=\s|$)/);
        }
      }
    }
    for (const f of FICHES) expect(typo(f.regle)).not.toMatch(/[  ][?!:;](?=\s|$)/);
  });
});
