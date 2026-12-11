import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

// Deux versions du même site :
// - en ligne (npm run build) : 100 % statique, une page par écran, avec son adresse
//   (src/lib/navigation.ts). Après le build, scripts/relatif.mjs rend tous les liens
//   relatifs : le site marche à la racine d'un domaine ou dans n'importe quel sous-dossier
//   (FTP, GitHub Pages) ;
// - locale (npm run dev, npm run local) : la même, plus les comptes et la progression
//   (serveur/, src/lib/local.ts). La version en ligne n'en contient rien.
const local = process.argv.includes('dev') || process.env.MATHS_LOCAL === '1';
if (local) process.env.PUBLIC_MATHS_LOCAL = '1';

/** @type {import('astro').AstroIntegration} */
const comptes = {
  name: 'comptes-et-progression',
  hooks: {
    'astro:config:setup': ({ injectRoute }) => {
      injectRoute({ pattern: '/compte', entrypoint: './src/local/compte.astro' });
      injectRoute({ pattern: '/progres', entrypoint: './src/local/progres.astro' });
    },
    // En développement, l'API tourne dans le serveur d'Astro.
    'astro:server:setup': async ({ server }) => {
      const { creerApi } = await import('./serveur/api.mjs');
      server.middlewares.use(creerApi());
    },
  },
};

export default defineConfig({
  output: 'static',
  outDir: local ? './dist-local' : './dist',
  integrations: local ? [comptes] : [],
  // Une feuille de style et quelques scripts, partagés par toutes les pages.
  build: { inlineStylesheets: 'never' },
  devToolbar: { enabled: false },
  vite: {
    plugins: [tailwindcss()],
    // Les polices sont incluses dans le CSS, quelle que soit leur taille.
    build: { assetsInlineLimit: (fichier) => (fichier.endsWith('.woff2') ? true : undefined) },
    // La base de données change à chaque réponse : ne pas recharger la page pour autant.
    server: { watch: { ignored: ['**/donnees/**', '**/dist-local/**'] } },
  },
});
