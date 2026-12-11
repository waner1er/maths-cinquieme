/** Version locale : les comptes et l'API (serveur/), sur une base en mémoire. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ouvrirBdd } from '../serveur/bdd.mjs';
import { creerCompte } from '../serveur/comptes-eleves.mjs';
import { creerServeur } from '../serveur/serveur.mjs';
import { INFOS_AUTOMATISMES, INFOS_THEMES } from '../src/lib/catalogue';
import { AVATARS } from '../src/lib/decors';
import { PIEGES } from '../src/lib/pieges';
import { UNIVERS } from '../src/lib/univers';

const MDP = 'mot-de-passe-essai';
let base: string;
let bdd: any;
let serveur: any;

beforeEach(async () => {
  bdd = ouvrirBdd(':memory:');
  serveur = creerServeur('src', bdd);
  await new Promise<void>((ok) => serveur.listen(0, '127.0.0.1', ok));
  base = `http://127.0.0.1:${serveur.address().port}`;
});
afterEach(async () => {
  await new Promise((ok) => serveur.close(ok));
  bdd.close();
});

/** Un navigateur : il garde son cookie. */
function navigateur() {
  let cookie = '';
  const demander = async (chemin: string, corps?: unknown, entetes: Record<string, string> = {}) => {
    const r = await fetch(`${base}/api/${chemin}`, { method: corps === undefined ? 'GET' : 'POST', headers: { connection: 'close', ...(corps === undefined ? {} : { 'Content-Type': 'application/json' }), ...(cookie ? { cookie } : {}), ...entetes }, body: corps === undefined ? undefined : JSON.stringify(corps) });
    const pose = r.headers.get('set-cookie');
    if (pose) cookie = pose.split(';')[0];
    return { code: r.status, pose, corps: (await r.json()) as any };
  };
  return { demander, cookie: () => cookie };
}
/** Le compte, créé par un adulte, puis l'élève qui se connecte. */
const inscrire = async (pseudo: string) => {
  expect(await creerCompte(bdd, pseudo, MDP)).toEqual({ pseudo });
  const n = navigateur();
  expect((await n.demander('connexion', { pseudo, motDePasse: MDP })).code).toBe(200);
  return n;
};
const reponse = (plus: object = {}) => ({ serie: { id: 'abc123', theme: 'priorites', niveau: 'vert', mode: 'theme', taille: 10 }, rang: 0, notion: 'priorites-produit', niveau: 'vert', points: 1, indices: 0, piege: null, duree: 4000, ...plus });

describe('comptes', () => {
  it('un élève ne peut pas s’inscrire lui-même', async () => {
    for (const n of [navigateur(), await inscrire('Léa')]) expect((await n.demander('inscription', { pseudo: 'Tom', motDePasse: MDP, avatar: 'maneki' })).code).toBe(404);
    expect(bdd.prepare('SELECT pseudo FROM eleves').all().map((e: any) => e.pseudo)).toEqual(['Léa']);
  });
  it('connexion, déconnexion, reconnexion', async () => {
    const n = await inscrire('Léa');
    expect((await n.demander('moi')).corps.eleve).toEqual({ pseudo: 'Léa', avatar: 'maneki', univers: null });
    await n.demander('deconnexion', {});
    expect((await n.demander('moi')).corps.eleve).toBeNull();
    expect((await n.demander('connexion', { pseudo: ' LÉA ', motDePasse: MDP })).code).toBe(200);
    expect((await n.demander('moi')).corps.eleve.pseudo).toBe('Léa');
  });
  it('l’univers suit l’élève, et peut changer sans toucher à sa progression', async () => {
    for (const { id } of UNIVERS) {
      const n = await inscrire(`Tom ${id}`);
      await n.demander('reponses', reponse());
      const avant = (await n.demander('suivi')).corps;
      for (const autre of UNIVERS) expect((await n.demander('compte/univers', { univers: autre.id })).code).toBe(200);
      expect((await n.demander('suivi')).corps).toEqual(avant);
      await n.demander('compte/univers', { univers: id });
      await n.demander('deconnexion', {});
      // Depuis un autre navigateur : le même univers.
      const ailleurs = navigateur();
      expect((await ailleurs.demander('connexion', { pseudo: `Tom ${id}`, motDePasse: MDP })).corps.eleve.univers).toBe(id);
      expect((await ailleurs.demander('moi')).corps.eleve.univers).toBe(id);
    }
  });
  it('un univers inconnu est refusé, et il faut être connecté pour en changer', async () => {
    const n = await inscrire('Tom');
    expect((await n.demander('compte/univers', { univers: 'pirate' })).code).toBe(400);
    expect((await navigateur().demander('compte/univers', { univers: 'retro' })).code).toBe(401);
  });
  it('le cookie n’est lisible ni par les scripts ni par d’autres sites', async () => {
    await inscrire('Tom');
    const r = await navigateur().demander('connexion', { pseudo: 'Tom', motDePasse: MDP });
    expect(r.pose).toMatch(/HttpOnly/);
    expect(r.pose).toMatch(/SameSite=Strict/);
  });
  it('ni mot de passe ni jeton en clair dans la base', async () => {
    const n = await inscrire('Tom');
    const tout = JSON.stringify([bdd.prepare('SELECT * FROM eleves').all(), bdd.prepare('SELECT * FROM sessions').all()]);
    expect(tout).not.toContain(MDP);
    expect(tout).not.toContain(n.cookie().split('=')[1]);
  });
  it('un jeton volé ne marche plus après la déconnexion', async () => {
    const n = await inscrire('Tom');
    const jeton = n.cookie();
    await n.demander('deconnexion', {});
    expect((await navigateur().demander('suivi', undefined, { cookie: jeton })).code).toBe(401);
  });
  it('une session finit par expirer', async () => {
    const n = await inscrire('Tom');
    bdd.exec('UPDATE sessions SET expire_le = 1');
    expect((await n.demander('suivi')).code).toBe(401);
  });
  it('pseudo déjà pris, pseudo ou mot de passe refusés', async () => {
    await inscrire('Léa');
    const essai = async (pseudo: unknown, motDePasse: unknown) => (await creerCompte(bdd, pseudo as string, motDePasse as string)).erreur;
    expect(await essai('léa', MDP)).toMatch(/déjà pris/);
    for (const pseudo of ['x', '<b>tom</b>', '', undefined]) expect(await essai(pseudo, MDP)).toMatch(/pseudo de 2 à 20/);
    expect(await essai('Tom', 'court')).toMatch(/8 caractères/);
    expect(await essai('Tom', 12345678)).toMatch(/8 caractères/);
    expect(await essai('Tom', 'tom-tom-tom')).toMatch(/ne doit pas contenir/);
    expect(bdd.prepare('SELECT COUNT(*) AS n FROM eleves').get().n).toBe(1);
    const n = navigateur();
    await n.demander('connexion', { pseudo: 'Léa', motDePasse: MDP });
    expect((await n.demander('compte/avatar', { avatar: '../x' })).code).toBe(400);
  });
  it('même message pour un pseudo inconnu et un mauvais mot de passe', async () => {
    await inscrire('Léa');
    const a = await navigateur().demander('connexion', { pseudo: 'Léa', motDePasse: 'mauvais' });
    const b = await navigateur().demander('connexion', { pseudo: 'Inconnu', motDePasse: 'mauvais' });
    expect([a.code, a.corps]).toEqual([b.code, b.corps]);
    expect(a.code).toBe(401);
  });
  it('cinq essais ratés : une pause, même avec le bon mot de passe', async () => {
    await inscrire('Léa');
    for (let i = 0; i < 5; i++) await navigateur().demander('connexion', { pseudo: 'Léa', motDePasse: 'mauvais' });
    expect((await navigateur().demander('connexion', { pseudo: 'Léa', motDePasse: MDP })).code).toBe(429);
  });
  it('changer de mot de passe déconnecte les autres appareils', async () => {
    const a = await inscrire('Léa');
    const b = navigateur();
    await b.demander('connexion', { pseudo: 'Léa', motDePasse: MDP });
    expect((await a.demander('compte/mot-de-passe', { ancien: 'faux', nouveau: 'nouveau-mot-long' })).code).toBe(403);
    expect((await a.demander('compte/mot-de-passe', { ancien: MDP, nouveau: 'nouveau-mot-long' })).code).toBe(200);
    expect((await a.demander('suivi')).code).toBe(200);
    expect((await b.demander('suivi')).code).toBe(401);
    expect((await b.demander('connexion', { pseudo: 'Léa', motDePasse: MDP })).code).toBe(401);
  });
  it('supprimer son compte efface tout', async () => {
    const n = await inscrire('Léa');
    await n.demander('reponses', reponse());
    await n.demander('cours', { theme: 'priorites' });
    expect((await n.demander('compte/supprimer', { motDePasse: 'faux' })).code).toBe(403);
    expect((await n.demander('compte/supprimer', { motDePasse: MDP })).code).toBe(200);
    for (const t of ['eleves', 'sessions', 'series', 'reponses', 'cours_lus']) expect(bdd.prepare(`SELECT COUNT(*) AS n FROM ${t}`).get().n, t).toBe(0);
  });
});

describe('progression', () => {
  it('enregistre une réponse, une seule fois', async () => {
    const n = await inscrire('Léa');
    await n.demander('reponses', reponse());
    await n.demander('reponses', reponse());
    await n.demander('reponses', reponse({ rang: 1, points: 0.5, piege: 'addition-avant-produit' }));
    await n.demander('ressentis', { serie: 'abc123', note: 3 });
    await n.demander('cours', { theme: 'priorites' });
    const s = (await n.demander('suivi')).corps;
    expect(s.reponses).toHaveLength(2);
    expect(s.series).toHaveLength(1);
    expect(s.series[0]).toMatchObject({ theme: 'priorites', faites: 2, points: 1.5, ressenti: 3 });
    expect(s.cours.priorites).toBeGreaterThan(0);
  });
  it('chacun ne voit que la sienne', async () => {
    const a = await inscrire('Léa');
    const b = await inscrire('Tom');
    await a.demander('reponses', reponse());
    await b.demander('ressentis', { serie: 'abc123', note: 1 });
    expect((await b.demander('suivi')).corps.reponses).toEqual([]);
    expect((await a.demander('suivi')).corps.series[0].ressenti).toBeNull();
  });
  it('refuse les données absurdes', async () => {
    const n = await inscrire('Léa');
    for (const faux of [{ points: 2 }, { rang: -1 }, { rang: 1.5 }, { notion: "x'; DROP" }, { niveau: 'expert' }, { duree: 'long' }, { serie: null }, { serie: { id: 'a', theme: 't', niveau: 'vert', mode: 'triche', taille: 10 } }]) expect((await n.demander('reponses', reponse(faux))).code, JSON.stringify(faux)).toBe(400);
    expect((await n.demander('ressentis', { serie: 'abc123', note: 4 })).code).toBe(400);
    expect((await n.demander('suivi')).corps.series).toEqual([]);
  });
  it('accepte tous les identifiants du catalogue', () => {
    const ids = [...INFOS_THEMES, ...INFOS_AUTOMATISMES].flatMap((t) => [t.id, ...t.notions]).concat(Object.keys(PIEGES));
    for (const id of ids) expect(id).toMatch(/^[a-z0-9-]{1,60}$/);
    for (const a of AVATARS) expect(a).toMatch(/^[a-z]{1,20}$/);
  });
  it('sans être connecté : rien', async () => {
    const n = navigateur();
    for (const c of ['suivi', 'export']) expect((await n.demander(c)).code).toBe(401);
    for (const c of ['reponses', 'ressentis', 'cours', 'compte/mot-de-passe', 'compte/supprimer']) expect((await n.demander(c, {})).code).toBe(401);
  });
});

describe('serveur', () => {
  it('refuse une écriture venue d’un autre site', async () => {
    const n = await inscrire('Léa');
    expect((await n.demander('cours', { theme: 'priorites' }, { origin: 'http://ailleurs.test' })).code).toBe(403);
    expect((await n.demander('cours', { theme: 'priorites' }, { 'Content-Type': 'text/plain' })).code).toBe(415);
    expect((await n.demander('cours', { theme: 'x'.repeat(70_000) })).code).toBe(413);
  });
  it('adresse inconnue : 404, y compris celles des objets JavaScript', async () => {
    const n = await inscrire('Léa');
    for (const c of ['rien', 'constructor', '__proto__']) expect((await n.demander(c)).code).toBe(404);
  });
  it('sert le dossier, jamais ce qui est en dehors', async () => {
    const statut = async (chemin: string) => (await fetch(base + chemin, { redirect: 'manual', headers: { connection: 'close' } })).status;
    expect(await statut('/lib')).toBe(301);
    expect(await statut('/lib/local.ts')).toBe(200);
    expect(await statut('/%2e%2e%2fpackage.json')).toBe(404);
    expect(await statut('/..%2fpackage.json')).toBe(404);
    expect(await statut('/%')).toBe(400);
  });
});
