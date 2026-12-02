/**
 * Mode « Automatismes » (phase 4) : séries mélangées de questions courtes et
 * défi du jour.
 *
 * - Série mélangée : 10 questions au palier choisi, chaque automatisme une fois
 *   avant qu'un autre revienne.
 * - Défi du jour : la même série pour tout le monde un jour donné. Elle est tirée
 *   avec une graine faite de la date (src/lib/hasard.ts) : rien n'est enregistré,
 *   chaque appareil recalcule la même série. Elle peut changer quand l'application
 *   est mise à jour (nouveaux générateurs), jamais au cours d'une même journée.
 */
import type { Niveau, NiveauBase, Question, Theme } from './types';
import { AUTOMATISMES, generateurDeBase } from './registre';
import { avecGraine } from './hasard';
import { melanger } from './outils';
import { RANG } from './paliers';
import { TAILLE_SERIE, cle, difficulte } from './serie';

/** Une question de la série, avec l'automatisme et le palier d'où elle vient. */
export interface QuestionAuto {
  q: Question;
  famille: Theme;
  niveau: Niveau;
}

/** Automatismes d'une série de `taille` questions : chacun une fois avant qu'un autre se répète. */
function ordreFamilles(taille: number): Theme[] {
  const ordre: Theme[] = [];
  while (ordre.length < taille) ordre.push(...melanger(AUTOMATISMES));
  return ordre.slice(0, taille);
}

/** Tire des questions distinctes, une par automatisme demandé, puis les range de la plus simple à la plus difficile. */
function tirerSerie(plan: { famille: Theme; niveau: Niveau }[]): QuestionAuto[] {
  const vues = new Set<string>();
  const items: QuestionAuto[] = [];
  for (const { famille, niveau } of plan) {
    const base = generateurDeBase(famille);
    for (let essai = 0; essai < 100; essai++) {
      let q = base.generate(niveau);
      if (vues.has(cle(q))) continue;
      vues.add(cle(q));
      if (niveau !== 'decouverte' && niveau !== 'defi') q = { ...q, rang: RANG[niveau] };
      // origine : l'automatisme est affiché au-dessus de la question (« Question de : Carrés »).
      items.push({ q: { ...q, origine: famille.id }, famille, niveau });
      break;
    }
  }
  return items
    .map((it) => ({ it, r: (it.q.rang ?? 0) * 1000 + difficulte(it.q) }))
    .sort((a, b) => a.r - b.r)
    .map((x) => x.it);
}

/** Série mélangée de tous les automatismes, au palier donné. */
export function creerSerieAutomatismes(niveau: Niveau, taille = TAILLE_SERIE): QuestionAuto[] {
  return tirerSerie(ordreFamilles(taille).map((famille) => ({ famille, niveau })));
}

/** Défi du jour : 3 questions faciles, 4 moyennes, 3 difficiles, de la plus simple à la plus difficile. */
export const PALIERS_DU_JOUR: readonly NiveauBase[] = ['vert', 'vert', 'vert', 'orange', 'orange', 'orange', 'orange', 'rouge', 'rouge', 'rouge'];

/** Date locale au format AAAA-MM-JJ (le jour de l'élève). */
export function dateDuJour(d: Date = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Série du défi du jour : identique pour une même date, sur tous les appareils. */
export function defiDuJour(date: string = dateDuJour()): QuestionAuto[] {
  return avecGraine(`defi-du-jour:${date}`, () => {
    const familles = ordreFamilles(PALIERS_DU_JOUR.length);
    return tirerSerie(PALIERS_DU_JOUR.map((niveau, i) => ({ famille: familles[i], niveau })));
  });
}
