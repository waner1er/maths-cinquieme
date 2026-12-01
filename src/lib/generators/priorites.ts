import type { Question } from '../types';
import { paliers, familles } from '../paliers';
import { nb, arrondi } from '../format';
import { entier, parmi, questionNombre } from '../outils';
import { piege } from '../pieges';

const CALCULE = 'Calcule en respectant les priorités.';

/** a + b × c (`max` : plus grand facteur) */
export function sommeProduit(maxA = 20, max = 9): Question {
  const a = entier(2, maxA), b = entier(2, max), c = entier(2, max);
  return questionNombre(CALCULE, `${a} + ${b} × ${c}`, a + b * c, [
    'La multiplication est prioritaire sur l’addition.',
    `${a} + ${b} × ${c} = ${a} + ${b * c}`,
    `= ${a + b * c}`,
  ], { notion: 'priorites-produit', indices: ['La multiplication passe avant l’addition.', `Commence par calculer ${b} × ${c}.`], pieges: [piege('addition-avant-produit', (a + b) * c, `Tu as calculé (${a} + ${b}) × ${c} au lieu de ${a} + ${b} × ${c} : la multiplication passe avant l’addition.`)] });
}

/** (a + b) × c */
export function parenthesesProduit(max = 9): Question {
  const a = entier(1, max), b = entier(1, max), c = entier(2, max);
  return questionNombre(CALCULE, `(${a} + ${b}) × ${c}`, (a + b) * c, [
    'On calcule d’abord ce qui est entre parenthèses.',
    `(${a} + ${b}) × ${c} = ${a + b} × ${c}`,
    `= ${(a + b) * c}`,
  ], { notion: 'priorites-parentheses', indices: ['Les parenthèses passent avant tout le reste.', `Commence par calculer ${a} + ${b}.`], pieges: [piege('parentheses-oubliees', a + b * c, `Tu as calculé ${a} + ${b} × ${c} : tu as oublié les parenthèses, il fallait d’abord faire ${a} + ${b}.`)] });
}

/** a − b × c, résultat positif */
function differenceProduit(): Question {
  const b = entier(2, 9), c = entier(2, 9), a = b * c + entier(1, 30);
  return questionNombre(CALCULE, `${a} − ${b} × ${c}`, a - b * c, [
    'La multiplication est prioritaire sur la soustraction.',
    `${a} − ${b} × ${c} = ${a} − ${b * c}`,
    `= ${a - b * c}`,
  ], { notion: 'priorites-produit', indices: ['La multiplication passe avant la soustraction.', `Commence par calculer ${b} × ${c}.`], pieges: [piege('addition-avant-produit', (a - b) * c, `Tu as calculé (${a} − ${b}) × ${c} au lieu de ${a} − ${b} × ${c} : la multiplication passe avant la soustraction.`)] });
}

/** a ÷ b + c × d, divisions exactes */
function quotientEtProduit(): Question {
  const b = entier(2, 9), q = entier(2, 12), a = b * q, c = entier(2, 9), d = entier(2, 9);
  return questionNombre(CALCULE, `${a} ÷ ${b} + ${c} × ${d}`, q + c * d, [
    'Divisions et multiplications d’abord, l’addition ensuite.',
    `${a} ÷ ${b} + ${c} × ${d} = ${q} + ${c * d}`,
    `= ${q + c * d}`,
  ], { notion: 'priorites-produit', indices: ['Divisions et multiplications d’abord, l’addition à la fin.', `Calcule ${a} ÷ ${b} et ${c} × ${d}, puis ajoute.`], pieges: [piege('addition-avant-produit', (q + c) * d, `Tu as calculé (${q} + ${c}) × ${d} : la multiplication ${c} × ${d} passe avant l’addition.`)] });
}

/** a − (b + c) × d, résultat positif */
function differenceParentheses(): Question {
  const b = entier(1, 6), c = entier(1, 6), d = entier(2, 5), a = (b + c) * d + entier(1, 25);
  return questionNombre(CALCULE, `${a} − (${b} + ${c}) × ${d}`, a - (b + c) * d, [
    'D’abord les parenthèses, puis la multiplication, enfin la soustraction.',
    `${a} − (${b} + ${c}) × ${d} = ${a} − ${b + c} × ${d}`,
    `= ${a} − ${(b + c) * d}`,
    `= ${a - (b + c) * d}`,
  ], { notion: 'priorites-parentheses', indices: ['Ordre : parenthèses, puis multiplication, puis soustraction.', `Commence par ${b} + ${c} = ${b + c}.`], pieges: [
    piege('parentheses-oubliees', a - b + c * d, `Tu as calculé ${a} − ${b} + ${c} × ${d} : tu as oublié les parenthèses, il fallait d’abord faire ${b} + ${c}.`),
    piege('addition-avant-produit', (a - (b + c)) * d, `Tu as calculé (${a} − ${b + c}) × ${d} : la multiplication passe avant la soustraction.`),
  ] });
}

/** Division par un décimal : a ÷ 0,5 → on multiplie les deux nombres par 10 ou 100. */
export function divisionDecimal(difficile: boolean): Question {
  const diviseur = difficile ? parmi([0.04, 0.05, 0.08, 0.25, 1.2, 2.5]) : parmi([0.2, 0.4, 0.5, 1.5, 2.5]);
  const quotient = difficile ? parmi([entier(2, 9) * 10, entier(12, 40), decimalUn()]) : entier(2, 20);
  const dividende = arrondi(diviseur * quotient);
  const facteur = String(diviseur).split('.')[1].length === 1 ? 10 : 100;
  const a = arrondi(dividende * facteur), b = arrondi(diviseur * facteur);
  return questionNombre('Calcule.', `${nb(dividende)} ÷ ${nb(diviseur)}`, quotient, [
    `On ne divise pas par un décimal : on multiplie les deux nombres par ${facteur} pour que le diviseur soit entier. Le quotient ne change pas.`,
    `${nb(dividende)} ÷ ${nb(diviseur)} = ${nb(a)} ÷ ${nb(b)}`,
    `= ${nb(quotient)}`,
    `Vérification : ${nb(quotient)} × ${nb(diviseur)} = ${nb(dividende)}`,
  ], { notion: 'division-decimal', indices: ['Rends le diviseur entier : multiplie les deux nombres par 10 ou par 100, le quotient ne change pas.', `${nb(dividende)} ÷ ${nb(diviseur)} = ${nb(a)} ÷ ${nb(b)}`], pieges: [piege('dividende-oublie', arrondi(dividende / b), `Tu as calculé ${nb(dividende)} ÷ ${nb(b)} : si on multiplie le diviseur par ${facteur}, il faut aussi multiplier ${nb(dividende)} par ${facteur}.`)] });
}

function decimalUn(): number {
  return arrondi(entier(11, 49) / 10);
}

/** Piège : a − b + c se calcule de gauche à droite. */
export function gaucheDroiteSoustraction(): Question {
  const a = entier(15, 40), b = entier(3, 12), c = entier(2, 9);
  return questionNombre(CALCULE, `${a} − ${b} + ${c}`, a - b + c, [
    'Il n’y a que des additions et des soustractions : on calcule de gauche à droite.',
    `${a} − ${b} + ${c} = ${a - b} + ${c}`,
    `= ${a - b + c}`,
    `Attention : ce n’est pas ${a} − (${b} + ${c}) = ${a - b - c}.`,
  ], { notion: 'priorites-gauche-droite', indices: ['Additions et soustractions seulement : on calcule de gauche à droite.', `Commence par ${a} − ${b}.`], pieges: [piege('droite-a-gauche', a - (b + c), `Tu as calculé ${a} − (${b} + ${c}) au lieu de ${a} − ${b} + ${c} : sans parenthèses, on calcule de gauche à droite.`)] });
}

/** Piège : a ÷ b × c se calcule de gauche à droite. */
function gaucheDroiteDivision(): Question {
  const b = entier(2, 6), c = entier(2, 5), q = entier(2, 8) * c, a = b * q;
  return questionNombre(CALCULE, `${a} ÷ ${b} × ${c}`, q * c, [
    'Il n’y a que des divisions et des multiplications : on calcule de gauche à droite.',
    `${a} ÷ ${b} × ${c} = ${q} × ${c}`,
    `= ${q * c}`,
    `Attention : ce n’est pas ${a} ÷ (${b} × ${c}).`,
  ], { notion: 'priorites-gauche-droite', indices: ['Divisions et multiplications seulement : on calcule de gauche à droite.', `Commence par ${a} ÷ ${b}.`], pieges: [piege('droite-a-gauche', arrondi(a / (b * c)), `Tu as calculé ${a} ÷ (${b} × ${c}) au lieu de ${a} ÷ ${b} × ${c} : sans parenthèses, on calcule de gauche à droite.`)] });
}

/** Crochets : a × [b − (c + d)] */
function crochets(): Question {
  const c = entier(1, 5), d = entier(1, 5), b = c + d + entier(1, 8), a = entier(2, 6);
  const interieur = b - (c + d);
  return questionNombre(CALCULE, `${a} × [${b} − (${c} + ${d})]`, a * interieur, [
    'On commence par les parenthèses les plus intérieures.',
    `${a} × [${b} − (${c} + ${d})] = ${a} × [${b} − ${c + d}]`,
    `= ${a} × ${interieur}`,
    `= ${a * interieur}`,
  ], { notion: 'priorites-parentheses', indices: ['Commence par les parenthèses les plus intérieures, puis les crochets.', `Calcule d’abord ${c} + ${d}.`], pieges: [piege('moins-devant-parentheses', a * (b - c + d), `Tu as calculé ${a} × [${b} − ${c} + ${d}] : le signe − porte sur toute la parenthèse (${c} + ${d}).`)] });
}

export const priorites = paliers({
  // Découverte : a + b × c et (a + b) × c avec des nombres de 1 à 5.
  decouverte: familles(() => sommeProduit(9, 5), () => parenthesesProduit(5)),
  vert: () => parmi([() => sommeProduit(), () => parenthesesProduit(), differenceProduit])(),
  orange: () => parmi([quotientEtProduit, differenceParentheses, () => divisionDecimal(false), () => sommeProduit()])(),
  rouge: () => parmi([gaucheDroiteSoustraction, gaucheDroiteDivision, crochets, () => divisionDecimal(true)])(),
});
