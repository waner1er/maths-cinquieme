/** Les cours : chaque thème a sa leçon, chaque notion sa partie, et rien de plus. */
import { describe, expect, it } from 'vitest';
import '../src/lib/domaines/tous';
import { INFOS_AUTOMATISMES, INFOS_THEMES } from '../src/lib/catalogue';
import { fiche } from '../src/lib/cours/base';
import { exempleFiche } from '../src/lib/cours';
import { lecon } from '../src/lib/lecons/base';

describe('cours', () => {
  it.each(INFOS_THEMES.map((t) => [t.id, t] as const))('%s : une partie par notion', (id, t) => {
    const l = lecon(id);
    expect(l).toBeDefined();
    expect(l!.intro.length).toBeGreaterThan(40);
    expect(Object.keys(l!.parties)).toEqual(t.notions);
    for (const n of t.notions) {
      const p = l!.parties[n];
      expect(p.texte.length, n).toBeGreaterThan(40);
      expect(p.methode.length, n).toBeGreaterThanOrEqual(2);
      expect(p.piege.length, n).toBeGreaterThan(15);
      // Le cours reprend la règle et un exemple de la fiche.
      const f = fiche(n)!;
      expect(exempleFiche(f).correction.length, n).toBeGreaterThan(0);
    }
  });
  it('les automatismes n’ont pas de cours', () => {
    for (const t of INFOS_AUTOMATISMES) expect(lecon(t.id)).toBeUndefined();
  });
  it('les textes sont écrits proprement', () => {
    const textes = INFOS_THEMES.flatMap((t) => {
      const l = lecon(t.id)!;
      return [l.intro, ...(l.mots ?? []).flat(), ...Object.values(l.parties).flatMap((p) => [p.texte, ...p.methode, p.piege])];
    });
    for (const x of textes) {
      expect(x).not.toMatch(/undefined|NaN|  |<[a-z\/]|—/);
      expect(x).not.toMatch(/\w'\w/); // apostrophe droite
      expect(x).toBe(x.trim());
    }
  });
});
