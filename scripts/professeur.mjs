// La planche du professeur : toutes les images de toutes ses émotions, en une page web que
// scripts/univers.py photographie. node scripts/professeur.mjs page.html 104
// Avec un troisième argument, « grimace » : seulement sa grimace (et celle du renard, déjà en SVG).
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { rolldown } from 'rolldown';

const [page, cote, grimace] = process.argv.slice(2);
const module = `${page}.mjs`;
const paquet = await rolldown({ input: fileURLToPath(new URL('../src/univers/science/professeur.ts', import.meta.url)) });
await paquet.write({ file: module, format: 'esm' });
const { NOMS_EMOTIONS, EMOTIONS, GRIMACE, portraitRenard, svgPose, svgProfesseur } = await import(module);
const COLONNES = grimace ? 1 : 16;
const cadrer = (svg) => svg.replace(/viewBox="[^"]*"/, 'viewBox="-180 -110 1460 1460"');
const poses = {};
let rang = 0;
let html = '';
if (grimace) {
  rang = 1;
  html = cadrer(svgPose(GRIMACE));
  writeFileSync(new URL('../public/univers/kawaii/grimace.svg', import.meta.url), portraitRenard(GRIMACE));
} else for (const nom of NOMS_EMOTIONS) {
  const n = Math.min(EMOTIONS[nom].images, 12);
  poses[nom] = Array.from({ length: n }, () => rang++);
  for (let i = 0; i < n; i++) html += cadrer(svgProfesseur(nom, i / n));
}
writeFileSync(page, `<meta charset=utf-8><style>body{margin:0;width:${COLONNES * cote}px;display:grid;grid-template-columns:repeat(${COLONNES},${cote}px);grid-auto-rows:${cote}px}svg{display:block;width:${cote}px;height:${cote}px;overflow:hidden}</style>${html}`);
console.log(JSON.stringify({ cote: +cote, colonnes: COLONNES, taille: [COLONNES * cote, Math.ceil(rang / COLONNES) * cote], poses }));
