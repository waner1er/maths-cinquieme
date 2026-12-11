// @ts-check
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

// Site 100 % statique : une page par écran, avec son adresse (src/lib/navigation.ts).
// Après le build, scripts/relatif.mjs rend tous les liens relatifs : le site marche à
// la racine d'un domaine ou dans n'importe quel sous-dossier (FTP, GitHub Pages).
export default defineConfig({
  output: 'static',
  // Une feuille de style et quelques scripts, partagés par toutes les pages.
  build: { inlineStylesheets: 'never' },
  devToolbar: { enabled: false },
  vite: {
    plugins: [tailwindcss()],
    // Les polices sont incluses dans le CSS, quelle que soit leur taille.
    build: { assetsInlineLimit: (fichier) => (fichier.endsWith('.woff2') ? true : undefined) },
  },
});
