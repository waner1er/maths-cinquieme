import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Les tirages massifs (400 par palier et par thème) tournent en parallèle sur
  // tous les fichiers : on laisse de la marge aux tests les plus longs.
  // css : les styles sont lus tels quels par tests/univers.test.ts (vides sinon).
  test: { include: ['tests/**/*.test.ts'], testTimeout: 30_000, css: true },
});
