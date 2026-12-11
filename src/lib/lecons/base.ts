/**
 * Les cours : une leçon par thème. Elle reprend les notions du thème dans l'ordre du
 * catalogue ; le titre, la règle et l'exemple résolu de chacune viennent de sa fiche
 * (lib/cours/), la leçon ajoute le pourquoi, la méthode et le piège.
 *
 * Chaque page n'enregistre que les leçons de son domaine (lib/domaines/).
 */
export interface Partie {
  /** L'explication : d'où vient la règle, avec un cas concret. */
  texte: string;
  /** La méthode, étape par étape. */
  methode: string[];
  /** L'erreur à éviter. */
  piege: string;
}

export interface Lecon {
  /** La situation de départ : à quoi ça sert. */
  intro: string;
  /** Les mots à connaître, et ce qu'ils veulent dire. */
  mots?: [mot: string, sens: string][];
  /** Une partie par notion du thème (identifiants du catalogue). */
  parties: Record<string, Partie>;
}

const LECONS = new Map<string, Lecon>();

export function ajouterLecons(liste: Record<string, Lecon>) {
  for (const [theme, lecon] of Object.entries(liste)) LECONS.set(theme, lecon);
}
/** La leçon d'un thème (les automatismes n'en ont pas). */
export const lecon = (theme: string): Lecon | undefined => LECONS.get(theme);
