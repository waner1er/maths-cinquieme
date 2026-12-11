// Exporte le renard (src/lib/renard.ts) dans images/renard/ :
//   planche.png, planche.webp   toutes les images de toutes les émotions, fond transparent
//   planche.json                position de chaque émotion dans la planche
//   svg/<émotion>.svg           la pose fixe de chaque émotion
//   apercu.html                 toutes les émotions animées, à ouvrir dans le navigateur
// Lancer : node scripts/renard.mjs (demande Google Chrome, et ImageMagick pour le WebP).
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { rolldown } from 'rolldown';
import { EMOTIONS, NOMS_EMOTIONS, svgRenard } from '../src/lib/renard.ts';

const COTE = 256;
const COLONNES = 8;
const dossier = resolve('images/renard');
mkdirSync(join(dossier, 'svg'), { recursive: true });

// --- Poses fixes
for (const nom of NOMS_EMOTIONS) writeFileSync(join(dossier, 'svg', `${nom}.svg`), svgRenard(nom, 0) + '\n');

// --- Planche
const cases = [];
const emotions = {};
let ligne = 0;
for (const nom of NOMS_EMOTIONS) {
  const { nom: titre, usage, duree, images } = EMOTIONS[nom];
  emotions[nom] = { titre, usage, ligne, images, imagesParSeconde: Math.round((images / duree) * 100) / 100 };
  for (let i = 0; i < images; i++) cases.push(svgRenard(nom, i / images));
  ligne += images / COLONNES;
}
const largeur = COLONNES * COTE;
const hauteur = ligne * COTE;
const temp = mkdtempSync(join(tmpdir(), 'renard-'));
const page = join(temp, 'planche.html');
writeFileSync(page, `<!doctype html><meta charset="utf-8"><style>body{margin:0;display:grid;grid-template-columns:repeat(${COLONNES},${COTE}px)}svg{width:${COTE}px;height:${COTE}px;display:block;overflow:hidden}</style>${cases.join('')}`);
const png = join(dossier, 'planche.png');
execFileSync('google-chrome', ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', `--user-data-dir=${join(temp, 'chrome')}`, '--default-background-color=00000000', `--window-size=${largeur},${hauteur}`, `--screenshot=${png}`, `file://${page}`], { stdio: 'ignore' });
execFileSync('convert', [png, '-define', 'webp:lossless=true', '-define', 'webp:method=6', join(dossier, 'planche.webp')]);
writeFileSync(join(dossier, 'planche.json'), JSON.stringify({ cote: COTE, colonnes: COLONNES, largeur, hauteur, emotions }, null, 2) + '\n');
rmSync(temp, { recursive: true, force: true });

// --- Aperçu animé
const paquet = await rolldown({ input: 'src/lib/renard.ts', logLevel: 'silent' });
const { output } = await paquet.generate({ format: 'iife', name: 'Renard', minify: true });
await paquet.close();
writeFileSync(join(dossier, 'apercu.html'), `<!doctype html>
<html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>Le renard : toutes les émotions</title>
<style>
  body { margin: 0; padding: 1.5rem; background: #f7f4ec; color: #1a1f36; font: 1rem/1.4 system-ui, sans-serif }
  body.sombre { background: #161924; color: #e9e6df }
  header { display: flex; gap: 1rem; align-items: center; justify-content: space-between; max-width: 80rem; margin: 0 auto 1rem }
  h1 { font-size: 1.4rem; margin: 0 }
  button { font: inherit; padding: .5rem 1rem; border: 1px solid currentColor; border-radius: 10px; background: none; color: inherit; cursor: pointer }
  main { display: grid; grid-template-columns: repeat(auto-fill, minmax(13rem, 1fr)); gap: 1.5rem 1rem; max-width: 80rem; margin: auto }
  figure { margin: 0; text-align: center }
  svg { width: 100%; aspect-ratio: 1; display: block }
  small { display: block; opacity: .75 }
</style>
<header><h1>Le renard : ${NOMS_EMOTIONS.length} émotions</h1><button type="button">Fond clair / sombre</button></header>
<main></main>
<script>${output[0].code.replace(/<\/script/gi, '<\\/script')}
const main = document.querySelector('main');
const cases = Renard.NOMS_EMOTIONS.map((nom) => {
  const e = Renard.EMOTIONS[nom];
  const f = document.createElement('figure');
  f.innerHTML = '<svg viewBox="' + Renard.VUE_RENARD + '"></svg><figcaption><strong>' + e.nom + '</strong><small>' + e.usage + '</small></figcaption>';
  main.append(f);
  const svg = f.querySelector('svg');
  const dessiner = (t) => { svg.innerHTML = Renard.dessinerRenard(nom, t); };
  dessiner(0);
  return { dessiner, duree: e.duree * 1000 };
});
document.querySelector('button').onclick = () => document.body.classList.toggle('sombre');
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let dernier = 0;
  requestAnimationFrame(function image(h) {
    if (h - dernier > 45) { dernier = h; for (const c of cases) c.dessiner((h % c.duree) / c.duree); }
    requestAnimationFrame(image);
  });
}
</script></html>
`);
console.log(`renard : ${NOMS_EMOTIONS.length} émotions, ${cases.length} images, planche ${largeur} × ${hauteur}`);
