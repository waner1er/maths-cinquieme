/**
 * La Course aux nombres : 30 questions courtes, sans calculatrice, en 9 minutes. Ce module
 * dit ce qu'est une question et corrige les réponses. Module pur (ni DOM, ni horloge).
 *
 * Les sujets sont recopiés dans les fichiers voisins (epreuves-….ts) avec `q`, qui se lit
 * comme une copie : la question, la réponse, l'explication en une ligne.
 */
import { depuisNombre, egal, rat, type Rationnel } from '../rationnel';
import { verifExpression } from '../outils';
import type { Verdict } from '../types';

export interface QuestionCourse {
  enonce: string;
  /** Calcul mis en valeur sous l'énoncé. */
  expression?: string;
  /** Dessin ou tableau (HTML). */
  figure?: string;
  /** Réponses acceptées ; la première est celle qu'on montre. */
  reponses: string[];
  /** Écrite après le champ : l'élève n'a que le nombre à donner. */
  unite?: string;
  /** Réponse à choisir parmi des boutons. */
  choix?: string[];
  /** Réponse en heures et minutes : deux champs. */
  duree?: true;
  /** Tout nombre strictement entre ces deux-là convient. */
  entre?: [number, number];
  /** Réponse littérale, en x. */
  litteral?: true;
  /** La fraction doit être simplifiée au maximum. */
  irreductible?: true;
  explication: string;
  /** Notion du site travaillée par la question (lib/catalogue.ts). */
  notion?: string;
}

export interface Epreuve {
  id: string;
  annee: number;
  /** Deux sujets la même année : leur mois. */
  mois?: string;
  minutes: number;
  questions: QuestionCourse[];
}

interface Plus {
  /** Notion. */
  n?: string;
  /** Figure. */
  f?: string;
  /** Unité. */
  u?: string;
  /** Choix. */
  c?: string[];
  x?: true;
  irr?: true;
  entre?: [number, number];
}

/**
 * Une question. « énoncé|calcul » : le calcul passe sous l'énoncé. « 1,5|3/2 » : deux
 * réponses acceptées. « 1 h 50 » : une durée.
 */
export function q(texte: string, reponse: string, explication: string, plus: Plus = {}): QuestionCourse {
  const [enonce, expression] = texte.split('|');
  return {
    enonce,
    ...(expression ? { expression } : {}),
    ...(plus.f ? { figure: plus.f } : {}),
    reponses: plus.c ? [reponse] : reponse.split('|'),
    ...(plus.u ? { unite: plus.u } : {}),
    ...(plus.c ? { choix: plus.c } : {}),
    ...(DUREE.test(reponse) ? { duree: true as const } : {}),
    ...(plus.entre ? { entre: plus.entre } : {}),
    ...(plus.x ? { litteral: true as const } : {}),
    ...(plus.irr ? { irreductible: true as const } : {}),
    explication,
    ...(plus.n ? { notion: plus.n } : {}),
  };
}
/** Un calcul à faire. */
export const calcul = (expression: string, reponse: string, explication: string, plus: Plus = {}) => q(`Calcule.|${expression}`, reponse, explication, plus);
/** Une égalité à trous. */
export const trou = (expression: string, reponse: string, explication: string, plus: Plus = {}) => q(`Complète.|${expression}`, reponse, explication, plus);

const DUREE = /^(\d*)\s*h\s*(\d*)$/;
const DECIMAL = /^-?\d+(?:\.\d+)?$/;
const FRACTION = /^(-?\d+)\/(\d+)$/;

const enMinutes = (t: string): number | null => {
  const m = DUREE.exec(t);
  return m && (m[1] || m[2]) ? Number(m[1]) * 60 + Number(m[2]) : null;
};

/** « 1 200,5 cm² » → « 1200.5cm2 ». */
const nettoyer = (s: string) => s.replace(/\s/gu, '').replace(/−/g, '-').replace(/,/g, '.').replace(/²/g, '2').replace(/³/g, '3').toLowerCase();

/** L'unité est déjà écrite : si l'élève l'ajoute, on ne lui en veut pas. */
function sansUnite(s: string, unite?: string): string {
  if (!unite) return s;
  for (const u of [unite, ...unite.split(/\s/)].map(nettoyer)) if (u && s.endsWith(u)) return s.slice(0, -u.length);
  return s;
}

function lireNombre(s: string): Rationnel | null {
  if (DECIMAL.test(s)) return depuisNombre(Number(s));
  const m = FRACTION.exec(s);
  return m && Number(m[2]) ? rat(BigInt(m[1]), BigInt(m[2])) : null;
}

/** Corrige une réponse. « invalide » et « presque » : l'élève peut recommencer. */
export function juger(question: QuestionCourse, saisie: string): Verdict {
  const verdict = (juste: boolean): Verdict => ({ statut: juste ? 'juste' : 'faux' });
  if (question.choix) return verdict(saisie === question.reponses[0]);
  if (question.duree) {
    const n = enMinutes(saisie);
    if (n === null) return { statut: 'invalide', message: 'Écris des heures et des minutes.' };
    if (Number(DUREE.exec(saisie)![2]) > 59) return { statut: 'invalide', message: 'Il y a 60 minutes dans une heure.' };
    return verdict(question.reponses.some((r) => enMinutes(r) === n));
  }
  if (question.litteral) return verifExpression(question.reponses[0], 'reduite', 'x')(saisie);

  const s = sansUnite(nettoyer(saisie), question.unite);
  const n = lireNombre(s);
  if (!n) return { statut: 'invalide', message: /\d\s*[+×*÷:]|\d\s*-/.test(saisie) ? 'Écris seulement le résultat.' : 'Je n’ai pas compris ta réponse. Écris seulement un nombre.' };
  // Un nombre décimal est demandé : la fraction ne suffit pas.
  const fractions = question.reponses.some((r) => r.includes('/'));
  if (!fractions && s.includes('/')) return { statut: 'invalide', message: 'Écris ta réponse sans fraction.' };
  if (question.entre) return verdict(Number(s) > question.entre[0] && Number(s) < question.entre[1]);
  if (!question.reponses.some((r) => egal(lireNombre(nettoyer(r))!, n))) return { statut: 'faux' };
  if (question.irreductible && s !== nettoyer(question.reponses[0])) return { statut: 'presque', message: 'C’est la bonne valeur, mais la fraction se simplifie encore.' };
  return { statut: 'juste' };
}

/** La bonne réponse, telle qu'on l'écrit dans la correction. */
export function bonneReponse(question: QuestionCourse): string {
  const r = question.reponses[0];
  if (question.entre) return `${r}, par exemple`;
  return question.unite ? `${r}${question.unite === '°' ? '' : ' '}${question.unite}` : r;
}
