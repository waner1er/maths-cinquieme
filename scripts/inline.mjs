// Après `astro build` : met le JavaScript directement dans dist/index.html.
// La page devient un fichier unique, sans chemin vers d'autres fichiers :
// elle marche dans un sous-dossier (FTP), sur GitHub Pages et en ouvrant
// le fichier directement depuis le disque (file://).
import { readFileSync, writeFileSync, rmSync, readdirSync, existsSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';

const dist = 'dist';
const page = join(dist, 'index.html');
let html = readFileSync(page, 'utf8');

html = html.replace(/<script type="module" src="([^"]+)"><\/script>/g, (_tout, src) => {
  const fichier = join(dist, src.replace(/^\.?\//, ''));
  const js = readFileSync(fichier, 'utf8');
  if (/^\s*import[\s{*]/m.test(js) || /\bimport\(/.test(js)) {
    throw new Error(`${src} importe d'autres fichiers : impossible de l'intégrer.`);
  }
  return `<script type="module">${js.replace(/<\/script/gi, '<\\/script')}</script>`;
});

if (/(src|href)="\/?_astro\//.test(html)) throw new Error('Il reste une référence vers _astro/ dans index.html.');
writeFileSync(page, html);

const astro = join(dist, '_astro');
if (existsSync(astro)) rmSync(astro, { recursive: true });

// Copie à la racine du projet pour pouvoir ouvrir index.html directement.
copyFileSync(page, 'index.html');

const taille = (Buffer.byteLength(html) / 1024).toFixed(1);
console.log(`inline : dist/index.html autonome (${taille} Ko), copié dans ./index.html — fichiers : ${readdirSync(dist).join(', ')}`);
