/**
 * Version locale (npm run dev, npm run local) : un petit serveur sur l'ordinateur, avec
 * des comptes et une progression enregistrée dans une base de données. La version en
 * ligne (npm run build) reste 100 % statique : tout ce qui dépend de LOCAL en est retiré
 * au build. Réglé par astro.config.mjs.
 */
export const LOCAL: boolean = import.meta.env.PUBLIC_MATHS_LOCAL === '1';
