// @ts-check
import { defineConfig } from 'astro/config';

// Site 100 % statique. Le CSS est mis en ligne par Astro, le JS par
// scripts/inline.mjs après le build : dist/index.html est autonome et
// fonctionne dans n'importe quel sous-dossier, en FTP, sur GitHub Pages
// ou ouvert directement depuis le disque.
export default defineConfig({
  output: 'static',
  build: {
    inlineStylesheets: 'always',
  },
  devToolbar: { enabled: false },
});
