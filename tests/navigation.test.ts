/** Adresses du site, anciennes et nouvelles ; dessins des chapitres. */
import { describe, expect, it } from 'vitest';
import { INFOS_AUTOMATISMES, INFOS_THEMES, pageDuTheme } from '../src/lib/catalogue';
import { ICONES } from '../src/lib/icones';
import { chemin, cleChapitre, cleDomaine, lieuTheme, lireAncienneAncre, lireChemin, tousLesLieux } from '../src/lib/navigation';
import { DOMAINES, ORDRE_NIVEAUX } from '../src/lib/types';

const CHAPITRES = DOMAINES.flatMap((d) => d.chapitres.map((chapitre) => ({ page: d.page, chapitre })));
const THEMES = [...INFOS_THEMES, ...INFOS_AUTOMATISMES];
const ou = (c: string, notion?: string) => {
  const l = lireChemin(c, notion);
  return l && chemin(l);
};

describe('adresses', () => {
  it('domaine, chapitre, thème, niveau', () => {
    expect(chemin({ page: 'informatique', chapitre: 'Boucles', theme: 'boucles' })).toBe('informatique/boucles/repeter-n-fois');
    expect(chemin({ page: 'geometrie', chapitre: 'Triangles et angles', theme: 'triangles', niveau: 'vert' })).toBe('geometrie/triangles-et-angles/angles-et-cotes-d-un-triangle/facile');
    expect(chemin({ page: 'index' })).toBe('nombres');
  });
  it('aller et retour : chaque adresse ramène à son écran', () => {
    for (const l of tousLesLieux()) {
      expect(lireChemin(chemin(l))).toEqual(l);
      // Avec la barre finale que certains serveurs ajoutent.
      expect(lireChemin(`${chemin(l)}/`)).toEqual(l);
    }
  });
  it('une seule adresse par écran, en minuscules, chiffres et tirets', () => {
    const chemins = tousLesLieux().map(chemin);
    expect(new Set(chemins).size).toBe(chemins.length);
    for (const c of chemins) expect(c).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*(\/[a-z0-9]+(-[a-z0-9]+)*)*$/);
  });
  it('un écran par domaine, chapitre, thème, palier et cours', () => {
    expect(tousLesLieux().length).toBe(4 + (CHAPITRES.length + 1) + THEMES.length * 6 + INFOS_THEMES.length + 5 + 1);
  });
  it('remonter d’un morceau mène à un écran', () => {
    for (const c of tousLesLieux().map(chemin)) {
      const parent = c.split('/').slice(0, -1).join('/');
      if (parent !== 'automatismes/serie-melangee') expect(lireChemin(parent), c).toBeDefined();
    }
  });
  it('la page d’un écran est celle qui a son générateur', () => {
    for (const t of THEMES) expect(lieuTheme(t).page).toBe(pageDuTheme(t.id));
  });
  it('racine et adresses inconnues', () => {
    expect(lireChemin('')).toEqual({ page: 'index' });
    expect(lireChemin('index.html')).toEqual({ page: 'index' });
    for (const c of ['zzz', 'nombres/zzz', 'nombres/operations/zzz', 'nombres/operations/priorites-operatoires/zzz', 'nombres/boucles', 'automatismes/zzz', 'automatismes/defi-du-jour/facile']) expect(lireChemin(c), c).toBeUndefined();
  });
  it('série ciblée sur une notion du thème', () => {
    const serie = 'nombres/operations/priorites-operatoires/facile';
    expect(ou(serie, 'priorites-produit')).toBe(`${serie}?notion=priorites-produit`);
    expect(ou(serie, 'zzz')).toBe(serie);
  });
});

describe('adresses d’avant', () => {
  const avant = (hash: string) => {
    const l = lireAncienneAncre(hash);
    return l && chemin(l);
  };
  it('tous les thèmes, à tous les paliers', () => {
    for (const t of THEMES) {
      expect(avant(`#${t.id}`)).toBe(chemin(lieuTheme(t)));
      for (const n of ORDRE_NIVEAUX) expect(avant(`#${t.id}/${n}`)).toBe(chemin(lieuTheme(t, n)));
      for (const n of t.notions) expect(avant(`#${t.id}/vert/${n}`)).toBe(chemin(lieuTheme(t, 'vert', n)));
    }
  });
  it('domaines, chapitres et automatismes', () => {
    for (const { page, chapitre } of CHAPITRES) expect(lireAncienneAncre(`#${cleDomaine(page)}/${cleChapitre(chapitre)}`)).toEqual({ page, chapitre });
    expect(avant('#geometrie')).toBe('geometrie');
    expect(avant('#automatismes')).toBe('automatismes');
    expect(avant('#automatismes/vert')).toBe('automatismes/serie-melangee/facile');
    expect(avant('#automatismes/jour')).toBe('automatismes/defi-du-jour');
  });
  it('inconnues : rien', () => {
    for (const h of ['', '#', '#mes-erreurs', '#%E0']) expect(lireAncienneAncre(h)).toBeUndefined();
  });
});

describe('dessins', () => {
  it('chaque chapitre a le sien', () => {
    for (const { chapitre } of CHAPITRES) expect(ICONES[cleChapitre(chapitre)], chapitre).toBeTruthy();
  });
});
