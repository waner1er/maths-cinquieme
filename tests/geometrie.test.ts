/**
 * Phase 5 : espace et géométrie.
 * Les réponses sont recalculées autrement que par les générateurs : à partir de
 * l'énoncé, de la description des figures (celle que lisent les lecteurs
 * d'écran), de la géométrie des cases (centres des cases et demi-tour), d'une
 * table d'unités écrite ici, et d'une énumération des patrons du cube.
 */
import { describe, expect, it } from 'vitest';
import { THEMES, AUTOMATISMES, theme } from '../src/lib/themes';
import { pageDuTheme } from '../src/lib/catalogue';
import { DOMAINES, ORDRE_NIVEAUX, type Niveau, type Question } from '../src/lib/types';
import { PIEGES, reconnaitrePiege } from '../src/lib/pieges';
import { caseSous, lireCases, lireCoordonnees, noeudProche, texteCases, verifCases, verifCoordonnees } from '../src/lib/clic';
import { verifPi, lirePi } from '../src/lib/mesures';
import { estPatronCube, sixCases } from '../src/lib/generators/solides';
import { nature, AI, CO, NI } from '../src/lib/generators/angles';
import { avecGraine } from '../src/lib/hasard';

const N = 400;
const NOUVEAUX = ['abscisses', 'coordonnees', 'aires', 'conversions', 'volumes', 'solides', 'triangles', 'angles', 'symetrie-centrale'];

/** « −2,5 » → −2.5 */
const num = (s: string) => Number(s.replace(/[−–]/g, '-').replace(',', '.').replace(/\s/g, ''));
const description = (q: Question) => q.figure!.match(/aria-label="([^"]*)"/)![1].replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const nombres = (s: string) => (s.match(/−?\d+(?:,\d+)?/g) ?? []).map(num);
const proche = (a: number, b: number) => Math.abs(a - b) < 1e-6;

/** Tirages sans les questions des thèmes voisins (Défi). */
function tirages(id: string, f: (q: Question, niveau: Niveau) => void, n = N) {
  const g = theme(id)!.generateur;
  avecGraine(`geo:${id}`, () => {
    for (const niveau of ORDRE_NIVEAUX)
      for (let i = 0; i < n; i++) {
        const q = g.generate(niveau);
        if (!q.origine) f(q, niveau);
      }
  });
}

describe('registre : domaine « Espace et géométrie »', () => {
  it('troisième domaine, cinq chapitres, ses thèmes sur la page geometrie.html', () => {
    const d = DOMAINES[2];
    expect(d.nom).toBe('Espace et géométrie');
    expect(d.page).toBe('geometrie');
    expect(d.chapitres).toEqual(['Repérage', 'Aires et conversions', 'Solides', 'Triangles et angles', 'Symétrie centrale']);
    expect(THEMES.filter((t) => d.chapitres.includes(t.chapitre)).map((t) => t.id)).toEqual(NOUVEAUX);
    for (const id of NOUVEAUX) expect(pageDuTheme(id)).toBe('geometrie');
    expect(AUTOMATISMES.at(-1)!.id).toBe('auto-symetries');
    expect(pageDuTheme('auto-symetries')).toBe('index');
    expect(pageDuTheme('moyenne')).toBe('donnees');
    expect(pageDuTheme('priorites')).toBe('index');
    expect(pageDuTheme('inconnu')).toBeUndefined();
  });

  it('nouveaux pièges au catalogue', () => {
    for (const id of ['coordonnees-inversees', 'signe-oppose', 'triangle-sans-moitie', 'cote-au-lieu-hauteur', 'diametre-rayon', 'conversion-facteur-10', 'aretes-cachees', 'somme-angles-360', 'plus-grand-cote', 'alternes-correspondants', 'retournement', 'glissement', 'patron-superposition', 'angle-supplementaire']) expect(PIEGES).toHaveProperty(id);
  });
});

describe('réponse au clic', () => {
  const c = { mode: 'point' as const, ox: 20, oy: 100, u: 10, xmin: -2, xmax: 5, ymin: -3, ymax: 4, solution: [] };
  it('le clic va au nœud le plus proche (à la case près), sans sortir de la grille', () => {
    expect(noeudProche(c, 20, 100)).toEqual([0, 0]);
    expect(noeudProche(c, 34, 87)).toEqual([1, 1]);
    expect(noeudProche(c, 36, 84)).toEqual([2, 2]);
    expect(noeudProche(c, -500, 900)).toEqual([-2, -3]);
    expect(noeudProche(c, 900, -500)).toEqual([5, 4]);
  });
  it('case sous le clic, ou aucune hors de la grille', () => {
    const q = { ...c, mode: 'cases' as const, xmin: 0, xmax: 3, ymin: 0, ymax: 2 };
    expect(caseSous(q, 21, 99)).toEqual([0, 0]);
    expect(caseSous(q, 59, 71)).toEqual([3, 2]);
    expect(caseSous(q, 61, 99)).toBeNull();
    expect(caseSous(q, 21, 101)).toBeNull();
  });
  it('codage des cases : ordre et doublons sans importance', () => {
    expect(texteCases([[2, 1], [0, -1], [2, 1]])).toBe('0:-1 2:1');
    expect(lireCases('2:1 0:-1')).toEqual([[2, 1], [0, -1]]);
    expect(lireCases('123456')).toBeNull();
    const v = verifCases([[1, 1], [2, 1]]);
    expect(v('2:1 1:1').statut).toBe('juste');
    expect(v('1:1').statut).toBe('faux');
    expect(v('1:1 2:1 3:1').statut).toBe('faux');
    expect(v('').statut).toBe('invalide');
  });
  it('coordonnées : point-virgule, parenthèses facultatives, signe − ou -', () => {
    const v = verifCoordonnees(2, -1);
    for (const s of ['(2 ; −1)', '(2;-1)', '2 ; -1', ' ( 2 ; − 1 ) '.replace('− 1', '−1')]) expect(v(s).statut, s).toBe('juste');
    expect(v('(-1 ; 2)').statut).toBe('faux');
    expect(v('(2, -1)').statut).toBe('presque');
    expect(v('2').statut).toBe('invalide');
    expect(v('(((').statut).toBe('invalide');
    expect(lireCoordonnees('(2,5 ; 3)')).toEqual([2.5, 3]);
  });
});

describe('valeurs avec π', () => {
  it('valeur exacte : 25π sous toutes ses formes ; une valeur approchée est signalée', () => {
    const v = verifPi(25, true);
    for (const s of ['25π', '25 × π', 'π × 25', '25pi', '5 × 5 × π', '5²π']) expect(v(s).statut, s).toBe('juste');
    expect(v('78,5').statut).toBe('presque');
    expect(v('25').statut).toBe('presque');
    expect(v('10π').statut).toBe('faux');
    expect(v('π²').statut).toBe('invalide');
  });
  it('arrondi au dixième : touche π ou π ≈ 3,14 acceptés', () => {
    const v = verifPi(50, false); // 157,079… ≈ 157,1 ; 50 × 3,14 = 157
    expect(v('157,1').statut).toBe('juste');
    expect(v('157').statut).toBe('juste');
    expect(v('157,08').statut).toBe('presque');
    expect(v('50π').statut).toBe('presque');
    expect(v('314').statut).toBe('faux');
    expect(lirePi('3 + π')).toBeNull();
  });
});

describe('justesse des réponses, recalculées autrement', () => {
  it('abscisses : la réponse = étiquette de départ + rang × pas lu sur la figure', () => {
    tirages('abscisses', (q) => {
      const d = description(q);
      const et = [...d.matchAll(/graduation n° (\d+) porte le nombre ([−\d,]+)/g)].map((m) => [Number(m[1]), num(m[2])]);
      const pas = (et[1][1] - et[0][1]) / (et[1][0] - et[0][0]);
      const rang = q.clic ? q.clic.solution[0][0] : Number(d.match(/point A est sur la graduation n° (\d+)/)![1]);
      expect(proche(et[0][1] + (rang - et[0][0]) * pas, num(q.reponseAttendue)), d).toBe(true);
      if (q.clic) {
        expect(q.enonce).toContain(`d’abscisse ${q.reponseAttendue} `);
        expect(q.verifier(q.clic.texte!(rang, 0)).statut).toBe('juste');
        expect(d).toContain('Aucun point');
      }
    });
  });

  it('coordonnées : relues dans la description (lire) ou dans l’énoncé (placer)', () => {
    let placer = 0;
    tirages('coordonnees', (q) => {
      const [x, y] = lireCoordonnees(q.reponseAttendue)!;
      if (q.clic) {
        placer++;
        expect(q.clic.solution).toEqual([[x, y]]);
        expect(q.enonce.replace(/\s/g, '')).toContain(`B(${q.reponseAttendue.replace(/[()\s]/g, '')})`);
        expect(q.verifier(q.clic.texte!(x, y)).statut).toBe('juste');
        expect(q.verifier(q.clic.texte!(x + 1, y)).statut).toBe('faux');
      } else {
        const m = description(q).match(/Le point A est (?:sur l’axe des ordonnées|(\d+) unités? à (droite|gauche)[^.]*?) et (?:sur l’axe des abscisses|(\d+) unités? (au-dessus|au-dessous))/)!;
        const lx = m[1] ? Number(m[1]) * (m[2] === 'droite' ? 1 : -1) : 0, ly = m[3] ? Number(m[3]) * (m[4] === 'au-dessus' ? 1 : -1) : 0;
        expect([lx, ly]).toEqual([x, y]);
      }
    });
    expect(placer).toBeGreaterThan(500);
  });

  it('aires : base, hauteur, rayon ou diamètre lus sur la figure', () => {
    tirages('aires', (q) => {
      const d = description(q);
      if (d.startsWith('Disque')) {
        const m = nombres(d)[0], r = d.includes('diamètre') ? m / 2 : m;
        const exacte = q.reponseAttendue.includes('π');
        if (exacte) expect(proche(lirePi(q.reponseAttendue)!.hasOwnProperty('pi') ? (lirePi(q.reponseAttendue) as { pi: number }).pi : NaN, r * r)).toBe(true);
        else expect(proche(num(q.reponseAttendue), Math.round(Math.PI * r * r * 10) / 10)).toBe(true);
      } else {
        const [b, h] = nombres(d);
        expect(proche(num(q.reponseAttendue), d.startsWith('Triangle') ? (b * h) / 2 : b * h), d).toBe(true);
      }
    });
  });

  it('conversions : recalculées avec une table de puissances de 10 écrite ici', () => {
    const EXP: Record<string, number> = { km: 3, hm: 2, dam: 1, m: 0, dm: -1, cm: -2, mm: -3 };
    const enM3 = (u: string): number => {
      const cap: Record<string, number> = { L: -3, dL: -4, cL: -5, mL: -6 };
      if (u in cap) return cap[u];
      const k = u.endsWith('²') ? 2 : u.endsWith('³') ? 3 : 1;
      return EXP[u.replace(/[²³]/, '')] * k;
    };
    tirages('conversions', (q) => {
      const m = q.expression!.match(/^([\d,]+) (\S+) = \? (\S+)$/)!;
      const [v, a, b] = [num(m[1]), m[2], m[3]];
      const r = v * 10 ** (enM3(a) - enM3(b));
      expect(Math.abs(r - num(q.reponseAttendue)) / r, q.expression).toBeLessThan(1e-9);
      expect(q.reponseAttendue).not.toMatch(/e/);
    });
  });

  it('volumes : dimensions lues sur la figure', () => {
    tirages('volumes', (q) => {
      const d = description(q), x = nombres(d.replace(/\d+ arêtes|trois|deux/g, ''));
      if (d.startsWith('Cylindre')) {
        const [r, h] = x, k = r * r * h;
        if (q.reponseAttendue.includes('π')) expect(proche((lirePi(q.reponseAttendue) as { pi: number }).pi, k)).toBe(true);
        else expect(proche(num(q.reponseAttendue), Math.round(Math.PI * k * 10) / 10)).toBe(true);
      } else if (d.startsWith('Prisme')) {
        const [b, hb, p] = x;
        expect(proche(num(q.reponseAttendue), (b * hb * p) / 2), d).toBe(true);
      } else {
        const [L, l, h] = x;
        expect(proche(num(q.reponseAttendue), L * l * h), d).toBe(true);
      }
    });
  });

  it('solides : faces, arêtes, sommets vérifient la relation d’Euler F − A + S = 2', () => {
    const vus: Record<string, Record<string, number>> = {};
    tirages('solides', (q) => {
      const m = q.enonce.match(/Combien ce (.+?) a-t-il (?:de |d’)(\S+) \?/);
      if (!m) return;
      (vus[m[1]] ??= {})[m[2].replace('’', '')] = num(q.reponseAttendue);
    });
    for (const [s, c] of Object.entries(vus)) {
      expect(Object.keys(c).sort(), s).toEqual(['arêtes', 'faces', 'sommets']);
      expect(c.faces - c['arêtes'] + c.sommets, s).toBe(2);
    }
    expect(Object.keys(vus).sort()).toEqual(['cube', 'pavé droit', 'prisme droit']);
  });

  it('patrons du cube : exactement 11 formes différentes (à rotation et retournement près)', () => {
    const formes = new Set<string>();
    const norm = (c: [number, number][]) => {
      const variantes: string[] = [];
      let v = c;
      for (let r = 0; r < 4; r++) {
        v = v.map(([i, j]) => [j, -i]);
        for (const w of [v, v.map(([i, j]) => [-i, j] as [number, number])]) {
          const mi = Math.min(...w.map((p) => p[0])), mj = Math.min(...w.map((p) => p[1]));
          variantes.push(texteCases(w.map(([i, j]) => [i - mi, j - mj])));
        }
      }
      return variantes.sort()[0];
    };
    avecGraine('patrons', () => {
      for (let k = 0; k < 20000; k++) {
        const c = sixCases();
        if (estPatronCube(c)) formes.add(norm(c));
      }
    });
    expect(formes.size).toBe(11);
    expect(estPatronCube([[0, 0], [1, 0], [0, 1], [1, 1], [2, 0], [3, 0]])).toBe(false); // carré 2 × 2
    expect(estPatronCube([[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [1, 1]])).toBe(false); // 5 alignés
    expect(estPatronCube([[1, 0], [1, 1], [1, 2], [1, 3], [0, 2], [2, 1]])).toBe(true);
  });

  it('triangles : 180° et inégalité triangulaire, recalculés depuis l’énoncé et la figure', () => {
    tirages('triangles', (q) => {
      if (q.enonce.startsWith('Peut-on')) {
        const [a, b, c] = nombres(q.enonce).sort((x, y) => x - y);
        expect(q.reponseAttendue).toBe(c < a + b ? 'Oui' : 'Non');
        expect(Math.abs(c - (a + b))).toBeGreaterThan(1e-9);
      } else if (q.enonce.startsWith('Un triangle a deux côtés')) {
        const [a, b] = nombres(q.enonce);
        expect(num(q.reponseAttendue)).toBe(a + b - 1);
      } else {
        const d = description(q);
        const connus = [...d.matchAll(/Angle en [ABC] : ([\d,]+)°/g)].map((m) => num(m[1]));
        const r = num(q.reponseAttendue);
        if (d.includes('isocèle')) expect(proche(connus.length === 1 && q.enonce.includes('en A') ? 2 * r + connus[0] : r + 2 * connus[0], 180), d).toBe(true);
        else expect(proche(connus.reduce((s, x) => s + x, 0) + r, 180), d).toBe(true);
        expect(r).toBeGreaterThan(0);
      }
    });
  });

  it('angles : nature de la paire et mesures égales avec des parallèles', () => {
    expect(nature('bg', 'hd')).toBe(AI);
    expect(nature('bd', 'hg')).toBe(AI);
    expect(nature('hd', 'hd')).toBe(CO);
    expect(nature('hd', 'bg')).toBe(NI);
    expect(nature('bg', 'hg')).toBe(NI);
    tirages('angles', (q) => {
      const d = description(q);
      const pos = [...d.matchAll(/(au-dessus|au-dessous) de la droite, à (gauche|droite) de la sécante/g)].map((m) => [m[1], m[2]]);
      expect(pos).toHaveLength(2);
      const [[h1, s1], [h2, s2]] = pos;
      const attendu = h1 === h2 && s1 === s2 ? CO : h1 === 'au-dessous' && h2 === 'au-dessus' && s1 !== s2 ? AI : NI;
      if (q.choix?.length === 3) expect(q.reponseAttendue).toBe(attendu);
      else if (q.choix) {
        const [a, b] = [...q.enonce.matchAll(/mesure (\d+)°/g)].map((m) => num(m[1]));
        expect(q.reponseAttendue).toBe(a === b ? 'Oui' : 'Non');
      } else {
        expect([AI, CO]).toContain(attendu);
        expect(num(q.reponseAttendue)).toBe(num(q.enonce.match(/mesure (\d+)°/)![1]));
      }
    });
  });

  it('symétrie centrale : centres des cases tournés d’un demi-tour autour de O', () => {
    const verifierImage = (q: Question) => {
      const c = q.clic!;
      const centre = description(q).match(/colonnes (\d+) et \d+ et des lignes (\d+)/);
      const axe = description(q).match(/trait (vertical|horizontal) entre les (?:colonnes|lignes) (\d+)/);
      const image = c.fixes!.map(([i, j]): [number, number] => {
        const [x, y] = [i + 0.5, j + 0.5];
        if (centre) return [Math.floor(2 * Number(centre[1]) - x), Math.floor(2 * Number(centre[2]) - y)];
        const k = Number(axe![2]);
        return axe![1] === 'vertical' ? [Math.floor(2 * k - x), j] : [i, Math.floor(2 * k - y)];
      });
      expect(texteCases(c.solution)).toBe(texteCases(image));
      expect(q.verifier(texteCases(image)).statut).toBe('juste');
      for (const [i, j] of c.solution) expect(i >= c.xmin && i <= c.xmax && j >= c.ymin && j <= c.ymax).toBe(true);
    };
    let points = 0, cases = 0, choix = 0;
    tirages('symetrie-centrale', (q) => {
      if (q.clic?.mode === 'cases') {
        cases++;
        verifierImage(q);
      } else if (q.clic) {
        points++;
        const d = description(q);
        const lire = (nom: string) => {
          const m = d.match(new RegExp(`Le point ${nom} est (?:sur l’axe des ordonnées|(\\d+) unités? à (droite|gauche)[^.]*?) et (?:sur l’axe des abscisses|(\\d+) unités? (au-dessus|au-dessous))`))!;
          return [m[1] ? Number(m[1]) * (m[2] === 'droite' ? 1 : -1) : 0, m[3] ? Number(m[3]) * (m[4] === 'au-dessus' ? 1 : -1) : 0];
        };
        const [I, A] = [lire('I'), lire('A')];
        expect(lireCoordonnees(q.reponseAttendue)).toEqual([2 * I[0] - A[0], 2 * I[1] - A[1]]);
      } else {
        choix++;
        const cel = [...description(q).matchAll(/colonne (\d+) ligne (\d+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
        const sx = Math.min(...cel.map((c) => c[0])) + Math.max(...cel.map((c) => c[0])), sy = Math.min(...cel.map((c) => c[1])) + Math.max(...cel.map((c) => c[1]));
        const tourne = new Set(cel.map(([i, j]) => `${sx - i}:${sy - j}`));
        const oui = cel.every(([i, j]) => tourne.has(`${i}:${j}`));
        expect(q.reponseAttendue).toBe(oui ? 'Oui' : 'Non');
      }
    });
    expect(Math.min(points, cases, choix)).toBeGreaterThan(200);
    tirages('auto-symetries', (q) => verifierImage(q), 200);
  });

  it('les pièges des cases sont reconnus quel que soit l’ordre des cases cochées', () => {
    let vus = 0;
    tirages('auto-symetries', (q) => {
      for (const p of q.pieges ?? []) {
        const melange = p.reponse.split(' ').reverse().join(' ');
        expect(reconnaitrePiege(q, melange)?.id).toBe(p.id);
        vus++;
      }
    }, 100);
    expect(vus).toBeGreaterThan(300);
  });

  it('Découverte : l’exemple résolu se répond de la même façon (même mode de clic)', () => {
    for (const id of [...NOUVEAUX, 'auto-symetries']) {
      for (let i = 0; i < 100; i++) {
        const q = theme(id)!.generateur.generate('decouverte');
        expect(q.exemple!.clic?.mode, id).toBe(q.clic?.mode);
      }
    }
  });
});

describe('figures : accessibles et sans valeur à trouver écrite', () => {
  it('chaque figure SVG a role="img" et une description', () => {
    for (const id of [...NOUVEAUX, 'auto-symetries'])
      tirages(id, (q) => {
        if (!q.figure) return;
        expect(q.figure).toMatch(/role="img" aria-label="[^"]{20,}"/);
      }, 40);
  });
  it('placer un point : la figure ne montre pas le point à placer', () => {
    for (const id of ['abscisses', 'coordonnees', 'symetrie-centrale'])
      tirages(id, (q) => {
        if (q.clic?.mode !== 'point') return;
        expect(q.figure).not.toMatch(/>B<|>A′</);
      }, 80);
  });
});
