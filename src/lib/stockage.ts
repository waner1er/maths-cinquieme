/**
 * Données de l'élève, gardées dans le navigateur (localStorage).
 *
 * Format v2 : plusieurs profils (un par prénom, voir src/lib/profils.ts), le
 * premier étant « defaut », celui des données d'avant les profils. Chaque profil
 * a ses records, son historique et sa liste « Mes erreurs ».
 * Les anciens records (clés « maths5e:record:<thème>:<niveau> ») sont repris
 * automatiquement au premier chargement.
 *
 * Toutes les lectures et écritures sont protégées : si le stockage est bloqué
 * (navigation privée, données effacées…), l'application fonctionne quand même,
 * en mémoire seulement.
 */

import { changerProfil, creerProfil, renommerProfil, supprimerProfil, type Resultat as ResultatProfil } from './profils';
import { appliquer, dues, jour, reconstruire, resultatsDeSerie, validerSuivi, type Changement, type Resultat, type Revision, type Suivi } from './revisions';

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
  /**
   * Série de révision « Mes erreurs » (thème « mes-erreurs », niveau « revision »).
   * Comme les séries ciblées, elle ne compte ni pour les records ni pour les
   * suggestions de palier.
   */
  revision?: boolean;
  /** Série de révision : palier de chaque erreur (même ordre que `erreurs`). */
  niveaux?: string[];
  /**
   * Notions posées dans la série (réussies comprises, sans doublon).
   * Révisions : sert à compter l'activité récente de chaque thème (src/lib/prochain.ts).
   * Toutes les séries (depuis le tableau de bord) : sert à savoir quelles notions
   * ont été réussies (src/lib/tableau-de-bord.ts).
   * Absent dans les séries plus anciennes : voir `notionsPosees` (tableau-de-bord.ts).
   */
  notions?: string[];
}

export interface Profil {
  nom: string;
  /**
   * records[thème][niveau] = meilleur score sur 10. Depuis les indices, un score
   * peut finir par ,5 (demi-point) ; les anciens records entiers restent valables.
   */
  records: Record<string, Record<string, number>>;
  historique: SerieJouee[];
  /**
   * Liste « Mes erreurs » : notions à retravailler, avec leur échéance
   * (src/lib/revisions.ts). Absente dans les données d'avant cette liste :
   * elle est alors reconstruite depuis l'historique au chargement.
   */
  revisions?: Suivi;
}

export interface Donnees {
  version: 2;
  profilActif: string;
  profils: Record<string, Profil>;
}

/** Sous-ensemble de l'API Storage utilisé (permet de tester sans navigateur). */
export type Support = Pick<Storage, 'getItem' | 'setItem' | 'key' | 'length'>;

const profilVide = (nom: string): Profil => ({ nom, records: {}, historique: [], revisions: {} });
export const donneesVides = (): Donnees => ({ version: 2, profilActif: 'defaut', profils: { defaut: profilVide('défaut') } });

function supportParDefaut(): Support | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

const profilValide = (p: unknown): p is Profil => {
  const x = p as Profil;
  return !!x && typeof x === 'object' && !!x.records && typeof x.records === 'object' && Array.isArray(x.historique);
};

/**
 * Vérifie qu'un objet lu a bien la forme attendue ; sinon null.
 * Un profil abîmé est écarté sans faire perdre les autres ; si le profil actif
 * manque, le premier profil restant devient actif.
 */
export function valider(x: unknown): Donnees | null {
  if (!x || typeof x !== 'object') return null;
  const d = x as Donnees;
  if (d.version !== 2 || !d.profils || typeof d.profils !== 'object' || Array.isArray(d.profils)) return null;
  for (const [id, p] of Object.entries(d.profils)) {
    if (!profilValide(p)) delete d.profils[id];
    else if (typeof p.nom !== 'string' || !p.nom.trim()) p.nom = id === 'defaut' ? 'défaut' : id;
  }
  const ids = Object.keys(d.profils);
  if (!ids.length) return null;
  if (typeof d.profilActif !== 'string' || !Object.hasOwn(d.profils, d.profilActif)) d.profilActif = ids[0];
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

  /** Lit les données du support (null s'il n'y a rien d'utilisable). */
  private lire(): Donnees | null {
    if (!this.support) return null;
    try {
      const brut = this.support.getItem(CLE);
      if (!brut) return null;
      const d = valider(JSON.parse(brut));
      if (!d) return null;
      // Liste « Mes erreurs » absente ou abîmée : reconstruite depuis l'historique.
      for (const p of Object.values(d.profils)) if (!validerSuivi(p.revisions)) p.revisions = reconstruire(p.historique);
      return d;
    } catch {
      return null; /* JSON illisible ou stockage bloqué */
    }
  }

  private charger(): Donnees {
    if (!this.support) return donneesVides();
    try {
      const d = this.lire() ?? migrerAnciensRecords(this.support);
      this.donnees = d;
      this.sauver();
      return d;
    } catch {
      return donneesVides();
    }
  }

  /**
   * Relit le support avant une écriture : un autre onglet a pu enregistrer une
   * série ou créer un profil entre-temps. Cet onglet garde son profil actif.
   * Renvoie false si ce profil a été supprimé ailleurs : avec `garderSiSupprime`,
   * les données en mémoire sont alors gardées telles quelles (une série ne doit
   * jamais aller dans le profil de quelqu'un d'autre).
   */
  private rafraichir(garderSiSupprime = false): boolean {
    const d = this.lire();
    if (!d) return true;
    const present = Object.hasOwn(d.profils, this.donnees.profilActif);
    if (!present && garderSiSupprime) return false;
    if (present) d.profilActif = this.donnees.profilActif;
    this.donnees = d;
    return present;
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

  /** Identifiant du profil actif. */
  get idActif(): string {
    return this.donnees.profilActif;
  }

  /** Toutes les données (lecture seule pour l'affichage ; les changements passent par les méthodes ci-dessous). */
  get tout(): Readonly<Donnees> {
    return this.donnees;
  }

  /** Applique une opération de src/lib/profils.ts sur des données à jour, puis enregistre si elle réussit. */
  private operation(f: (d: Donnees) => ResultatProfil): ResultatProfil {
    this.rafraichir();
    const r = f(this.donnees);
    if (r.ok) {
      this.derniersChangements = [];
      this.sauver();
    }
    return r;
  }

  /** Crée un profil et le rend actif. */
  creerProfil(prenom: string): ResultatProfil {
    return this.operation((d) => creerProfil(d, prenom));
  }

  renommerProfil(id: string, prenom: string): ResultatProfil {
    return this.operation((d) => renommerProfil(d, id, prenom));
  }

  /** Supprime un profil et ses résultats (jamais le dernier). */
  supprimerProfil(id: string): ResultatProfil {
    return this.operation((d) => supprimerProfil(d, id));
  }

  changerProfil(id: string): ResultatProfil {
    return this.operation((d) => changerProfil(d, id));
  }

  record(theme: string, niveau: string): number | null {
    return this.profil.records[theme]?.[niveau] ?? null;
  }

  /** Liste « Mes erreurs » du profil actif. */
  get suivi(): Suivi {
    return (this.profil.revisions ??= reconstruire(this.profil.historique));
  }

  /** Notions à revoir ce jour-là, de la plus en retard à la moins en retard. */
  aRevoir(maintenant: Date = new Date()): Revision[] {
    return dues(this.suivi, jour(maintenant));
  }

  /** Changements apportés à « Mes erreurs » par la dernière série enregistrée. */
  derniersChangements: Changement[] = [];

  /**
   * Enregistre une série terminée et met à jour « Mes erreurs ».
   * `resultats` : toutes les réponses de la série (justes comprises), pour faire
   * avancer les notions révisées ; sans eux, seules les erreurs sont prises en compte.
   * Renvoie true si c'est un nouveau record (jamais pour une série ciblée ou de révision).
   */
  enregistrerSerie(serie: Omit<SerieJouee, 'date'> & { date?: string }, resultats?: readonly Resultat[]): boolean {
    // Profil supprimé dans un autre onglet : la série reste en mémoire, sans être enregistrée.
    const present = this.rafraichir(true);
    const sauver = () => present && this.sauver();
    const p = this.profil;
    const complete: SerieJouee = { ...serie, date: serie.date ?? new Date().toISOString() };
    p.historique.push(complete);
    if (p.historique.length > HISTORIQUE_MAX) p.historique.splice(0, p.historique.length - HISTORIQUE_MAX);
    this.derniersChangements = appliquer(this.suivi, resultats ?? resultatsDeSerie(complete), jour(complete.date));
    if (serie.cible || serie.revision) {
      sauver();
      return false;
    }
    const ancien = this.record(serie.theme, serie.niveau);
    const nouveau = ancien === null || serie.score > ancien;
    if (nouveau) (p.records[serie.theme] ??= {})[serie.niveau] = serie.score;
    sauver();
    return nouveau;
  }

  /** Copie des données, pour l'export. */
  exporter(): string {
    return JSON.stringify(this.donnees);
  }
}
