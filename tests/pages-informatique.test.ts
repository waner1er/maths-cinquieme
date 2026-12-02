/**
 * Une page par domaine : la page informatique.html n'enregistre que les
 * générateurs et les fiches de la pensée informatique. Vitest isole les modules
 * par fichier : ce test ne voit pas les autres domaines.
 */
import { describe, expect, it } from 'vitest';
import '../src/lib/domaines/informatique';
import { THEMES, AUTOMATISMES, TOUS_LES_THEMES, theme } from '../src/lib/registre';
import { FICHES, fiche } from '../src/lib/cours/base';
import { pageDuTheme } from '../src/lib/catalogue';

describe('page informatique.html', () => {
  it('ne connaît que les thèmes de son domaine', () => {
    expect(THEMES.length).toBe(7);
    expect(AUTOMATISMES).toEqual([]);
    for (const t of TOUS_LES_THEMES) expect(pageDuTheme(t.id)).toBe('informatique');
    expect(theme('priorites')).toBeUndefined();
    expect(theme('aires')).toBeUndefined();
  });
  it('a la fiche de chacune de ses notions, et seulement celles-là', () => {
    const notions = THEMES.flatMap((t) => t.notions);
    for (const n of notions) expect(fiche(n), n).toBeDefined();
    expect(FICHES.map((f) => f.id).sort()).toEqual([...notions].sort());
  });
  it('le Défi ne mélange que des thèmes de la page, du même chapitre', () => {
    for (let i = 0; i < 200; i++) {
      const q = theme('lutin')!.generateur.generate('defi');
      if (q.origine) expect(q.origine).toBe('lutin-boucles');
    }
  });
});
