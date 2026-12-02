/**
 * Les cinq paliers, du plus simple au plus difficile.
 * Les identifiants servent dans les adresses (#reduire/rouge) et les records :
 * ne jamais les renommer.
 */
export const ORDRE_NIVEAUX = ['decouverte', 'vert', 'orange', 'rouge', 'defi'] as const;
export type Niveau = (typeof ORDRE_NIVEAUX)[number];
/** Les trois niveaux « classiques », que chaque générateur sait produire directement. */
export type NiveauBase = 'vert' | 'orange' | 'rouge';

export const NIVEAUX: { id: Niveau; nom: string; description: string }[] = [
  { id: 'decouverte', nom: 'Découverte', description: 'Un exemple résolu avant chaque question, nombres très simples' },
  { id: 'vert', nom: 'Facile', description: 'Petits nombres, une notion à la fois' },
  { id: 'orange', nom: 'Moyen', description: 'Nombres plus grands ou négatifs, deux notions' },
  { id: 'rouge', nom: 'Difficile', description: 'Décimaux, expressions longues, pièges' },
  { id: 'defi', nom: 'Défi', description: 'Tout le thème mélangé avec les thèmes voisins, sans aide' },
];

export const estNiveau = (x: unknown): x is Niveau => (ORDRE_NIVEAUX as readonly unknown[]).includes(x);

export type Statut =
  | 'juste'
  /** Valeur juste mais forme pas encore attendue : l'élève peut réessayer. */
  | 'presque'
  /** Saisie illisible : l'élève peut réessayer. */
  | 'invalide'
  | 'faux';

export interface Verdict {
  statut: Statut;
  message?: string;
}

/**
 * Erreur typique reconnaissable : une réponse fausse attendue, associée à un
 * piège du catalogue (src/lib/pieges.ts) et à un message propre à la question.
 */
export interface Piege {
  /** Identifiant du piège (catalogue PIEGES). Ne jamais renommer (identifiant stable, voir pieges.ts). */
  id: string;
  /** Réponse fausse attendue, écrite comme l'élève la taperait (ou le texte du bouton choisi). */
  reponse: string;
  /** Message affiché en tête de la correction, par ex. « Tu as calculé (2 × 3)² au lieu de 2 × 3². » */
  message: string;
}

export interface Question {
  /** Texte de la consigne (HTML simple généré par l'application). */
  enonce: string;
  /** Expression mise en avant sous la consigne. */
  expression?: string;
  /** Figure SVG éventuelle (motifs). */
  figure?: string;
  /** Réponse attendue, affichée dans la correction. */
  reponseAttendue: string;
  verifier(saisie: string): Verdict;
  /** Correction étape par étape. */
  correction: string[];
  /** Réponse par boutons au lieu d'un champ de saisie. */
  choix?: string[];
  /** Lettre utilisée par le mini-clavier ; null = réponse numérique. */
  variable?: 'x' | 'n' | null;
  /** Texte placé devant le champ, par ex. « x = ». */
  prefixe?: string;
  /**
   * Notion travaillée (identifiant d'une fiche de src/lib/cours/), pour les
   * fiches méthode et le bilan de cours en fin de série.
   */
  notion?: string;
  /**
   * Indices progressifs (un ou deux), montrés à la demande avant la correction.
   * Une réponse juste après un indice demandé rapporte un demi-point.
   */
  indices?: string[];
  /**
   * Erreurs typiques reconnues à la correction et dans le bilan de fin de série.
   * Une réponse fausse égale (en valeur ou en expression) à l'une d'elles est
   * associée à son piège.
   */
  pieges?: Piege[];
  /** Palier Découverte : un exemple résolu du même type, avec d'autres nombres. */
  exemple?: Question;
  /** Palier Défi : identifiant du thème voisin d'où vient la question. */
  origine?: string;
  /** Palier Défi : niveau d'où vient la question (1 vert, 2 orange, 3 rouge), pour l'ordre de la série. */
  rang?: number;
  /**
   * Réponse au clic sur la figure (placer un point, cocher des cases) au lieu
   * d'un champ ou de boutons. La réponse est alors transmise à `verifier` sous
   * forme de texte (voir src/lib/clic.ts).
   */
  clic?: Clic;
  /**
   * Forme normalisée d'une réponse (coordonnées, cases, multiples de π), pour
   * reconnaître les pièges quand le parseur ne sait pas lire la réponse.
   * null : réponse illisible.
   */
  canonique?(saisie: string): string | null;
}

/**
 * Figure interactive : la figure SVG de la question porte un repère (origine
 * `ox`, `oy` dans le viewBox, `u` unités du viewBox par unité de la grille).
 * - « point » : un point à placer sur un nœud (i ; j) de la grille ;
 * - « cases » : des cases (i ; j) à cocher (coin en bas à gauche).
 */
export interface Clic {
  mode: 'point' | 'cases';
  ox: number;
  oy: number;
  u: number;
  xmin: number;
  xmax: number;
  ymin: number;
  ymax: number;
  /** Réponse attendue : nœuds ou cases (dessinés en vert dans la correction). */
  solution: [number, number][];
  /** Cases déjà dessinées (la figure de départ), qu'on ne peut pas cocher. */
  fixes?: [number, number][];
  /** Point : texte de la réponse pour le nœud (i ; j), passé à `verifier`. */
  texte?(i: number, j: number): string;
  /** Point : ce qu'annonce le lecteur d'écran quand le curseur est sur (i ; j). */
  annonce?(i: number, j: number): string;
  /** Nom du point à placer (« B »), dessiné à côté. */
  nom?: string;
  /** Consigne affichée sous la figure, à la place de « Touche la figure pour placer le point… » (phase 6 : case d'arrivée du lutin). */
  consigne?: string;
}

export interface Generateur {
  generate(niveau: Niveau): Question;
}

/** Chapitres du domaine « Nombres et calculs ». */
export const CHAPITRES = ['Opérations', 'Nombres relatifs', 'Fractions', 'Puissances', 'Calcul littéral'] as const;
/** Chapitres du domaine « Données, probabilités, proportionnalité » (phase 3). */
export const CHAPITRES_DONNEES = ['Proportionnalité', 'Statistiques', 'Probabilités', 'Fonctions'] as const;
/** Chapitres du domaine « Espace et géométrie » (phase 5). */
export const CHAPITRES_GEOMETRIE = ['Repérage', 'Aires et conversions', 'Solides', 'Triangles et angles', 'Symétrie centrale'] as const;
/** Chapitres du domaine « Pensée informatique » (phase 6). */
export const CHAPITRES_INFORMATIQUE = ['Variables et séquences', 'Boucles', 'Conditions', 'Lutin sur une grille'] as const;
/** Chapitres du programme, plus « Automatismes » (mode à part, hors de la grille des chapitres). */
export type Chapitre = (typeof CHAPITRES)[number] | (typeof CHAPITRES_DONNEES)[number] | (typeof CHAPITRES_GEOMETRIE)[number] | (typeof CHAPITRES_INFORMATIQUE)[number] | 'Automatismes';

/**
 * Pages du site : une par domaine, chacune autonome (un seul fichier HTML), pour
 * que chaque fichier reste léger. L'accueil et les automatismes sont sur index.html.
 */
export type Page = 'index' | 'donnees' | 'geometrie' | 'informatique';
export const FICHIER_PAGE: Record<Page, string> = { index: 'index.html', donnees: 'donnees.html', geometrie: 'geometrie.html', informatique: 'informatique.html' };

/** Domaines du programme, leurs chapitres et la page qui les joue. */
export const DOMAINES: { nom: string; page: Page; chapitres: readonly Chapitre[] }[] = [
  { nom: 'Nombres et calculs', page: 'index', chapitres: CHAPITRES },
  { nom: 'Données, probabilités, proportionnalité', page: 'donnees', chapitres: CHAPITRES_DONNEES },
  { nom: 'Espace et géométrie', page: 'geometrie', chapitres: CHAPITRES_GEOMETRIE },
  { nom: 'Pensée informatique', page: 'informatique', chapitres: CHAPITRES_INFORMATIQUE },
];

/** Ce que le catalogue sait d'un thème, sans son générateur. */
export interface InfoTheme {
  id: string;
  chapitre: Chapitre;
  /** Attendus du programme 2026-2027 travaillés par ce thème. */
  attendus: string[];
  titre: string;
  resume: string;
  /** Notions travaillées (fiches méthode), dans l'ordre de présentation. */
  notions: string[];
}

export interface Theme extends InfoTheme {
  generateur: Generateur;
}
