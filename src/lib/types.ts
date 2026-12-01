export type Niveau = 'vert' | 'orange' | 'rouge';

export const NIVEAUX: { id: Niveau; nom: string; description: string }[] = [
  { id: 'vert', nom: 'Facile', description: 'Petits nombres, une notion à la fois' },
  { id: 'orange', nom: 'Moyen', description: 'Nombres plus grands ou négatifs, deux notions' },
  { id: 'rouge', nom: 'Difficile', description: 'Décimaux, expressions longues, pièges' },
];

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
   * Notion travaillée (identifiant), pour le bilan de cours en fin de série.
   * Par défaut, l'identifiant du thème.
   */
  notion?: string;
}

export interface Generateur {
  generate(niveau: Niveau): Question;
}

export const CHAPITRES = ['Opérations', 'Nombres relatifs', 'Puissances', 'Calcul littéral'] as const;
export type Chapitre = (typeof CHAPITRES)[number];

/** Domaines du programme et leurs chapitres (les autres domaines viendront avec leurs thèmes). */
export const DOMAINES: { nom: string; chapitres: readonly Chapitre[] }[] = [
  { nom: 'Nombres et calculs', chapitres: CHAPITRES },
];

export interface Theme {
  id: string;
  chapitre: Chapitre;
  /** Attendus du programme 2026-2027 travaillés par ce thème. */
  attendus: string[];
  titre: string;
  resume: string;
  generateur: Generateur;
}
