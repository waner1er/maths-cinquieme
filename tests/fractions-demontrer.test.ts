import { describe, expect, it } from 'vitest';
import * as Q from '../src/lib/rationnel';
import { valeurExacte, polynome, egaux } from '../src/lib/parser';
import { THEMES } from '../src/lib/themes';
import { CHAPITRES, ORDRE_NIVEAUX, type Question } from '../src/lib/types';
import { verifFraction, F } from '../src/lib/fractions';
import { SIGNES } from '../src/lib/generators/fractions-comparer';
import {
  FAUSSES_SIMPLES,
  FAUSSES_FORMULES,
  FAUSSES_DIFFICILES,
  VRAIES,
  contreExemples,
  VRAIE,
  FAUSSE,
  ON_NE_SAIT_PAS,
} from '../src/lib/generators/demontrer';

const N = 300;
const gen = (id: string) => THEMES.find((t) => t.id === id)!.generateur;
const V = (s: string) => valeurExacte(s);
/** Questions de ce thème seulement (en Défi, on écarte les thèmes voisins). */
function* tirages(id: string, niveau: (typeof ORDRE_NIVEAUX)[number], n = N): Generator<Question> {
  for (let i = 0; i < n; i++) {
    const q = gen(id).generate(niveau);
    if (!q.origine) yield q;
  }
}
const estFraction = (s: string) => /^−?\d+\/\d+$/.test(s);
const doubler = (s: string) => s.replace(/(\d+)\/(\d+)/, (_, a, b) => `${2 * a}/${2 * b}`);

describe('vérification d’une réponse fractionnaire', () => {
  const v = verifFraction(F(3, 4));
  it('accepte la fraction irréductible, quelle que soit l’écriture du signe de division', () => {
    expect(v('3/4').statut).toBe('juste');
    expect(v(' 3 / 4 ').statut).toBe('juste');
    expect(v('3:4').statut).toBe('juste');
  });
  it('« presque » si la valeur est juste mais pas la forme', () => {
    expect(v('6/8')).toMatchObject({ statut: 'presque', message: expect.stringContaining('simplifier') });
    expect(v('0,75')).toMatchObject({ statut: 'presque', message: expect.stringContaining('une seule fraction') });
    expect(v('1/2 + 1/4').statut).toBe('presque');
  });
  it('refuse une valeur fausse, et signale les saisies illisibles', () => {
    expect(v('4/3').statut).toBe('faux');
    expect(v('0,74').statut).toBe('faux');
    expect(v('3/0').statut).toBe('invalide');
    expect(v('3/').statut).toBe('invalide');
    expect(v('x = 3/4').statut).toBe('invalide');
  });
  it('sans exigence d’irréductibilité, 6/8 est juste', () => {
    expect(verifFraction(F(3, 4), false)('6/8').statut).toBe('juste');
  });
  it('un résultat entier s’écrit comme un entier', () => {
    const e = verifFraction(F(2));
    expect(e('2').statut).toBe('juste');
    expect(e('4/2').statut).toBe('presque');
  });
});

describe('registre', () => {
  it('le chapitre Fractions existe et contient les quatre thèmes', () => {
    expect(CHAPITRES).toContain('Fractions');
    expect(THEMES.filter((t) => t.chapitre === 'Fractions').map((t) => t.id)).toEqual(['fractions-egales', 'fractions-comparer', 'fractions-addition', 'fractions-quantite']);
    expect(THEMES.find((t) => t.id === 'demontrer')!.chapitre).toBe('Calcul littéral');
  });
  it('chaque thème liste ses attendus du programme', () => {
    for (const t of THEMES) expect(t.attendus.length, t.id).toBeGreaterThan(0);
  });
});

describe.each(ORDRE_NIVEAUX)('fractions, palier %s', (niveau) => {
  it('fractions égales : la réponse rend l’égalité vraie ; une fraction non simplifiée est « presque »', () => {
    for (const q of tirages('fractions-egales', niveau)) {
      const e = q.expression!;
      if (e.includes('= ')) {
        const [g, d] = e.split(' = ');
        expect(Q.egal(V(g), V(d.replace('?', q.reponseAttendue))), e).toBe(true);
      } else if (q.enonce.startsWith('Simplifie')) {
        expect(Q.egal(V(e), V(q.reponseAttendue))).toBe(true);
        if (estFraction(q.reponseAttendue)) expect(q.verifier(doubler(q.reponseAttendue)).statut).toBe('presque');
        expect(q.verifier(e).statut, e).toBe('presque');
      } else if (q.enonce.includes('égales')) {
        const [a, b] = e.split(' et ');
        expect(q.reponseAttendue).toBe(Q.egal(V(a), V(b)) ? 'Oui' : 'Non');
      } else if (q.enonce.includes('dénominateur commun')) {
        const dens = e.split(' et ').map((f) => Number(f.split('/')[1]));
        const m = Number(q.reponseAttendue);
        expect(dens.every((d) => m % d === 0)).toBe(true);
        for (let k = 1; k < m; k++) expect(dens.every((d) => k % d === 0)).toBe(false);
      } else if (q.enonce.includes('irréductible')) {
        const [a, b] = e.split('/').map(Number);
        const g = (x: number, y: number): number => (y ? g(y, x % y) : x);
        expect(q.reponseAttendue).toBe(g(a, b) === 1 ? 'Oui' : 'Non');
      } else throw new Error(`Type inattendu : ${q.enonce}`);
    }
  });

  it('comparer : le signe attendu est celui du calcul exact', () => {
    for (const q of tirages('fractions-comparer', niveau)) {
      if (q.choix!.length === 3 && q.choix!.every((c) => SIGNES.includes(c))) {
        const [g, d] = q.expression!.split('?').map((s) => V(s.trim()));
        expect(q.reponseAttendue).toBe(SIGNES[Q.compare(g, d) + 1]);
      } else {
        const valeurs = q.choix!.map(V);
        const max = valeurs.reduce((a, b) => (Q.compare(a, b) >= 0 ? a : b));
        expect(Q.egal(V(q.reponseAttendue), max)).toBe(true);
        expect(new Set(q.choix).size).toBe(3);
      }
    }
  });

  it('additionner et soustraire : le résultat est le calcul exact, positif et irréductible', () => {
    for (const q of tirages('fractions-addition', niveau)) {
      const attendu = V(q.expression!);
      expect(Q.egal(V(q.reponseAttendue), attendu), q.expression).toBe(true);
      expect(attendu.n > 0n).toBe(true);
      expect(Q.texte(attendu)).toBe(q.reponseAttendue);
      // recopier le calcul ou donner une fraction non simplifiée n'est pas fini
      expect(q.verifier(q.expression!).statut).toBe('presque');
      if (estFraction(q.reponseAttendue)) expect(q.verifier(doubler(q.reponseAttendue)).statut).toBe('presque');
      // les fractions de l'énoncé sont écrites simplement (pas de 8/4)
      for (const [, a, b] of q.expression!.matchAll(/(\d+)\/(\d+)/g)) expect(Number(a) % Number(b), q.expression).not.toBe(0);
    }
  });

  it('fraction d’une quantité : n/d de q est bien un entier, égal à la réponse', () => {
    for (const q of tirages('fractions-quantite', niveau)) {
      const m = q.expression?.match(/^(\d+)\/(\d+) de (\d+)$/);
      if (m) expect(Number(q.reponseAttendue)).toBe((Number(m[1]) * Number(m[3])) / Number(m[2]));
      expect(q.reponseAttendue).not.toMatch(/,/);
      if (estFraction(q.reponseAttendue)) expect(q.verifier(doubler(q.reponseAttendue)).statut).toBe('presque');
    }
  });

  it('chaque question du chapitre montre au moins une fraction', () => {
    for (const id of ['fractions-egales', 'fractions-comparer', 'fractions-addition', 'fractions-quantite']) {
      for (const q of tirages(id, niveau, 50)) expect(`${q.enonce} ${q.expression ?? ''}`, id).toMatch(/\d\/\d|fraction/);
    }
  });
});

describe('démontrer ou réfuter : les affirmations', () => {
  const fausses = [...FAUSSES_SIMPLES, ...FAUSSES_FORMULES, ...FAUSSES_DIFFICILES];
  it('chaque affirmation fausse a un contre-exemple, et marche pour au moins trois valeurs', () => {
    for (const a of fausses) {
      const ce = contreExemples(a);
      expect(ce.length, a.texte).toBeGreaterThan(0);
      for (const v of ce) expect(a.ok(v), `${a.texte} ${v}`).toBe(false);
      if (a.domaine) {
        const marche = [];
        for (let v = a.domaine[0]; v <= a.domaine[1]; v++) if (a.ok(v)) marche.push(v);
        expect(marche.length, a.texte).toBeGreaterThanOrEqual(3);
      }
    }
  });
  it('les contre-exemples « loin » sont bien loin', () => {
    const six = FAUSSES_FORMULES.find((a) => a.texte.includes('6n − 1'))!;
    expect(contreExemples(six)).toEqual([6]);
    const onze = FAUSSES_DIFFICILES.find((a) => a.texte.includes('n² − n + 11'))!;
    expect(contreExemples(onze)).toEqual([11, 12, 15]);
  });
  it('les affirmations à nombres quelconques : contre-exemples décimaux et négatifs', () => {
    const carre = FAUSSES_DIFFICILES.find((a) => a.texte.startsWith('Le carré'))!;
    expect([0, 0.5, 1, 0.2].every((v) => !carre.ok(v))).toBe(true);
    expect([2, -1, 1.5].every((v) => carre.ok(v))).toBe(true);
    const plusUn = FAUSSES_DIFFICILES.find((a) => a.texte.startsWith('Si on ajoute 1'))!;
    expect([-0.5, -1, -3].every((v) => !plusUn.ok(v))).toBe(true);
    expect([-0.4, 0, 2].every((v) => plusUn.ok(v))).toBe(true);
  });
  it('chaque démonstration est juste : le calcul de départ égale le résultat réduit', () => {
    for (const a of VRAIES.filter((x) => x.depart)) {
      expect(egaux(polynome(a.depart!, { variable: 'n' }), polynome(a.reduit!, { variable: 'n' })), a.texte).toBe(true);
    }
  });
});

describe.each(ORDRE_NIVEAUX)('démontrer ou réfuter, palier %s', (niveau) => {
  it('contre-exemple : toute valeur qui réfute est acceptée, les autres refusées', () => {
    for (const q of tirages('demontrer', niveau)) {
      if (!q.enonce.includes('Trouve un contre-exemple')) continue;
      const texte = q.enonce.match(/« (.*) »/)![1];
      const a = [...FAUSSES_SIMPLES, ...FAUSSES_FORMULES, ...FAUSSES_DIFFICILES].find((x) => x.texte === texte)!;
      expect(a, texte).toBeDefined();
      if (a.domaine) {
        for (let v = a.domaine[0]; v <= a.domaine[1]; v++) expect(q.verifier(String(v)).statut, `${texte} ${v}`).toBe(a.ok(v) ? 'faux' : 'juste');
        expect(q.verifier(String(a.domaine[1] + 1)).statut).toBe('invalide');
        expect(q.verifier('2,5').statut).toBe('invalide');
        if (a.lettre) expect(q.verifier(`n = ${q.reponseAttendue}`).statut).toBe('juste');
      } else {
        expect(q.verifier('100').statut).toBe('faux');
      }
    }
  });

  it('démonstration à réduire : recopier ne suffit pas, la forme factorisée est acceptée', () => {
    for (const q of tirages('demontrer', niveau)) {
      if (q.variable !== 'n') continue;
      expect(q.verifier(q.expression!).statut, q.expression).toBe('presque');
      expect(q.verifier(q.reponseAttendue).statut).toBe('juste');
      if (q.reponseAttendue === '3n + 3') expect(q.verifier('3(n + 1)').statut).toBe('juste');
    }
  });

  it('que peut-on conclure : la conclusion attendue correspond au scénario', () => {
    for (const q of tirages('demontrer', niveau)) {
      if (!q.enonce.includes('Que peut-on conclure')) continue;
      const attendu = /essaie/.test(q.enonce) ? FAUSSE : /essais|a essayé/.test(q.enonce) ? ON_NE_SAIT_PAS : VRAIE;
      expect(q.reponseAttendue, q.enonce).toBe(attendu);
    }
  });

  it('choisir la démonstration : un exemple ou des essais ne sont jamais la bonne réponse', () => {
    for (const q of tirages('demontrer', niveau)) {
      if (!q.enonce.includes('Quel raisonnement')) continue;
      expect(q.choix).toHaveLength(3);
      expect(q.reponseAttendue, 'calcul avec une lettre').toMatch(/(^|[\s(\d])[nab][\s)+,]/);
      expect(q.reponseAttendue.startsWith('Elle marche')).toBe(false);
    }
  });
});

describe('démontrer ou réfuter : variété', () => {
  it('en Facile, les trois conclusions possibles sont attendues', () => {
    const vues = new Set<string>();
    for (const q of tirages('demontrer', 'vert', 600)) if (q.enonce.includes('Que peut-on conclure')) vues.add(q.reponseAttendue);
    expect(vues).toEqual(new Set([VRAIE, FAUSSE, ON_NE_SAIT_PAS]));
  });
});
