/**
 * La progression de l'élève : qui est là, enregistrement des réponses, lecture. Version
 * locale : sur le serveur (serveur/api.mjs) ; version d'essai : dans le navigateur
 * (lib/essai.ts). Le reste du site n'a pas à savoir laquelle.
 */
import { CHARMES, charme, type Charme } from '../lib/decors';
import { RefusEssai, lireCarnet, repondre } from '../lib/essai';
import { LOCAL } from '../lib/local';
import type { Niveau } from '../lib/types';
import type { Mode, Ressenti, Suivi } from '../lib/suivi';
import type { Univers } from '../lib/univers';
import { choisirUnivers, suivreUnivers, univers } from './univers';

export interface Eleve {
  pseudo: string;
  avatar: string;
  /** Version locale : l'univers du compte (null : pas encore choisi). */
  univers?: Univers | null;
}

/** Racine du site, lue une fois : elle est relative à la première adresse. */
const RACINE = new URL(document.documentElement.dataset.racine!, location.href).pathname;
export const adresse = (chemin: string) => RACINE + chemin;

/** Erreur renvoyée par le serveur, avec un message à montrer tel quel. */
export class ErreurApi extends Error {}

/** Où la version d'essai range la progression, dans le navigateur. */
const CARNET = 'maths5e.carnet';
function apiEssai(chemin: string, corps: unknown): unknown {
  let texte: string | null;
  try {
    texte = localStorage.getItem(CARNET);
  } catch {
    throw new ErreurApi('Ton navigateur refuse de garder ta progression. Essaie hors de la navigation privée.');
  }
  try {
    const { donnees, carnet } = repondre(lireCarnet(texte), chemin, corps, Date.now());
    const apres = carnet && JSON.stringify(carnet);
    if (apres === null) localStorage.removeItem(CARNET);
    else if (corps !== undefined) localStorage.setItem(CARNET, apres);
    return donnees;
  } catch (e) {
    throw new ErreurApi(e instanceof RefusEssai ? e.message : 'Ton navigateur n’a plus de place pour garder ta progression.');
  }
}

/** Demande la progression, ou l'enregistre (avec un corps). */
export async function api<T = unknown>(chemin: string, corps?: unknown): Promise<T> {
  if (!LOCAL) return apiEssai(chemin, corps) as T;
  let reponse: Response;
  try {
    reponse = await fetch(adresse(`api/${chemin}`), corps === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corps), keepalive: true });
  } catch {
    throw new ErreurApi('Le serveur ne répond pas. Vérifie qu’il est bien lancé, puis réessaie.');
  }
  const donnees = await reponse.json().catch(() => ({}));
  if (!reponse.ok) throw new ErreurApi(donnees.erreur ?? 'Une erreur est survenue. Réessaie.');
  return donnees as T;
}

let demande: Promise<Eleve | null> | null = null;
/** L'élève connecté (null : personne). Demandé une seule fois par page. */
export const eleveConnecte = (): Promise<Eleve | null> =>
  (demande ??= api<{ eleve: Eleve | null }>('moi')
    .then((r) => {
      accorderUnivers(r.eleve);
      return r.eleve;
    })
    .catch(() => null));

/** Version locale : l'univers est celui du compte. Un compte qui n'en a pas prend celui de la page. */
export function accorderUnivers(e: Eleve | null) {
  if (!LOCAL || !e) return;
  if (e.univers) choisirUnivers(e.univers);
  else void garderUnivers(e);
}
async function garderUnivers(e: Eleve | null) {
  if (!LOCAL || !e || e.univers === univers()) return;
  e.univers = univers();
  await api('compte/univers', { univers: e.univers }).catch(() => {});
}
// L'élève change d'univers : le compte le retient. Sa progression est la même dans tous.
if (LOCAL) suivreUnivers(async () => garderUnivers(await eleveConnecte()));

export async function chargerSuivi(): Promise<Suivi | null> {
  if (!(await eleveConnecte())) return null;
  return api<Suivi>('suivi').catch(() => null);
}

export const avatarEleve = (e: Eleve, classe = '') => charme((e.avatar in CHARMES ? e.avatar : 'etoile') as Charme, classe);

/** Le bouton du bandeau : « Se connecter » (ou « Mon jardin »), puis l'élève et son avatar. */
export async function afficherCompte() {
  const bouton = document.querySelector<HTMLAnchorElement>('.entete .compte');
  const e = await eleveConnecte();
  if (!bouton || !e) return;
  bouton.href = adresse('progres');
  bouton.classList.add('connecte');
  const nom = document.createElement('span');
  nom.textContent = e.pseudo;
  bouton.innerHTML = avatarEleve(e);
  bouton.append(nom);
  bouton.setAttribute('aria-label', `${e.pseudo} : ma progression`);
}

/** Identifiant de série, au hasard (crypto.randomUUID n'existe pas hors de localhost en http). */
const identifiant = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (o) => o.toString(16).padStart(2, '0')).join('');

export interface InfosSerie {
  theme: string | null;
  niveau: Niveau | null;
  mode: Mode;
  taille: number;
}

/** Journal d'une série : chaque réponse est enregistrée dès qu'elle est donnée, si un élève est connecté. */
export class Journal {
  private readonly id = identifiant();
  private rang = 0;
  private file: Promise<unknown> = Promise.resolve();
  /** Réponses qui n'ont pas pu être enregistrées. */
  perdues = 0;

  constructor(private readonly infos: InfosSerie) {}

  reponse(r: { notion: string; niveau: Niveau; points: number; indices: number; piege: string | null; duree: number }) {
    const corps = { serie: { id: this.id, ...this.infos }, rang: this.rang++, ...r, duree: Math.round(Math.min(r.duree, 15 * 60_000)) };
    this.file = this.file.then(() => this.envoyer('reponses', corps));
  }
  ressenti(note: Ressenti) {
    this.file = this.file.then(() => this.envoyer('ressentis', { serie: this.id, note }));
    return this.file;
  }
  /** Attend que tout soit envoyé. */
  fini(): Promise<unknown> {
    return this.file;
  }
  private async envoyer(chemin: string, corps: unknown) {
    if (!(await eleveConnecte())) return;
    for (let essai = 0; ; essai++) {
      try {
        return await api(chemin, corps);
      } catch {
        if (essai >= 2) return void this.perdues++;
        await new Promise((r) => setTimeout(r, 400 * (essai + 1)));
      }
    }
  }
}

export async function coursLu(theme: string) {
  if (await eleveConnecte()) await api('cours', { theme }).catch(() => {});
}
