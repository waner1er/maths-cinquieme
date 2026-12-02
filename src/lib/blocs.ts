/**
 * Pensée informatique (phase 6) : programmes par blocs **affichés** (style
 * Scratch, sans éditeur).
 *
 * Un programme est une liste d'instructions (`Instr`). Ce module sait :
 * - l'exécuter (`executer`), y compris de travers, pour calculer les réponses
 *   des pièges (boucle comptée une fois de trop, condition lue à l'envers,
 *   variable non mise à jour…) ;
 * - l'écrire en texte, ligne par ligne (`lignes`), pour les lecteurs d'écran ;
 * - le dessiner en HTML (`programmeHtml`), blocs colorés emboîtés ; le dessin est
 *   caché aux lecteurs d'écran, qui lisent le texte à la place ;
 * - dessiner la grille d'un lutin en SVG (`figureGrille`), avec son repère pour
 *   la réponse au clic.
 *
 * Classes CSS préfixées « pi- » pour ne pas croiser les classes existantes.
 * Pas de SVG dans les blocs : dans une figure interactive, le premier SVG doit
 * être la grille.
 */
import { nb, ESPACE_FINE } from './format';
import type { Repere } from './figures-geo';
import type { Verdict } from './types';

// ---------- Programmes ----------

export type Op = '+' | '−' | '×';
/** Nombre, nom de variable (ou `REPONSE`), ou opération sur deux expressions. */
export type Expr = number | string | { op: Op; a: Expr; b: Expr };
export type Comparaison = '>' | '<' | '=';
export interface Cond {
  op: Comparaison;
  a: Expr;
  b: Expr;
}
export type Sens = 'droite' | 'gauche';
export type Instr =
  | { k: 'mettre'; v: string; e: Expr }
  | { k: 'ajouter'; v: string; e: Expr }
  | { k: 'dire'; e: Expr | { texte: string } }
  | { k: 'demander'; q: string }
  | { k: 'repeter'; n: number; corps: Instr[] }
  | { k: 'si'; c: Cond; alors: Instr[]; sinon?: Instr[] }
  | { k: 'avancer'; n: number }
  | { k: 'tourner'; sens: Sens };

/** Le bloc « réponse » (ce que l'on a tapé après « demander »). */
export const REPONSE = 'réponse';

// Fabriques courtes, pour écrire les programmes lisiblement dans les générateurs.
export const mettre = (v: string, e: Expr): Instr => ({ k: 'mettre', v, e });
export const ajouter = (e: Expr, v: string): Instr => ({ k: 'ajouter', v, e });
export const dire = (e: Expr): Instr => ({ k: 'dire', e });
export const direTexte = (texte: string): Instr => ({ k: 'dire', e: { texte } });
export const demander = (q = 'Choisis un nombre'): Instr => ({ k: 'demander', q });
export const repeter = (n: number, ...corps: Instr[]): Instr => ({ k: 'repeter', n, corps });
export const si = (c: Cond, alors: Instr[], sinon?: Instr[]): Instr => (sinon ? { k: 'si', c, alors, sinon } : { k: 'si', c, alors });
export const avancer = (n: number): Instr => ({ k: 'avancer', n });
export const tourner = (sens: Sens): Instr => ({ k: 'tourner', sens });
export const op = (a: Expr, o: Op, b: Expr): Expr => ({ op: o, a, b });
export const cond = (a: Expr, o: Comparaison, b: Expr): Cond => ({ op: o, a, b });

// ---------- Lutin ----------

/** 0 : haut, 1 : droite, 2 : bas, 3 : gauche (tourner à droite : +1). */
export type Direction = 0 | 1 | 2 | 3;
export const DIRECTIONS = ['vers le haut', 'vers la droite', 'vers le bas', 'vers la gauche'] as const;
const PAS: [number, number][] = [
  [0, 1],
  [1, 0],
  [0, -1],
  [-1, 0],
];
/** Position (colonne, ligne, depuis 0 en bas à gauche) et direction du lutin. */
export interface Lutin {
  x: number;
  y: number;
  dir: Direction;
}

// ---------- Exécution ----------

/** Façons (justes ou typiquement fausses) d'exécuter un programme. */
export interface Variante {
  /** Nombre tapé après « demander ». */
  entree?: number;
  /** Lutin au départ. */
  lutin?: Lutin;
  /** Tours réellement faits par une boucle de n tours (piège : n + 1 ou 1). */
  tours?: (n: number) => number;
  /**
   * Lecture des conditions : à l'envers, toujours vraies (condition ignorée),
   * comparaison large (5 > 5 lu vrai), ou les deux branches exécutées.
   */
  conditions?: 'inversees' | 'ignorees' | 'larges' | 'deux-branches';
  /** Piège : une variable garde sa première valeur quand on la relit. */
  figer?: boolean;
  /** Piège : « ajouter » lu comme « mettre », ou « mettre » comme « ajouter ». */
  confondre?: 'ajouter-comme-mettre' | 'mettre-comme-ajouter';
  /** Piège : rotations à l'envers ou oubliées. */
  rotations?: 'inversees' | 'ignorees';
  /** Appelé après chaque tour d'une boucle du premier niveau (pour les corrections). */
  apresTour?: (tour: number, etat: Etat) => void;
}

export interface Etat {
  vars: Record<string, number>;
  /** Ce que dit le lutin, dans l'ordre (nombres écrits à la française). */
  dits: string[];
  lutin?: Lutin;
  /** Cases traversées par le lutin, départ compris. */
  chemin: [number, number][];
}

/** Valeur d'une expression. */
export function valeur(e: Expr, lire: (v: string) => number): number {
  if (typeof e === 'number') return e;
  if (typeof e === 'string') return lire(e);
  const a = valeur(e.a, lire), b = valeur(e.b, lire);
  return e.op === '+' ? a + b : e.op === '−' ? a - b : a * b;
}

export function verite(c: Cond, lire: (v: string) => number, larges = false): boolean {
  const a = valeur(c.a, lire), b = valeur(c.b, lire);
  if (c.op === '=') return a === b;
  if (c.op === '>') return larges ? a >= b : a > b;
  return larges ? a <= b : a < b;
}

export function executer(prog: readonly Instr[], v: Variante = {}): Etat {
  const etat: Etat = { vars: {}, dits: [], chemin: [] };
  const premieres: Record<string, number> = {};
  let reponse: number | undefined;
  if (v.lutin) {
    etat.lutin = { ...v.lutin };
    etat.chemin.push([v.lutin.x, v.lutin.y]);
  }
  const lire = (nom: string): number => {
    if (nom === REPONSE) {
      if (reponse === undefined) throw new Error('« réponse » lue avant « demander »');
      return reponse;
    }
    if (v.figer && nom in premieres) return premieres[nom];
    if (!(nom in etat.vars)) throw new Error(`Variable ${nom} lue sans valeur`);
    return etat.vars[nom];
  };
  const ecrire = (nom: string, x: number) => {
    if (!(nom in premieres)) premieres[nom] = x;
    etat.vars[nom] = x;
  };
  const suite = (liste: readonly Instr[], niveau: number) => {
    for (const i of liste) une(i, niveau);
  };
  function une(i: Instr, niveau: number) {
    switch (i.k) {
      case 'mettre': {
        const x = valeur(i.e, lire);
        if (v.confondre === 'mettre-comme-ajouter' && i.v in etat.vars) ecrire(i.v, lire(i.v) + x);
        else ecrire(i.v, x);
        return;
      }
      case 'ajouter': {
        const x = valeur(i.e, lire);
        ecrire(i.v, v.confondre === 'ajouter-comme-mettre' ? x : lire(i.v) + x);
        return;
      }
      case 'dire':
        etat.dits.push(typeof i.e === 'object' && 'texte' in i.e ? i.e.texte : nb(valeur(i.e, lire)));
        return;
      case 'demander':
        if (v.entree === undefined) throw new Error('Pas de nombre à répondre');
        reponse = v.entree;
        return;
      case 'repeter': {
        const n = v.tours ? v.tours(i.n) : i.n;
        for (let t = 1; t <= n; t++) {
          suite(i.corps, niveau + 1);
          if (niveau === 0) v.apresTour?.(t, etat);
        }
        return;
      }
      case 'si': {
        if (v.conditions === 'deux-branches') {
          suite(i.alors, niveau);
          suite(i.sinon ?? [], niveau);
          return;
        }
        let vrai = v.conditions === 'ignorees' ? true : verite(i.c, lire, v.conditions === 'larges');
        if (v.conditions === 'inversees') vrai = !vrai;
        suite(vrai ? i.alors : (i.sinon ?? []), niveau);
        return;
      }
      case 'avancer': {
        const l = etat.lutin!;
        for (let p = 0; p < i.n; p++) {
          l.x += PAS[l.dir][0];
          l.y += PAS[l.dir][1];
          etat.chemin.push([l.x, l.y]);
        }
        return;
      }
      case 'tourner': {
        if (v.rotations === 'ignorees') return;
        const droite = (i.sens === 'droite') !== (v.rotations === 'inversees');
        etat.lutin!.dir = ((etat.lutin!.dir + (droite ? 1 : 3)) % 4) as Direction;
        return;
      }
    }
  }
  suite(prog, 0);
  return etat;
}

// ---------- Texte (lecteurs d'écran, corrections) ----------

/** « Bravo » entre guillemets, avec les espaces fines. */
export const guil = (s: string) => `«${ESPACE_FINE}${s}${ESPACE_FINE}»`;

const PREC: Record<Op, number> = { '+': 1, '−': 1, '×': 2 };

/** Expression écrite en ligne, avec les parenthèses nécessaires. */
export function texteExpr(e: Expr, parent = 0, droite = false): string {
  if (typeof e === 'number') return parent && e < 0 ? `(${nb(e)})` : nb(e);
  if (typeof e === 'string') return e;
  const p = PREC[e.op];
  const s = `${texteExpr(e.a, p)} ${e.op} ${texteExpr(e.b, p, true)}`;
  return p < parent || (droite && p === parent && parent === 1) ? `(${s})` : s;
}

export const texteCond = (c: Cond) => `${texteExpr(c.a)} ${c.op} ${texteExpr(c.b)}`;

const texteDit = (e: Expr | { texte: string }) => (typeof e === 'object' && 'texte' in e ? guil(e.texte) : texteExpr(e));

/** Lignes du programme, dans l'ordre, avec la fin de chaque boucle et de chaque « si ». */
export function lignes(prog: readonly Instr[]): string[] {
  const r: string[] = ['quand le drapeau vert est cliqué'];
  const ajout = (liste: readonly Instr[]) => {
    for (const i of liste) {
      switch (i.k) {
        case 'mettre':
          r.push(`mettre ${i.v} à ${texteExpr(i.e)}`);
          break;
        case 'ajouter':
          r.push(`ajouter ${texteExpr(i.e)} à ${i.v}`);
          break;
        case 'dire':
          r.push(`dire ${texteDit(i.e)}`);
          break;
        case 'demander':
          r.push(`demander ${guil(i.q)} et attendre`);
          break;
        case 'repeter':
          r.push(`répéter ${i.n} fois`);
          ajout(i.corps);
          r.push('fin de répéter');
          break;
        case 'si':
          r.push(`si ${texteCond(i.c)} alors`);
          ajout(i.alors);
          if (i.sinon) {
            r.push('sinon');
            ajout(i.sinon);
          }
          r.push('fin de si');
          break;
        case 'avancer':
          r.push(`avancer de ${i.n}`);
          break;
        case 'tourner':
          r.push(`tourner à ${i.sens} de 90°`);
          break;
      }
    }
  };
  ajout(prog);
  return r;
}

// ---------- Dessin des blocs (HTML) ----------

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function exprHtml(e: Expr): string {
  if (typeof e === 'number') return `<span class="pi-v">${nb(e)}</span>`;
  if (e === REPONSE) return `<span class="pi-rv pi-capteur">${REPONSE}</span>`;
  if (typeof e === 'string') return `<span class="pi-rv">${esc(e)}</span>`;
  return `<span class="pi-op">${exprHtml(e.a)} ${e.op} ${exprHtml(e.b)}</span>`;
}

const condHtml = (c: Cond) => `<span class="pi-cond">${exprHtml(c.a)} ${esc(c.op)} ${exprHtml(c.b)}</span>`;
const bloc = (classe: string, contenu: string) => `<div class="pi-b ${classe}">${contenu}</div>`;
const menu = (v: string) => `<span class="pi-menu">${esc(v)}</span>`;

function blocsHtml(liste: readonly Instr[]): string {
  return liste
    .map((i) => {
      switch (i.k) {
        case 'mettre':
          return bloc('pi-var', `mettre ${menu(i.v)} à ${exprHtml(i.e)}`);
        case 'ajouter':
          return bloc('pi-var', `ajouter ${exprHtml(i.e)} à ${menu(i.v)}`);
        case 'dire':
          return bloc('pi-app', `dire ${typeof i.e === 'object' && 'texte' in i.e ? `<span class="pi-v">${esc(i.e.texte)}</span>` : exprHtml(i.e)}`);
        case 'demander':
          return bloc('pi-capt', `demander <span class="pi-v">${esc(i.q)}</span> et attendre`);
        case 'repeter':
          return `<div class="pi-c pi-ctl"><div class="pi-tete">répéter ${exprHtml(i.n)} fois</div><div class="pi-corps">${blocsHtml(i.corps)}</div><div class="pi-pied"></div></div>`;
        case 'si':
          return `<div class="pi-c pi-ctl"><div class="pi-tete">si ${condHtml(i.c)} alors</div><div class="pi-corps">${blocsHtml(i.alors)}</div>${
            i.sinon ? `<div class="pi-tete">sinon</div><div class="pi-corps">${blocsHtml(i.sinon)}</div>` : ''
          }<div class="pi-pied"></div></div>`;
        case 'avancer':
          return bloc('pi-mvt', `avancer de ${exprHtml(i.n)}`);
        case 'tourner':
          return bloc('pi-mvt', `tourner <span class="pi-sens">${i.sens === 'droite' ? '↻' : '↺'}</span> à ${i.sens} de <span>${exprHtml(90)}°</span>`);
      }
    })
    .join('');
}

/**
 * Le programme dessiné en blocs (caché aux lecteurs d'écran) et son texte ligne
 * par ligne (lu par les lecteurs d'écran, invisible à l'écran).
 */
export function programmeHtml(prog: readonly Instr[]): string {
  const dessin = `<div class="pi-prog" aria-hidden="true">${bloc('pi-evt pi-chapeau', 'quand <span class="pi-drapeau">⚑</span> est cliqué')}${blocsHtml(prog)}</div>`;
  const texte = `<p class="lecteur">Le programme, ligne par ligne.</p><ol class="lecteur pi-texte">${lignes(prog)
    .map((l) => `<li>${esc(l)}</li>`)
    .join('')}</ol>`;
  return `<div class="pi-programme">${dessin}${texte}</div>`;
}

// ---------- Grille du lutin (SVG) ----------

const U = 36;
const GAUCHE = 26;
const HAUT = 8;
const BAS = 24;
const r1 = (v: number) => Math.round(v * 10) / 10;

/** « colonne 3, ligne 2 » (numérotées depuis 1, en bas à gauche). */
export const texteCase = (x: number, y: number) => `colonne ${x + 1}, ligne ${y + 1}`;

/** Case lue dans « colonne 3, ligne 2 » ; null si illisible. */
export function lireCase(s: string): [number, number] | null {
  const m = s.trim().match(/^colonne (\d+), ligne (\d+)$/);
  return m ? [Number(m[1]) - 1, Number(m[2]) - 1] : null;
}

export const canoniqueCase = (s: string): string | null => {
  const c = lireCase(s);
  return c ? `${c[0]}:${c[1]}` : null;
};

/** Description du lutin au départ, pour l'énoncé et les lecteurs d'écran. */
export const texteDepart = (l: Lutin) => `Au départ, le lutin est dans la case ${texteCase(l.x, l.y)}, tourné ${DIRECTIONS[l.dir]}.`;

/** Dessin du lutin : une flèche (sa direction) dans la case. */
function dessinLutin(cx: number, cy: number, dir: Direction): string {
  const pts: [number, number][] = [
    [0, -0.4],
    [0.3, 0.3],
    [0, 0.14],
    [-0.3, 0.3],
  ];
  return `<g class="pi-lutin" transform="rotate(${dir * 90} ${r1(cx)} ${r1(cy)})"><circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(U * 0.42)}" class="pi-halo"/><polygon points="${pts
    .map(([a, b]) => `${r1(cx + a * U)},${r1(cy + b * U)}`)
    .join(' ')}" class="pi-fleche"/></g>`;
}

/**
 * Grille de `colonnes` × `lignes` cases avec le lutin au départ. Le repère
 * place les nœuds au centre des cases : un clic va à la case touchée.
 */
export function figureGrille(colonnes: number, lignesGrille: number, depart: Lutin, prog: readonly Instr[]): { svg: string; repere: Repere } {
  const l = GAUCHE + colonnes * U + 6, h = HAUT + lignesGrille * U + BAS;
  const ox = GAUCHE + U / 2, oy = HAUT + (lignesGrille - 1) * U + U / 2;
  let contenu = '';
  for (let i = 0; i <= colonnes; i++) contenu += `<line x1="${GAUCHE + i * U}" y1="${HAUT}" x2="${GAUCHE + i * U}" y2="${HAUT + lignesGrille * U}" class="pi-trait"/>`;
  for (let j = 0; j <= lignesGrille; j++) contenu += `<line x1="${GAUCHE}" y1="${HAUT + j * U}" x2="${GAUCHE + colonnes * U}" y2="${HAUT + j * U}" class="pi-trait"/>`;
  for (let i = 0; i < colonnes; i++) contenu += `<text x="${ox + i * U}" y="${h - 7}" text-anchor="middle" class="pi-num">${i + 1}</text>`;
  for (let j = 0; j < lignesGrille; j++) contenu += `<text x="${GAUCHE - 8}" y="${oy - j * U + 4}" text-anchor="middle" class="pi-num">${j + 1}</text>`;
  contenu += dessinLutin(ox + depart.x * U, oy - depart.y * U, depart.dir);
  const description = `Grille de ${colonnes} colonnes et ${lignesGrille} lignes, numérotées depuis le coin en bas à gauche. ${texteDepart(depart)} Le programme : ${lignes(prog).join(', ')}.`;
  const svg = `<svg class="pi-grille" viewBox="0 0 ${l} ${h}" role="img" aria-label="${esc(description)}">${contenu}</svg>`;
  return { svg, repere: { ox, oy, u: U, xmin: 0, xmax: colonnes - 1, ymin: 0, ymax: lignesGrille - 1, texte: texteCase, annonce: texteCase } };
}

/** Programme et grille côte à côte (l'un sous l'autre sur téléphone). */
export const duo = (programme: string, grille: string) => `<div class="pi-duo">${programme}${grille}</div>`;

/** Réponse au clic : la case d'arrivée du lutin. */
export function verifCase(x: number, y: number) {
  return (saisie: string): Verdict => {
    const c = lireCase(saisie);
    if (!c) return { statut: 'invalide', message: 'Touche la case d’arrivée du lutin sur la grille.' };
    return { statut: c[0] === x && c[1] === y ? 'juste' : 'faux' };
  };
}

// ---------- Correction pas à pas ----------

/** Expression où chaque variable est remplacée par sa valeur. */
function remplacer(e: Expr, lire: (v: string) => number): Expr {
  if (typeof e === 'number') return e;
  if (typeof e === 'string') return lire(e);
  return { op: e.op, a: remplacer(e.a, lire), b: remplacer(e.b, lire) };
}

const casesMot = (n: number) => `${n} case${n > 1 ? 's' : ''}`;

/**
 * Correction pas à pas : une phrase par bloc du premier niveau, et une phrase
 * par tour pour une boucle (« Tour 2, s = 3 + 3 = 6. »). C'est une seconde
 * exécution, écrite pour être lue ; les réponses viennent d'`executer`.
 */
export function journal(prog: readonly Instr[], opts: { entree?: number; lutin?: Lutin } = {}): string[] {
  const vars: Record<string, number> = {};
  let reponse = 0;
  const l = opts.lutin ? { ...opts.lutin } : undefined;
  const lire = (v: string) => (v === REPONSE ? reponse : vars[v]);
  const calcul = (e: Expr, x: number) => {
    const s = texteExpr(remplacer(e, lire));
    return s === nb(x) ? nb(x) : `${s} = ${nb(x)}`;
  };
  function effets(i: Instr): string[] {
    switch (i.k) {
      case 'mettre': {
        const x = valeur(i.e, lire);
        const s = typeof i.e === 'number' ? `${i.v} = ${nb(x)}` : `${i.v} = ${calcul(i.e, x)}`;
        vars[i.v] = x;
        return [s];
      }
      case 'ajouter': {
        const x = valeur(i.e, lire), avant = vars[i.v];
        vars[i.v] = avant + x;
        return [`${i.v} = ${nb(avant)} + ${x < 0 ? `(${nb(x)})` : nb(x)} = ${nb(avant + x)}`];
      }
      case 'dire':
        return [`le lutin dit ${typeof i.e === 'object' && 'texte' in i.e ? guil(i.e.texte) : nb(valeur(i.e, lire))}`];
      case 'demander':
        reponse = opts.entree ?? 0;
        return [`on répond ${nb(reponse)}, donc réponse = ${nb(reponse)}`];
      case 'si': {
        const vrai = verite(i.c, lire);
        const c = `${texteExpr(remplacer(i.c.a, lire))} ${i.c.op} ${texteExpr(remplacer(i.c.b, lire))}`;
        const branche = vrai ? i.alors : (i.sinon ?? []);
        const suite = branche.flatMap(effets);
        const partie = vrai ? 'la partie « alors »' : i.sinon ? 'la partie « sinon »' : '';
        return [`${c} est ${vrai ? 'vrai' : 'faux'}`, ...(partie ? [`donc on fait ${partie.replace(/« (\w+) »/, (_, m) => guil(m))}`] : ['donc on ne fait rien']), ...suite];
      }
      case 'repeter': {
        const r: string[] = [];
        for (let t = 0; t < i.n; t++) r.push(...i.corps.flatMap(effets));
        return r;
      }
      case 'avancer': {
        for (let p = 0; p < i.n; p++) {
          l!.x += PAS[l!.dir][0];
          l!.y += PAS[l!.dir][1];
        }
        return [`il avance de ${casesMot(i.n)} ${DIRECTIONS[l!.dir]}, jusqu’à la case ${texteCase(l!.x, l!.y)}`];
      }
      case 'tourner':
        l!.dir = ((l!.dir + (i.sens === 'droite' ? 1 : 3)) % 4) as Direction;
        return [`il tourne à ${i.sens}, il est maintenant tourné ${DIRECTIONS[l!.dir]}`];
    }
  }
  const r: string[] = [];
  const ligne = (i: Instr) => lignes([i])[1];
  for (const i of prog) {
    if (i.k === 'repeter') {
      for (let t = 1; t <= i.n; t++) r.push(`Tour ${t}, ${i.corps.flatMap(effets).join(', ')}.`);
    } else r.push(`${guil(ligne(i))}, ${effets(i).join(', ')}.`);
  }
  return r;
}
