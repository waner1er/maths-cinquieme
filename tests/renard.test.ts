import { describe, expect, it } from 'vitest';
import { EMOTIONS, NOMS_EMOTIONS, dessinerRenard } from '../src/lib/renard';

describe('renard', () => {
  it.each(NOMS_EMOTIONS)('%s : chaque image se dessine sans nombre invalide', (nom) => {
    const { images, duree } = EMOTIONS[nom];
    expect(images % 8).toBe(0);
    expect(duree).toBeGreaterThan(0);
    for (let i = 0; i < images; i++) {
      const svg = dessinerRenard(nom, i / images);
      expect(svg).not.toMatch(/NaN|undefined|Infinity|null/);
      expect(svg.match(/<g[ >]/g)?.length).toBe(svg.match(/<\/g>/g)?.length);
    }
  });

  it.each(NOMS_EMOTIONS)('%s : le renard bouge, même au repos', (nom) => {
    const { images } = EMOTIONS[nom];
    const vues = new Set(Array.from({ length: images }, (_, i) => dessinerRenard(nom, i / images)));
    expect(vues.size).toBeGreaterThan(images / 2);
  });

  it('la boucle se referme : t = 1 redonne t = 0', () => {
    for (const nom of NOMS_EMOTIONS) expect(dessinerRenard(nom, 1)).toBe(dessinerRenard(nom, 0));
  });
});
