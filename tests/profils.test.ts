import { describe, expect, it } from 'vitest';
import { CLE, HISTORIQUE_MAX, Stockage, donneesVides, valider, type Donnees, type SerieJouee, type Support } from '../src/lib/stockage';
import {
  PRENOM_MAX,
  PROFILS_MAX,
  aDesDonnees,
  changerProfil,
  choixAOuverture,
  creerProfil,
  listeProfils,
  nettoyerPrenom,
  nomAffiche,
  premiereCreation,
  renommerProfil,
  resumeProfil,
  sansPrenom,
  supprimerProfil,
  verifierPrenom,
} from '../src/lib/profils';
import { prochainExercice } from '../src/lib/prochain';
import { etatsNotions, progressionParChapitre } from '../src/lib/tableau-de-bord';

/** Faux localStorage en mémoire (partageable entre deux « onglets »). */
function memoire(initial: Record<string, string> = {}): Support & { donnees: Map<string, string> } {
  const donnees = new Map(Object.entries(initial));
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

const ok = <T>(r: { ok: true; valeur: T } | { ok: false; erreur: string }): T => {
  if (!r.ok) throw new Error(r.erreur);
  return r.valeur;
};

const serie = (theme: string, niveau: string, score: number, erreurs: string[] = []) => ({ theme, niveau, score, total: 10, erreurs });

describe('prénoms', () => {
  it('nettoie les espaces et les caractères invisibles', () => {
    expect(nettoyerPrenom('  Léa   Marie ')).toBe('Léa Marie');
    expect(nettoyerPrenom('To​m\u0000')).toBe('Tom');
    expect(nettoyerPrenom('Léa')).toBe('Léa'); // forme décomposée → composée
  });

  it('refuse vide, trop long, caractères spéciaux, « défaut »', () => {
    const d = donneesVides();
    expect(verifierPrenom(d, '   ').ok).toBe(false);
    expect(verifierPrenom(d, 'a'.repeat(PRENOM_MAX)).ok).toBe(true);
    expect(verifierPrenom(d, 'a'.repeat(PRENOM_MAX + 1)).ok).toBe(false);
    for (const mauvais of ['<b>Léa</b>', '<script>alert(1)</script>', 'Léa & Tom', '"Tom"', 'Tom/2', '-Tom', 'Léa 🎉', 'Défaut']) {
      expect(verifierPrenom(d, mauvais).ok, mauvais).toBe(false);
    }
    for (const bon of ['Léa', 'Jean-Baptiste', 'Anne-Lou 2', 'N’Golo', "D'Artagnan", 'Zoé', 'Ünal', 'Ali.B']) {
      expect(verifierPrenom(d, bon).ok, bon).toBe(true);
    }
  });

  it('refuse les doublons, majuscules confondues, sauf pour le profil renommé', () => {
    const d = donneesVides();
    ok(renommerProfil(d, 'defaut', 'Léa'));
    const tom = ok(creerProfil(d, 'Tom'));
    expect(verifierPrenom(d, 'léa').ok).toBe(false);
    expect(verifierPrenom(d, ' LÉA ').ok).toBe(false);
    expect(creerProfil(d, 'TOM').ok).toBe(false);
    expect(renommerProfil(d, tom, 'tom').ok).toBe(true); // même profil : simple changement de casse
    expect(d.profils[tom].nom).toBe('tom');
    expect(renommerProfil(d, tom, 'Léa').ok).toBe(false);
  });
});

describe('opérations sur les profils (module pur)', () => {
  it('création : profil vide, actif, identifiants p1, p2…', () => {
    const d = donneesVides();
    ok(renommerProfil(d, 'defaut', 'Léa'));
    const a = ok(creerProfil(d, 'Tom'));
    const b = ok(creerProfil(d, 'Zoé'));
    expect([a, b]).toEqual(['p1', 'p2']);
    expect(d.profilActif).toBe('p2');
    expect(d.profils.p2).toEqual({ nom: 'Zoé', records: {}, historique: [], revisions: {} });
    expect(listeProfils(d).map((x) => x.profil.nom)).toEqual(['Léa', 'Tom', 'Zoé']);
    expect(valider(JSON.parse(JSON.stringify(d)))).not.toBeNull();
  });

  it(`au plus ${PROFILS_MAX} profils`, () => {
    const d = donneesVides();
    for (let i = 1; i < PROFILS_MAX; i++) ok(creerProfil(d, `Enfant ${i}`));
    expect(Object.keys(d.profils)).toHaveLength(PROFILS_MAX);
    expect(creerProfil(d, 'Un de trop').ok).toBe(false);
  });

  it('renommage : les résultats ne bougent pas', () => {
    const d = donneesVides();
    d.profils.defaut.historique.push({ ...serie('reduire', 'vert', 7), date: '2026-11-30T10:00:00Z' });
    d.profils.defaut.records = { reduire: { vert: 7 } };
    ok(renommerProfil(d, 'defaut', 'Léa'));
    expect(d.profils.defaut.nom).toBe('Léa');
    expect(d.profils.defaut.historique).toHaveLength(1);
    expect(d.profils.defaut.records.reduire.vert).toBe(7);
    expect(renommerProfil(d, 'inconnu', 'Tom').ok).toBe(false);
  });

  it('suppression : jamais le dernier, le premier restant devient actif', () => {
    const d = donneesVides();
    ok(renommerProfil(d, 'defaut', 'Léa'));
    const tom = ok(creerProfil(d, 'Tom'));
    expect(d.profilActif).toBe(tom);
    expect(ok(supprimerProfil(d, tom))).toBe('defaut');
    expect(Object.keys(d.profils)).toEqual(['defaut']);
    expect(supprimerProfil(d, 'defaut').ok).toBe(false);
    expect(supprimerProfil(d, tom).ok).toBe(false);
    // Supprimer un profil inactif ne change pas le profil actif.
    const zoe = ok(creerProfil(d, 'Zoé'));
    ok(changerProfil(d, 'defaut'));
    ok(supprimerProfil(d, zoe));
    expect(d.profilActif).toBe('defaut');
    // On peut supprimer « defaut » s'il reste un autre profil.
    const paul = ok(creerProfil(d, 'Paul'));
    ok(supprimerProfil(d, 'defaut'));
    expect(d.profilActif).toBe(paul);
  });

  it('changement : seulement vers un profil existant (pas de propriété d’objet)', () => {
    const d = donneesVides();
    const tom = ok(creerProfil(d, 'Tom'));
    ok(changerProfil(d, 'defaut'));
    expect(d.profilActif).toBe('defaut');
    expect(changerProfil(d, 'toString').ok).toBe(false);
    expect(changerProfil(d, '__proto__').ok).toBe(false);
    ok(changerProfil(d, tom));
    expect(d.profilActif).toBe(tom);
  });

  it('première création et choix à l’ouverture', () => {
    const d = donneesVides();
    expect(sansPrenom(d.profils.defaut)).toBe(true);
    expect(nomAffiche(d.profils.defaut)).toBe('Sans prénom');
    expect(premiereCreation(d)).toBe(true);
    expect(choixAOuverture(d)).toBe(true);
    ok(renommerProfil(d, 'defaut', 'Léa'));
    expect(premiereCreation(d)).toBe(false);
    expect(choixAOuverture(d)).toBe(false); // un seul profil nommé : on entre directement
    ok(creerProfil(d, 'Tom'));
    expect(choixAOuverture(d)).toBe(true);
  });

  it('résumé et présence de données', () => {
    const d = donneesVides();
    const p = d.profils.defaut;
    expect(aDesDonnees(p)).toBe(false);
    expect(resumeProfil(p)).toEqual({ series: 0, dernierJour: null });
    p.historique.push({ ...serie('reduire', 'vert', 7), date: '2026-11-28T10:00:00' }, { ...serie('carres', 'vert', 5), date: '2026-12-01T10:00:00' }, { ...serie('carres', 'vert', 5), date: 'illisible' });
    expect(aDesDonnees(p)).toBe(true);
    expect(resumeProfil(p)).toEqual({ series: 2, dernierJour: '2026-12-01' });
    // Records seuls (anciennes données migrées) : il y a des données.
    expect(aDesDonnees({ nom: 'x', records: { carres: { vert: 3 } }, historique: [] })).toBe(true);
  });
});

describe('profils dans le stockage', () => {
  it('chaque profil a ses records, son historique, sa liste « Mes erreurs », sa suggestion et son tableau de bord', () => {
    const m = memoire();
    const s = new Stockage(m);
    ok(s.renommerProfil('defaut', 'Léa'));
    s.enregistrerSerie({ ...serie('priorites', 'vert', 6, ['priorites-puissance']), date: '2026-12-01T10:00:00' });
    expect(s.record('priorites', 'vert')).toBe(6);
    expect(Object.keys(s.suivi)).toEqual(['priorites-puissance']);

    const tom = ok(s.creerProfil('Tom'));
    expect(s.idActif).toBe(tom);
    expect(s.record('priorites', 'vert')).toBeNull();
    expect(s.profil.historique).toEqual([]);
    expect(s.suivi).toEqual({});
    expect(s.aRevoir(new Date('2026-12-05T12:00:00'))).toEqual([]);
    expect(s.enregistrerSerie({ ...serie('priorites', 'vert', 3), date: '2026-12-02T10:00:00' })).toBe(true); // son propre record
    expect(s.record('priorites', 'vert')).toBe(3);

    const maintenant = new Date('2026-12-05T12:00:00');
    const suggTom = prochainExercice(s.profil.historique, s.suivi, maintenant);
    const notionsTom = etatsNotions(s.profil.historique, s.suivi, maintenant);
    ok(s.changerProfil('defaut'));
    expect(s.record('priorites', 'vert')).toBe(6);
    expect(s.profil.historique).toHaveLength(1);
    const suggLea = prochainExercice(s.profil.historique, s.suivi, maintenant);
    expect(suggLea?.type).toBe('revision'); // Léa a une notion à revoir, Tom non
    expect(suggTom?.type).not.toBe('revision');
    const etatLea = etatsNotions(s.profil.historique, s.suivi, maintenant).find((n) => n.notion === 'priorites-puissance')!.etat;
    expect(etatLea).toBe('a-revoir');
    expect(notionsTom.find((n) => n.notion === 'priorites-puissance')!.etat).not.toBe('a-revoir');
    const progLea = progressionParChapitre(s.profil.historique, s.profil.records).flatMap((c) => c.themes).find((t) => t.theme.id === 'priorites')!;
    expect(progLea.paliers.find((p) => p.niveau === 'vert')!.meilleur).toBe(6);

    // Relu depuis le support : rien n'est mélangé.
    const relu = new Stockage(m);
    expect(relu.idActif).toBe('defaut');
    expect(relu.profil.nom).toBe('Léa');
    expect(relu.tout.profils[tom].historique).toHaveLength(1);
    expect(relu.tout.profils[tom].records).toEqual({ priorites: { vert: 3 } });
    expect(relu.tout.profils.defaut.revisions).toHaveProperty('priorites-puissance');
    expect(relu.tout.profils[tom].revisions).toEqual({});
  });

  it('supprimer un profil efface ses données et garde celles des autres', () => {
    const m = memoire();
    const s = new Stockage(m);
    ok(s.renommerProfil('defaut', 'Léa'));
    s.enregistrerSerie(serie('reduire', 'vert', 8));
    const tom = ok(s.creerProfil('Tom'));
    s.enregistrerSerie(serie('reduire', 'vert', 4, ['reduire-coefficients']));
    expect(ok(s.supprimerProfil(tom))).toBe('defaut');
    expect(s.profil.nom).toBe('Léa');
    expect(s.record('reduire', 'vert')).toBe(8);
    const relu = new Stockage(m);
    expect(Object.keys(relu.tout.profils)).toEqual(['defaut']);
    expect(relu.supprimerProfil('defaut').ok).toBe(false);
  });

  it('les erreurs de prénom ne modifient rien', () => {
    const m = memoire();
    const s = new Stockage(m);
    const avant = m.donnees.get(CLE);
    expect(s.creerProfil('<img src=x onerror=alert(1)>').ok).toBe(false);
    expect(s.renommerProfil('defaut', '').ok).toBe(false);
    expect(m.donnees.get(CLE)).toBe(avant);
  });

  it('données v2 existantes à un seul profil : relues sans perte, puis nommées', () => {
    // Données d'avant les profils : profil « defaut », anciennes séries sans pieges, aides ni notions.
    const ancien = {
      version: 2,
      profilActif: 'defaut',
      profils: {
        defaut: {
          nom: 'défaut',
          records: { carres: { vert: 9, orange: 6 }, reduire: { rouge: 7 } },
          historique: [
            { theme: 'carres', niveau: 'vert', score: 9, total: 10, date: '2026-11-20T09:00:00.000Z', erreurs: ['carres-calcul'] },
            { theme: 'reduire', niveau: 'rouge', score: 7, total: 10, date: '2026-11-21T09:00:00.000Z', erreurs: [], aides: ['reduire-coefficients'] },
            { theme: 'mes-erreurs', niveau: 'revision', score: 3, total: 3, date: '2026-11-22T09:00:00.000Z', erreurs: [], revision: true },
          ],
        },
      },
    };
    const brut = JSON.stringify(ancien);
    const m = memoire({ [CLE]: brut });
    const s = new Stockage(m);
    expect(s.profil.historique).toEqual(ancien.profils.defaut.historique);
    expect(s.profil.records).toEqual(ancien.profils.defaut.records);
    expect(s.suivi).toHaveProperty('carres-calcul'); // liste reconstruite depuis l'historique
    expect(premiereCreation(s.tout)).toBe(true);
    expect(choixAOuverture(s.tout)).toBe(true);

    // « Ce sont ceux de Léa » : renommage, données gardées telles quelles.
    ok(s.renommerProfil('defaut', 'Léa'));
    const relu = JSON.parse(m.donnees.get(CLE)!) as Donnees;
    expect(relu.profils.defaut.nom).toBe('Léa');
    expect(relu.profils.defaut.historique).toEqual(ancien.profils.defaut.historique);
    expect(relu.profils.defaut.records).toEqual(ancien.profils.defaut.records);
    expect(relu.version).toBe(2);

    // « Ce ne sont pas les miens » : le profil existant garde ses données, le nouveau part de zéro.
    const tom = ok(s.creerProfil('Tom'));
    expect(s.profil.historique).toEqual([]);
    expect(new Stockage(m).tout.profils.defaut.historique).toHaveLength(3);
    expect(new Stockage(m).idActif).toBe(tom);
  });

  it('un profil abîmé est écarté sans faire perdre les autres', () => {
    const d = donneesVides();
    d.profils.defaut.nom = 'Léa';
    d.profils.defaut.records = { carres: { vert: 8 } };
    (d.profils as Record<string, unknown>).p1 = { nom: 'Tom', records: null, historique: 'cassé' };
    d.profilActif = 'p1';
    const s = new Stockage(memoire({ [CLE]: JSON.stringify(d) }));
    expect(Object.keys(s.tout.profils)).toEqual(['defaut']);
    expect(s.idActif).toBe('defaut');
    expect(s.record('carres', 'vert')).toBe(8);
    expect(valider({ version: 2, profilActif: 'x', profils: {} })).toBeNull();
    expect(valider({ version: 2, profilActif: 'x', profils: [] })).toBeNull();
  });

  it('deux onglets sur deux profils ne s’écrasent pas', () => {
    const m = memoire();
    const a = new Stockage(m);
    ok(a.renommerProfil('defaut', 'Léa'));
    const b = new Stockage(m);
    const tom = ok(b.creerProfil('Tom'));
    // L'onglet A (Léa) enregistre une série après la création de Tom dans l'onglet B.
    a.enregistrerSerie(serie('carres', 'vert', 9));
    b.enregistrerSerie(serie('reduire', 'vert', 5));
    const relu = new Stockage(m);
    expect(Object.keys(relu.tout.profils)).toEqual(['defaut', tom]);
    expect(relu.tout.profils.defaut.records).toEqual({ carres: { vert: 9 } });
    expect(relu.tout.profils[tom].records).toEqual({ reduire: { vert: 5 } });
    expect(a.idActif).toBe('defaut');
  });

  it('profil supprimé dans un autre onglet : la série n’atterrit pas chez un autre', () => {
    const m = memoire();
    const a = new Stockage(m);
    ok(a.renommerProfil('defaut', 'Léa'));
    const tom = ok(a.creerProfil('Tom'));
    const b = new Stockage(m);
    ok(b.supprimerProfil(tom));
    a.enregistrerSerie(serie('carres', 'vert', 9)); // A était sur Tom
    const relu = new Stockage(m);
    expect(Object.keys(relu.tout.profils)).toEqual(['defaut']);
    expect(relu.tout.profils.defaut.historique).toEqual([]);
  });

  it('l’historique reste limité par profil', () => {
    const s = new Stockage(memoire());
    ok(s.creerProfil('Tom'));
    for (let i = 0; i < HISTORIQUE_MAX + 5; i++) s.enregistrerSerie(serie('carres', 'vert', i % 11));
    expect(s.profil.historique).toHaveLength(HISTORIQUE_MAX);
    ok(s.changerProfil('defaut'));
    expect(s.profil.historique).toHaveLength(0);
  });

  it('anciennes séries sans pieges, aides ni notions : comptées dans le bon profil', () => {
    const d = donneesVides();
    d.profils.defaut.nom = 'Léa';
    const vieille: SerieJouee = { theme: 'reduire', niveau: 'vert', score: 9, total: 10, date: '2026-11-30T10:00:00', erreurs: [] };
    d.profils.defaut.historique.push(vieille);
    d.profils.p1 = { nom: 'Tom', records: {}, historique: [] };
    const s = new Stockage(memoire({ [CLE]: JSON.stringify(d) }));
    const maintenant = new Date('2026-12-02T12:00:00');
    const lea = progressionParChapitre(s.profil.historique, s.profil.records).flatMap((c) => c.themes).find((t) => t.theme.id === 'reduire')!;
    expect(lea.series).toBe(1);
    ok(s.changerProfil('p1'));
    expect(s.suivi).toEqual({}); // liste reconstruite (vide) pour un profil sans `revisions`
    const tom = progressionParChapitre(s.profil.historique, s.profil.records).flatMap((c) => c.themes).find((t) => t.theme.id === 'reduire')!;
    expect(tom.series).toBe(0);
    expect(prochainExercice(s.profil.historique, s.suivi, maintenant)?.raison).toMatch(/Pour commencer/);
  });
});
