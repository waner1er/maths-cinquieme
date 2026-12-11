/**
 * donnees.html, geometrie.html, informatique.html : les pages d'avant. Elles mènent à
 * l'accueil de leur domaine, qui lit la fin de l'adresse (#aires/rouge) et y conduit.
 */
import type { APIRoute } from 'astro';
import { ANCIENNES_PAGES } from '../lib/navigation';

export const getStaticPaths = () => ANCIENNES_PAGES.map(({ fichier, accueil }) => ({ params: { ancienne: fichier }, props: { accueil } }));

export const GET: APIRoute = ({ props }) =>
  new Response(
    `<!doctype html><html lang="fr"><meta charset="utf-8"><title>Maths 5e</title><meta name="robots" content="noindex"><script>location.replace('${props.accueil}' + location.search + location.hash)</script><p><a href="${props.accueil}">Cette page a changé d’adresse.</a></p></html>`,
    { headers: { 'Content-Type': 'text/html; charset=utf-8' } },
  );
