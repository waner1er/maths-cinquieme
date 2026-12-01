/** Outils partagés par les générateurs : hasard et vérificateurs. */
import { analyser, versPoly, egaux, degre, ErreurSaisie, type Noeud, type Poly } from './parser';
import { estReduite, estDeveloppee, factorisation } from './forme';
import { arrondi, nb } from './format';
import type { Question, Verdict } from './types';

// ---------- Hasard ----------

/** Entier entre a et b inclus. */
export function entier(a: number, b: number): number {
  return a + Math.floor(Math.random() * (b - a + 1));
}

/** Entier entre a et b, différent des valeurs interdites (par défaut 0, 1 et −1). */
export function entierSauf(a: number, b: number, interdits: number[] = [0, 1, -1]): number {
  for (let essai = 0; essai < 100; essai++) {
    const v = entier(a, b);
    if (!interdits.includes(v)) return v;
  }
  throw new Error(`Aucune valeur possible entre ${a} et ${b}`);
}

/** Entier non trivial, de signe aléatoire si `negatif`. */
export function coef(max: number, negatif = false): number {
  const v = entier(2, max);
  return negatif && Math.random() < 0.5 ? -v : v;
}

export function parmi<T>(liste: readonly T[]): T {
  return liste[Math.floor(Math.random() * liste.length)];
}

export function pile(): boolean {
  return Math.random() < 0.5;
}

/** Décimal à un chiffre après la virgule, non entier, entre a et b. */
export function decimal(a: number, b: number): number {
  for (;;) {
    const v = entier(a * 10, b * 10) / 10;
    if (!Number.isInteger(v)) return arrondi(v);
  }
}

// ---------- Lecture des réponses ----------

const MSG_ILLISIBLE = 'Je n’ai pas compris ta réponse. Vérifie l’écriture.';

/** Retire un éventuel « x = » ou « N = » devant la réponse. */
export function sansPrefixe(saisie: string): string {
  return saisie.replace(/^\s*[a-zA-Z]{1,2}\s*=\s*/, '');
}

export function lire(saisie: string, variable: 'x' | 'n' | null): { arbre: Noeud; poly: Poly } | Verdict {
  if (saisie.includes('=')) return { statut: 'invalide', message: 'Écris seulement la réponse, sans signe =.' };
  try {
    const arbre = analyser(saisie, { variable });
    return { arbre, poly: versPoly(arbre) };
  } catch (e) {
    return { statut: 'invalide', message: e instanceof ErreurSaisie ? e.message : MSG_ILLISIBLE };
  }
}

function estVerdict(x: unknown): x is Verdict {
  return typeof x === 'object' && x !== null && 'statut' in x;
}

// ---------- Vérificateurs ----------

/** Réponse numérique : tout calcul qui donne la bonne valeur est accepté. */
export function verifNombre(attendu: number, opts: { prefixe?: boolean } = {}) {
  return (saisie: string): Verdict => {
    const r = lire(opts.prefixe ? sansPrefixe(saisie) : saisie, null);
    if (estVerdict(r)) return r;
    if (degre(r.poly) > 0) return { statut: 'invalide', message: 'La réponse doit être un nombre.' };
    return Math.abs(r.poly[0] - attendu) < 1e-7 ? { statut: 'juste' } : { statut: 'faux' };
  };
}

export type FormeAttendue = 'libre' | 'developpee' | 'reduite' | 'factorisee';

/** Réponse littérale : équivalence, puis éventuellement contrôle de la forme. */
export function verifExpression(attendu: string | Poly, forme: FormeAttendue, variable: 'x' | 'n' = 'x') {
  const cible = typeof attendu === 'string' ? versPoly(analyser(attendu, { variable })) : attendu;
  return (saisie: string): Verdict => {
    const r = lire(sansPrefixe(saisie), variable);
    if (estVerdict(r)) return r;
    if (!egaux(r.poly, cible)) return { statut: 'faux' };
    switch (forme) {
      case 'libre':
        return { statut: 'juste' };
      case 'developpee':
        if (!estDeveloppee(r.arbre)) return { statut: 'presque', message: 'Juste, mais pas encore développée : enlève les parenthèses.' };
        if (!estReduite(r.arbre)) return { statut: 'presque', message: 'Juste, mais pas encore réduite.' };
        return { statut: 'juste' };
      case 'reduite':
        return estReduite(r.arbre) ? { statut: 'juste' } : { statut: 'presque', message: 'Juste, mais pas encore réduite.' };
      case 'factorisee': {
        const f = factorisation(r.arbre);
        if (f === 'non') return { statut: 'presque', message: 'Juste, mais pas encore factorisée : écris un produit k(…).' };
        if (f === 'incomplete') return { statut: 'presque', message: 'Juste, mais on peut encore factoriser : cherche un facteur commun plus grand.' };
        return { statut: 'juste' };
      }
    }
  };
}

/** Réponse à choisir parmi des boutons. */
export function verifChoix(attendu: string) {
  return (saisie: string): Verdict => ({ statut: saisie === attendu ? 'juste' : 'faux' });
}

export { nb };

// ---------- Fabriques de questions ----------


/** Question à réponse numérique (tout calcul donnant la bonne valeur est accepté). */
export function questionNombre(enonce: string, expression: string | undefined, valeur: number, correction: string[], extra: Partial<Question> = {}): Question {
  return {
    enonce,
    expression,
    reponseAttendue: nb(valeur),
    verifier: verifNombre(valeur),
    correction,
    variable: null,
    ...extra,
  };
}

/** Question à choix (boutons). */
export function questionChoix(enonce: string, expression: string | undefined, choix: string[], attendu: string, correction: string[], extra: Partial<Question> = {}): Question {
  return { enonce, expression, reponseAttendue: attendu, verifier: verifChoix(attendu), correction, choix, ...extra };
}

export function melanger<T>(t: readonly T[]): T[] {
  const r = [...t];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}
