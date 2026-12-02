/**
 * Phase 3 : données, proportionnalité, probabilités, fonctions.
 * Les réponses sont recalculées autrement que par les générateurs : à partir du
 * texte de l'énoncé, des cases des tableaux et des descriptions des figures SVG
 * (celles que lisent les lecteurs d'écran).
 */
import { describe, expect, it } from 'vitest';
import { THEMES, AUTOMATISMES, theme } from '../src/lib/themes';
import { DOMAINES, ORDRE_NIVEAUX, type Niveau, type Question } from '../src/lib/types';
import { verifExacte, F } from '../src/lib/fractions';
import * as Q from '../src/lib/rationnel';
import { valeurExacte } from '../src/lib/parser';
import { PIEGES } from '../src/lib/pieges';
import { ECHELLE } from '../src/lib/generators/auto-probabilites';

const N = 400;
const NOUVEAUX = ['proportionnalite', 'pourcentages', 'ratio', 'effectifs', 'moyenne', 'diagrammes', 'probabilites-vocabulaire', 'probabilites', 'tableaux-valeurs', 'courbes'];

/** Nombre écrit à la française : « −2,5 » → −2.5. */
const num = (s: string) => Number(s.replace('−', '-').replace(',', '.').replace(/\s/g, ''));
/** Valeur exacte d'une réponse attendue (« 3/4 », « 25 % », « 2,5 »). */
const exact = (s: string) => (s.includes('%') ? Q.divise(valeurExacte(s.replace(/\s*%/, '')), Q.rat(100)) : valeurExacte(s));
const texte = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

/** Cases d'un tableau HTML : une liste par ligne (sans l'en-tête de ligne). */
function cases(html: string): string[][] {
  return [...html.matchAll(/<tr>(.*?)<\/tr>/g)].map((m) => [...m[1].matchAll(/<td[^>]*>(.*?)<\/td>/g)].map((c) => c[1]));
}
const enTetes = (html: string) => [...html.matchAll(/<th[^>]*>(.*?)<\/th>/g)].map((m) => m[1]);
const description = (q: Question) => q.figure!.match(/aria-label="([^"]*)"/)![1];

/** Tirages sans les questions empruntées aux thèmes voisins (Défi). */
function tirages(id: string, f: (q: Question, niveau: Niveau) => void) {
  const g = theme(id)!.generateur;
  for (const niveau of ORDRE_NIVEAUX)
    for (let i = 0; i < N; i++) {
      const q = g.generate(niveau);
      if (!q.origine) f(q, niveau);
    }
}

describe('registre : domaine « Données, probabilités, proportionnalité »', () => {
  it('nouveau domaine avec ses quatre chapitres, chacun avec ses thèmes', () => {
    expect(DOMAINES.map((d) => d.nom).slice(0, 2)).toEqual(['Nombres et calculs', 'Données, probabilités, proportionnalité']);
    const d = DOMAINES[1];
    expect(d.chapitres).toEqual(['Proportionnalité', 'Statistiques', 'Probabilités', 'Fonctions']);
    for (const c of d.chapitres) expect(THEMES.filter((t) => t.chapitre === c).length, c).toBeGreaterThanOrEqual(2);
    expect(THEMES.filter((t) => d.chapitres.includes(t.chapitre)).map((t) => t.id)).toEqual(NOUVEAUX);
    expect(AUTOMATISMES.map((t) => t.id)).toContain('auto-probabilites');
  });

  it('nouveaux pièges au catalogue', () => {
    for (const id of ['augmente-ensemble', 'proportion-additive', 'coefficient-inverse', 'variation-seule', 'pourcentage-ajoute', 'ratio-inverse', 'effectif-au-lieu-frequence', 'moyenne-somme', 'moyenne-non-ponderee', 'favorables-au-lieu-proba', 'proba-defavorables', 'bornes-incluses', 'probable-certain', 'une-seule-colonne', 'image-antecedent']) expect(PIEGES).toHaveProperty(id);
  });
});

describe('calcul exact des probabilités et des fréquences', () => {
  const v = verifExacte(F(1, 3));
  it('toute écriture exacte est acceptée, une valeur approchée est refusée', () => {
    for (const s of ['1/3', '2/6', '10/30', '1 ÷ 3']) expect(v(s).statut, s).toBe('juste');
    for (const s of ['0,33', '0,333333', '33 %', '1/4']) expect(v(s).statut, s).toBe('faux');
    expect(v('((').statut).toBe('invalide');
    expect(v('x = 1/3').statut).toBe('invalide');
  });
  it('décimaux et pourcentages ; pourcentage sans le signe % signalé', () => {
    const d = verifExacte(F(1, 4));
    for (const s of ['1/4', '0,25', '25 %', '25%', '2/8']) expect(d(s).statut, s).toBe('juste');
    expect(d('25').statut).toBe('presque');
    expect(verifExacte(F(0)).bind(null)('0').statut).toBe('juste');
  });
  it('les réponses attendues des probabilités et des fréquences sont des fractions irréductibles', () => {
    for (const id of ['probabilites', 'effectifs', 'auto-probabilites'])
      tirages(id, (q) => {
        if (q.notion !== 'frequence' && !q.notion?.startsWith('probabilite') && q.notion !== 'echelle-lire') return;
        const r = q.reponseAttendue;
        expect(r, r).toMatch(/^\d+(\/\d+)?$/);
        expect(r).toBe(Q.texte(exact(r)));
        // une valeur approchée à 0,01 près n'est jamais acceptée si la fraction ne tombe pas juste
        const val = Q.versNombre(exact(r));
        const approche = (Math.round(val * 100) / 100).toString().replace('.', ',');
        if (!Q.egal(exact(approche.replace(',', '.')), exact(r))) expect(q.verifier(approche).statut).toBe('faux');
      });
  });
});

describe('justesse des réponses, recalculées autrement', () => {
  it('proportionnalité : produits en croix sur le tableau', () => {
    tirages('proportionnalite', (q) => {
      if (q.figure?.startsWith('<table')) {
        const [xs, ys] = cases(q.figure);
        if (q.notion === 'proportionnalite-reconnaitre') {
          const prop = xs.every((x, i) => Math.abs(num(ys[i]) * num(xs[0]) - num(ys[0]) * num(x)) < 1e-9);
          expect(q.reponseAttendue).toBe(prop ? 'Oui' : 'Non');
        } else if (q.notion === 'proportionnalite-coefficient') {
          expect(num(q.reponseAttendue)).toBeCloseTo(num(ys[1]) / num(xs[1]), 9);
        } else {
          const ligne = xs.includes('?') ? 0 : 1;
          const j = (ligne ? ys : xs).indexOf('?');
          const a = j === 0 ? 1 : 0;
          const r = num(q.reponseAttendue);
          // produit en croix : x_j × y_a = y_j × x_a
          const [xj, yj] = ligne ? [num(xs[j]), r] : [r, num(ys[j])];
          expect(xj * num(ys[a])).toBeCloseTo(yj * num(xs[a]), 6);
        }
      } else if (q.figure) {
        // graphique : proportionnel si les points sont alignés avec l'origine
        const pts = [...description(q).matchAll(/\((\d+) ; (\d+)\)/g)].map((m) => [Number(m[1]), Number(m[2])]);
        const k = pts[1][1] / pts[1][0];
        expect(q.reponseAttendue).toBe(pts.every(([x, y]) => Math.abs(y - k * x) < 1e-9) ? 'Oui' : 'Non');
      } else if (q.enonce.includes('coûtent')) {
        const [a, pa, b] = q.enonce.match(/[\d,]+/g)!.map(num);
        expect(num(q.reponseAttendue)).toBeCloseTo((b * pa) / a, 6);
      } else expect(['Oui', 'Non']).toContain(q.reponseAttendue);
    });
  });

  it('pourcentages : taux appliqué, hausse et baisse, pourcentage calculé', () => {
    tirages('pourcentages', (q) => {
      const n = (q.enonce.match(/\d+(?:,\d+)?/g) ?? []).map(num);
      const r = num(q.reponseAttendue.replace(/\s*%/, ''));
      if (q.notion === 'pourcentage-appliquer') {
        const [p, base] = q.enonce.startsWith('Calcule') ? n : [n[1], n[0]];
        expect(r).toBeCloseTo((p / 100) * base, 9);
      } else if (q.notion === 'pourcentage-evolution') {
        const [prix, p] = n;
        expect(r).toBeCloseTo(prix * (q.enonce.includes('augmente') ? 1 + p / 100 : 1 - p / 100), 6);
      } else {
        const [total, part] = n;
        expect(r).toBeCloseTo((part / total) * 100, 9);
        expect(q.verifier(`${q.reponseAttendue.replace(/\s*%/, '')} %`).statut).toBe('juste');
      }
    });
  });

  it('ratio : parts proportionnelles aux nombres du ratio', () => {
    tirages('ratio', (q) => {
      const ratio = q.enonce.match(/ratio (?:filles : garçons est )?([\d : ]+\d)/)![1].split(' : ').map(Number);
      const r = num(q.reponseAttendue);
      if (q.notion === 'ratio-partager') {
        const total = num(q.enonce.match(/partagent ([\d,]+)/)![1]);
        const noms = q.enonce.match(/^(.*) se partagent/)![1].split(/, | et /);
        const qui = q.enonce.match(/reçoit (\S+) \?/)![1];
        const s = ratio.reduce((a, b) => a + b, 0);
        expect(r).toBeCloseTo((total * ratio[noms.indexOf(qui)]) / s, 9);
      } else {
        const [, connu, nom] = q.enonce.match(/Il y a (\d+) (filles|garçons)/)!;
        const unePart = Number(connu) / ratio[nom === 'filles' ? 0 : 1];
        const attendu = q.enonce.includes('d’élèves') ? unePart * (ratio[0] + ratio[1]) : unePart * ratio[nom === 'filles' ? 1 : 0];
        expect(r).toBe(attendu);
      }
    });
  });

  it('effectifs et fréquences : comptés dans la liste ou le tableau', () => {
    tirages('effectifs', (q) => {
      const liste = q.enonce.match(/: ([\d ;]+)\./)?.[1].split(' ; ').map(Number);
      const v = Number(q.enonce.match(/(?:la note|la valeur) (\d+) \?/)?.[1]);
      if (liste) {
        const n = liste.filter((x) => x === v).length;
        if (q.notion === 'effectif') expect(num(q.reponseAttendue)).toBe(n);
        else expect(Q.egal(exact(q.reponseAttendue), F(n, liste.length))).toBe(true);
        return;
      }
      const [vals, eff] = cases(q.figure!);
      const total = q.enonce.match(/pour (\d+)/);
      if (eff.includes('?')) {
        const connus = eff.filter((x) => x !== '?').map(Number).reduce((a, b) => a + b, 0);
        expect(num(q.reponseAttendue)).toBe(Number(total![1]) - connus);
      } else if (q.notion === 'frequence') {
        const e = eff.map(Number);
        expect(Q.egal(exact(q.reponseAttendue), F(e[vals.indexOf(String(v))], e.reduce((a, b) => a + b, 0)))).toBe(true);
      } else if (q.enonce.includes('strictement')) {
        const s = Number(q.enonce.match(/strictement [^\d]*(\d+)/)![1]);
        expect(num(q.reponseAttendue)).toBe(eff.map(Number).filter((_, i) => Number(vals[i]) > s).reduce((a, b) => a + b, 0));
      } else expect(num(q.reponseAttendue)).toBe(eff.map(Number).reduce((a, b) => a + b, 0));
    });
  });

  it('moyenne : liste, tableau, note manquante', () => {
    tirages('moyenne', (q) => {
      const r = num(q.reponseAttendue);
      if (q.figure) {
        const [v, e] = cases(q.figure).map((l) => l.map(num));
        const s = v.reduce((a, x, i) => a + x * e[i], 0);
        expect(r).toBeCloseTo(s / e.reduce((a, b) => a + b, 0), 9);
        return;
      }
      const liste = q.enonce.match(/: ([\d ;]+)\./)![1].split(' ; ').map(Number);
      const s = liste.reduce((a, b) => a + b, 0);
      if (q.enonce.includes('Quelle note')) {
        const m = Number(q.enonce.match(/exactement (\d+)/)![1]);
        expect((s + r) / (liste.length + 1)).toBe(m);
        expect(r).toBeGreaterThanOrEqual(0);
        expect(r).toBeLessThanOrEqual(20);
      } else {
        expect(r).toBeCloseTo(s / liste.length, 9);
        expect(Number.isInteger(r * 10)).toBe(true);
      }
    });
  });

  it('diagrammes : lus dans la description des figures', () => {
    tirages('diagrammes', (q) => {
      const d = description(q);
      const nom = q.enonce.match(/« (.+?) »/g)?.map((x) => x.slice(2, -2));
      if (q.notion === 'diagramme-barres') {
        const barres = new Map([...d.matchAll(/Barre (.+?) : (\d+)\./g)].map((m) => [m[1], Number(m[2])]));
        const total = [...barres.values()].reduce((a, b) => a + b, 0);
        if (q.choix) expect(barres.get(q.reponseAttendue)).toBe(Math.max(...barres.values()));
        else if (q.enonce.includes('en tout')) expect(num(q.reponseAttendue)).toBe(total);
        else if (q.enonce.includes('de plus')) expect(num(q.reponseAttendue)).toBe(barres.get(nom![0])! - barres.get(nom![1])!);
        else if (q.enonce.includes('fréquence')) expect(Q.egal(exact(q.reponseAttendue), F(barres.get(nom![0])!, total))).toBe(true);
        else expect(num(q.reponseAttendue)).toBe(barres.get(nom![0]));
      } else {
        const angles = new Map([...d.matchAll(/Secteur (.+?) : ([\d,]+) degrés\./g)].map((m) => [m[1], num(m[2])]));
        expect([...angles.values()].reduce((a, b) => a + b, 0)).toBeCloseTo(360, 6);
        const a = angles.get(nom![0])!;
        const frac = Q.divise(Q.depuisNombre(a), Q.rat(360));
        if (q.enonce.includes('fraction')) expect(Q.egal(exact(q.reponseAttendue), frac)).toBe(true);
        else if (q.enonce.includes('pourcentage')) expect(Q.egal(exact(q.reponseAttendue), frac)).toBe(true);
        else if (q.enonce.includes('degrés')) expect(num(q.reponseAttendue)).toBeCloseTo(a, 9);
        else {
          const total = Number(q.enonce.match(/ (\d+) élèves ont répondu/)![1]);
          expect(num(q.reponseAttendue)).toBeCloseTo(Q.versNombre(frac) * total, 9);
        }
      }
    });
  });

  /** Issues de 1 à n qui réalisent l'événement, lu dans le texte. */
  function favorables(n: number, ev: string): number[] {
    const tous = Array.from({ length: n }, (_, i) => i + 1);
    const k = Number(ev.match(/(\d+)$/)?.[1]);
    const t: [RegExp, (x: number) => boolean][] = [
      [/^un nombre pair$/, (x) => x % 2 === 0],
      [/^un nombre impair$/, (x) => x % 2 === 1],
      [/^un multiple de 3$/, (x) => x % 3 === 0],
      [/^un nombre premier$/, (x) => x > 1 && tous.filter((d) => x % d === 0).length === 2],
      [/^un diviseur de/, (x) => k % x === 0],
      [/^un nombre strictement supérieur à/, (x) => x > k],
      [/^un nombre strictement inférieur à/, (x) => x < k],
      [/^un nombre inférieur ou égal à/, (x) => x <= k],
      [/^un nombre entre 1 et/, (x) => x >= 1 && x <= k],
      [/^un nombre différent de/, (x) => x !== k],
      [/^le \d+$/, (x) => x === k],
    ];
    const [, f] = t.find(([re]) => re.test(ev))!;
    return tous.filter(f);
  }

  it('probabilités : dés (issues énumérées), urnes et roues (description de la figure)', () => {
    tirages('probabilites', (q) => {
      const p = exact(q.reponseAttendue);
      if (q.notion === 'probabilite-de') {
        const n = Number(q.enonce.match(/à (\d+) faces/)![1]);
        const ev = q.enonce.match(/obtenir (.+) \?/)![1];
        const k = favorables(n, ev).length;
        expect(Q.egal(p, F(q.enonce.includes('ne pas') ? n - k : k, n))).toBe(true);
      } else {
        const d = description(q);
        const compte = (c: string) => Number(d.match(new RegExp(`(\\d+) (?:boules? )?${c}`))?.[1] ?? 0);
        const couleurs = ['rouge', 'bleu', 'vert', 'jaune'];
        const total = couleurs.reduce((s, c) => s + compte(c), 0);
        expect(total).toBe(Number(d.match(/(\d+) (?:boules|secteurs)/)![1]));
        const voulues = couleurs.filter((c) => new RegExp(`(boule|secteur) (\\S+ ou )?${c}|ou ${c}`).test(q.enonce.split('probabilité')[1]));
        const k = voulues.reduce((s, c) => s + compte(c), 0);
        expect(Q.egal(p, F(/ne pas|ne soit pas/.test(q.enonce) ? total - k : k, total)), q.enonce).toBe(true);
      }
    });
  });

  it('vocabulaire des probabilités : issues et événements', () => {
    tirages('probabilites-vocabulaire', (q) => {
      const m = q.enonce.match(/dé à (\d+) faces.*« obtenir (.+) »/);
      if (!m) return;
      const n = Number(m[1]);
      const k = favorables(n, m[2]).length;
      if (q.choix) expect(q.reponseAttendue).toBe(k === n ? 'Certain' : k === 0 ? 'Impossible' : 'Ni certain ni impossible');
      else expect(num(q.reponseAttendue)).toBe(k);
    });
  });

  it('formules et tableaux de valeurs : la formule recalculée', () => {
    const evalue = (formule: string, x: number) => {
      const m = formule.replace(/−/g, '-').match(/^(\d+(?:,\d+)?)?([a-z])(²)?(?: ([+-]) (\d+(?:,\d+)?))?$/)!;
      const a = m[1] ? num(m[1]) : 1;
      if (m[3]) return x * x;
      return a * x + (m[4] ? (m[4] === '+' ? 1 : -1) * num(m[5]) : 0);
    };
    tirages('tableaux-valeurs', (q) => {
      if (q.notion === 'fonction-formule') {
        const [xs, ys] = cases(q.figure!).map((l) => l.map(num));
        const justes = q.choix!.filter((c) => xs.every((x, i) => Math.abs(evalue(c.slice(4), x) - ys[i]) < 1e-9));
        expect(justes).toEqual([q.reponseAttendue]);
      } else if (q.figure) {
        const [xs, ys] = cases(q.figure);
        const formule = enTetes(q.figure)[1].slice(4);
        const r = num(q.reponseAttendue);
        if (ys.includes('?')) expect(r).toBeCloseTo(evalue(formule, num(xs[ys.indexOf('?')])), 9);
        else expect(evalue(formule, r)).toBeCloseTo(num(ys[xs.indexOf('?')]), 9);
      } else {
        const [, formule, v] = q.enonce.match(/= ([^.]+)\. Calcule \w pour \w = ([\d,]+)/)!;
        expect(num(q.reponseAttendue)).toBeCloseTo(evalue(formule, num(v)), 9);
      }
    });
  });

  it('courbes : lues dans la description du graphique', () => {
    tirages('courbes', (q) => {
      const pts = [...description(q).matchAll(/\((\d+) ; (\d+)\)/g)].map((m) => [Number(m[1]), Number(m[2])] as const);
      expect(pts.map(([x]) => x)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
      if (q.choix) return expect(q.reponseAttendue).toMatch(/en fonction du temps$/);
      const r = num(q.reponseAttendue);
      if (q.notion === 'courbe-image') {
        const x = Number(q.enonce.match(/au bout de (\d+)/)![1]);
        expect(r).toBe(pts[x][1]);
      } else if (q.enonce.includes('la plus grande')) {
        const max = Math.max(...pts.map(([, y]) => y));
        expect(pts.filter(([, y]) => y === max)).toEqual([[r, max]]);
      } else {
        const v = Number(q.enonce.match(/atteint-elle (\d+)/)![1]);
        expect(pts.filter(([, y]) => y === v).map(([x]) => x)).toEqual([r]);
        // courbe croissante : un seul instant possible
        expect(pts.every(([, y], i) => i === 0 || y > pts[i - 1][1])).toBe(true);
      }
    });
  });

  it('échelle des probabilités : mot de l’échelle et lecture de la graduation', () => {
    tirages('auto-probabilites', (q) => {
      if (q.notion === 'echelle-lire') {
        const d = description(q);
        const n = Number(d.match(/de (\d+) intervalles/)![1]);
        const k = Number(d.match(/point A est sur la graduation n° (\d+)/)![1]);
        expect(Q.egal(exact(q.reponseAttendue), F(k, n))).toBe(true);
        return;
      }
      expect(q.choix).toEqual(ECHELLE);
      let p: Q.Rationnel | undefined;
      const urne = q.enonce.match(/(\d+) boules? rouges? et (\d+) boules? bleues?.*« tirer une boule (\S+) »/);
      if (urne) {
        const [r, b] = [Number(urne[1]), Number(urne[2])];
        p = F(urne[3] === 'rouge' ? r : urne[3] === 'bleue' ? b : 0, r + b);
      }
      const valeur = q.enonce.match(/probabilité égale à ([^.]+?)\.(?: |$)/);
      if (valeur) p = exact(valeur[1].replace(',', '.'));
      if (!p) return;
      const v = Q.versNombre(p);
      expect(q.reponseAttendue).toBe(v === 0 ? 'Impossible' : v === 1 ? 'Certain' : v < 0.5 ? 'Peu probable' : v === 0.5 ? 'Une chance sur deux' : 'Probable');
    });
  });
});

describe('figures et tableaux', () => {
  it('chaque figure SVG a une description pour les lecteurs d’écran ; chaque tableau a ses en-têtes', () => {
    for (const id of [...NOUVEAUX, 'auto-probabilites'])
      tirages(id, (q) => {
        if (!q.figure) return;
        expect(q.figure).not.toMatch(/NaN|undefined|Infinity/);
        if (q.figure.startsWith('<svg')) {
          expect(q.figure).toContain('role="img"');
          expect(description(q).length).toBeGreaterThan(30);
        } else {
          expect(enTetes(q.figure).length).toBe(2);
          for (const l of cases(q.figure)) expect(l.length).toBeGreaterThanOrEqual(2);
        }
      });
  });

  it('Découverte : tableaux et figures aux nombres simples (rien au-delà de 100, ni décimal)', () => {
    for (const id of [...NOUVEAUX, 'auto-probabilites'])
      for (let i = 0; i < N; i++) {
        const q = theme(id)!.generateur.generate('decouverte');
        if (!q.figure?.startsWith('<table')) continue;
        for (const c of cases(q.figure).flat()) if (c !== '?') {
          expect(c).not.toMatch(/,/);
          expect(Number(c)).toBeLessThanOrEqual(100);
        }
      }
  });

  it('énoncés lisibles : pas de balise dans le texte, nombres à la française', () => {
    for (const id of NOUVEAUX)
      tirages(id, (q) => {
        const t = texte(q.enonce);
        expect(t).not.toMatch(/\d\.\d|[<>]/);
        for (const c of q.correction) expect(c).not.toMatch(/\d\.\d|NaN|undefined/);
      });
  });
});
