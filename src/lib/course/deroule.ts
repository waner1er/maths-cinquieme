/**
 * Le déroulé d'une course : quelle question vient maintenant, ce qui a été répondu. Une
 * question passée revient à la fin. Module pur : l'heure est donnée à chaque appel.
 */
export class Deroule {
  /** Questions qui restent à faire, dans l'ordre (rang dans l'épreuve). */
  private file: number[];
  /** Réponse à chaque question (null : pas encore). */
  readonly reponses: (string | null)[];

  constructor(readonly taille: number) {
    this.file = Array.from({ length: taille }, (_, i) => i);
    this.reponses = this.file.map(() => null);
  }
  /** Rang de la question en cours (null : tout est fait). */
  get courante(): number | null {
    return this.file[0] ?? null;
  }
  get repondues(): number {
    return this.taille - this.file.length;
  }
  /** Peut-on passer ? Non s'il ne reste que cette question. */
  get passable(): boolean {
    return this.file.length > 1;
  }
  repondre(saisie: string): void {
    const k = this.file.shift();
    if (k !== undefined) this.reponses[k] = saisie;
  }
  passer(): void {
    if (this.passable) this.file.push(this.file.shift()!);
  }
}

/** Où en est le lièvre : il part au signal, d'un pas régulier, et arrive au bout du temps (0 à 1). */
export const allure = (ecoule: number, duree: number): number => Math.min(1, Math.max(0, ecoule / duree));
