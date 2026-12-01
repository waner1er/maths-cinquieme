/**
 * Source de hasard unique de l'application.
 * Par défaut Math.random ; avec une graine, les tirages sont reproductibles
 * (défi du jour identique pour tout le monde, tests déterministes).
 */

let source: () => number = Math.random;

/** Générateur mulberry32 : rapide, suffisant pour des exercices. */
export function generateur(graine: number): () => number {
  let a = graine >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Nombre aléatoire dans [0, 1[. */
export function alea(): number {
  return source();
}

/** Exécute `fn` avec une graine fixe, puis rétablit la source précédente. */
export function avecGraine<T>(graine: number | string, fn: () => T): T {
  const precedente = source;
  source = generateur(typeof graine === 'string' ? hacher(graine) : graine);
  try {
    return fn();
  } finally {
    source = precedente;
  }
}

/** Transforme un texte (ex. « 2026-12-01:reduire:vert ») en graine. */
export function hacher(texte: string): number {
  let h = 2166136261;
  for (let i = 0; i < texte.length; i++) {
    h ^= texte.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
