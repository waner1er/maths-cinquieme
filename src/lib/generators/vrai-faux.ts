import type { NiveauBase, Question } from '../types';
import { paliers } from '../paliers';
import { polynome, egaux, evaluer } from '../parser';
import { nb, nbp, arrondi } from '../format';
import { entier, coef, parmi, pile, verifChoix } from '../outils';
import { piege } from '../pieges';
import type { Piege } from '../types';

export const VRAI = 'Vrai';
export const FAUX = 'Faux';

interface Egalite {
  gauche: string;
  droite: string;
  /** Explication si l'égalité est vraie. */
  regle: string;
}

/** Chaque modèle propose une version vraie et une version fausse (piège classique). */
type Modele = () => { vraie: Egalite; fausse: Egalite };

const eg = (gauche: string, droite: string, regle: string): Egalite => ({ gauche, droite, regle });

/** Découverte : distributivité et somme de termes en x, petits nombres. */
const decouverte: Modele[] = [
  () => {
    const k = parmi([2, 3]), b = entier(1, 5);
    const r = `On distribue ${k} : ${k}(x + ${b}) = ${k} × x + ${k} × ${b} = ${k}x + ${k * b}.`;
    return { vraie: eg(`${k}(x + ${b})`, `${k}x + ${k * b}`, r), fausse: eg(`${k}(x + ${b})`, `${k}x + ${b}`, r) };
  },
  () => {
    const a = entier(2, 4), b = entier(2, 4);
    const r = `${a}x + ${b}x = (${a} + ${b})x = ${a + b}x.`;
    return { vraie: eg(`${a}x + ${b}x`, `${a + b}x`, r), fausse: eg(`${a}x + ${b}x`, `${a + b}x²`, r) };
  },
];

export const vert: Modele[] = [
  () => {
    const k = coef(9), b = entier(2, 9);
    const r = `On distribue ${k} : ${k}(x + ${b}) = ${k} × x + ${k} × ${b} = ${k}x + ${k * b}.`;
    return { vraie: eg(`${k}(x + ${b})`, `${k}x + ${k * b}`, r), fausse: eg(`${k}(x + ${b})`, `${k}x + ${b}`, r) };
  },
  () => {
    const a = coef(9), b = coef(9);
    const r = `${a}x + ${b}x = (${a} + ${b})x = ${a + b}x.`;
    return { vraie: eg(`${a}x + ${b}x`, `${a + b}x`, r), fausse: eg(`${a}x + ${b}x`, `${a + b}x²`, r) };
  },
  () => {
    const r = 'x + x, c’est deux fois x : x + x = 2x.';
    return { vraie: eg('x + x', '2x', r), fausse: eg('x + x', 'x²', r) };
  },
  () => {
    const r = 'x × x s’écrit x².';
    return { vraie: eg('x × x', 'x²', r), fausse: eg('x × x', '2x', r) };
  },
  () => {
    const b = entier(2, 9);
    const r = `x + ${b} ne peut pas s’écrire plus simplement.`;
    return { vraie: eg(`x + ${b}`, `${b} + x`, `On peut changer l’ordre des termes d’une somme : x + ${b} = ${b} + x.`), fausse: eg(`x + ${b}`, `${b}x`, r) };
  },
];

const orange: Modele[] = [
  () => {
    const k = coef(9), b = entier(2, 9);
    const r = `${k}(x − ${b}) = ${k} × x − ${k} × ${b} = ${k}x − ${k * b}.`;
    return { vraie: eg(`${k}(x − ${b})`, `${k}x − ${k * b}`, r), fausse: eg(`${k}(x − ${b})`, `${k}x − ${b}`, r) };
  },
  () => {
    const a = coef(9), b = coef(9);
    const r = `${a}x × ${b} = ${a} × ${b} × x = ${a * b}x.`;
    return { vraie: eg(`${a}x × ${b}`, `${a * b}x`, r), fausse: eg(`${a}x × ${b}`, `${a * b}x²`, r) };
  },
  () => {
    const r = 'x² = x × x, ce n’est pas x × 2.';
    return { vraie: eg('x²', 'x × x', r), fausse: eg('x²', '2x', r) };
  },
  () => {
    const a = coef(9), b = coef(9);
    const r = `${a}x × ${b}x = ${a} × ${b} × x × x = ${a * b}x².`;
    return { vraie: eg(`${a}x × ${b}x`, `${a * b}x²`, r), fausse: eg(`${a}x × ${b}x`, `${a * b}x`, r) };
  },
  () => {
    const a = entier(5, 9), b = entier(2, a - 1);
    const r = `${a}x − ${b}x = (${a} − ${b})x = ${a - b}x.`;
    return { vraie: eg(`${a}x − ${b}x`, `${a - b}x`, r), fausse: eg(`${a}x − ${b}`, `${a - b}x`, r) };
  },
];

const rouge: Modele[] = [
  () => {
    const b = entier(1, 6);
    const r = `(x + ${b})² = (x + ${b})(x + ${b}), ce n’est pas x² + ${b * b}.`;
    return { vraie: eg(`(x + ${b})²`, `(x + ${b})(x + ${b})`, r), fausse: eg(`(x + ${b})²`, `x² + ${b * b}`, r) };
  },
  () => {
    const k = coef(5);
    const r = `(${k}x)² = ${k}x × ${k}x = ${k * k}x², mais ${k}x² = ${k} × x × x.`;
    return { vraie: eg(`(${k}x)²`, `${k * k}x²`, r), fausse: eg(`${k}x²`, `(${k}x)²`, r) };
  },
  () => {
    const r = 'x² + x² = 2 × x² = 2x².';
    return { vraie: eg('x² + x²', '2x²', r), fausse: eg('x² + x²', 'x⁴', r) };
  },
  () => {
    const a = entier(6, 12), b = entier(2, a - 2);
    const r = `${a} − (x + ${b}) = ${a} − x − ${b} = ${a - b} − x : le signe − devant la parenthèse change les signes.`;
    return { vraie: eg(`${a} − (x + ${b})`, `${a - b} − x`, r), fausse: eg(`${a} − (x + ${b})`, `${a + b} − x`, r) };
  },
  () => {
    const k = parmi([0.5, 1.5, 2.5]), b = entier(2, 8);
    const kb = nb(arrondi(k * b)), kt = nb(k);
    const r = `${kt}(x + ${b}) = ${kt} × x + ${kt} × ${b} = ${kt}x + ${kb}.`;
    return { vraie: eg(`${kt}(x + ${b})`, `${kt}x + ${kb}`, r), fausse: eg(`${kt}(x + ${b})`, `${kt}x + ${b}`, r) };
  },
  () => {
    const a = parmi([0.2, 0.3, 0.4, 0.5]), b = parmi([0.1, 0.2, 0.3, 0.6]);
    const s = nb(arrondi(a + b));
    const r = `${nb(a)}x + ${nb(b)}x = (${nb(a)} + ${nb(b)})x = ${s}x.`;
    return { vraie: eg(`${nb(a)}x + ${nb(b)}x`, `${s}x`, r), fausse: eg(`${nb(a)}x + ${nb(b)}`, `${s}x`, r) };
  },
];

const MODELES: Record<NiveauBase, Modele[]> = { vert, orange, rouge };

/** Cherche une petite valeur entière de x pour laquelle les deux membres diffèrent. */
export function contreExemple(gauche: string, droite: string): number | null {
  const g = polynome(gauche), d = polynome(droite);
  for (const x of [2, 3, 4, 5, 1, 6, 7, 8, 9, 10, -1, -2]) {
    if (Math.abs(evaluer(g, x) - evaluer(d, x)) > 1e-7) return x;
  }
  return null;
}

export function estVraie(e: { gauche: string; droite: string }): boolean {
  return egaux(polynome(e.gauche), polynome(e.droite));
}

/** Remplace x par une valeur dans l'écriture de l'expression (avec × pour la multiplication implicite). */
export function remplacer(expr: string, x: number): string {
  const v = nbp(x);
  return expr
    .replace(/(\d|\))x/g, `$1 × ${v}`)
    .replace(/x(\()/g, `${v} × $1`)
    .replace(/x/g, v)
    .replace(/(\d)\(/g, '$1 × (')
    .replace(/\)\(/g, ') × (');
}

export function question(modele: Modele): Question {
  const m = modele();
  const e = pile() ? m.vraie : m.fausse;
  const vraie = estVraie(e);
  const attendu = vraie ? VRAI : FAUX;
  let correction: string[];
  let pieges: Piege[] = [];
  if (vraie) {
    correction = [`C’est vrai pour toutes les valeurs de x.`, e.regle];
  } else {
    const x = contreExemple(e.gauche, e.droite)!;
    const g = evaluer(polynome(e.gauche), x), d = evaluer(polynome(e.droite), x);
    correction = [
      `C’est faux. Un seul contre-exemple suffit : prenons x = ${nb(x)}.`,
      `${e.gauche} = ${remplacer(e.gauche, x)} = ${nb(g)}`,
      `${e.droite} = ${remplacer(e.droite, x)} = ${nb(d)}`,
      `${nb(g)} ≠ ${nb(d)}, donc l’égalité n’est pas toujours vraie.`,
      e.regle,
    ];
    pieges = [piege('contre-exemple-oublie', VRAI, `L’égalité n’est pas toujours vraie : pour x = ${nb(x)}, ${e.gauche} vaut ${nb(g)} et ${e.droite} vaut ${nb(d)}.`)];
  }
  return {
    enonce: 'Cette égalité est-elle vraie pour toutes les valeurs de x ?',
    expression: `${e.gauche} = ${e.droite}`,
    reponseAttendue: attendu,
    verifier: verifChoix(attendu),
    correction,
    choix: [VRAI, FAUX],
    notion: 'tester-egalite',
    pieges,
    indices: ['Essaie une valeur de x, par exemple x = 2 : les deux membres donnent-ils le même nombre ?', 'Un seul contre-exemple suffit pour qu’une égalité soit fausse. Si elle te semble vraie, cherche la règle de calcul qui le montre.'],
  };
}

export const vraiFaux = paliers({
  decouverte: () => {
    const m = parmi(decouverte);
    return () => question(m);
  },
  vert: () => question(parmi(MODELES.vert)),
  orange: () => question(parmi(MODELES.orange)),
  rouge: () => question(parmi(MODELES.rouge)),
});
