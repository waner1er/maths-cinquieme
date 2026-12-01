/**
 * Série de révision « Mes erreurs » (adresse #mes-erreurs).
 *
 * Elle mêle les notions dues aujourd'hui (src/lib/revisions.ts) : au plus 10
 * questions, toujours régénérées avec d'autres nombres (même notion, palier où
 * l'erreur a eu lieu), jamais recopiées de l'historique.
 */
import type { Revision } from './revisions';
import { estNiveau, type Niveau, type Question, type Theme } from './types';
import { themeDeNotion } from './themes';
import { fiche } from './cours';
import { cle, creerSerieCiblee } from './serie';

/** Adresse de la série de révision (ne correspond à aucun thème). */
export const ADRESSE_REVISION = 'mes-erreurs';
/** Nombre maximal de questions d'une série de révision. */
export const MAX_REVISION = 10;

/** Une question de la série de révision, avec son thème et son palier. */
export interface QuestionRevision {
  q: Question;
  theme: Theme;
  niveau: Niveau;
  notion: string;
}

/** Notion de la liste qui existe bien (thème et fiche connus). */
export const notionConnue = (notion: string) => themeDeNotion(notion) !== undefined && fiche(notion) !== undefined;

/** Garde les notions connues (une notion retirée de l'application est ignorée). */
export const connues = (liste: readonly Revision[]) => liste.filter((r) => notionConnue(r.notion));

/** Questions par notion selon le nombre de notions dues : 3 (1 à 3 notions), 2 (4 ou 5), puis 1. */
export function questionsParNotion(nbNotions: number): number {
  return nbNotions <= 3 ? 3 : nbNotions <= 5 ? 2 : 1;
}

/** Palier de révision d'une notion : celui de l'erreur (Facile si l'identifiant est inconnu). */
export const palierRevision = (r: Revision): Niveau => (estNiveau(r.niveau) ? r.niveau : 'vert');

/**
 * Série de révision à partir des notions dues (déjà triées, de la plus en
 * retard à la moins en retard). Les notions au-delà de 10 attendront la série
 * suivante. Les questions sont mêlées : une de chaque notion, puis la deuxième
 * de chaque notion, etc.
 */
export function creerSerieRevision(aRevoir: readonly Revision[], max = MAX_REVISION): QuestionRevision[] {
  const choisies = connues(aRevoir).slice(0, max);
  const k = Math.min(questionsParNotion(choisies.length), Math.max(1, Math.floor(max / Math.max(1, choisies.length))));
  const vues = new Set<string>();
  const paquets = choisies.map((r) => {
    const theme = themeDeNotion(r.notion)!;
    const niveau = palierRevision(r);
    return creerSerieCiblee(theme.generateur, niveau, r.notion, k)
      .filter((q) => {
        const c = cle(q);
        if (vues.has(c)) return false;
        vues.add(c);
        return true;
      })
      .map((q) => ({ q, theme, niveau, notion: r.notion }));
  });
  const serie: QuestionRevision[] = [];
  for (let i = 0; i < k; i++) for (const p of paquets) if (p[i] && serie.length < max) serie.push(p[i]);
  return serie;
}
