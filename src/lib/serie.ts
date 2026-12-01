import type { Generateur, Niveau, Question } from './types';
import { avecGraine } from './hasard';

export const TAILLE_SERIE = 10;

/** Identifiant d'une question pour repérer les doublons. */
export function cle(q: Question): string {
  return [q.enonce, q.expression ?? '', q.figure ?? ''].join('|');
}

/** Texte brut (sans balises HTML). */
const brut = (html: string) => html.replace(/<[^>]+>/g, ' ');

/**
 * Difficulté estimée d'une question, pour ranger une série de la plus simple à
 * la plus difficile. Valeur relative, sans unité : elle compte les étapes de la
 * correction, les décimaux, les nombres négatifs, la taille des nombres, les
 * opérations et les puissances.
 */
export function difficulte(q: Question): number {
  const expr = q.expression ?? '';
  const texte = `${brut(q.enonce)} ${expr} ${q.reponseAttendue}`;
  const nombres = texte.match(/\d+(?:,\d+)?/g) ?? [];
  let d = q.correction.length;
  d += nombres.filter((n) => n.includes(',')).length * 2;
  d += (texte.match(/−\d/g) ?? []).length * 1.5; // nombre négatif (la soustraction s'écrit « a − b »)
  d += nombres.reduce((s, n) => s + Math.max(0, n.replace(',', '').length - 1) * 0.4, 0);
  d += (expr.match(/[+−×÷]/g) ?? []).length * 0.6;
  d += (texte.match(/[²³]/g) ?? []).length * 0.5;
  d += (expr.match(/[()[\]]/g) ?? []).length * 0.3;
  return d;
}

/** Clé de tri : palier d'origine (Défi), puis difficulté estimée. */
const rangTri = (q: Question) => (q.rang ?? 0) * 1000 + difficulte(q);

/** Tire `taille` questions distinctes, rangées de la plus simple à la plus difficile. */
export function creerSerie(g: Generateur, niveau: Niveau, taille = TAILLE_SERIE): Question[] {
  const vues = new Set<string>();
  const serie: Question[] = [];
  for (let essai = 0; serie.length < taille && essai < taille * 50; essai++) {
    const q = g.generate(niveau);
    const k = cle(q);
    if (vues.has(k)) continue;
    vues.add(k);
    serie.push(q);
  }
  return serie
    .map((q) => ({ q, r: rangTri(q) }))
    .sort((a, b) => a.r - b.r)
    .map((x) => x.q);
}

/** Phrases d'introduction sans information, retirées des aperçus. */
const INTRODUCTIONS = ['Voici un programme de calcul.', 'Choisis un nombre.', 'Voici les trois premières étapes d’un motif.'];

/** Texte d'une consigne sur une ligne : balises retirées, listes séparées par « · ». */
export function texteSimple(html: string): string {
  let t = html.replace(/<\/?(strong|em|sup|sub)>/g, '').replace(/<li>/g, ' · ');
  t = brut(t).replace(/\s+/g, ' ');
  for (const phrase of INTRODUCTIONS) t = t.replace(phrase, ' ');
  return t.replace(/\s+/g, ' ').replace(/\s+([.,])/g, '$1').replace(/^[\s·]+/, '').replace(/(?:\s·)+\s/g, ' · ').trim();
}

/** Aperçu court d'une question pour l'écran de choix du niveau : consigne abrégée et expression. */
export function apercu(q: Question, max = 90): { consigne: string; expression?: string } {
  const t = texteSimple(q.enonce);
  const consigne = t.length <= max ? t : `${t.slice(0, max - 1).replace(/\s+\S*$/, '')} …`;
  return q.expression ? { consigne, expression: q.expression } : { consigne };
}

/**
 * Exemple de question d'un palier, toujours le même pour un thème donné (graine fixe).
 * En Défi, on montre une question du thème lui-même, pas d'un thème voisin.
 */
export function exemplePalier(g: Generateur, idTheme: string, niveau: Niveau): Question {
  for (let k = 0; ; k++) {
    const q = avecGraine(`apercu:${idTheme}:${niveau}:${k}`, () => g.generate(niveau));
    if (!q.origine || k >= 20) return q;
  }
}
