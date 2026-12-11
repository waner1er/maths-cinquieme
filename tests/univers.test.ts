import { describe, expect, it } from 'vitest';
import { CHARMES, NOMS_AVATARS } from '../src/lib/decors';
import { ICONES } from '../src/lib/icones';
import { NOMS_EMOTIONS } from '../src/lib/renard';
import { MOTS, UNIVERS } from '../src/lib/univers';
import { AVATARS } from '../src/univers/avatars';
import { HEROS } from '../src/univers/retro/avatar';
import * as retro from '../src/univers/retro/charmes';
import { PROFESSEUR } from '../src/univers/science/avatar';
import * as science from '../src/univers/science/charmes';

const FICHIERS = new Set(Object.keys(import.meta.glob('../public/univers/**/*')).concat(Object.keys(import.meta.glob('../public/polices/*'))).map((f) => f.replace('../public/', '')));
const STYLES = import.meta.glob('../src/univers/*/style.css', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const classe = (charme: string) => charme.replace('thé', 'the');

describe('les trois univers', () => {
  it('ont chacun leur compagnon, leurs mots et leur portrait', () => {
    for (const { id, portrait, grimace } of UNIVERS) {
      expect(AVATARS[id], id).toBeDefined();
      for (const [nom, mots] of Object.entries({ ...MOTS, ...NOMS_AVATARS })) expect(mots[id], `${id}, ${nom}`).toBeTruthy();
      expect(FICHIERS.has(`univers/${portrait}`), portrait).toBe(true);
      expect(FICHIERS.has(`univers/${grimace}`), grimace).toBe(true);
    }
  });

  it('ont une image pour chaque émotion du renard, dans leur planche', () => {
    for (const { planche } of [HEROS, PROFESSEUR]) {
      const [largeur, hauteur] = planche!.taille;
      expect(FICHIERS.has(planche!.fichier)).toBe(true);
      expect(largeur).toBe(planche!.colonnes * planche!.cote);
      for (const e of NOMS_EMOTIONS)
        for (let s = 0; s < 8; s += 0.05) {
          const { rang, haut } = planche!.image(e, s);
          expect(Number.isInteger(rang), `${e} à ${s} s`).toBe(true);
          expect(rang).toBeGreaterThanOrEqual(0);
          expect((Math.floor(rang / planche!.colonnes) + 1) * planche!.cote).toBeLessThanOrEqual(hauteur);
          expect(Number.isFinite(haut)).toBe(true);
        }
    }
  });

  it('remplacent chaque dessin kawaii par un dessin à eux', () => {
    for (const c of Object.keys(CHARMES).map(classe)) {
      expect(retro.CHARMES, c).toHaveProperty(c);
      expect({ ...science.OBJETS, ...science.CHARMES }, c).toHaveProperty(c);
    }
    for (const i of Object.keys(ICONES)) expect(retro.ICONES).toHaveProperty(i);
    for (const f of Object.values(science.OBJETS)) expect(FICHIERS.has(`univers/science/${f}.webp`), f).toBe(true);
  });

  it('ont un style à eux seuls, sans adresse absolue', () => {
    for (const u of ['retro', 'science']) {
      const style = STYLES[`../src/univers/${u}/style.css`].replace(/\/\*[\s\S]*?\*\//g, '');
      expect(style).not.toMatch(/url\(["']?\//);
      for (const [, f] of style.matchAll(/url\((?!["']?data:)["']?([^)"']+)/g)) expect(FICHIERS.has(new URL(f, 'http://x/univers/').pathname.slice(1)), f).toBe(true);
      // Hors du bloc de l'univers : seulement la police et les animations.
      expect(style.replace(/^@(font-face|keyframes[^{]*)\s*\{[\s\S]*?^\}|^@keyframes.*$/gm, '').match(/^[^\s}].*\{/gm)).toSatisfy((l: string[]) => l.every((x) => x.startsWith(`[data-univers='${u}']`)));
    }
  });
});
