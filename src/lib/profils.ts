/**
 * Profils (un par prénom) sur un même appareil, sans mot de passe.
 *
 * Les données sont déjà prévues pour plusieurs profils (stockage v2 :
 * `profils` et `profilActif`) : ce module ajoute les opérations, sans nouveau
 * champ ni nouvelle version.
 *
 *  - Le profil « defaut » des données existantes reste le premier profil. Tant
 *    qu'il s'appelle « défaut », il n'a pas de prénom : à la première création,
 *    l'application propose de lui en donner un (ses données sont gardées).
 *  - Prénoms : 20 caractères au plus ; lettres, chiffres, espaces, tirets,
 *    apostrophes et points ; deux profils ne peuvent pas avoir le même prénom
 *    (majuscules et minuscules confondues). « défaut » est réservé.
 *  - Au plus PROFILS_MAX profils ; on ne supprime jamais le dernier.
 *
 * Module pur : les fonctions reçoivent les données et les modifient en place,
 * sans accès au stockage. Elles renvoient une erreur lisible plutôt que de lever.
 */
import type { Donnees, Profil } from './stockage';
import { jour } from './revisions';

/** Adresse de l'écran « Qui s'entraîne ? » (ne correspond à aucun thème). */
export const ADRESSE_PROFILS = 'profils';
/** Identifiant du profil des données d'avant les profils. */
export const ID_DEFAUT = 'defaut';
/** Nom du profil « defaut » tant qu'il n'a pas reçu de prénom. */
export const NOM_DEFAUT = 'défaut';
/** Longueur maximale d'un prénom (en caractères). */
export const PRENOM_MAX = 20;
/** Nombre maximal de profils sur un appareil. */
export const PROFILS_MAX = 8;

const AUTORISES = /^[\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N} '’.-]*$/u;

export type Resultat<T = string> = { ok: true; valeur: T } | { ok: false; erreur: string };

const echec = (erreur: string): { ok: false; erreur: string } => ({ ok: false, erreur });

/** Prénom tel qu'il sera enregistré : espaces en trop retirés, caractères invisibles supprimés. */
export function nettoyerPrenom(brut: string): string {
  return String(brut ?? '')
    .normalize('NFC')
    .replace(/[\p{Cc}\p{Cf}]/gu, '')
    .replace(/\s+/gu, ' ')
    .trim();
}

/** Clé de comparaison : deux prénoms qui ne diffèrent que par les majuscules sont les mêmes. */
export const clePrenom = (p: string) => nettoyerPrenom(p).toLocaleLowerCase('fr');

/** Le profil n'a pas encore de prénom (profil « defaut » des données d'avant les profils). */
export const sansPrenom = (p: Profil) => p.nom === NOM_DEFAUT;

/** Nom à afficher. */
export const nomAffiche = (p: Profil) => (sansPrenom(p) ? 'Sans prénom' : p.nom);

/** Le profil contient des résultats (séries, records ou « Mes erreurs »). */
export function aDesDonnees(p: Profil): boolean {
  return p.historique.length > 0 || Object.values(p.records).some((r) => r && Object.keys(r).length > 0) || Object.keys(p.revisions ?? {}).length > 0;
}

/**
 * Vérifie un prénom ; renvoie le prénom nettoyé.
 * `sauf` : identifiant du profil renommé (son propre prénom n'est pas un doublon).
 */
export function verifierPrenom(d: Donnees, brut: string, sauf?: string): Resultat {
  const prenom = nettoyerPrenom(brut);
  if (!prenom) return echec('Écris un prénom.');
  if ([...prenom].length > PRENOM_MAX) return echec(`Un prénom fait ${PRENOM_MAX} caractères au plus.`);
  if (!AUTORISES.test(prenom)) return echec('Utilise seulement des lettres, des chiffres, des espaces, des tirets ou des apostrophes.');
  const cle = clePrenom(prenom);
  if (cle === clePrenom(NOM_DEFAUT)) return echec('Choisis un autre prénom.');
  for (const [id, p] of Object.entries(d.profils)) {
    if (id !== sauf && !sansPrenom(p) && clePrenom(p.nom) === cle) return echec(`Il y a déjà un profil « ${p.nom} » sur cet appareil.`);
  }
  return { ok: true, valeur: prenom };
}

/** Profils dans l'ordre de création (le profil « defaut » d'abord). */
export function listeProfils(d: Donnees): { id: string; profil: Profil }[] {
  return Object.entries(d.profils).map(([id, profil]) => ({ id, profil }));
}

/** Nouvel identifiant libre : p1, p2… (jamais un nom de propriété d'objet). */
function nouvelId(d: Donnees): string {
  for (let i = 1; ; i++) if (!Object.hasOwn(d.profils, `p${i}`)) return `p${i}`;
}

/** Crée un profil vide et le rend actif ; renvoie son identifiant. */
export function creerProfil(d: Donnees, brut: string): Resultat {
  if (Object.keys(d.profils).length >= PROFILS_MAX) return echec(`Il ne peut pas y avoir plus de ${PROFILS_MAX} profils sur cet appareil.`);
  const v = verifierPrenom(d, brut);
  if (!v.ok) return v;
  const id = nouvelId(d);
  d.profils[id] = { nom: v.valeur, records: {}, historique: [], revisions: {} };
  d.profilActif = id;
  return { ok: true, valeur: id };
}

/** Change le prénom d'un profil (ses résultats ne bougent pas). */
export function renommerProfil(d: Donnees, id: string, brut: string): Resultat {
  const p = Object.hasOwn(d.profils, id) ? d.profils[id] : undefined;
  if (!p) return echec('Ce profil n’existe plus.');
  const v = verifierPrenom(d, brut, id);
  if (!v.ok) return v;
  p.nom = v.valeur;
  return { ok: true, valeur: id };
}

/**
 * Supprime un profil et tous ses résultats. Jamais le dernier.
 * Si c'était le profil actif, le premier profil restant devient actif.
 * Renvoie l'identifiant du profil actif après la suppression.
 */
export function supprimerProfil(d: Donnees, id: string): Resultat {
  if (!Object.hasOwn(d.profils, id)) return echec('Ce profil n’existe plus.');
  if (Object.keys(d.profils).length <= 1) return echec('On ne peut pas supprimer le seul profil.');
  delete d.profils[id];
  if (d.profilActif === id) d.profilActif = Object.keys(d.profils)[0];
  return { ok: true, valeur: d.profilActif };
}

/** Rend un profil actif. */
export function changerProfil(d: Donnees, id: string): Resultat {
  if (!Object.hasOwn(d.profils, id)) return echec('Ce profil n’existe plus.');
  d.profilActif = id;
  return { ok: true, valeur: id };
}

/**
 * Première création : seul le profil « defaut » existe et il n'a pas de prénom.
 * L'application propose alors de lui donner un prénom au lieu de créer un
 * second profil.
 */
export function premiereCreation(d: Donnees): boolean {
  const l = Object.values(d.profils);
  return l.length === 1 && sansPrenom(l[0]);
}

/**
 * Faut-il demander qui s'entraîne à l'ouverture ? Oui s'il y a plusieurs
 * profils, ou si le seul profil n'a pas encore de prénom. Avec un seul profil
 * nommé, on entre directement (le prénom est rappelé dans l'en-tête).
 */
export function choixAOuverture(d: Donnees): boolean {
  return Object.keys(d.profils).length > 1 || premiereCreation(d);
}

export interface ResumeProfil {
  /** Séries jouées (toutes sortes). */
  series: number;
  /** Jour de la dernière série, ou null. */
  dernierJour: string | null;
}

/** Ce qu'on affiche sous un prénom dans la liste des profils. */
export function resumeProfil(p: Profil): ResumeProfil {
  let dernier: string | null = null;
  let series = 0;
  for (const s of p.historique) {
    if (typeof s?.date !== 'string' || Number.isNaN(Date.parse(s.date))) continue;
    series++;
    const j = jour(s.date);
    if (!dernier || j > dernier) dernier = j;
  }
  return { series, dernierJour: dernier };
}
