import { describe, expect, it } from 'vitest';
import { THEMES, TOUS_LES_THEMES, voisins } from '../src/lib/themes';
import { creerSerie, cle, difficulte, apercu, exemplePalier } from '../src/lib/serie';
import { analyser, evaluer } from '../src/lib/parser';
import { modele, SOMME } from '../src/lib/generators/somme-produit';
import { MOTIFS } from '../src/lib/generators/motifs';
import { contreExemple } from '../src/lib/generators/vrai-faux';
import { ORDRE_NIVEAUX } from '../src/lib/types';

const NIVEAUX = ORDRE_NIVEAUX;
const N = 400;

describe.each(TOUS_LES_THEMES.map((t) => [t.id, t] as const))('générateur %s', (_id, theme) => {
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

    it(`${niveau} : une série contient 10 questions distinctes, de la plus simple à la plus difficile`, () => {
      for (let i = 0; i < 30; i++) {
        const serie = creerSerie(theme.generateur, niveau);
        expect(serie).toHaveLength(10);
        expect(new Set(serie.map(cle)).size).toBe(10);
        const rangs = serie.map((q) => (q.rang ?? 0) * 1000 + difficulte(q));
        expect(rangs).toEqual([...rangs].sort((a, b) => a - b));
      }
    });

    it(`${niveau} : l’aperçu de l’écran de choix est stable, lisible et pris dans le thème`, () => {
      const q = exemplePalier(theme.generateur, theme.id, niveau);
      const a = apercu(q);
      expect(apercu(exemplePalier(theme.generateur, theme.id, niveau))).toEqual(a);
      expect(q.origine).toBeUndefined();
      expect(a.consigne.length).toBeGreaterThan(5);
      expect(a.consigne.length).toBeLessThanOrEqual(90);
      const texte = `${a.consigne} ${a.expression ?? ''}`;
      expect(texte).not.toMatch(/[<>]|undefined|NaN| [.,]|’ |^Voici/);
    });
  }

  it('découverte : chaque question a un exemple résolu différent, du même type', () => {
    for (let i = 0; i < N; i++) {
      const q = theme.generateur.generate('decouverte');
      const ex = q.exemple!;
      expect(ex, q.enonce).toBeDefined();
      expect(cle(ex)).not.toBe(cle(q));
      expect(ex.exemple).toBeUndefined();
      expect(ex.verifier(ex.reponseAttendue).statut).toBe('juste');
      expect(ex.correction.length).toBeGreaterThan(0);
      // même type : même mode de réponse (boutons, lettre, préfixe)
      expect(ex.choix?.length).toBe(q.choix?.length);
      expect(ex.variable).toBe(q.variable);
      expect(ex.prefixe).toBe(q.prefixe);
      expect(Boolean(ex.figure)).toBe(Boolean(q.figure));
      expect(q.origine).toBeUndefined();
    }
  });

  it('découverte : nombres très simples (rien au-delà de 100, ni décimal)', () => {
    for (let i = 0; i < N; i++) {
      const q = theme.generateur.generate('decouverte');
      const texte = `${q.enonce.replace(/<[^>]+>/g, ' ')} ${q.expression ?? ''}`;
      expect(texte, texte).not.toMatch(/\d,\d/);
      for (const n of texte.match(/\d+/g) ?? []) expect(Number(n), texte).toBeLessThanOrEqual(100);
    }
  });

  it('défi : mélange les trois niveaux du thème et les thèmes voisins, sans exemple', () => {
    const rangs = new Set<number>();
    const origines = new Set<string>();
    const ids = new Set(voisins(theme).map((v) => v.id));
    for (let i = 0; i < N; i++) {
      const q = theme.generateur.generate('defi');
      expect(q.exemple).toBeUndefined();
      expect([1, 2, 3]).toContain(q.rang);
      rangs.add(q.rang!);
      if (q.origine) {
        expect(ids.has(q.origine), q.origine).toBe(true);
        origines.add(q.origine);
      }
    }
    expect(rangs.size).toBe(3);
    if (ids.size) expect(origines.size).toBeGreaterThan(Math.min(2, ids.size - 1));
    else expect(origines.size).toBe(0);
  });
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
