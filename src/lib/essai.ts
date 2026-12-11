/**
 * Version d'essai, sur GitHub Pages : il n'y a pas de serveur, la progression reste donc
 * dans le navigateur de l'élève. Ce module répond aux mêmes demandes que le serveur local
 * (serveur/api.mjs), sur un simple objet. Module pur : scripts/suivi.ts le lit et l'écrit
 * dans le navigateur.
 *
 * Pas de mot de passe : rien ne quitte l'appareil, il ne protégerait rien.
 */
import type { Mode, Reponse, Ressenti, Serie, Suivi } from './suivi';
import type { Niveau } from './types';

/** Ce qui est gardé dans le navigateur. `version` : pour pouvoir changer de format plus tard. */
export interface Carnet {
  version: 1;
  eleve: { pseudo: string; avatar: string };
  reponses: (Reponse & { rang: number })[];
  series: Omit<Serie, 'faites' | 'points'>[];
  cours: Record<string, number>;
}

/** Au-delà, les plus anciennes sont oubliées : le navigateur n'a pas une place infinie. */
const MAX_REPONSES = 2000;

/** Une demande refusée, avec un message à montrer tel quel. */
export class RefusEssai extends Error {}

/** Le carnet écrit dans le navigateur (null : absent ou illisible). */
export function lireCarnet(texte: string | null): Carnet | null {
  if (!texte) return null;
  try {
    const c = JSON.parse(texte);
    return c?.version === 1 && typeof c.eleve?.pseudo === 'string' && Array.isArray(c.reponses) && Array.isArray(c.series) && c.cours ? c : null;
  } catch {
    return null;
  }
}

export function progression(c: Carnet): Suivi {
  const bilan = new Map<string, { faites: number; points: number }>();
  for (const r of c.reponses) {
    const b = bilan.get(r.serie) ?? { faites: 0, points: 0 };
    bilan.set(r.serie, { faites: b.faites + 1, points: b.points + r.points });
  }
  return {
    reponses: c.reponses.map(({ rang: _, ...r }) => r).sort((a, b) => b.le - a.le),
    series: c.series.map((s) => ({ ...s, ...(bilan.get(s.id) ?? { faites: 0, points: 0 }) })).sort((a, b) => b.le - a.le),
    cours: c.cours,
  };
}

interface EnvoiReponse {
  serie: { id: string; theme: string | null; niveau: Niveau | null; mode: Mode; taille: number };
  rang: number;
  notion: string;
  niveau: Niveau;
  points: number;
  piege: string | null;
  duree: number;
}

/** Répond à une demande : ce qu'il faut renvoyer, et le carnet à garder (null : l'effacer). */
export function repondre(carnet: Carnet | null, chemin: string, corps: any, maintenant: number): { donnees: unknown; carnet: Carnet | null } {
  const garder = (c: Carnet | null, donnees: unknown = {}) => ({ donnees, carnet: c });
  if (chemin === 'moi') return garder(carnet, { eleve: carnet?.eleve ?? null });
  if (chemin === 'inscription') {
    const pseudo = String(corps.pseudo ?? '').normalize('NFKC').trim();
    if (!/^[\p{L}\p{N}][\p{L}\p{N} _-]{1,19}$/u.test(pseudo)) throw new RefusEssai('Choisis un pseudo de 2 à 20 lettres ou chiffres.');
    return garder({ version: 1, reponses: [], series: [], cours: {}, ...carnet, eleve: { pseudo, avatar: String(corps.avatar) } });
  }
  if (!carnet) throw new RefusEssai('Commence par créer ton jardin.');
  switch (chemin) {
    case 'suivi':
      return garder(carnet, progression(carnet));
    case 'reponses': {
      const r = corps as EnvoiReponse;
      if (carnet.reponses.some((x) => x.serie === r.serie.id && x.rang === r.rang)) return garder(carnet);
      const { notion, niveau, points, piege, duree, rang } = r;
      const reponses = [...carnet.reponses, { serie: r.serie.id, rang, notion, niveau, points, piege, duree, le: maintenant }].slice(-MAX_REPONSES);
      const series = carnet.series.some((s) => s.id === r.serie.id) ? carnet.series : [...carnet.series, { ...r.serie, le: maintenant, ressenti: null }];
      // Une série dont toutes les réponses sont oubliées l'est aussi.
      const restantes = new Set(reponses.map((x) => x.serie));
      return garder({ ...carnet, reponses, series: series.filter((s) => restantes.has(s.id)) });
    }
    case 'ressentis':
      return garder({ ...carnet, series: carnet.series.map((s) => (s.id === corps.serie ? { ...s, ressenti: corps.note as Ressenti } : s)) });
    case 'cours':
      return garder({ ...carnet, cours: { ...carnet.cours, [corps.theme]: maintenant } });
    case 'compte/avatar':
      return garder({ ...carnet, eleve: { ...carnet.eleve, avatar: String(corps.avatar) } });
    case 'compte/supprimer':
      return garder(null);
    default:
      throw new RefusEssai('Cela n’existe pas dans la version d’essai.');
  }
}
