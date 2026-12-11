// Après `astro build` : rend relatifs tous les liens des pages (« /nombres » devient
// « ../../nombres »), pour que le site marche dans n'importe quel sous-dossier, en
// FTP ou sur GitHub Pages, sans rien configurer. `data-racine`, sur <html>, donne à
// app.ts le chemin de la racine.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const dist = process.argv[2] ?? 'dist';
const fichiers = readdirSync(dist, { recursive: true }).map(String);
const pages = fichiers.filter((f) => f.endsWith('.html'));
for (const nom of pages) {
  const racine = '../'.repeat(nom.split(/[\\/]/).length - 1) || './';
  const html = readFileSync(join(dist, nom), 'utf8');
  writeFileSync(join(dist, nom), html.replace(/(\s(?:href|src|data-racine)=")\/(?!\/)/g, `$1${racine}`));
}
// Un chemin absolu dans un script ou une feuille de style casserait le site en sous-dossier.
for (const nom of fichiers.filter((f) => /\.(js|css)$/.test(f)))
  if (/["'(]\/_astro\//.test(readFileSync(join(dist, nom), 'utf8'))) throw new Error(`Chemin absolu vers /_astro/ dans ${nom}.`);
console.log(`relatif : ${pages.length} pages`);
