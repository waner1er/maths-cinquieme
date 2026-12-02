/**
 * Phase 6 : pensée informatique.
 * Les réponses sont recalculées autrement que par les générateurs : un petit
 * interpréteur, écrit ici, relit le programme dans son texte ligne par ligne
 * (celui que lisent les lecteurs d'écran), le départ du lutin dans la
 * description de la grille et le nombre répondu dans l'énoncé, puis l'exécute.
 */
import { describe, expect, it } from 'vitest';
import { THEMES, theme } from '../src/lib/themes';
import { pageDuTheme } from '../src/lib/catalogue';
import { DOMAINES, ORDRE_NIVEAUX, type Niveau, type Question } from '../src/lib/types';
import { PIEGES, reconnaitrePiege } from '../src/lib/pieges';
import { avecGraine } from '../src/lib/hasard';
import { canoniqueCase, lireCase, texteCase, texteExpr, op } from '../src/lib/blocs';

const N = 400;
const NOUVEAUX = ['variables', 'entrees-sorties', 'boucles', 'conditions', 'boucles-conditions', 'lutin', 'lutin-boucles'];

/** Tirages sans les questions des thèmes voisins (Défi). */
function tirages(id: string, f: (q: Question, niveau: Niveau) => void, n = N) {
  const g = theme(id)!.generateur;
  avecGraine(`info:${id}`, () => {
    for (const niveau of ORDRE_NIVEAUX)
      for (let i = 0; i < n; i++) {
        const q = g.generate(niveau);
        if (!q.origine) f(q, niveau);
      }
  });
}

const html = (s: string) => s.replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/ /g, ' ');
/** Lignes du programme, telles que les lit un lecteur d'écran. */
const lignesDe = (q: Question) => [...q.figure!.match(/<ol class="lecteur pi-texte">(.*?)<\/ol>/)![1].matchAll(/<li>(.*?)<\/li>/g)].map((m) => html(m[1]));
const num = (s: string) => Number(s.replace(/[−–]/g, '-').replace(',', '.'));

// ---------- Interpréteur du test ----------

type Noeud = { l: string; corps?: Noeud[]; sinon?: Noeud[] };

/** Arbre des lignes : « répéter » et « si » contiennent leurs lignes jusqu'à leur fin. */
function arbre(lignes: string[]): Noeud[] {
  let k = 0;
  const bloc = (fins: string[]): Noeud[] => {
    const r: Noeud[] = [];
    while (k < lignes.length && !fins.includes(lignes[k])) {
      const l = lignes[k++];
      if (l.startsWith('répéter')) {
        r.push({ l, corps: bloc(['fin de répéter']) });
        k++;
      } else if (l.startsWith('si ')) {
        const n: Noeud = { l, corps: bloc(['sinon', 'fin de si']) };
        if (lignes[k] === 'sinon') {
          k++;
          n.sinon = bloc(['fin de si']);
        }
        k++;
        r.push(n);
      } else r.push({ l });
    }
    return r;
  };
  return bloc([]);
}

/** Valeur d'une expression écrite en ligne : nombres, variables, +, −, ×, parenthèses. */
function calculer(s: string, vars: Record<string, number>): number {
  const jetons = s.match(/\d+(?:,\d+)?|[a-zé]+|[+−×()]/g)!;
  let k = 0;
  const facteur = (): number => {
    const j = jetons[k++];
    if (j === '(') {
      const v = somme();
      k++;
      return v;
    }
    if (j === '−') return -facteur();
    if (/^\d/.test(j)) return num(j);
    if (!(j in vars)) throw new Error(`variable inconnue ${j}`);
    return vars[j];
  };
  const produit = () => {
    let v = facteur();
    while (jetons[k] === '×') {
      k++;
      v *= facteur();
    }
    return v;
  };
  const somme = (): number => {
    let v = produit();
    while (jetons[k] === '+' || jetons[k] === '−') v = jetons[k++] === '+' ? v + produit() : v - produit();
    return v;
  };
  const v = somme();
  if (k !== jetons.length) throw new Error(`expression mal lue : ${s}`);
  return v;
}

interface Options {
  entree?: number;
  lutin?: { x: number; y: number; dir: number };
  toursEnPlus?: number;
  conditionsInversees?: boolean;
}
const DIRS = ['vers le haut', 'vers la droite', 'vers le bas', 'vers la gauche'];
const PAS = [
  [0, 1],
  [1, 0],
  [0, -1],
  [-1, 0],
];

function interpreter(lignes: string[], o: Options = {}) {
  if (lignes[0] !== 'quand le drapeau vert est cliqué') throw new Error('programme sans drapeau vert');
  const vars: Record<string, number> = {};
  const dits: string[] = [];
  const l = o.lutin ? { ...o.lutin } : undefined;
  const chemin: [number, number][] = l ? [[l.x, l.y]] : [];
  const faire = (liste: Noeud[]) => {
    for (const n of liste) {
      let m: RegExpMatchArray | null;
      if ((m = n.l.match(/^répéter (\d+) fois$/))) {
        for (let t = 0; t < Number(m[1]) + (o.toursEnPlus ?? 0); t++) faire(n.corps!);
      } else if ((m = n.l.match(/^si (.+) ([<>=]) (.+) alors$/))) {
        const a = calculer(m[1], vars), b = calculer(m[3], vars);
        let vrai = m[2] === '>' ? a > b : m[2] === '<' ? a < b : a === b;
        if (o.conditionsInversees) vrai = !vrai;
        faire(vrai ? n.corps! : (n.sinon ?? []));
      } else if ((m = n.l.match(/^mettre (\w+) à (.+)$/))) vars[m[1]] = calculer(m[2], vars);
      else if ((m = n.l.match(/^ajouter (.+) à (\w+)$/))) vars[m[2]] += calculer(m[1], vars);
      else if ((m = n.l.match(/^dire « (.+) »$/))) dits.push(m[1]);
      else if ((m = n.l.match(/^dire (.+)$/))) dits.push(String(calculer(m[1], vars)));
      else if (/^demander « .+ » et attendre$/.test(n.l)) vars['réponse'] = o.entree!;
      else if ((m = n.l.match(/^avancer de (\d+)$/)))
        for (let p = 0; p < Number(m[1]); p++) {
          l!.x += PAS[l!.dir][0];
          l!.y += PAS[l!.dir][1];
          chemin.push([l!.x, l!.y]);
        }
      else if ((m = n.l.match(/^tourner à (droite|gauche) de 90°$/))) l!.dir = (l!.dir + (m[1] === 'droite' ? 1 : 3)) % 4;
      else if (n.l !== 'quand le drapeau vert est cliqué') throw new Error(`ligne inconnue : ${n.l}`);
    }
  };
  faire(arbre(lignes));
  return { vars, dits, lutin: l, chemin };
}

/** Départ du lutin et taille de la grille, relus dans la description de la grille. */
function grille(q: Question) {
  const d = html(q.figure!.match(/<svg class="pi-grille"[^>]*aria-label="([^"]*)"/)![1]);
  const t = d.match(/Grille de (\d+) colonnes et (\d+) lignes/)!;
  const p = d.match(/dans la case colonne (\d+), ligne (\d+), tourné (vers l[ea] \w+)\./)!;
  return { colonnes: Number(t[1]), lignes: Number(t[2]), lutin: { x: Number(p[1]) - 1, y: Number(p[2]) - 1, dir: DIRS.indexOf(p[3]) } };
}

const entreeDe = (q: Question) => {
  const m = q.enonce.match(/on répond (−?\d+)/);
  return m ? num(m[1]) : undefined;
};

/** Réponse recalculée par l'interpréteur du test, selon le type de question. */
function recalculer(q: Question, o: Options = {}): string {
  const lignes = lignesDe(q);
  const opts = { entree: entreeDe(q), ...(q.enonce.includes('lutin avance d’une case') || q.notion === 'lutin-orientation' ? { lutin: grille(q).lutin } : {}), ...o };
  const enonce = html(q.enonce);
  let m: RegExpMatchArray | null;
  if ((m = enonce.match(/Que vaut la variable (\w+)/))) return String(interpreter(lignes, opts).vars[m[1]]);
  if ((m = enonce.match(/Combien de fois le lutin dit-il « (\w+) »/))) return String(interpreter(lignes, opts).dits.filter((d) => d === m![1]).length);
  if (q.enonce.includes('Que dit le lutin')) return interpreter(lignes, opts).dits.at(-1)!;
  if (q.enonce.includes('De combien de cases')) return String(interpreter(lignes, { ...opts, lutin: { x: 0, y: 0, dir: 1 } }).chemin.length - 1);
  if (q.notion === 'lutin-orientation') return DIRS[interpreter(lignes, opts).lutin!.dir];
  if (q.clic) {
    const f = interpreter(lignes, opts).lutin!;
    return texteCase(f.x, f.y);
  }
  if ((m = q.enonce.match(/Le lutin a dit (−?\d+)/))) {
    // on essaie tous les nombres de départ : un seul convient
    const cible = num(m[1]);
    const bons = [];
    for (let x = -50; x <= 200; x++) if (num(interpreter(lignes, { entree: x }).dits.at(-1)!) === cible) bons.push(x);
    expect(bons).toHaveLength(1);
    return String(bons[0]);
  }
  throw new Error(`question non reconnue : ${q.enonce}`);
}

const normal = (s: string) => s.replace(/−/g, '-');

describe('registre : domaine « Pensée informatique »', () => {
  it('quatrième domaine, quatre chapitres, ses thèmes sur la page informatique.html', () => {
    const d = DOMAINES[3];
    expect(d.nom).toBe('Pensée informatique');
    expect(d.page).toBe('informatique');
    expect(d.chapitres).toEqual(['Variables et séquences', 'Boucles', 'Conditions', 'Lutin sur une grille']);
    expect(THEMES.filter((t) => d.chapitres.includes(t.chapitre)).map((t) => t.id)).toEqual(NOUVEAUX);
    for (const id of NOUVEAUX) expect(pageDuTheme(id)).toBe('informatique');
    expect(pageDuTheme('aires')).toBe('geometrie');
  });

  it('nouveaux pièges au catalogue', () => {
    for (const id of ['ajouter-mettre', 'variable-non-mise-a-jour', 'boucle-un-tour-de-trop', 'boucle-une-seule-fois', 'boucles-imbriquees-additionnees', 'condition-inversee', 'deux-branches', 'condition-ignoree', 'droite-gauche-inversees', 'rotation-oubliee']) expect(PIEGES).toHaveProperty(id);
  });
});

describe('blocs : écriture et cases', () => {
  it('expressions : parenthèses seulement si nécessaires', () => {
    expect(texteExpr(op(op('a', '+', 2), '×', 3))).toBe('(a + 2) × 3');
    expect(texteExpr(op(op('a', '×', 2), '+', 3))).toBe('a × 2 + 3');
    expect(texteExpr(op(10, '−', op('a', '−', 2)))).toBe('10 − (a − 2)');
    expect(texteExpr(op('a', '×', -3))).toBe('a × (−3)');
  });
  it('case d’arrivée : « colonne 3, ligne 2 », rien d’autre', () => {
    expect(texteCase(2, 1)).toBe('colonne 3, ligne 2');
    expect(lireCase('colonne 3, ligne 2')).toEqual([2, 1]);
    expect(canoniqueCase('colonne 3, ligne 2 + 0')).toBeNull();
    expect(canoniqueCase('(3 ; 2)')).toBeNull();
  });
});

describe('justesse des réponses, recalculées par l’interpréteur du test', () => {
  for (const id of NOUVEAUX)
    it(id, () => {
      tirages(id, (q) => {
        const r = recalculer(q);
        expect(normal(q.reponseAttendue), `${q.enonce}\n${lignesDe(q).join('\n')}`).toBe(normal(r));
        expect(q.verifier(q.reponseAttendue).statut).toBe('juste');
      });
    });
});

describe('affichage et accessibilité', () => {
  it('chaque programme est dessiné (caché aux lecteurs d’écran) et écrit ligne par ligne', () => {
    for (const id of NOUVEAUX)
      tirages(
        id,
        (q) => {
          expect(q.figure).toMatch(/<div class="pi-prog" aria-hidden="true">/);
          expect(lignesDe(q).length).toBeGreaterThan(1);
          // pas de SVG dans les blocs : le premier SVG de la figure est la grille
          const prog = q.figure!.slice(q.figure!.indexOf('pi-prog'), q.figure!.indexOf('</ol>'));
          expect(prog).not.toContain('<svg');
          // pas de « / » : il serait affiché comme une fraction
          expect(q.figure!.replace(/<[^>]+>/g, '')).not.toMatch(/\d\/\d/);
          if (q.figure!.includes('<svg')) {
            expect(q.figure).toMatch(/<svg class="pi-grille"[^>]*role="img" aria-label="Grille de/);
            // la description de la grille contient aussi le programme (lu dans une figure interactive)
            expect(html(q.figure!.match(/aria-label="([^"]*)"/)![1])).toContain(lignesDe(q).slice(1).join(', '));
          }
        },
        40,
      );
  });

  it('lutin : le départ, chaque case du chemin et les pièges restent dans la grille', () => {
    for (const id of ['lutin', 'lutin-boucles'])
      tirages(id, (q) => {
        if (q.enonce.includes('De combien de cases')) return;
        const g = grille(q);
        const { chemin } = interpreter(lignesDe(q), { lutin: g.lutin });
        for (const [x, y] of chemin) expect(x >= 0 && x < g.colonnes && y >= 0 && y < g.lignes, lignesDe(q).join(' | ')).toBe(true);
        if (q.clic) {
          expect(q.clic.xmax).toBe(g.colonnes - 1);
          expect(q.clic.ymax).toBe(g.lignes - 1);
          expect(q.clic.consigne).toMatch(/case d’arrivée/);
          for (const p of q.pieges ?? []) {
            const [x, y] = lireCase(p.reponse)!;
            expect(x >= 0 && x < g.colonnes && y >= 0 && y < g.lignes).toBe(true);
          }
        }
      });
  });
});

describe('pièges : relus par l’interpréteur du test', () => {
  it('un tour de trop, condition à l’envers : la réponse du piège est bien celle-là', () => {
    const vus = new Set<string>();
    for (const id of NOUVEAUX)
      tirages(id, (q) => {
        for (const p of q.pieges ?? []) {
          if (p.id === 'boucle-un-tour-de-trop') {
            expect(normal(p.reponse)).toBe(normal(recalculer(q, { toursEnPlus: 1 })));
            vus.add(p.id);
          }
          if (p.id === 'condition-inversee') {
            expect(normal(p.reponse)).toBe(normal(recalculer(q, { conditionsInversees: true })));
            vus.add(p.id);
          }
          expect(reconnaitrePiege(q, p.reponse)?.id).toBe(p.id);
        }
      });
    expect([...vus].sort()).toEqual(['boucle-un-tour-de-trop', 'condition-inversee']);
  });

  it('exemples de la demande', () => {
    const q = avecGraine('exemple', () => {
      for (;;) {
        const x = theme('boucles')!.generateur.generate('vert');
        if (x.enonce.startsWith('Que vaut') && x.pieges?.some((p) => p.id === 'boucle-un-tour-de-trop')) return x;
      }
    });
    const p = q.pieges!.find((x) => x.id === 'boucle-un-tour-de-trop')!;
    expect(q.verifier(p.reponse).statut).toBe('faux');
    expect(reconnaitrePiege(q, p.reponse)!.message).toMatch(/exactement n tours/);
  });
});
