/**
 * Le fil à breloques (accueil : components/Guirlande.astro ; automatismes : scripts/app.ts).
 * C'est une courbe y = 2t(1 − t)·CREUX ; chaque attache est calculée sur elle.
 */
const CREUX = 84;
const hauteur = (t: number) => Math.round(2 * t * (1 - t) * CREUX);

/** Le tracé du fil, dans un <svg viewBox="0 0 100 44"> étiré sur la largeur. */
export const TRACE_FIL = `M0 1Q50 ${CREUX + 1} 100 1`;
/** Hauteur d'accroche, en pixels, de chacune des `n` breloques. */
export const attaches = (n: number): number[] => Array.from({ length: n }, (_, i) => hauteur((i + 0.5) / n));
/** Entre deux breloques, une étoile ou une fleur au bout d'un petit fil. */
export const grigris = (n: number) =>
  Array.from({ length: n - 1 }, (_, i) => {
    const t = (i + 1) / n;
    return { nom: i % 2 ? ('sakura' as const) : ('etoile' as const), style: `--x:${t * 100}%;--y:${hauteur(t)}px;--l:${i % 2 ? 2.4 : 1.2}rem` };
  });
