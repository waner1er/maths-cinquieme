/**
 * Les deux versions du site, réglées par astro.config.mjs :
 * - LOCAL (npm run dev, npm run local) : un serveur sur l'ordinateur, avec des comptes et
 *   une base de données (serveur/) ;
 * - sinon, la version d'essai en ligne (npm run build, GitHub Pages) : 100 % statique, la
 *   progression reste dans le navigateur de l'élève (lib/essai.ts).
 * Le code de l'une est retiré de l'autre au build.
 */
export const LOCAL: boolean = import.meta.env.PUBLIC_MATHS_LOCAL === '1';
