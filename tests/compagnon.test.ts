/** Le renard qui accompagne l'élève : ses réactions, dans l'ordre et à l'heure. */
import { describe, expect, it } from 'vitest';
import { AVANT_BAILLE, Compagnon, DUREE_BAILLE, DUREE_BULLE, PAUSE_ENCOURAGEMENT, REACTIONS, evenementFin, type Evenement } from '../src/lib/compagnon';
import { EMOTIONS, dessinerRenard } from '../src/lib/renard';

const EVENEMENTS = Object.keys(REACTIONS) as Evenement[];
/** Compagnon déjà arrivé, au repos. */
const auRepos = () => new Compagnon(0, () => 0);
/** Émotions successives après un évènement, relevées à chaque changement. */
function suite(e: Evenement, c = auRepos(), depart = 1000): string[] {
  c.reagir(e, depart);
  const vues: string[] = [];
  for (let h = depart; h < depart + 60_000; h += 100) {
    const { emotion } = c.humeur(h);
    if (vues.at(-1) !== emotion) vues.push(emotion);
  }
  return vues;
}

describe('réactions du renard', () => {
  it.each<[Evenement, string[]]>([
    ['arrivee', ['salut', 'neutre']],
    ['question', ['reflechit', 'neutre']],
    ['defi', ['determine', 'reflechit', 'neutre']],
    ['chrono', ['stresse', 'neutre']],
    ['juste', ['content', 'neutre']],
    ['justeIndice', ['content', 'neutre']],
    ['presque', ['encourage', 'neutre']],
    ['illisible', ['encourage', 'neutre']],
    ['faux', ['oups', 'explique', 'neutre']],
    ['fauxEnCourse', ['oups', 'reflechit', 'neutre']],
    ['indice', ['idee', 'neutre']],
    ['fiche', ['lecture']],
    ['victoire', ['victoire', 'neutre']],
    ['champion', ['champion', 'neutre']],
    ['courage', ['encourage', 'neutre']],
    ['repos', ['neutre']],
  ])('%s', (evenement, attendu) => {
    expect(suite(evenement)).toEqual(attendu);
  });

  it('jamais de colère, de bouderie ni de tristesse', () => {
    for (const e of EVENEMENTS) for (const [emotion] of REACTIONS[e].etapes) expect(['colere', 'boude', 'triste']).not.toContain(emotion);
  });

  it('au repos il reste vivant : deux instants différents, deux dessins différents', () => {
    const c = auRepos();
    const image = (h: number) => {
      const { emotion, debut } = c.humeur(h);
      return dessinerRenard(emotion, (h - debut) / 1000 / EMOTIONS[emotion].duree);
    };
    expect(c.humeur(5000).emotion).toBe('neutre');
    expect(image(5000)).not.toBe(image(5400));
  });

  it('une réaction remplace la précédente', () => {
    const c = auRepos();
    c.reagir('faux', 1000);
    c.reagir('question', 1500);
    expect(c.humeur(1500).emotion).toBe('reflechit');
    expect(c.humeur(1500).debut).toBe(1500);
  });

  it('le salut n’est coupé ni par l’affichage d’une vue ni par une question, mais bien par une réponse', () => {
    expect(suite('question', (() => { const c = auRepos(); c.reagir('arrivee', 900); return c; })())).toEqual(['salut', 'reflechit', 'neutre']);
    const c = auRepos();
    c.reagir('arrivee', 1000);
    c.reagir('repos', 1001);
    expect(c.humeur(1500)).toMatchObject({ emotion: 'salut', bulle: REACTIONS.arrivee.bulles![0] });
    c.reagir('juste', 2000);
    expect(c.humeur(2000).emotion).toBe('content');
  });

  it('fiche méthode : il lit jusqu’à la fermeture, sans jamais s’endormir', () => {
    const c = auRepos();
    c.reagir('fiche', 1000);
    expect(c.humeur(3_600_000).emotion).toBe('lecture');
    c.reagir('ficheFermee', 3_600_000);
    expect(c.humeur(3_600_001).emotion).toBe('neutre');
    // Fenêtre fermée par un changement de vue : la réaction en cours continue.
    c.reagir('question', 3_700_000);
    c.reagir('ficheFermee', 3_700_010);
    expect(c.humeur(3_700_020).emotion).toBe('reflechit');
  });
});

describe('inactivité', () => {
  it('il bâille, puis s’endort, et se réveille au premier geste', () => {
    const c = auRepos();
    expect(c.humeur(AVANT_BAILLE - 1).emotion).toBe('neutre');
    expect(c.humeur(AVANT_BAILLE).emotion).toBe('baille');
    expect(c.humeur(AVANT_BAILLE + DUREE_BAILLE).emotion).toBe('dort');
    const tard = AVANT_BAILLE * 5;
    expect(c.humeur(tard).emotion).toBe('dort');
    expect(c.activite(tard)).toBe(true);
    expect(c.humeur(tard).emotion).toBe('salut');
    expect(c.activite(tard + 10)).toBe(false);
  });

  it('un geste remet le compteur à zéro et interrompt le bâillement', () => {
    const c = auRepos();
    c.activite(60_000);
    expect(c.humeur(AVANT_BAILLE + 1).emotion).toBe('neutre');
    expect(c.humeur(60_000 + AVANT_BAILLE).emotion).toBe('baille');
    expect(c.activite(61_000 + AVANT_BAILLE)).toBe(true);
    expect(c.humeur(61_000 + AVANT_BAILLE)).toMatchObject({ emotion: 'neutre', debut: 61_000 + AVANT_BAILLE });
  });
});

describe('fin de série', () => {
  it.each<[number, number, Evenement]>([
    [10, 10, 'champion'],
    [9.5, 10, 'victoire'],
    [5, 10, 'victoire'],
    [4.5, 10, 'courage'],
    [0, 10, 'courage'],
    [5, 5, 'victoire'],
  ])('%d sur %d : %s', (score, taille, attendu) => expect(evenementFin(score, taille)).toBe(attendu));
});

describe('bulle', () => {
  it('s’affiche, puis s’efface ; aucune si l’on ne demande pas de parler', () => {
    const c = auRepos();
    c.reagir('juste', 1000);
    expect(REACTIONS.juste.bulles).toContain(c.humeur(1000).bulle);
    expect(c.humeur(1000 + DUREE_BULLE).bulle).toBe('');
    c.reagir('question', 20_000, false);
    expect(c.humeur(20_000).bulle).toBe('');
  });

  it('jamais deux fois la même phrase de suite', () => {
    const c = new Compagnon(0);
    let avant = '';
    for (let i = 1; i < 300; i++) {
      c.reagir('juste', i);
      const { bulle } = c.humeur(i);
      expect(bulle).not.toBe(avant);
      avant = bulle;
    }
  });

  it('phrases courtes (elles tiennent dans l’en-tête d’un téléphone), apostrophes typographiques', () => {
    for (const e of EVENEMENTS) {
      for (const b of REACTIONS[e].bulles ?? []) {
        expect(b.length, b).toBeLessThanOrEqual(34);
        expect(b).not.toMatch(/'/);
      }
    }
  });
});

describe('image fixe (prefers-reduced-motion)', () => {
  it('prochain : le délai jusqu’au prochain changement visible, jamais trop tard', () => {
    const c = auRepos();
    for (const e of EVENEMENTS) {
      let h = 1000;
      c.reagir(e, h);
      for (let i = 0; i < 12; i++) {
        const delai = c.prochain(h);
        if (delai === Infinity) break;
        expect(delai).toBeGreaterThan(0);
        // Entre-temps, rien ne change.
        for (const f of [0, 0.5, 0.999]) {
          const a = c.humeur(h);
          const b = c.humeur(h + delai * f);
          expect([b.emotion, b.bulle]).toEqual([a.emotion, a.bulle]);
        }
        h += delai;
      }
    }
  });
});

describe('le renard parle', () => {
  it('un texte donné (indice, point du cours) reste jusqu’à la réaction suivante', () => {
    const c = auRepos();
    c.reagir('faux', 1000, true, 'À retenir : la règle.');
    expect(c.humeur(1000).bulle).toBe('À retenir : la règle.');
    expect(c.humeur(90_000).bulle).toBe('À retenir : la règle.');
    c.reagir('question', 91_000, false);
    expect(c.humeur(91_000).bulle).toBe('');
  });
  it('encourage après un moment de silence, pas avant', () => {
    const c = auRepos();
    expect(c.encourager(PAUSE_ENCOURAGEMENT - 1)).toBe(false);
    expect(c.encourager(PAUSE_ENCOURAGEMENT)).toBe(true);
    expect(REACTIONS.encouragement.bulles).toContain(c.humeur(PAUSE_ENCOURAGEMENT).bulle);
    expect(c.encourager(PAUSE_ENCOURAGEMENT + 1000)).toBe(false);
  });
  it('n’encourage pas par-dessus un point du cours', () => {
    const c = auRepos();
    c.reagir('faux', 1000, true, 'À retenir : la règle.');
    expect(c.encourager(100_000)).toBe(false);
  });
  it('encourager ne l’empêche pas de s’endormir', () => {
    const c = auRepos();
    c.encourager(PAUSE_ENCOURAGEMENT);
    expect(c.humeur(AVANT_BAILLE + DUREE_BAILLE).emotion).toBe('dort');
    expect(c.encourager(AVANT_BAILLE + DUREE_BAILLE + PAUSE_ENCOURAGEMENT)).toBe(false);
  });
});
