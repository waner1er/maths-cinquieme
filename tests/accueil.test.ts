import { describe, expect, it } from 'vitest';
import { AUTOMATISMES_DU_CHAPITRE, INFOS_AUTOMATISMES, INFOS_THEMES } from '../src/lib/catalogue';
import { DOMAINES } from '../src/lib/types';

const GENERATEURS = Object.keys(import.meta.glob('../src/lib/generators/*.ts')).map((f) => f.replace(/^.*\/|\.ts$/g, ''));
const COMPOSANTS = import.meta.glob('../src/components/{Accueil,Guirlande}.astro', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

describe('tous les exercices se retrouvent', () => {
  it('chaque exercice qui existe est dans le catalogue', () => {
    const catalogue = new Set([...INFOS_THEMES, ...INFOS_AUTOMATISMES].map((t) => t.id));
    for (const g of GENERATEURS) expect(catalogue, g).toContain(g);
    expect(catalogue.size).toBe(GENERATEURS.length);
  });
  it('chaque thème est dans un chapitre affiché, et aucun chapitre n’est vide', () => {
    const chapitres = DOMAINES.flatMap((d) => [...d.chapitres]);
    for (const t of INFOS_THEMES) expect(chapitres, t.id).toContain(t.chapitre);
    for (const c of chapitres) expect(INFOS_THEMES.some((t) => t.chapitre === c), c).toBe(true);
  });
  it('chaque automatisme est aussi proposé dans un chapitre, une seule fois', () => {
    expect(Object.values(AUTOMATISMES_DU_CHAPITRE).flat().sort()).toEqual(INFOS_AUTOMATISMES.map((t) => t.id).sort());
  });
  it('ni les sous-catégories ni leurs fiches ne sont cachées', () => {
    expect(COMPOSANTS['../src/components/Guirlande.astro']).not.toMatch(/class="[^"]*\bhidden\b/);
    expect(COMPOSANTS['../src/components/Accueil.astro']).not.toMatch(/data-chapitre-accueil=[^>]*hidden/);
  });
});
