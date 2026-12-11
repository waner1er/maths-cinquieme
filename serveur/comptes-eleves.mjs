// Les comptes : mots de passe, connexions. Aucune adresse mail, aucun nom : un pseudo suffit.
import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const deriver = promisify(scrypt);
const COUT = { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 2 ** 20 };

/** Durée d'une connexion. */
export const DUREE_SESSION = 30 * 86_400_000;

export async function hacher(motDePasse) {
  const sel = randomBytes(16);
  const cle = await deriver(motDePasse.normalize('NFKC'), sel, 32, COUT);
  return `scrypt$${COUT.N}$${COUT.r}$${COUT.p}$${sel.toString('base64url')}$${cle.toString('base64url')}`;
}

export async function verifier(motDePasse, empreinte) {
  const [, N, r, p, sel, cle] = empreinte.split('$');
  const attendue = Buffer.from(cle, 'base64url');
  const donnee = await deriver(motDePasse.normalize('NFKC'), Buffer.from(sel, 'base64url'), attendue.length, { N: +N, r: +r, p: +p, maxmem: COUT.maxmem });
  return timingSafeEqual(attendue, donnee);
}
// Pseudo inconnu : on vérifie quand même un mot de passe, pour que la réponse prenne le même temps.
let leurre;
export const verifierPourRien = async (motDePasse) => verifier(motDePasse, (leurre ??= await hacher(randomBytes(16).toString('hex'))));

export const cleDuPseudo = (pseudo) => pseudo.normalize('NFKC').trim().toLocaleLowerCase('fr');

/** Message d'erreur si le pseudo ou le mot de passe ne convient pas, sinon null. */
export function erreurPseudo(pseudo) {
  if (typeof pseudo !== 'string' || !/^[\p{L}\p{N}][\p{L}\p{N} _-]{1,19}$/u.test(pseudo.normalize('NFKC').trim())) return 'Choisis un pseudo de 2 à 20 lettres ou chiffres.';
  return null;
}
export function erreurMotDePasse(mdp, pseudo = '') {
  if (typeof mdp !== 'string' || mdp.length < 8) return 'Choisis un mot de passe d’au moins 8 caractères.';
  if (mdp.length > 200) return 'Ce mot de passe est trop long.';
  if (pseudo && cleDuPseudo(mdp).includes(cleDuPseudo(pseudo))) return 'Le mot de passe ne doit pas contenir ton pseudo.';
  return null;
}

/**
 * Crée le compte d'un élève : { pseudo } ou { erreur }. Réservé à un adulte, aucune adresse de
 * l'API n'y mène (décision 13). L'univers reste à NULL : le compte prend celui de la première page.
 */
export async function creerCompte(bdd, pseudo, motDePasse) {
  const erreur = erreurPseudo(pseudo) ?? erreurMotDePasse(motDePasse, pseudo);
  if (erreur) return { erreur };
  const propre = pseudo.normalize('NFKC').trim();
  const { changes } = bdd.prepare('INSERT INTO eleves (pseudo, cle, empreinte, avatar, cree_le) VALUES (?, ?, ?, ?, ?) ON CONFLICT (cle) DO NOTHING').run(propre, cleDuPseudo(propre), await hacher(motDePasse), 'maneki', Date.now());
  return changes ? { pseudo: propre } : { erreur: 'Ce pseudo est déjà pris. Choisis-en un autre.' };
}

const empreinteJeton = (jeton) => createHash('sha256').update(jeton).digest('base64url');

/** Ouvre une session et renvoie le jeton à mettre dans le cookie. */
export function ouvrirSession(bdd, eleve, maintenant = Date.now()) {
  bdd.prepare('DELETE FROM sessions WHERE expire_le < ?').run(maintenant);
  const jeton = randomBytes(32).toString('base64url');
  bdd.prepare('INSERT INTO sessions (jeton, eleve, expire_le) VALUES (?, ?, ?)').run(empreinteJeton(jeton), eleve, maintenant + DUREE_SESSION);
  return jeton;
}
export function eleveDeSession(bdd, jeton, maintenant = Date.now()) {
  if (!jeton) return undefined;
  return bdd.prepare('SELECT e.id, e.pseudo, e.avatar, e.univers, e.empreinte FROM sessions s JOIN eleves e ON e.id = s.eleve WHERE s.jeton = ? AND s.expire_le > ?').get(empreinteJeton(jeton), maintenant);
}
export const fermerSession = (bdd, jeton) => jeton && bdd.prepare('DELETE FROM sessions WHERE jeton = ?').run(empreinteJeton(jeton));
export const fermerSessions = (bdd, eleve) => bdd.prepare('DELETE FROM sessions WHERE eleve = ?').run(eleve);
