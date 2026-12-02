/**
 * « Que faire maintenant ? » : une seule suggestion d'exercice, avec la raison.
 *
 * Ordre de priorité :
 *  1. Révision : des notions de « Mes erreurs » sont dues aujourd'hui.
 *  2. Un thème à reprendre, au palier adapté (dernier palier joué en série
 *     complète ; Découverte ou Facile s'il n'a jamais été joué) :
 *     a. oublié : pas d'activité depuis JOURS_OUBLI jours ou plus (le plus ancien d'abord) ;
 *     b. peu travaillé : moins de PEU_TRAVAILLE séries complètes (le moins joué, puis le plus ancien) ;
 *     c. jamais joué en série complète (dans l'ordre du programme).
 *  3. Un thème dont les notions reviennent souvent dans « Mes erreurs »
 *     (erreurs des JOURS_ERREURS derniers jours sur les notions encore dans la liste).
 *
 * Ce qui compte :
 *  - « Thème travaillé » (nombre de séries, dernier palier) : séries complètes
 *    seulement, comme pour les records. Les séries ciblées et de révision n'en
 *    font pas partie.
 *  - « Activité récente » : toutes les séries. Une série ciblée compte pour son
 *    thème ; une série de révision compte pour le thème de chacune de ses
 *    notions (champ `notions`, ou ses erreurs pour les révisions plus anciennes).
 *  - Un thème travaillé aujourd'hui n'est jamais proposé en 2 ni en 3 : en fin de
 *    série, la suggestion de palier (progression.ts) s'en occupe déjà.
 *
 * Module pur : historique, liste et jour sont passés en paramètre.
 */
import type { SerieJouee } from './stockage';
import { dues, ecartJours, jour, type Suivi } from './revisions';
import { NIVEAUX, ORDRE_NIVEAUX, estNiveau, type Niveau } from './types';
import { THEMES, themeDeNotion } from './themes';
import { ADRESSE_REVISION, connues } from './mes-erreurs';
import { SEUIL_MONTEE } from './progression';

/** Sans activité depuis ce nombre de jours, un thème est « pas joué depuis longtemps ». */
export const JOURS_OUBLI = 7;
/** Moins de ce nombre de séries complètes : thème « peu travaillé » (la montée de palier en demande deux). */
export const PEU_TRAVAILLE = 2;
/** Fenêtre (en jours) où l'on compte les erreurs pour la règle 3. */
export const JOURS_ERREURS = 30;
/** Nombre minimal d'erreurs sur un thème pour la règle 3. */
export const MIN_ERREURS = 2;

export interface Prochain {
  type: 'revision' | 'oublie' | 'peu-travaille' | 'nouveau' | 'erreurs';
  /** Adresse à ouvrir (#mes-erreurs ou #theme/niveau). */
  href: string;
  /** Texte du bouton. */
  libelle: string;
  /** Une phrase qui dit pourquoi. */
  raison: string;
  theme?: string;
  niveau?: Niveau;
  /** Révision : nombre de notions dues. */
  nombre?: number;
}

const nomNiveau = (n: Niveau) => NIVEAUX.find((x) => x.id === n)!.nom;
export const estComplete = (s: SerieJouee) => !s.cible && !s.revision;

/** Thèmes touchés par une série (activité récente). */
export function themesDeSerie(s: SerieJouee): string[] {
  if (!s.revision) return [s.theme];
  const notions = s.notions ?? s.erreurs;
  return [...new Set(notions.map((n) => themeDeNotion(n)?.id).filter((x): x is string => !!x))];
}

interface Etat {
  /** Séries complètes, de la plus ancienne à la plus récente. */
  completes: SerieJouee[];
  /** Jour de la dernière activité (toute série), ou null. */
  derniere: string | null;
}

function etats(historique: readonly SerieJouee[]): Map<string, Etat> {
  const m = new Map<string, Etat>(THEMES.map((t) => [t.id, { completes: [], derniere: null }]));
  for (const s of historique) {
    if (typeof s?.date !== 'string' || Number.isNaN(Date.parse(s.date))) continue;
    const j = jour(s.date);
    for (const id of themesDeSerie(s)) {
      const e = m.get(id);
      if (!e) continue;
      if (!e.derniere || j > e.derniere) e.derniere = j;
      if (estComplete(s) && s.theme === id) e.completes.push(s);
    }
  }
  return m;
}

/** Palier d'un thème jamais joué : Facile si une série Facile (ou plus dure) a déjà été réussie ailleurs, sinon Découverte. */
function palierDeDepart(historique: readonly SerieJouee[]): Niveau {
  const iVert = ORDRE_NIVEAUX.indexOf('vert');
  const reussi = historique.some((s) => estComplete(s) && estNiveau(s.niveau) && ORDRE_NIVEAUX.indexOf(s.niveau) >= iVert && s.total > 0 && s.score / s.total >= SEUIL_MONTEE);
  return reussi ? 'vert' : 'decouverte';
}

/** Dernier palier joué en série complète (Facile si l'identifiant est inconnu). */
function dernierPalier(e: Etat): Niveau {
  // La plus récente par date (à date égale, la dernière enregistrée).
  const n = e.completes.reduce<SerieJouee | undefined>((m, s) => (!m || Date.parse(s.date) >= Date.parse(m.date) ? s : m), undefined)?.niveau;
  return estNiveau(n) ? n : 'vert';
}

const pluriel = (n: number, un: string, plusieurs: string) => (n > 1 ? plusieurs : un);

/**
 * La suggestion « Que faire maintenant ? », ou null s'il n'y a rien à proposer
 * (tous les thèmes ont été travaillés aujourd'hui, par exemple).
 */
export function prochainExercice(historique: readonly SerieJouee[], suivi: Suivi, maintenant: Date = new Date()): Prochain | null {
  const aujourdhui = jour(maintenant);

  // 1. Révision des notions dues.
  const aRevoir = connues(dues(suivi, aujourdhui));
  if (aRevoir.length) {
    const n = aRevoir.length;
    return {
      type: 'revision',
      href: `#${ADRESSE_REVISION}`,
      libelle: 'Réviser mes erreurs',
      nombre: n,
      raison:
        n > 1
          ? `${n} notions de ta liste « Mes erreurs » sont à revoir aujourd’hui : c’est le bon moment pour les retravailler, avant de les oublier.`
          : 'Une notion de ta liste « Mes erreurs » est à revoir aujourd’hui : c’est le bon moment pour la retravailler, avant de l’oublier.',
    };
  }

  const m = etats(historique);
  const ecart = (e: Etat) => (e.derniere ? ecartJours(e.derniere, aujourdhui) : Infinity);
  const candidats = THEMES.map((t, ordre) => ({ t, ordre, e: m.get(t.id)! })).filter((c) => ecart(c.e) > 0);
  const vers = (type: Prochain['type'], c: (typeof candidats)[number], niveau: Niveau, raison: string): Prochain => ({
    type,
    href: `#${c.t.id}/${niveau}`,
    libelle: `${c.t.titre} · ${nomNiveau(niveau)}`,
    raison,
    theme: c.t.id,
    niveau,
  });

  // 2a. Thème pas travaillé depuis longtemps.
  const oublies = candidats.filter((c) => c.e.completes.length > 0 && ecart(c.e) >= JOURS_OUBLI).sort((a, b) => ecart(b.e) - ecart(a.e) || a.ordre - b.ordre);
  if (oublies.length) {
    const c = oublies[0];
    const n = dernierPalier(c.e);
    return vers('oublie', c, n, `Tu n’as pas travaillé « ${c.t.titre} » depuis ${ecart(c.e)} jours : une série au palier ${nomNiveau(n)} pour ne pas oublier.`);
  }

  // 2b. Thème peu travaillé.
  const peu = candidats.filter((c) => c.e.completes.length > 0 && c.e.completes.length < PEU_TRAVAILLE).sort((a, b) => a.e.completes.length - b.e.completes.length || ecart(b.e) - ecart(a.e) || a.ordre - b.ordre);
  if (peu.length) {
    const c = peu[0];
    const n = dernierPalier(c.e);
    const k = c.e.completes.length;
    return vers('peu-travaille', c, n, `Tu n’as fait ${k > 1 ? `que ${k} séries` : 'qu’une série'} sur « ${c.t.titre} » : rejoue au palier ${nomNiveau(n)} pour consolider.`);
  }

  // 2c. Thème jamais joué en série complète.
  const nouveau = candidats.find((c) => c.e.completes.length === 0);
  if (nouveau) {
    const n = palierDeDepart(historique);
    const debut = historique.some(estComplete) ? `Tu n’as pas encore essayé « ${nouveau.t.titre} »` : `Pour commencer, essaie « ${nouveau.t.titre} »`;
    return vers('nouveau', nouveau, n, `${debut} : ${n === 'decouverte' ? 'le palier Découverte montre un exemple résolu avant chaque question.' : 'commence au palier Facile.'}`);
  }

  // 3. Thème dont les notions reviennent souvent dans « Mes erreurs ».
  const dansLaListe = new Set(connues(Object.values(suivi)).map((r) => r.notion));
  if (!dansLaListe.size) return null;
  const erreurs = new Map<string, number>();
  for (const s of historique) {
    if (typeof s?.date !== 'string' || !Array.isArray(s.erreurs)) continue;
    const d = ecartJours(jour(s.date), aujourdhui);
    if (!(d >= 0 && d < JOURS_ERREURS)) continue;
    for (const notion of s.erreurs) {
      if (!dansLaListe.has(notion)) continue;
      const id = themeDeNotion(notion)?.id;
      if (id) erreurs.set(id, (erreurs.get(id) ?? 0) + 1);
    }
  }
  const frequents = candidats
    .map((c) => ({ ...c, n: erreurs.get(c.t.id) ?? 0 }))
    .filter((c) => c.n >= MIN_ERREURS)
    .sort((a, b) => b.n - a.n || ecart(b.e) - ecart(a.e) || a.ordre - b.ordre);
  if (!frequents.length) return null;
  const c = frequents[0];
  const n = c.e.completes.length ? dernierPalier(c.e) : palierDeDepart(historique);
  return vers(
    'erreurs',
    c,
    n,
    `Les notions de « ${c.t.titre} » reviennent souvent dans « Mes erreurs » (${c.n} ${pluriel(c.n, 'erreur', 'erreurs')} ces ${JOURS_ERREURS} derniers jours) : une série complète au palier ${nomNiveau(n)} pour les consolider.`,
  );
}
