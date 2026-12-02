/**
 * Grandeurs et mesures (phase 5) : réponses avec π et unités.
 *
 * Aire du disque, volume du cylindre : la valeur exacte s'écrit avec π
 * (« 25π », « 25 × π ») ; quand un arrondi est demandé, il est annoncé dans
 * l'énoncé (au dixième) et les deux calculs usuels sont acceptés : avec la touche
 * π de la calculatrice ou avec π ≈ 3,14.
 */
import type { Verdict } from './types';
import { analyser, versPoly } from './parser';
import { arrondi, nb } from './format';

/** « 25π », « π » (k = 1). */
export const textePi = (k: number) => (arrondi(k) === 1 ? 'π' : `${nb(k)}π`);

/** Valeur lue dans une saisie avec π : { pi: coefficient de π } ou { v: nombre } ; null si illisible. */
export function lirePi(saisie: string): { pi: number } | { v: number } | null {
  if (saisie.includes('=')) return null;
  try {
    const p = versPoly(analyser(saisie.replace(/π|pi/gi, 'x'), { variable: 'x' }));
    if (!p.every(Number.isFinite) || p.length > 2) return null;
    if (p.length === 2 && Math.abs(p[1]) > 1e-12) return Math.abs(p[0]) < 1e-12 ? { pi: arrondi(p[1]) } : null;
    return { v: arrondi(p[0] ?? 0) };
  } catch {
    return null;
  }
}

/** Forme normalisée (reconnaissance des pièges). */
export function canoniquePi(saisie: string): string | null {
  const r = lirePi(saisie);
  return r === null ? null : 'pi' in r ? `pi:${r.pi}` : `v:${r.v}`;
}

/** Arrondi au dixième. */
export const auDixieme = (v: number) => Math.round(v * 10) / 10;

/** Les deux arrondis au dixième acceptés pour k × π : touche π et π ≈ 3,14. */
export const arrondisPi = (k: number) => [auDixieme(k * Math.PI), auDixieme(k * 3.14)];

/**
 * Réponse k × π. `exacte` : la valeur exacte avec π est demandée ; sinon un
 * arrondi au dixième (calculé avec la touche π ou avec 3,14).
 */
export function verifPi(k: number, exacte: boolean) {
  return (saisie: string): Verdict => {
    const r = lirePi(saisie);
    if (r === null) return { statut: 'invalide', message: exacte ? 'Écris la réponse avec π, par exemple 12π.' : 'Je n’ai pas compris ta réponse. Vérifie l’écriture.' };
    if (exacte) {
      if ('pi' in r) return { statut: Math.abs(r.pi - k) < 1e-9 ? 'juste' : 'faux' };
      if (Math.abs(r.v - k * Math.PI) < 0.6) return { statut: 'presque', message: 'C’est une valeur approchée : donne la valeur exacte en gardant π, par exemple 12π.' };
      if (Math.abs(r.v - k) < 1e-9) return { statut: 'presque', message: 'Presque : la valeur exacte s’écrit avec π.' };
      return { statut: 'faux' };
    }
    if ('pi' in r) return Math.abs(r.pi - k) < 1e-9 ? { statut: 'presque', message: 'C’est la valeur exacte : donne maintenant une valeur arrondie au dixième.' } : { statut: 'faux' };
    if (arrondisPi(k).some((a) => Math.abs(r.v - a) < 1e-9)) return { statut: 'juste' };
    if (Math.abs(r.v - k * Math.PI) < 0.6) return { statut: 'presque', message: 'Presque : arrondis au dixième (un seul chiffre après la virgule).' };
    return { statut: 'faux' };
  };
}

// ---------- Unités ----------

export const LONGUEURS = ['km', 'hm', 'dam', 'm', 'dm', 'cm', 'mm'] as const;
/** Puissance de 10 entre deux unités de longueur voisines ; aires : 100 ; volumes : 1 000. */
export type Sorte = 'longueur' | 'aire' | 'volume';
export const EXPOSANT: Record<Sorte, number> = { longueur: 1, aire: 2, volume: 3 };
const SUFFIXE: Record<Sorte, string> = { longueur: '', aire: '²', volume: '³' };
export const unite = (u: string, s: Sorte) => u + SUFFIXE[s];

/** Capacités et leur équivalent en volume : 1 L = 1 dm³, 1 mL = 1 cm³. */
export const CAPACITES: { u: string; dm3: number }[] = [
  { u: 'L', dm3: 1 },
  { u: 'dL', dm3: 0.1 },
  { u: 'cL', dm3: 0.01 },
  { u: 'mL', dm3: 0.001 },
];
