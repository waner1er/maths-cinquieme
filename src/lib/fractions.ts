/**
 * Outils communs aux thèmes du chapitre Fractions : calcul exact (rationnel.ts),
 * écriture « a/b » et vérification d'une réponse fractionnaire.
 */
import * as Q from './rationnel';
import { analyser, versPolyExact, valeurExacte } from './parser';
import { ecritureFraction, estIrreductible } from './forme';
import type { Question, Verdict } from './types';

export type { Rationnel } from './rationnel';

export function pgcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}
export const ppcm = (a: number, b: number) => (a / pgcd(a, b)) * b;

/** Fraction exacte (réduite) n/d. */
export const F = (n: number, d = 1) => Q.rat(n, d);

/** Écriture « n/d » telle quelle, sans réduire (pour les énoncés et les étapes). */
export const fr = (n: number, d: number) => `${n}/${d}`;

/** Écriture irréductible d'un rationnel : « 3/4 », « 2 ». */
export const txt = (r: Q.Rationnel) => Q.texte(r);

export const num = (r: Q.Rationnel) => Number(r.n);
export const den = (r: Q.Rationnel) => Number(r.d);

/**
 * Vérifie une réponse fractionnaire, en calcul exact.
 * - valeur différente : faux ;
 * - valeur juste mais calcul non effectué, ou écriture décimale : presque ;
 * - valeur juste mais fraction simplifiable (si `irreductible`) : presque.
 */
export function verifFraction(attendu: Q.Rationnel, irreductible = true) {
  return (saisie: string): Verdict => {
    if (saisie.includes('=')) return { statut: 'invalide', message: 'Écris seulement la réponse, sans signe =.' };
    let arbre;
    let valeur: Q.Rationnel;
    try {
      arbre = analyser(saisie, { variable: null });
      const p = versPolyExact(arbre);
      if (p.length > 1) return { statut: 'invalide', message: 'La réponse doit être un nombre.' };
      valeur = p[0];
    } catch (e) {
      const message = e instanceof RangeError ? 'On ne peut pas diviser par 0.' : e instanceof Error && e.message ? e.message : 'Je n’ai pas compris ta réponse. Vérifie l’écriture.';
      return { statut: 'invalide', message };
    }
    if (!Q.egal(valeur, attendu)) return { statut: 'faux' };
    if (!ecritureFraction(arbre)) return { statut: 'presque', message: 'Juste, mais écris le résultat sous la forme d’une seule fraction, par exemple 5/6.' };
    if (irreductible && !estIrreductible(arbre)) return { statut: 'presque', message: 'Juste, mais on peut encore simplifier la fraction.' };
    return { statut: 'juste' };
  };
}

/** Question dont la réponse est une fraction (irréductible par défaut). */
export function questionFraction(enonce: string, expression: string | undefined, valeur: Q.Rationnel, correction: string[], extra: Partial<Question> = {}, irreductible = true): Question {
  return {
    enonce,
    expression,
    reponseAttendue: txt(valeur),
    verifier: verifFraction(valeur, irreductible),
    correction,
    variable: null,
    ...extra,
  };
}

/** Étapes de simplification de n/d jusqu'à la fraction irréductible (un seul diviseur : le PGCD). */
export function etapesSimplification(n: number, d: number): string[] {
  const g = pgcd(n, d);
  if (g === 1) return [`${fr(n, d)} est irréductible : ${n} et ${d} n’ont pas de diviseur commun autre que 1.`];
  return [`${n} et ${d} sont tous les deux divisibles par ${g} : ${n} = ${g} × ${n / g} et ${d} = ${g} × ${d / g}.`, `On divise le numérateur et le dénominateur par ${g} : ${fr(n, d)} = ${fr(n / g, d / g)}.`];
}

/**
 * Probabilité ou fréquence : la valeur exacte compte, quelle que soit
 * l'écriture (3/6, 1/2, 0,5 ou 50 %). Un pourcentage sans le signe % est
 * signalé (« presque »). Calcul exact : 0,33 n'est pas égal à 1/3.
 */
export function verifExacte(attendu: Q.Rationnel) {
  return (saisie: string): Verdict => {
    if (saisie.includes('=')) return { statut: 'invalide', message: 'Écris seulement la réponse, sans signe =.' };
    const pourcent = /%\s*$/.test(saisie);
    let v: Q.Rationnel;
    try {
      v = valeurExacte(saisie.replace(/\s*%\s*$/, ''));
    } catch (e) {
      return { statut: 'invalide', message: e instanceof Error && e.message ? e.message : 'Je n’ai pas compris ta réponse. Vérifie l’écriture.' };
    }
    if (pourcent) v = Q.divise(v, Q.rat(100));
    if (Q.egal(v, attendu)) return { statut: 'juste' };
    if (!pourcent && !Q.estNul(attendu) && Q.egal(v, Q.fois(attendu, Q.rat(100)))) return { statut: 'presque', message: 'Si c’est un pourcentage, ajoute le signe %.' };
    return { statut: 'faux' };
  };
}

/** Question dont la réponse est une probabilité ou une fréquence (toute écriture exacte acceptée). */
export function questionExacte(enonce: string, valeur: Q.Rationnel, correction: string[], extra: Partial<Question> = {}): Question {
  return { enonce, reponseAttendue: txt(valeur), verifier: verifExacte(valeur), correction, variable: null, ...extra };
}
