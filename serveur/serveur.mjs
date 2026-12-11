// Le serveur de la version locale : un dossier de fichiers (le site construit) et l'API.
import { createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { creerApi } from './api.mjs';

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png', '.json': 'application/json; charset=utf-8' };

const etat = (f) => statSync(f, { throwIfNoEntry: false });

/** Crée le serveur (sans l'ouvrir) : `dossier`, le site construit ; `bdd`, la base (serveur/bdd.mjs). */
export function creerServeur(dossier, bdd) {
  const racine = resolve(dossier);
  const api = creerApi(bdd);
  function servir(req, res) {
    const refuser = (code, texte) => {
      res.writeHead(code, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(texte);
    };
    if (req.method !== 'GET' && req.method !== 'HEAD') return refuser(405, 'Non.');
    const [adresse, recherche] = (req.url ?? '/').split(/\?(.*)/s);
    let chemin;
    try {
      chemin = decodeURIComponent(adresse);
    } catch {
      return refuser(400, 'Adresse illisible.');
    }
    let fichier = resolve(join(racine, chemin));
    // Jamais rien en dehors du site.
    if (chemin.includes('\0') || (fichier !== racine && !fichier.startsWith(racine + sep))) return refuser(404, 'Page introuvable.');
    if (etat(fichier)?.isDirectory()) {
      // Les liens des pages sont relatifs : l'adresse d'une page doit finir par une barre.
      if (!chemin.endsWith('/')) {
        res.writeHead(301, { Location: `/${adresse.replace(/^[/\\]+/, '')}/${recherche ? `?${recherche}` : ''}` });
        return res.end();
      }
      fichier = join(fichier, 'index.html');
    }
    if (!etat(fichier)?.isFile()) return refuser(404, 'Page introuvable.');
    res.writeHead(200, {
      'Content-Type': TYPES[extname(fichier)] ?? 'application/octet-stream',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'same-origin',
      'Cache-Control': fichier.includes(`${sep}_astro${sep}`) ? 'public, max-age=31536000, immutable' : 'no-cache',
    });
    if (req.method === 'HEAD') return res.end();
    createReadStream(fichier).pipe(res);
  }
  return createServer((req, res) => void api(req, res, () => servir(req, res)));
}
