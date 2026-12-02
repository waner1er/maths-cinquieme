/**
 * Tableau de bord (adresse #tableau-de-bord) : calculs, sans affichage.
 *
 * Trois vues de l'historique et de « Mes erreurs » :
 *  - la progression par thème et par palier, regroupée par chapitre ;
 *  - les dernières séries jouées ;
 *  - l'état de chaque notion du programme.
 *
 * Règle de l'état d'une notion (dans cet ordre) :
 *  1. Dans « Mes erreurs » :
 *     - à revoir (rouge) si elle est due aujourd'hui, ou ratée et pas encore
 *       réussie en révision (étape 0) ;
 *     - en cours (orange) sinon : déjà réussie en révision, prochaine révision à venir.
 *  2. Hors de la liste :
 *     - maîtrisée (vert) si ses SERIES_MAITRISE dernières séries (où l'on sait
 *       qu'elle a été posée) sont réussies sans erreur ni indice ;
 *     - en cours (orange) si elle a été travaillée sans remplir cette condition ;
 *     - pas encore travaillée sinon.
 *
 * Notions posées dans une série : champ `notions` (toutes les séries depuis le
 * tableau de bord, les révisions depuis « Que faire maintenant ? »), sinon la
 * notion d'une série ciblée, les erreurs d'une ancienne révision. Une ancienne
 * série complète sans `notions` ne dit pas quelles notions ont été posées : ses
 * erreurs et ses indices comptent, et les autres notions du thème sont
 * seulement « abordées » (en cours), jamais réussies.
 *
 * Module pur : historique, liste, records et date sont passés en paramètre.
 */
import type { SerieJouee } from './stockage';
import { ecartJours, estDue, jour, type Revision, type Suivi } from './revisions';
import { CHAPITRES, ORDRE_NIVEAUX, estNiveau, type Chapitre, type Niveau, type Theme } from './types';
import { THEMES, themeDeNotion } from './themes';
import { notionConnue } from './mes-erreurs';
import { estComplete, themesDeSerie } from './prochain';

/** Adresse du tableau de bord (ne correspond à aucun thème). */
export const ADRESSE_TABLEAU = 'tableau-de-bord';
/** Séries réussies d'affilée (sans erreur ni indice) pour qu'une notion soit maîtrisée. */
export const SERIES_MAITRISE = 2;
/** Nombre de séries montrées dans « Dernières séries ». */
export const DERNIERES_MAX = 10;

const dateValide = (s: SerieJouee) => typeof s?.date === 'string' && !Number.isNaN(Date.parse(s.date));

// ---------- État des notions ----------

export type EtatNotion = 'a-revoir' | 'en-cours' | 'maitrisee' | 'nouvelle';

/** Ce qu'une série dit d'une notion. */
type Issue = 'reussie' | 'aidee' | 'ratee' | 'abordee';

export interface NotionSuivie {
  notion: string;
  theme: Theme;
  etat: EtatNotion;
  /** Entrée de « Mes erreurs », si la notion y est. */
  revision?: Revision;
  /** Séries réussies sans erreur ni indice d'affilée, les plus récentes (hors liste). */
  reussites: number;
  /** Jour de la dernière série où la notion a été travaillée. */
  dernierJour: string | null;
}

/** Notions posées dans une série, ou null si on ne le sait pas (ancienne série complète). */
export function notionsPosees(s: SerieJouee): string[] | null {
  if (Array.isArray(s.notions)) return s.notions;
  if (s.cible) return [s.cible];
  if (s.revision) return s.erreurs;
  return null;
}

/** Issue de chaque notion touchée par une série. */
function issues(s: SerieJouee): Map<string, Issue> {
  const m = new Map<string, Issue>();
  const erreurs = Array.isArray(s.erreurs) ? s.erreurs : [];
  const aides = Array.isArray(s.aides) ? s.aides : [];
  const posees = notionsPosees(s);
  if (posees) for (const n of posees) m.set(n, 'reussie');
  else for (const n of THEMES.find((t) => t.id === s.theme)?.notions ?? []) m.set(n, 'abordee');
  for (const n of aides) if (m.get(n) !== 'ratee') m.set(n, 'aidee');
  for (const n of erreurs) m.set(n, 'ratee');
  return m;
}

/**
 * État de chaque notion du programme, dans l'ordre des thèmes.
 * Les notions inconnues (retirées de l'application) sont ignorées.
 */
export function etatsNotions(historique: readonly SerieJouee[], suivi: Suivi, maintenant: Date = new Date()): NotionSuivie[] {
  const aujourdhui = jour(maintenant);
  const parNotion = new Map<string, { issues: Issue[]; dernierJour: string | null }>();
  for (const s of historique) {
    if (!dateValide(s)) continue;
    const j = jour(s.date);
    for (const [n, issue] of issues(s)) {
      const e = parNotion.get(n) ?? { issues: [], dernierJour: null };
      e.issues.push(issue);
      if (!e.dernierJour || j > e.dernierJour) e.dernierJour = j;
      parNotion.set(n, e);
    }
  }
  const resultat: NotionSuivie[] = [];
  for (const theme of THEMES) {
    for (const notion of theme.notions) {
      if (!notionConnue(notion)) continue;
      const h = parNotion.get(notion);
      const revision = suivi[notion];
      // Séries réussies d'affilée, en partant de la plus récente (les séries « abordées » ne disent rien).
      const connues = (h?.issues ?? []).filter((i) => i !== 'abordee');
      let reussites = 0;
      for (let i = connues.length - 1; i >= 0 && connues[i] === 'reussie'; i--) reussites++;
      let etat: EtatNotion;
      if (revision) etat = revision.etape === 0 || estDue(revision, aujourdhui) ? 'a-revoir' : 'en-cours';
      else if (!h) etat = 'nouvelle';
      else etat = reussites >= SERIES_MAITRISE ? 'maitrisee' : 'en-cours';
      resultat.push({ notion, theme, etat, reussites, dernierJour: h?.dernierJour ?? null, ...(revision ? { revision } : {}) });
    }
  }
  return resultat;
}

/** Nombre de notions dans chaque état. */
export function compterEtats(notions: readonly NotionSuivie[]): Record<EtatNotion, number> {
  const c: Record<EtatNotion, number> = { 'a-revoir': 0, 'en-cours': 0, maitrisee: 0, nouvelle: 0 };
  for (const n of notions) c[n.etat]++;
  return c;
}

// ---------- Progression par thème et par palier ----------

export interface StatPalier {
  niveau: Niveau;
  /** Meilleur score sur 10 (records, ou historique si plus élevé), null si jamais joué. */
  meilleur: number | null;
  /** Séries complètes jouées à ce palier (dans l'historique gardé). */
  series: number;
  /** Jour de la dernière série complète à ce palier. */
  dernierJour: string | null;
}

export interface StatTheme {
  theme: Theme;
  /** Les cinq paliers, dans l'ordre. */
  paliers: StatPalier[];
  /** Séries complètes, tous paliers confondus. */
  series: number;
  /** Séries ciblées sur une notion du thème. */
  ciblees: number;
  /** Jour de la dernière activité (toute série, révisions comprises). */
  derniereActivite: string | null;
}

export interface StatChapitre {
  chapitre: Chapitre;
  themes: StatTheme[];
}

type Records = Record<string, Record<string, number>>;

/** Progression regroupée par chapitre, dans l'ordre du programme. */
export function progressionParChapitre(historique: readonly SerieJouee[], records: Records = {}): StatChapitre[] {
  const stats = new Map<string, StatTheme>(
    THEMES.map((t) => [
      t.id,
      {
        theme: t,
        paliers: ORDRE_NIVEAUX.map((niveau) => {
          const r = records[t.id]?.[niveau];
          return { niveau, meilleur: typeof r === 'number' && Number.isFinite(r) ? r : null, series: 0, dernierJour: null };
        }),
        series: 0,
        ciblees: 0,
        derniereActivite: null,
      },
    ]),
  );
  for (const s of historique) {
    if (!dateValide(s)) continue;
    const j = jour(s.date);
    for (const id of themesDeSerie(s)) {
      const st = stats.get(id);
      if (st && (!st.derniereActivite || j > st.derniereActivite)) st.derniereActivite = j;
    }
    const st = stats.get(s.theme);
    if (!st) continue;
    if (s.cible) {
      st.ciblees++;
      continue;
    }
    if (!estComplete(s) || !estNiveau(s.niveau)) continue;
    const p = st.paliers[ORDRE_NIVEAUX.indexOf(s.niveau)];
    p.series++;
    st.series++;
    if (!p.dernierJour || j > p.dernierJour) p.dernierJour = j;
    // Score ramené sur 10 (les séries complètes en ont 10).
    if (s.total > 0 && Number.isFinite(s.score)) {
      const sur10 = Math.round((s.score / s.total) * 20) / 2;
      if (p.meilleur === null || sur10 > p.meilleur) p.meilleur = sur10;
    }
  }
  return CHAPITRES.map((chapitre) => ({ chapitre, themes: THEMES.filter((t) => t.chapitre === chapitre).map((t) => stats.get(t.id)!) }));
}

// ---------- Dernières séries ----------

export interface LigneSerie {
  type: 'complete' | 'ciblee' | 'revision';
  /** Thème de la série (absent pour une révision ou un thème inconnu). */
  theme?: Theme;
  /** Palier (absent pour une révision, qui mêle les paliers). */
  niveau?: Niveau;
  /** Série ciblée : la notion travaillée. */
  notion?: string;
  /** Révision : nombre de notions travaillées. */
  nbNotions?: number;
  score: number;
  total: number;
  jour: string;
}

/** Les dernières séries, de la plus récente à la plus ancienne. */
export function dernieresSeries(historique: readonly SerieJouee[], max = DERNIERES_MAX): LigneSerie[] {
  const lignes: LigneSerie[] = [];
  for (let i = historique.length - 1; i >= 0 && lignes.length < max; i--) {
    const s = historique[i];
    if (!dateValide(s)) continue;
    const base = { score: s.score, total: s.total, jour: jour(s.date) };
    if (s.revision) {
      const notions = new Set((notionsPosees(s) ?? []).filter((n) => themeDeNotion(n)));
      lignes.push({ type: 'revision', nbNotions: notions.size, ...base });
      continue;
    }
    const theme = THEMES.find((t) => t.id === s.theme);
    const niveau = estNiveau(s.niveau) ? s.niveau : undefined;
    lignes.push({ type: s.cible ? 'ciblee' : 'complete', ...(theme ? { theme } : {}), ...(niveau ? { niveau } : {}), ...(s.cible ? { notion: s.cible } : {}), ...base });
  }
  return lignes;
}

// ---------- Dates ----------

const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];

/** « aujourd'hui », « hier », « il y a 3 jours » (jusqu'à 6), puis « le 3 déc. » (avec l'année si elle diffère). */
export function dateRelative(j: string, aujourdhui: string): string {
  const n = ecartJours(j, aujourdhui);
  if (n <= 0) return 'aujourd’hui';
  if (n === 1) return 'hier';
  if (n < 7) return `il y a ${n} jours`;
  const [a, m, d] = j.split('-').map(Number);
  return `le ${d === 1 ? '1er' : d} ${MOIS[m - 1]}${String(a) !== aujourdhui.slice(0, 4) ? ` ${a}` : ''}`;
}
