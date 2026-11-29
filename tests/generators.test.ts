import { describe, expect, it } from 'vitest';
import { THEMES } from '../src/lib/themes';
import { creerSerie, cle } from '../src/lib/serie';
import { analyser, evaluer } from '../src/lib/parser';
import { modele, SOMME } from '../src/lib/generators/somme-produit';
import { MOTIFS } from '../src/lib/generators/motifs';
import { contreExemple } from '../src/lib/generators/vrai-faux';
import type { Niveau } from '../src/lib/types';

const NIVEAUX: Niveau[] = ['vert', 'orange', 'rouge'];
const N = 400;

describe.each(THEMES.map((t) => [t.id, t] as const))('générateur %s', (_id, theme) => {
  for (const niveau of NIVEAUX) {
    it(`${niveau} : la réponse attendue est acceptée, une réponse fausse refusée`, () => {
      for (let i = 0; i < N; i++) {
        const q = theme.generateur.generate(niveau);
        const texte = [q.enonce, q.expression ?? '', q.reponseAttendue, ...q.correction].join(' ');
        expect(texte, texte).not.toMatch(/NaN|undefined|Infinity|null|\[object/);
        expect(q.correction.length).toBeGreaterThan(0);
        const v = q.verifier(q.reponseAttendue);
        expect(v.statut, `${q.expression} → ${q.reponseAttendue} : ${v.message}`).toBe('juste');
        if (q.choix) {
          const autre = q.choix.find((c) => c !== q.reponseAttendue)!;
          expect(q.verifier(autre).statut).toBe('faux');
        } else {
          expect(q.verifier('123456').statut).toBe('faux');
          expect(['invalide', 'faux']).toContain(q.verifier('(((').statut);
        }
      }
    });

    it(`${niveau} : une série contient 10 questions distinctes`, () => {
      for (let i = 0; i < 30; i++) {
        const serie = creerSerie(theme.generateur, niveau);
        expect(serie).toHaveLength(10);
        expect(new Set(serie.map(cle)).size).toBe(10);
      }
    });
  }
});

describe('cohérence des thèmes', () => {
  it('somme ou produit : le type annoncé correspond à l’arbre du parseur', () => {
    for (const niveau of NIVEAUX) {
      for (let i = 0; i < 300; i++) {
        const m = modele(niveau);
        const arbre = analyser(m.expr);
        expect(arbre.k, m.expr).toBe(m.type === SOMME ? 'somme' : 'produit');
      }
    }
  });

  it('motifs : le nombre de cases suit la formule, sans case en double', () => {
    for (const m of MOTIFS) {
      for (let n = 1; n <= 12; n++) {
        const cases = m.cases(n);
        expect(new Set(cases.map((c) => c.join(','))).size, m.nom).toBe(cases.length);
        expect(cases.length, `${m.nom} étape ${n}`).toBe(evaluer(m.formule, n));
      }
    }
  });

  it('vrai ou faux : un contre-exemple est trouvé pour les égalités fausses', () => {
    expect(contreExemple('2(x + 3)', '2x + 3')).not.toBeNull();
    expect(contreExemple('x + x', 'x²')).toBe(3);
    expect(contreExemple('x + x', '2x')).toBeNull();
  });
});

describe('vérification de forme dans les générateurs', () => {
  const dev = THEMES.find((t) => t.id === 'developper')!.generateur;
  const red = THEMES.find((t) => t.id === 'reduire')!.generateur;
  it('développer / factoriser : recopier l’expression de départ ne suffit pas', () => {
    for (let i = 0; i < 200; i++) {
      const q = dev.generate('vert');
      // développer : parenthèses restantes ; factoriser : pas encore un produit
      expect(q.verifier(q.expression!).statut).toBe('presque');
    }
  });
  it('réduire : l’expression de départ n’est pas réduite', () => {
    for (let i = 0; i < 200; i++) {
      const q = red.generate('orange');
      expect(q.verifier(q.expression!).statut, q.expression).toBe('presque');
    }
  });
});
