/** Version d'essai (GitHub Pages) : la progression gardée dans le navigateur. */
import { describe, expect, it } from 'vitest';
import { RefusEssai, lireCarnet, progression, repondre, type Carnet } from '../src/lib/essai';
import { conseils } from '../src/lib/suivi';

const LE = 1_700_000_000_000;
const neuf = () => repondre(null, 'inscription', { pseudo: ' Léa ', avatar: 'maneki' }, LE).carnet!;
const reponse = (plus: object = {}) => ({ serie: { id: 's1', theme: 'relatifs', niveau: 'vert', mode: 'theme', taille: 10 }, rang: 0, notion: 'relatifs-addition', niveau: 'vert', points: 1, indices: 0, piege: null, duree: 4000, ...plus });
const jouer = (c: Carnet, ...envois: object[]) => envois.reduce<Carnet>((x, e) => repondre(x, 'reponses', reponse(e), LE).carnet!, c);

describe("version d'essai", () => {
  it('personne au départ, puis un jardin', () => {
    expect(repondre(null, 'moi', undefined, LE).donnees).toEqual({ eleve: null });
    expect(repondre(neuf(), 'moi', undefined, LE).donnees).toEqual({ eleve: { pseudo: 'Léa', avatar: 'maneki' } });
  });
  it('refuse un pseudo illisible, et tout sans jardin', () => {
    for (const pseudo of ['', 'x', '<b>tom</b>', undefined]) expect(() => repondre(null, 'inscription', { pseudo, avatar: 'maneki' }, LE)).toThrow(RefusEssai);
    for (const c of ['suivi', 'reponses', 'cours', 'compte/supprimer']) expect(() => repondre(null, c, {}, LE)).toThrow(RefusEssai);
  });
  it('garde les réponses, comptées une seule fois', () => {
    const c = jouer(neuf(), {}, {}, { rang: 1, points: 0.5 });
    const s = progression(c);
    expect(s.reponses).toHaveLength(2);
    expect(s.reponses[0]).not.toHaveProperty('rang');
    expect(s.series).toEqual([{ id: 's1', theme: 'relatifs', niveau: 'vert', mode: 'theme', taille: 10, le: LE, ressenti: null, faites: 2, points: 1.5 }]);
  });
  it('ressenti, cours lu, porte-bonheur', () => {
    let c = jouer(neuf(), {});
    c = repondre(c, 'ressentis', { serie: 's1', note: 3 }, LE).carnet!;
    c = repondre(c, 'cours', { theme: 'relatifs' }, LE + 5).carnet!;
    c = repondre(c, 'compte/avatar', { avatar: 'mochi' }, LE).carnet!;
    expect(progression(c).series[0].ressenti).toBe(3);
    expect(progression(c).cours).toEqual({ relatifs: LE + 5 });
    expect(c.eleve).toEqual({ pseudo: 'Léa', avatar: 'mochi' });
  });
  it('donne les mêmes conseils que la version locale', () => {
    const c = jouer(neuf(), { points: 0 }, { rang: 1, points: 0 }, { rang: 2, points: 0 });
    expect(conseils(progression(c), LE)[0]).toMatchObject({ type: 'revoir', notion: 'relatifs-addition', cours: true });
  });
  it('oublie les plus anciennes réponses, et leurs séries', () => {
    const c = neuf();
    c.series = [{ id: 'vieux', theme: 'relatifs', niveau: 'vert', mode: 'theme', taille: 10, le: 1, ressenti: null }];
    c.reponses = Array.from({ length: 2000 }, (_, i) => ({ serie: i ? 's1' : 'vieux', rang: i, notion: 'relatifs-addition', niveau: 'vert' as const, points: 1, piege: null, duree: 1, le: i }));
    const apres = jouer(c, { rang: 5000 });
    expect(apres.reponses).toHaveLength(2000);
    expect(apres.series.map((s) => s.id)).toEqual(['s1']);
  });
  it('se relit dans le navigateur ; un carnet abîmé ne bloque pas le site', () => {
    const c = jouer(neuf(), {});
    expect(lireCarnet(JSON.stringify(c))).toEqual(c);
    for (const x of [null, '', 'bof', '{}', '[]', 'null', '{"version":2}', '{"version":1,"eleve":null}']) expect(lireCarnet(x)).toBeNull();
  });
  it('effacer le jardin', () => {
    expect(repondre(neuf(), 'compte/supprimer', {}, LE).carnet).toBeNull();
  });
});
