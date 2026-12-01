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
        expect(texte, texte).not.toMatch(/NaN|undefined|Infinity|\bnull\b|\[object/);
        expect(q.correction.length).toBeGreaterThan(0);
        const v = q.verifier(q.reponseAttendue);
        expect(v.statut, `${q.expression} → ${q.reponseAttendue} : ${v.message}`).toBe('juste');
        if (q.choix) {
          const autre = q.choix.find((c) => c !== q.reponseAttendue)!;
          expect(q.verifier(autre).statut).toBe('faux');
        } else {
          expect(['faux', 'invalide']).toContain(q.verifier('123456').statut);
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

describe('nouveaux thèmes : cas particuliers', () => {
  it('arithmétique : nombres premiers et décomposition', async () => {
    const { estPremier, decomposer, diviseurs } = await import('../src/lib/generators/arithmetique');
    expect([2, 3, 5, 7, 11, 13, 17, 19, 23, 29].every(estPremier)).toBe(true);
    expect([1, 4, 9, 15, 21, 25, 27].some(estPremier)).toBe(false);
    expect(decomposer(60)).toEqual([[2, 2], [3, 1], [5, 1]]);
    expect(diviseurs(12)).toEqual([1, 2, 3, 4, 6, 12]);
  });

  it('arithmétique : formes acceptées pour la décomposition', () => {
    const g = THEMES.find((t) => t.id === 'arithmetique')!.generateur;
    for (let i = 0; i < 300; i++) {
      const q = g.generate('rouge');
      if (!q.enonce.startsWith('Décompose')) continue;
      const n = Number(q.expression);
      expect(q.verifier(String(n)).statut, 'le nombre seul').toBe('presque');
      expect(q.verifier(q.reponseAttendue.replace(/²/g, '^2').replace(/³/g, '^3').replace(/×/g, 'x')).statut).toBe('juste');
      if (n % 4 === 0) expect(q.verifier(`4 × ${n / 4}`).statut, 'facteur non premier').toBe('presque');
    }
  });

  it('relatifs : règle des signes', async () => {
    const { regleAddition } = await import('../src/lib/generators/relatifs');
    expect(regleAddition(-5, 3).at(-1)).toBe('−5 + 3 = −2');
    expect(regleAddition(-5, -3).at(-1)).toBe('−5 + (−3) = −8');
  });

  it('problèmes : l’équation juste figure parmi des choix distincts', () => {
    const g = THEMES.find((t) => t.id === 'problemes')!.generateur;
    for (let i = 0; i < 300; i++) {
      const q = g.generate('orange');
      if (!q.choix) {
        expect(q.verifier(`x = ${q.reponseAttendue}`).statut).toBe('juste');
        continue;
      }
      expect(q.choix).toContain(q.reponseAttendue);
      expect(new Set(q.choix).size).toBe(q.choix.length);
    }
  });

  it('formules : une écriture équivalente est acceptée', () => {
    const g = THEMES.find((t) => t.id === 'formules')!.generateur;
    let vus = 0;
    for (let i = 0; i < 300; i++) {
      const q = g.generate('orange');
      if (q.reponseAttendue.startsWith('3(x + ')) {
        const b = q.reponseAttendue.match(/\d+(?=\))/)![0];
        expect(q.verifier(`3x + ${3 * Number(b)}`).statut).toBe('juste');
        vus++;
      }
    }
    expect(vus).toBeGreaterThan(0);
  });
});
