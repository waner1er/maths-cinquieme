// Après `astro build` : met le JavaScript directement dans chaque page HTML.
// Il y a une page par domaine (index.html, donnees.html, geometrie.html) : Vite
// partage le code commun entre elles dans des fichiers à part, que l'on
// regroupe ici (rolldown, déjà utilisé par Vite) en un seul script par page.
// Chaque page devient un fichier autonome, sans chemin vers d'autres fichiers :
// elle marche dans un sous-dossier (FTP), sur GitHub Pages et en ouvrant le
// fichier directement depuis le disque (file://). Les pages se lient entre
// elles par des liens relatifs (geometrie.html#aires).
import { readFileSync, writeFileSync, rmSync, readdirSync, existsSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';
import { rolldown } from 'rolldown';

const dist = 'dist';
/** Taille au-delà de laquelle une page est signalée (plan d'évolution, section 5). */
const LIMITE = 300 * 1024;

/** Regroupe un script et tout ce qu'il importe en un seul module, minifié. */
async function regrouper(fichier) {
  const paquet = await rolldown({ input: fichier, logLevel: 'silent' });
  const { output } = await paquet.generate({ format: 'esm', minify: true });
  await paquet.close();
  const morceaux = output.filter((o) => o.type === 'chunk');
  if (morceaux.length !== 1) throw new Error(`${fichier} : ${morceaux.length} morceaux au lieu d'un.`);
  return morceaux[0].code;
}

const pages = readdirSync(dist).filter((f) => f.endsWith('.html'));
for (const nom of pages) {
  const page = join(dist, nom);
  let html = readFileSync(page, 'utf8');
  const scripts = [...html.matchAll(/<script type="module" src="([^"]+)"><\/script>/g)];
  for (const [balise, src] of scripts) {
    const js = await regrouper(join(dist, src.replace(/^\.?\//, '')));
    if (/^\s*import[\s{*]/m.test(js) || /\bimport\(/.test(js)) throw new Error(`${src} importe encore d'autres fichiers.`);
    html = html.replace(balise, () => `<script type="module">${js.replace(/<\/script/gi, '<\\/script')}</script>`);
  }
  if (/(src|href)="\/?_astro\//.test(html)) throw new Error(`Il reste une référence vers _astro/ dans ${nom}.`);
  writeFileSync(page, html);
  // Copie à la racine du projet pour pouvoir ouvrir les pages directement.
  copyFileSync(page, nom);
  const octets = Buffer.byteLength(html);
  console.log(`inline : dist/${nom} autonome (${(octets / 1024).toFixed(1)} Ko)${octets > LIMITE ? ' — AU-DELÀ DE 300 Ko' : ''}`);
}

const astro = join(dist, '_astro');
if (existsSync(astro)) rmSync(astro, { recursive: true });
console.log(`inline : pages copiées à la racine — fichiers : ${readdirSync(dist).join(', ')}`);
