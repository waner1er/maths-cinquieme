/**
 * « Mes erreurs » : calendrier de répétition espacée, notion par notion.
 *
 * - Une notion ratée (dans n'importe quelle série) entre dans la liste, ou y
 *   revient au début : à revoir le lendemain.
 * - Revue à son échéance ou plus tard et réussie (toutes ses questions justes,
 *   sans indice) : reproposée 3 jours plus tard, puis 7 jours plus tard ; la
 *   troisième révision réussie la fait sortir de la liste.
 * - Réussie avec un indice : elle reste à la même étape, reproposée le lendemain.
 * - Une réussite avant l'échéance ne change rien (l'intérêt est d'espacer).
 *
 * Module pur, sans dépendance aux thèmes : les dates sont passées en paramètre
 * (tests avec dates simulées). Les jours sont des dates locales « AAAA-MM-JJ ».
 */

/** Écarts en jours entre deux révisions réussies : 1, puis 3, puis 7. */
export const INTERVALLES = [1, 3, 7] as const;

/** Une notion de la liste « Mes erreurs ». */
export interface Revision {
  /** Identifiant de la notion (fiche de src/lib/cours/). */
  notion: string;
  /** Palier où l'erreur a eu lieu (le plus récent) : les questions de révision sont tirées à ce palier. */
  niveau: string;
  /** Nombre de révisions réussies depuis la dernière erreur (0, 1 ou 2). */
  etape: number;
  /** Jour à partir duquel la notion est à revoir (« AAAA-MM-JJ »). */
  echeance: string;
  /** Jour de la dernière erreur. */
  erreur: string;
  /** Piège reconnu lors de la dernière erreur, s'il y en a un. */
  piege?: string;
}

export type Suivi = Record<string, Revision>;

/** Réponse à une question, telle que le calendrier la reçoit. */
export interface Resultat {
  notion: string;
  /** Palier de la question. */
  niveau: string;
  juste: boolean;
  /** Réponse juste après un indice demandé. */
  aide?: boolean;
  /** Piège reconnu dans une réponse fausse. */
  piege?: string | null;
}

/** Ce que la série a changé pour une notion (écran de fin de la révision). */
export interface Changement {
  notion: string;
  issue: 'nouvelle' | 'ratee' | 'avancee' | 'sortie' | 'aidee';
  /** État après la série (absent si la notion est sortie de la liste). */
  apres?: Revision;
}

const deux = (n: number) => String(n).padStart(2, '0');

/** Jour local « AAAA-MM-JJ » d'une date (ou d'une date ISO). */
export function jour(d: Date | string): string {
  const x = typeof d === 'string' ? new Date(d) : d;
  return `${x.getFullYear()}-${deux(x.getMonth() + 1)}-${deux(x.getDate())}`;
}

function versDate(j: string): Date {
  const [a, m, d] = j.split('-').map(Number);
  return new Date(a, m - 1, d, 12);
}

/** Jour + n jours. */
export function ajouterJours(j: string, n: number): string {
  const d = versDate(j);
  d.setDate(d.getDate() + n);
  return jour(d);
}

/** Nombre de jours de `de` à `a` (positif si `a` est après). */
export function ecartJours(de: string, a: string): number {
  return Math.round((versDate(a).getTime() - versDate(de).getTime()) / 86_400_000);
}

export const estDue = (r: Revision, aujourdhui: string) => r.echeance <= aujourdhui;

/** Notions dues ce jour-là, de la plus en retard à la moins en retard. */
export function dues(suivi: Suivi, aujourdhui: string): Revision[] {
  return Object.values(suivi)
    .filter((r) => estDue(r, aujourdhui))
    .sort((a, b) => (a.echeance < b.echeance ? -1 : a.echeance > b.echeance ? 1 : a.etape - b.etape || (a.notion < b.notion ? -1 : 1)));
}

/**
 * Met à jour la liste avec les réponses d'une série terminée le jour `j`.
 * Modifie `suivi` et renvoie les changements, dans l'ordre des notions rencontrées.
 */
export function appliquer(suivi: Suivi, resultats: readonly Resultat[], j: string): Changement[] {
  const parNotion = new Map<string, Resultat[]>();
  for (const r of resultats) {
    if (!r.notion) continue;
    const l = parNotion.get(r.notion);
    if (l) l.push(r);
    else parNotion.set(r.notion, [r]);
  }
  const changements: Changement[] = [];
  for (const [notion, liste] of parNotion) {
    const avant = suivi[notion];
    const ratees = liste.filter((r) => !r.juste);
    if (ratees.length) {
      const derniere = ratees.at(-1)!;
      const piege = [...ratees].reverse().find((r) => r.piege)?.piege ?? undefined;
      const apres: Revision = { notion, niveau: derniere.niveau, etape: 0, echeance: ajouterJours(j, INTERVALLES[0]), erreur: j, ...(piege ? { piege } : {}) };
      suivi[notion] = apres;
      changements.push({ notion, issue: avant ? 'ratee' : 'nouvelle', apres });
      continue;
    }
    // Tout juste : ne compte que si la notion était à revoir.
    if (!avant || !estDue(avant, j)) continue;
    if (liste.some((r) => r.aide)) {
      const apres = { ...avant, echeance: ajouterJours(j, 1) };
      suivi[notion] = apres;
      changements.push({ notion, issue: 'aidee', apres });
      continue;
    }
    const etape = avant.etape + 1;
    if (etape >= INTERVALLES.length) {
      delete suivi[notion];
      changements.push({ notion, issue: 'sortie' });
    } else {
      const apres = { ...avant, etape, echeance: ajouterJours(j, INTERVALLES[etape]) };
      suivi[notion] = apres;
      changements.push({ notion, issue: 'avancee', apres });
    }
  }
  return changements;
}

/** Série de l'historique, réduite à ce qu'il faut pour reconstruire la liste. */
export interface SerieHistorique {
  niveau: string;
  date: string;
  erreurs: string[];
  pieges?: (string | null)[];
  /** Palier de chaque erreur (séries de révision, qui mêlent les paliers). */
  niveaux?: string[];
}

/** Les erreurs d'une série enregistrée, sous forme de résultats. */
export function resultatsDeSerie(s: SerieHistorique): Resultat[] {
  return s.erreurs.map((notion, i) => ({ notion, niveau: s.niveaux?.[i] ?? s.niveau, juste: false, piege: s.pieges?.[i] ?? null }));
}

/**
 * Reconstruit la liste depuis l'historique (premier chargement après la mise à
 * jour). L'historique ne garde que les erreurs : chaque notion ratée est à revoir
 * le lendemain de sa dernière erreur.
 */
export function reconstruire(historique: readonly SerieHistorique[]): Suivi {
  const suivi: Suivi = {};
  for (const s of historique) {
    if (!Array.isArray(s?.erreurs) || typeof s.date !== 'string' || Number.isNaN(Date.parse(s.date))) continue;
    appliquer(suivi, resultatsDeSerie(s), jour(s.date));
  }
  return suivi;
}

/** Vérifie la forme d'une liste relue ; null si elle est inutilisable. */
export function validerSuivi(x: unknown): Suivi | null {
  if (!x || typeof x !== 'object' || Array.isArray(x)) return null;
  for (const r of Object.values(x as Suivi)) {
    if (!r || typeof r.notion !== 'string' || typeof r.niveau !== 'string' || typeof r.etape !== 'number' || !/^\d{4}-\d\d-\d\d$/.test(String(r.echeance))) return null;
  }
  return x as Suivi;
}
