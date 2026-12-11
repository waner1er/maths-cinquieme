/**
 * /univers/retro.css, /univers/science.css : le style et les dessins de chaque univers autre
 * que kawaii (lib/univers.ts). Les chemins des images y sont relatifs : le site doit marcher
 * dans un sous-dossier. Le navigateur ne télécharge que celles de l'univers choisi.
 */
import type { APIRoute } from 'astro';
import { UNIVERS } from '../../lib/univers';
import * as retro from '../../univers/retro/charmes';
import styleRetro from '../../univers/retro/style.css?raw';
import * as science from '../../univers/science/charmes';
import styleScience from '../../univers/science/style.css?raw';

const image = (svg: string) => `url("data:image/svg+xml,${svg.replace(/[%#"<>]/g, (c) => encodeURIComponent(c)).replace(/\s+/g, ' ')}")`;
const enImages = (dessins: Record<string, string>) => Object.fromEntries(Object.entries(dessins).map(([nom, svg]) => [nom, image(svg)]));

const DESSINS: Record<string, { style: string; charmes: Record<string, string>; icones: Record<string, string>; autres?: Record<string, string> }> = {
  retro: { style: styleRetro, charmes: enImages(retro.CHARMES), icones: enImages(retro.ICONES), autres: { ciel: image(retro.CIEL) } },
  science: { style: styleScience, charmes: { ...Object.fromEntries(Object.entries(science.OBJETS).map(([nom, fichier]) => [nom, `url(science/${fichier}.webp)`])), ...enImages(science.CHARMES) }, icones: {} },
};

export const getStaticPaths = () => UNIVERS.slice(1).map(({ id }) => ({ params: { nom: id } }));

export const GET: APIRoute = ({ params }) => {
  const nom = params.nom!;
  const { style, charmes, icones, autres = {} } = DESSINS[nom];
  const ici = `[data-univers='${nom}']`;
  // Chaque dessin n'est écrit qu'une fois : le style s'en sert par son nom, var(--d-etoile).
  const variables = [...Object.entries({ ...charmes, ...autres }).map(([n, url]) => `--d-${n}:${url}`), ...Object.entries(icones).map(([n, url]) => `--i-${n}:${url}`)];
  const regles = [...Object.keys(charmes).map((n) => `${ici} .ch-${n}{background-image:var(--d-${n})}`), ...Object.keys(icones).map((n) => `${ici} .icone-${n}{background-image:var(--i-${n})}`)];
  return new Response(`${ici}{${variables.join(';')}}\n${regles.join('\n')}\n${style}`, { headers: { 'Content-Type': 'text/css; charset=utf-8' } });
};
