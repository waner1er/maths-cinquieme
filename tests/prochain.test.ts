import { describe, expect, it } from 'vitest';
import { prochainExercice, JOURS_OUBLI } from '../src/lib/prochain';
import { appliquer, ajouterJours, type Suivi } from '../src/lib/revisions';
import { Stockage, type SerieJouee, type Support } from '../src/lib/stockage';
import { THEMES } from '../src/lib/themes';

const AUJ = '2026-12-10';
/** Midi local du jour donné (évite les surprises de fuseau). */
const a = (j: string) => {
  const [y, m, d] = j.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
};
const iso = (j: string) => a(j).toISOString();
const MAINTENANT = a(AUJ);
const ilYa = (n: number) => ajouterJours(AUJ, -n);

function serie(theme: string, jours: number, o: Partial<SerieJouee> = {}): SerieJouee {
  return { theme, niveau: 'vert', score: 7, total: 10, date: iso(ilYa(jours)), erreurs: [], ...o };
}

/** Une série complète récente (hier) sur chaque thème, deux fois : rien d'oublié ni de peu travaillé. */
function toutTravaille(saufAujourdhui = true): SerieJouee[] {
  const h: SerieJouee[] = [];
  for (const t of THEMES) h.push(serie(t.id, 3), serie(t.id, saufAujourdhui ? 1 : 0));
  return h;
}

describe('« Que faire maintenant ? » : 1. révision', () => {
  it('propose la révision dès qu’une notion connue est due', () => {
    const suivi: Suivi = {};
    appliquer(suivi, [{ notion: 'reduire', niveau: 'vert', juste: false }], ilYa(1));
    const p = prochainExercice([serie('reduire', 1)], suivi, MAINTENANT)!;
    expect(p.type).toBe('revision');
    expect(p.href).toBe('#mes-erreurs');
    expect(p.nombre).toBe(1);
    expect(p.raison).toMatch(/Une notion .* à revoir aujourd’hui/);
  });

  it('compte les notions dues, pas celles à venir ni les inconnues', () => {
    const suivi: Suivi = {};
    appliquer(suivi, [{ notion: 'reduire', niveau: 'vert', juste: false }, { notion: 'developper', niveau: 'vert', juste: false }, { notion: 'notion-disparue', niveau: 'vert', juste: false }], ilYa(2));
    appliquer(suivi, [{ notion: 'equation-addition', niveau: 'vert', juste: false }], AUJ); // due demain
    const p = prochainExercice([], suivi, MAINTENANT)!;
    expect(p.type).toBe('revision');
    expect(p.nombre).toBe(2);
    expect(p.raison).toMatch(/^2 notions/);
  });

  it('pas de révision si rien n’est dû aujourd’hui', () => {
    const suivi: Suivi = {};
    appliquer(suivi, [{ notion: 'reduire', niveau: 'vert', juste: false }], AUJ);
    expect(prochainExercice([serie('reduire', 0)], suivi, MAINTENANT)!.type).not.toBe('revision');
  });
});

describe('« Que faire maintenant ? » : 2. thème à reprendre', () => {
  it('profil vide : premier thème du programme, palier Découverte', () => {
    const p = prochainExercice([], {}, MAINTENANT)!;
    expect(p.type).toBe('nouveau');
    expect(p.theme).toBe(THEMES[0].id);
    expect(p.niveau).toBe('decouverte');
    expect(p.href).toBe(`#${THEMES[0].id}/decouverte`);
    expect(p.raison).toMatch(/^Pour commencer/);
  });

  it('thème oublié : le plus ancien d’abord, au dernier palier joué', () => {
    const h = [...toutTravaille(), serie('reduire', 20, { niveau: 'orange' }), serie('reduire', 9, { niveau: 'rouge' }), serie('carres', 12, { niveau: 'orange' })];
    // reduire et carres ont aussi une série récente dans toutTravaille : on les retire.
    const sans = h.filter((s) => !(['reduire', 'carres'].includes(s.theme) && s.date >= iso(ilYa(3))));
    const p = prochainExercice(sans, {}, MAINTENANT)!;
    expect(p.type).toBe('oublie');
    expect(p.theme).toBe('carres');
    expect(p.niveau).toBe('orange');
    expect(p.raison).toContain('depuis 12 jours');
  });

  it(`oublié dès ${JOURS_OUBLI} jours, pas avant`, () => {
    const base = toutTravaille().filter((s) => s.theme !== 'reduire');
    expect(prochainExercice([...base, serie('reduire', JOURS_OUBLI + 1), serie('reduire', JOURS_OUBLI)], {}, MAINTENANT)!.type).toBe('oublie');
    expect(prochainExercice([...base, serie('reduire', JOURS_OUBLI), serie('reduire', JOURS_OUBLI - 1)], {}, MAINTENANT)).toBeNull();
  });

  it('peu travaillé : une seule série complète, au palier de cette série', () => {
    const h = [...toutTravaille().filter((s) => s.theme !== 'equations'), serie('equations', 2, { niveau: 'decouverte' })];
    const p = prochainExercice(h, {}, MAINTENANT)!;
    expect(p.type).toBe('peu-travaille');
    expect(p.theme).toBe('equations');
    expect(p.niveau).toBe('decouverte');
    expect(p.raison).toContain('qu’une série');
  });

  it('les séries ciblées et de révision ne comptent pas comme thème travaillé', () => {
    const h = [
      ...toutTravaille().filter((s) => s.theme !== 'equations'),
      serie('equations', 2, { niveau: 'orange' }),
      serie('equations', 2, { niveau: 'rouge', cible: 'equation-produit', total: 5 }),
      serie('mes-erreurs', 2, { niveau: 'revision', revision: true, notions: ['equation-addition'] }),
    ];
    const p = prochainExercice(h, {}, MAINTENANT)!;
    expect(p.type).toBe('peu-travaille');
    expect(p.niveau).toBe('orange'); // dernier palier joué en série complète, pas celui de la série ciblée
  });

  it('… mais comptent comme activité récente', () => {
    const base = toutTravaille().filter((s) => s.theme !== 'reduire' && s.theme !== 'developper');
    const vieux = [serie('reduire', 15), serie('reduire', 14), serie('developper', 15), serie('developper', 14)];
    // sans activité récente : reduire et developper sont oubliés
    expect(prochainExercice([...base, ...vieux], {}, MAINTENANT)!.type).toBe('oublie');
    // série ciblée sur reduire et révision sur developper il y a 2 jours : plus oubliés
    const recents = [serie('reduire', 2, { cible: 'reduire', total: 5 }), serie('mes-erreurs', 2, { niveau: 'revision', revision: true, erreurs: [], notions: ['developper'] })];
    expect(prochainExercice([...base, ...vieux, ...recents], {}, MAINTENANT)).toBeNull();
  });

  it('ancienne révision sans `notions` : ses erreurs comptent comme activité', () => {
    const base = toutTravaille().filter((s) => s.theme !== 'reduire');
    const h = [...base, serie('reduire', 15), serie('reduire', 14), serie('mes-erreurs', 1, { niveau: 'revision', revision: true, erreurs: ['reduire'] })];
    expect(prochainExercice(h, {}, MAINTENANT)).toBeNull();
  });

  it('jamais joué : Facile si une série Facile ou plus dure est déjà réussie ailleurs', () => {
    expect(prochainExercice([serie('priorites', 3, { score: 6 }), serie('priorites', 1, { score: 7 })], {}, MAINTENANT)!.niveau).toBe('decouverte');
    const p = prochainExercice([serie('priorites', 3, { score: 9 }), serie('priorites', 1)], {}, MAINTENANT)!;
    expect(p.type).toBe('nouveau');
    expect(p.theme).toBe('arithmetique');
    expect(p.niveau).toBe('vert');
    expect(p.raison).toMatch(/^Tu n’as pas encore essayé « Multiples et diviseurs »/);
    // Découverte réussie à 10/10 ne suffit pas pour démarrer en Facile
    expect(prochainExercice([serie('priorites', 3, { niveau: 'decouverte', score: 10 }), serie('priorites', 1, { niveau: 'decouverte', score: 10 })], {}, MAINTENANT)!.niveau).toBe('decouverte');
  });

  it('un thème joué aujourd’hui n’est jamais proposé (fin de série)', () => {
    const p = prochainExercice([serie('priorites', 0)], {}, MAINTENANT)!;
    expect(p.theme).not.toBe('priorites');
    expect(p.type).toBe('nouveau');
  });

  it('ordre : oublié avant peu travaillé avant jamais joué', () => {
    const h = [serie('carres', 10), serie('carres', 9), serie('reduire', 2)];
    expect(prochainExercice(h, {}, MAINTENANT)!.theme).toBe('carres');
    expect(prochainExercice(h.slice(2), {}, MAINTENANT)!.theme).toBe('reduire');
  });
});

describe('« Que faire maintenant ? » : 3. erreurs fréquentes', () => {
  it('thème dont les notions reviennent le plus dans « Mes erreurs », au dernier palier joué', () => {
    const suivi: Suivi = {};
    appliquer(suivi, [{ notion: 'reduire', niveau: 'orange', juste: false }, { notion: 'developper', niveau: 'vert', juste: false }], AUJ);
    const h = [
      ...toutTravaille(),
      serie('reduire', 1, { niveau: 'orange', erreurs: ['reduire', 'reduire'] }),
      serie('mes-erreurs', 1, { niveau: 'revision', revision: true, erreurs: ['reduire'], notions: ['reduire'] }),
      serie('developper', 1, { erreurs: ['developper', 'developper'] }),
      serie('priorites', 1, { erreurs: ['priorites-produit', 'priorites-produit', 'priorites-produit', 'priorites-produit'] }), // pas dans la liste
      serie('reduire', 40, { erreurs: ['reduire', 'reduire', 'reduire'] }), // trop ancien
    ];
    const p = prochainExercice(h, suivi, MAINTENANT)!;
    expect(p.type).toBe('erreurs');
    expect(p.theme).toBe('reduire');
    expect(p.niveau).toBe('orange');
    expect(p.raison).toContain('3 erreurs ces 30 derniers jours');
  });

  it('pas de suggestion si les erreurs sont trop rares ou si tout a été joué aujourd’hui', () => {
    const suivi: Suivi = {};
    appliquer(suivi, [{ notion: 'reduire', niveau: 'vert', juste: false }], AUJ);
    expect(prochainExercice([...toutTravaille(), serie('reduire', 1, { erreurs: ['reduire'] })], suivi, MAINTENANT)).toBeNull();
    expect(prochainExercice([...toutTravaille(false), serie('reduire', 0, { erreurs: ['reduire', 'reduire'] })], suivi, MAINTENANT)).toBeNull();
  });
});

describe('« Que faire maintenant ? » : stockage', () => {
  function memoire(): Support & { donnees: Map<string, string> } {
    const donnees = new Map<string, string>();
    return {
      donnees,
      getItem: (k) => donnees.get(k) ?? null,
      setItem: (k, v) => void donnees.set(k, v),
      key: (i) => [...donnees.keys()][i] ?? null,
      get length() {
        return donnees.size;
      },
    };
  }

  it('le champ `notions` d’une révision est gardé et relu ; records inchangés', () => {
    const sup = memoire();
    const s = new Stockage(sup);
    s.enregistrerSerie({ theme: 'reduire', niveau: 'vert', score: 6, total: 10, erreurs: ['reduire'], date: iso(ilYa(2)) });
    const record = s.record('reduire', 'vert');
    s.enregistrerSerie({ theme: 'mes-erreurs', niveau: 'revision', score: 3, total: 3, erreurs: [], notions: ['reduire'], revision: true, date: iso(ilYa(1)) }, [{ notion: 'reduire', niveau: 'vert', juste: true }]);
    const relu = new Stockage(sup);
    expect(relu.profil.historique.at(-1)!.notions).toEqual(['reduire']);
    expect(relu.record('reduire', 'vert')).toBe(record);
    expect(relu.record('mes-erreurs', 'revision')).toBeNull();
    const p = prochainExercice(relu.profil.historique, relu.suivi, MAINTENANT)!;
    // Révision réussie (à revoir dans 3 jours) ; une seule série complète : peu travaillé.
    expect(p.type).toBe('peu-travaille');
    expect(p.theme).toBe('reduire');
  });
});
