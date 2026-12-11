// L'API de la version locale : /api/… Sert aussi bien `npm run dev` (astro.config.mjs) que
// `npm run local` (serveur/index.mjs). Réponses en JSON ; une erreur a un message à montrer
// tel quel à l'élève : { erreur: '…' }.
import { ouvrirBdd } from './bdd.mjs';
import { DUREE_SESSION, cleDuPseudo, eleveDeSession, erreurMotDePasse, erreurPseudo, fermerSession, fermerSessions, hacher, ouvrirSession, verifier, verifierPourRien } from './comptes-eleves.mjs';

const COOKIE = 'maths5e';
const NIVEAUX = ['decouverte', 'vert', 'orange', 'rouge', 'defi'];
const MODES = ['theme', 'ciblee', 'melange', 'jour'];
/** Les univers du site (src/lib/univers.ts). */
const UNIVERS = ['kawaii', 'retro', 'science'];
/** Réponses renvoyées pour la progression : largement assez pour juger. */
const MAX_REPONSES = 3000;
/** Cinq mots de passe faux de suite : une minute de pause. */
const ESSAIS = 5;
const PAUSE = 60_000;

class Refus extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}
const invalide = () => new Refus(400, 'Demande incomplète.');

// ---------- Vérification de ce qu'on reçoit ----------
const identifiant = (x) => {
  if (typeof x !== 'string' || !/^[a-z0-9-]{1,60}$/.test(x)) throw invalide();
  return x;
};
const parmi = (x, liste) => {
  if (!liste.includes(x)) throw invalide();
  return x;
};
const entier = (x, min, max) => {
  if (!Number.isInteger(x) || x < min || x > max) throw invalide();
  return x;
};
const ouNull = (x, f) => (x === null || x === undefined ? null : f(x));

async function lireCorps(req) {
  if (!/^application\/json\b/.test(req.headers['content-type'] ?? '')) throw new Refus(415, 'Demande refusée.');
  let taille = 0;
  const morceaux = [];
  for await (const m of req) {
    taille += m.length;
    if (taille > 64 * 1024) throw new Refus(413, 'Demande trop longue.');
    morceaux.push(m);
  }
  let corps;
  try {
    corps = JSON.parse(Buffer.concat(morceaux).toString('utf8'));
  } catch {
    throw invalide();
  }
  if (typeof corps !== 'object' || corps === null || Array.isArray(corps)) throw invalide();
  return corps;
}

/** Une écriture ne vient que du site lui-même, jamais d'une autre page ouverte dans le navigateur. */
function memeSite(req) {
  const site = req.headers['sec-fetch-site'];
  if (site && site !== 'same-origin') return false;
  const origine = req.headers.origin;
  if (!origine) return true;
  try {
    return new URL(origine).host === req.headers.host;
  } catch {
    return false;
  }
}

function lireCookie(req) {
  for (const morceau of (req.headers.cookie ?? '').split(';')) {
    const [nom, valeur] = morceau.trim().split('=');
    if (nom === COOKIE) return valeur;
  }
  return undefined;
}
const cookie = (jeton) => `${COOKIE}=${jeton}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${jeton ? DUREE_SESSION / 1000 : 0}`;

/** Crée l'API : une fonction (req, res, suite) à brancher sur un serveur. `bdd` : pour les tests. */
export function creerApi(bdd = ouvrirBdd()) {
  const echecs = new Map();
  const bloque = (cle) => {
    const e = echecs.get(cle);
    if (e && e.n >= ESSAIS && Date.now() < e.fin) throw new Refus(429, 'Trop d’essais. Attends une minute, puis réessaie.');
  };
  const rate = (cle) => {
    if (echecs.size > 1000) echecs.clear();
    const e = echecs.get(cle);
    const n = e && Date.now() < e.fin ? e.n + 1 : 1;
    echecs.set(cle, { n, fin: Date.now() + PAUSE });
  };
  /** Vérifie le mot de passe d'un élève connecté, avant un changement important. */
  async function confirmer(eleve, motDePasse) {
    const cle = cleDuPseudo(eleve.pseudo);
    bloque(cle);
    if (typeof motDePasse !== 'string' || motDePasse.length > 200 || !(await verifier(motDePasse, eleve.empreinte))) {
      rate(cle);
      throw new Refus(403, 'Ce n’est pas ton mot de passe actuel.');
    }
    echecs.delete(cle);
  }
  const avatar = (x) => {
    if (typeof x !== 'string' || !/^[\p{L}]{1,20}$/u.test(x)) throw invalide();
    return x;
  };
  const progression = (eleve) => ({
    reponses: bdd.prepare('SELECT serie, notion, niveau, points, piege, duree, le FROM reponses WHERE eleve = ? ORDER BY le DESC LIMIT ?').all(eleve.id, MAX_REPONSES),
    series: bdd
      .prepare(
        `SELECT s.id, s.theme, s.niveau, s.mode, s.taille, s.le, s.ressenti, COUNT(r.rang) AS faites, COALESCE(SUM(r.points), 0) AS points
         FROM series s LEFT JOIN reponses r ON r.eleve = s.eleve AND r.serie = s.id
         WHERE s.eleve = ? GROUP BY s.id ORDER BY s.le DESC`,
      )
      .all(eleve.id),
    cours: Object.fromEntries(bdd.prepare('SELECT theme, le FROM cours_lus WHERE eleve = ?').all(eleve.id).map((c) => [c.theme, c.le])),
  });

  // ---------- Sans être connecté ----------
  const libres = {
    'GET moi': ({ eleve }) => ({ eleve: eleve ? { pseudo: eleve.pseudo, avatar: eleve.avatar, univers: eleve.univers } : null }),

    async 'POST inscription'({ corps, poserCookie }) {
      const erreur = erreurPseudo(corps.pseudo) ?? erreurMotDePasse(corps.motDePasse, corps.pseudo);
      if (erreur) throw new Refus(400, erreur);
      const pseudo = corps.pseudo.normalize('NFKC').trim();
      const choix = avatar(corps.avatar);
      const univers = ouNull(corps.univers, (u) => parmi(u, UNIVERS));
      const cle = cleDuPseudo(pseudo);
      const empreinte = await hacher(corps.motDePasse);
      const { changes, lastInsertRowid } = bdd.prepare('INSERT INTO eleves (pseudo, cle, empreinte, avatar, univers, cree_le) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT (cle) DO NOTHING').run(pseudo, cle, empreinte, choix, univers, Date.now());
      if (!changes) throw new Refus(409, 'Ce pseudo est déjà pris. Choisis-en un autre.');
      poserCookie(ouvrirSession(bdd, Number(lastInsertRowid)));
      return { eleve: { pseudo, avatar: choix, univers } };
    },

    async 'POST connexion'({ corps, poserCookie }) {
      if (typeof corps.pseudo !== 'string' || typeof corps.motDePasse !== 'string' || corps.motDePasse.length > 200) throw invalide();
      const cle = cleDuPseudo(corps.pseudo).slice(0, 60);
      bloque(cle);
      const e = bdd.prepare('SELECT id, pseudo, avatar, univers, empreinte FROM eleves WHERE cle = ?').get(cle);
      const juste = e ? await verifier(corps.motDePasse, e.empreinte) : (await verifierPourRien(corps.motDePasse), false);
      if (!juste) {
        rate(cle);
        throw new Refus(401, 'Le pseudo ou le mot de passe ne correspond pas.');
      }
      echecs.delete(cle);
      poserCookie(ouvrirSession(bdd, e.id));
      return { eleve: { pseudo: e.pseudo, avatar: e.avatar, univers: e.univers } };
    },

    'POST deconnexion'({ jeton, poserCookie }) {
      fermerSession(bdd, jeton);
      poserCookie('');
      return {};
    },
  };

  // ---------- Élève connecté ----------
  const reserves = {
    'GET suivi': ({ eleve }) => progression(eleve),
    'GET export': ({ eleve, res }) => {
      res.setHeader('Content-Disposition', 'attachment; filename="maths5e-progression.json"');
      return { pseudo: eleve.pseudo, exporte_le: new Date().toISOString(), ...progression(eleve) };
    },

    'POST reponses'({ eleve, corps }) {
      const s = corps.serie ?? {};
      const maintenant = Date.now();
      const id = identifiant(s.id);
      const serie = [eleve.id, id, ouNull(s.theme, identifiant), ouNull(s.niveau, (n) => parmi(n, NIVEAUX)), parmi(s.mode, MODES), entier(s.taille, 1, 50), maintenant];
      const reponse = [eleve.id, id, entier(corps.rang, 0, 49), identifiant(corps.notion), parmi(corps.niveau, NIVEAUX), parmi(corps.points, [0, 0.5, 1]), entier(corps.indices, 0, 9), ouNull(corps.piege, identifiant), entier(corps.duree, 0, 3_600_000), maintenant];
      // Renvoyée deux fois (réseau capricieux), une réponse n'est comptée qu'une fois.
      bdd.prepare('INSERT INTO series (eleve, id, theme, niveau, mode, taille, le) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING').run(...serie);
      bdd.prepare('INSERT INTO reponses (eleve, serie, rang, notion, niveau, points, indices, piege, duree, le) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING').run(...reponse);
      return {};
    },
    'POST ressentis'({ eleve, corps }) {
      bdd.prepare('UPDATE series SET ressenti = ? WHERE eleve = ? AND id = ?').run(parmi(corps.note, [1, 2, 3]), eleve.id, identifiant(corps.serie));
      return {};
    },
    'POST cours'({ eleve, corps }) {
      bdd.prepare('INSERT INTO cours_lus (eleve, theme, le) VALUES (?, ?, ?) ON CONFLICT (eleve, theme) DO UPDATE SET le = excluded.le').run(eleve.id, identifiant(corps.theme), Date.now());
      return {};
    },

    'POST compte/avatar'({ eleve, corps }) {
      bdd.prepare('UPDATE eleves SET avatar = ? WHERE id = ?').run(avatar(corps.avatar), eleve.id);
      return {};
    },
    'POST compte/univers'({ eleve, corps }) {
      bdd.prepare('UPDATE eleves SET univers = ? WHERE id = ?').run(parmi(corps.univers, UNIVERS), eleve.id);
      return {};
    },
    async 'POST compte/mot-de-passe'({ eleve, corps, poserCookie }) {
      const erreur = erreurMotDePasse(corps.nouveau, eleve.pseudo);
      if (erreur) throw new Refus(400, erreur);
      await confirmer(eleve, corps.ancien);
      bdd.prepare('UPDATE eleves SET empreinte = ? WHERE id = ?').run(await hacher(corps.nouveau), eleve.id);
      // Les autres appareils sont déconnectés.
      fermerSessions(bdd, eleve.id);
      poserCookie(ouvrirSession(bdd, eleve.id));
      return {};
    },
    async 'POST compte/supprimer'({ eleve, corps, poserCookie }) {
      await confirmer(eleve, corps.motDePasse);
      bdd.prepare('DELETE FROM eleves WHERE id = ?').run(eleve.id);
      poserCookie('');
      return {};
    },
  };

  return async function api(req, res, suite) {
    const [pathname] = (req.url ?? '/').split('?');
    if (!pathname.startsWith('/api/')) return suite();
    const repondre = (code, corps) => {
      res.statusCode = code;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.end(JSON.stringify(corps));
    };
    try {
      const nom = `${req.method} ${pathname.slice('/api/'.length)}`;
      const libre = Object.hasOwn(libres, nom);
      if (!libre && !Object.hasOwn(reserves, nom)) throw new Refus(404, 'Cette adresse n’existe pas.');
      if (req.method === 'POST' && !memeSite(req)) throw new Refus(403, 'Demande refusée.');
      const jeton = lireCookie(req);
      const eleve = eleveDeSession(bdd, jeton);
      if (!libre && !eleve) throw new Refus(401, 'Connecte-toi d’abord.');
      const corps = req.method === 'POST' ? await lireCorps(req) : {};
      const poserCookie = (j) => res.setHeader('Set-Cookie', cookie(j));
      repondre(200, await (libre ? libres : reserves)[nom]({ eleve, jeton, corps, res, poserCookie }));
    } catch (e) {
      if (!(e instanceof Refus)) console.error(e);
      repondre(e instanceof Refus ? e.code : 500, { erreur: e instanceof Refus ? e.message : 'Une erreur est survenue. Réessaie.' });
    }
  };
}
