/**
 * Données de l'élève, gardées dans le navigateur (localStorage).
 *
 * Format v2, prévu pour accueillir plus tard des profils (un par prénom) sans
 * nouvelle migration : pour l'instant un seul profil, « defaut ».
 * Les anciens records (clés « maths5e:record:<thème>:<niveau> ») sont repris
 * automatiquement au premier chargement.
 *
 * Toutes les lectures et écritures sont protégées : si le stockage est bloqué
 * (navigation privée, données effacées…), l'application fonctionne quand même,
 * en mémoire seulement.
 */

export const CLE = 'maths5e:v2';
const ANCIEN_PREFIXE = 'maths5e:record:';
/** Nombre maximal de séries gardées dans l'historique d'un profil. */
export const HISTORIQUE_MAX = 300;

export interface SerieJouee {
  theme: string;
  niveau: string;
  score: number;
  total: number;
  /** Date ISO de fin de série. */
  date: string;
  /** Notions des questions ratées (une entrée par erreur). */
  erreurs: string[];
  /**
   * Notions des questions réussies après un indice (un demi-point chacune).
   * Absent dans les séries enregistrées avant les indices.
   */
  aides?: string[];
  /**
   * Piège reconnu pour chaque erreur (même ordre que `erreurs`), null si aucun.
   * Absent dans les séries enregistrées avant les pièges.
   */
  pieges?: (string | null)[];
  /**
   * Série ciblée « M'entraîner sur ce point » : la notion travaillée. Ces courtes
   * séries ne comptent ni pour les records ni pour les suggestions de palier.
   */
  cible?: string;
}

export interface Profil {
  nom: string;
  /**
   * records[thème][niveau] = meilleur score sur 10. Depuis les indices, un score
   * peut finir par ,5 (demi-point) ; les anciens records entiers restent valables.
   */
  records: Record<string, Record<string, number>>;
  historique: SerieJouee[];
}

export interface Donnees {
  version: 2;
  profilActif: string;
  profils: Record<string, Profil>;
}

/** Sous-ensemble de l'API Storage utilisé (permet de tester sans navigateur). */
export type Support = Pick<Storage, 'getItem' | 'setItem' | 'key' | 'length'>;

const profilVide = (nom: string): Profil => ({ nom, records: {}, historique: [] });
export const donneesVides = (): Donnees => ({ version: 2, profilActif: 'defaut', profils: { defaut: profilVide('défaut') } });

function supportParDefaut(): Support | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

/** Vérifie qu'un objet lu a bien la forme attendue ; sinon null. */
export function valider(x: unknown): Donnees | null {
  if (!x || typeof x !== 'object') return null;
  const d = x as Donnees;
  if (d.version !== 2 || typeof d.profilActif !== 'string' || !d.profils || typeof d.profils !== 'object') return null;
  for (const p of Object.values(d.profils)) {
    if (!p || typeof p !== 'object' || typeof p.records !== 'object' || !Array.isArray(p.historique)) return null;
  }
  if (!d.profils[d.profilActif]) return null;
  return d;
}

/** Reprend les records du format d'origine. */
export function migrerAnciensRecords(support: Support): Donnees {
  const d = donneesVides();
  const records = d.profils.defaut.records;
  for (let i = 0; i < support.length; i++) {
    const k = support.key(i);
    if (!k?.startsWith(ANCIEN_PREFIXE)) continue;
    const [theme, niveau] = k.slice(ANCIEN_PREFIXE.length).split(':');
    const v = Number(support.getItem(k));
    if (theme && niveau && Number.isFinite(v)) (records[theme] ??= {})[niveau] = v;
  }
  return d;
}

export class Stockage {
  private donnees: Donnees;

  constructor(private support: Support | null = supportParDefaut()) {
    this.donnees = this.charger();
  }

  private charger(): Donnees {
    if (!this.support) return donneesVides();
    try {
      const brut = this.support.getItem(CLE);
      if (brut) {
        let d: Donnees | null = null;
        try {
          d = valider(JSON.parse(brut));
        } catch {
          /* JSON illisible : on repart des anciens records */
        }
        if (d) return d;
      }
      const d = migrerAnciensRecords(this.support);
      this.donnees = d;
      this.sauver();
      return d;
    } catch {
      return donneesVides();
    }
  }

  private sauver(): void {
    try {
      this.support?.setItem(CLE, JSON.stringify(this.donnees));
    } catch {
      /* stockage plein ou bloqué : on garde les données en mémoire */
    }
  }

  get profil(): Profil {
    return this.donnees.profils[this.donnees.profilActif];
  }

  record(theme: string, niveau: string): number | null {
    return this.profil.records[theme]?.[niveau] ?? null;
  }

  /** Enregistre une série terminée. Renvoie true si c'est un nouveau record (jamais pour une série ciblée). */
  enregistrerSerie(serie: Omit<SerieJouee, 'date'> & { date?: string }): boolean {
    const p = this.profil;
    const complete: SerieJouee = { ...serie, date: serie.date ?? new Date().toISOString() };
    p.historique.push(complete);
    if (p.historique.length > HISTORIQUE_MAX) p.historique.splice(0, p.historique.length - HISTORIQUE_MAX);
    if (serie.cible) {
      this.sauver();
      return false;
    }
    const ancien = this.record(serie.theme, serie.niveau);
    const nouveau = ancien === null || serie.score > ancien;
    if (nouveau) (p.records[serie.theme] ??= {})[serie.niveau] = serie.score;
    this.sauver();
    return nouveau;
  }

  /** Copie des données, pour l'export. */
  exporter(): string {
    return JSON.stringify(this.donnees);
  }
}
