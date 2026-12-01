import type { Question } from '../types';
import { paliers, familles } from '../paliers';
import { nb } from '../format';
import { entier, parmi, verifExpression } from '../outils';
import { piege } from '../pieges';

interface Modele {
  consigne: string;
  /** Réponse attendue, écrite comme on l'afficherait (variable x ou n). */
  reponse: string;
  /** Explication : comment on construit la formule. */
  explication: string[];
  variable?: 'x' | 'n';
  figure?: string;
  /** Indice propre à la question (le premier indice dépend de la notion). */
  indice: string;
  /** Erreurs typiques : [identifiant du piège, réponse fausse, message]. */
  pieges?: [string, string, string][];
}

const DOUBLE_CARRE: [string, string, string] = ['carre-double', 'x²', 'Le double de x, c’est x + x = 2x. x², c’est le carré : x × x.'];
const CARRE_DOUBLE: [string, string, string] = ['carre-double', '2x', 'Le carré de x, c’est x × x = x². 2x, c’est le double : x + x.'];
const sansParentheses = (faux: string, juste: string): [string, string, string] => ['parentheses-oubliees', faux, `Tu as écrit ${faux} : sans parenthèses, seul x est multiplié. Il faut écrire ${juste}.`];
const aireAuLieuPerimetre = (faux: string): [string, string, string] => ['aire-perimetre', faux, `${faux}, c’est l’aire (longueur × largeur). Le périmètre est la somme des longueurs des côtés.`];
const perimetreAuLieuAire = (faux: string): [string, string, string] => ['aire-perimetre', faux, `${faux}, c’est le périmètre (somme des côtés). L’aire, c’est longueur × largeur.`];

/** Aire et périmètre : notion « formule-geometrie » ; le reste : traduire des mots. */
const estGeometrie = (m: Modele) => Boolean(m.figure) || /périmètre|aire/.test(m.consigne);

export function q(m: Modele): Question {
  const v = m.variable ?? 'x';
  const geo = estGeometrie(m);
  return {
    notion: geo ? 'formule-geometrie' : 'formule-traduire',
    indices: [
      geo ? 'Périmètre : la somme des longueurs de tous les côtés. Aire d’un rectangle : longueur × largeur.' : 'Traduis chaque mot par une opération : double → 2 ×, augmenté de → +, diminué de → −, carré → × lui-même.',
      m.indice,
    ],
    enonce: m.consigne,
    figure: m.figure,
    reponseAttendue: m.reponse,
    verifier: verifExpression(m.reponse.replace(/−/g, '-'), 'libre', v),
    correction: [...m.explication, `Réponse : ${m.reponse} (toute écriture égale est acceptée).`],
    variable: v,
    pieges: (m.pieges ?? []).map(([id, reponse, message]) => piege(id, reponse, message)),
  };
}

/** Rectangle SVG avec ses deux côtés annotés. */
function rectangle(longueur: string, largeur: string, carre = false): string {
  const L = carre ? 110 : 190, l = 110;
  return `<svg class="schema" viewBox="0 0 ${L + 90} ${l + 50}" role="img" aria-label="${carre ? 'Carré' : 'Rectangle'} de côtés ${longueur} et ${largeur}">
<rect class="case" x="50" y="10" width="${L}" height="${l}"/>
<text x="${50 + L / 2}" y="${l + 38}" text-anchor="middle" font-size="20">${longueur}</text>
<text x="40" y="${10 + l / 2 + 6}" text-anchor="end" font-size="20">${largeur}</text></svg>`;
}

const MULTIPLES: [number, string][] = [[2, 'double'], [3, 'triple'], [4, 'quadruple']];

/** Découverte : double, triple, augmenté de, diminué de, avec de petits nombres. */
const decouverte = familles(
  () => {
    const [k, nom] = parmi(MULTIPLES);
    return q({ consigne: `Écris le <strong>${nom}</strong> de x.`, reponse: `${k}x`, explication: [`Le ${nom}, c’est ${k} fois le nombre : ${k} × x, qu’on écrit ${k}x.`], indice: `Le ${nom}, c’est ${k} fois le nombre.`, pieges: k === 2 ? [DOUBLE_CARRE] : [] });
  },
  () => {
    const b = entier(1, 9);
    return q({ consigne: `Écris x augmenté de ${b}.`, reponse: `x + ${b}`, explication: [`« Augmenté de ${b} » veut dire qu’on ajoute ${b}.`], indice: `« Augmenté de » veut dire qu’on ajoute.` });
  },
  () => {
    const b = entier(1, 9);
    return q({ consigne: `Écris x diminué de ${b}.`, reponse: `x − ${b}`, explication: [`« Diminué de ${b} » veut dire qu’on enlève ${b}.`], indice: '« Diminué de » veut dire qu’on enlève.' });
  },
);

function vert(): Modele {
  const k = entier(3, 9), b = entier(2, 9);
  return parmi<() => Modele>([
    () => ({ consigne: 'Écris le <strong>double</strong> de x.', reponse: '2x', explication: ['Le double, c’est 2 fois le nombre : 2 × x, qu’on écrit 2x.'], indice: 'Le double, c’est 2 fois le nombre.', pieges: [DOUBLE_CARRE] }),
    () => ({ consigne: 'Écris le <strong>triple</strong> de x.', reponse: '3x', explication: ['Le triple, c’est 3 fois le nombre : 3 × x = 3x.'], indice: 'Le triple, c’est 3 fois le nombre.' }),
    () => ({ consigne: 'Écris le <strong>carré</strong> de x.', reponse: 'x²', explication: ['Le carré, c’est le nombre multiplié par lui-même : x × x = x².'], indice: 'Le carré, c’est le nombre multiplié par lui-même (pas par 2).', pieges: [CARRE_DOUBLE] }),
    () => ({ consigne: 'Écris le <strong>successeur</strong> de l’entier n.', reponse: 'n + 1', variable: 'n', explication: ['Le successeur d’un entier est l’entier qui vient juste après : on ajoute 1.'], indice: 'Le successeur de 7 est 8 : c’est l’entier juste après.' }),
    () => ({ consigne: 'Écris le <strong>prédécesseur</strong> de l’entier n.', reponse: 'n − 1', variable: 'n', explication: ['Le prédécesseur d’un entier est l’entier juste avant : on enlève 1.'], indice: 'Le prédécesseur de 7 est 6 : c’est l’entier juste avant.' }),
    () => ({ consigne: `Écris x augmenté de ${b}.`, reponse: `x + ${b}`, explication: [`« Augmenté de ${b} » veut dire qu’on ajoute ${b}.`], indice: '« Augmenté de » veut dire qu’on ajoute.' }),
    () => ({ consigne: `Écris le produit de x par ${k}.`, reponse: `${k}x`, explication: [`Un produit est le résultat d’une multiplication : x × ${k} = ${k}x.`], indice: 'Un produit est le résultat d’une multiplication. On écrit le nombre devant la lettre.' }),
    () => ({
      consigne: 'Écris le <strong>périmètre</strong> de ce carré de côté x.',
      reponse: '4x',
      figure: rectangle('x', 'x', true),
      explication: ['Un carré a 4 côtés de même longueur x.', 'Périmètre = x + x + x + x = 4x.'],
      indice: 'Un carré a 4 côtés de même longueur x.',
      pieges: [aireAuLieuPerimetre('x²')],
    }),
  ])();
}

function orange(): Modele {
  const k = entier(2, 9), b = entier(2, 9);
  return parmi<() => Modele>([
    () => ({ consigne: `Écris le double de x, augmenté de ${b}.`, reponse: `2x + ${b}`, explication: ['On prend d’abord le double : 2x.', `Puis on ajoute ${b} : 2x + ${b}.`], indice: 'Écris d’abord le double de x, puis ajoute.' }),
    () => ({ consigne: `Écris le triple de la somme de x et de ${b}.`, reponse: `3(x + ${b})`, explication: [`La somme de x et de ${b} : x + ${b}.`, `Son triple : 3 × (x + ${b}) = 3(x + ${b}). Les parenthèses sont indispensables.`], indice: `Écris d’abord la somme de x et de ${b}, puis multiplie-la par 3 : il faut des parenthèses.`, pieges: [sansParentheses(`3x + ${b}`, `3(x + ${b})`)] }),
    () => ({ consigne: `Écris la différence entre x et ${b}, multipliée par ${k}.`, reponse: `${k}(x − ${b})`, explication: [`La différence entre x et ${b} : x − ${b}.`, `Multipliée par ${k} : ${k}(x − ${b}).`], indice: `Écris d’abord la différence x − ${b}, puis multiplie-la : il faut des parenthèses.`, pieges: [sansParentheses(`${k}x − ${b}`, `${k}(x − ${b})`)] }),
    () => ({ consigne: 'Écris la somme d’un nombre x et de son double.', reponse: '3x', explication: ['Le nombre x plus son double 2x : x + 2x = 3x.'], indice: 'Le double de x est 2x. Ajoute-le à x.' }),
    () => ({ consigne: 'Écris la somme de deux entiers consécutifs, le premier étant n.', reponse: '2n + 1', variable: 'n', explication: ['Les deux entiers sont n et n + 1.', 'Leur somme : n + (n + 1) = 2n + 1.'], indice: 'L’entier qui suit n est n + 1.' }),
    () => ({
      consigne: `Écris le <strong>périmètre</strong> de ce rectangle.`,
      reponse: `2x + ${2 * b}`,
      figure: rectangle('x', String(b)),
      explication: [`Le rectangle a deux longueurs x et deux largeurs ${b}.`, `Périmètre = 2 × x + 2 × ${b} = 2x + ${2 * b}, ou encore 2(x + ${b}).`],
      indice: `Le rectangle a deux côtés de longueur x et deux côtés de longueur ${b}.`,
      pieges: [aireAuLieuPerimetre(`${b}x`), ['demi-perimetre', `x + ${b}`, `x + ${b}, c’est seulement deux côtés : le rectangle en a quatre, deux longueurs x et deux largeurs ${b}.`]],
    }),
    () => ({
      consigne: `Écris l’<strong>aire</strong> de ce rectangle.`,
      reponse: `${b}x`,
      figure: rectangle('x', String(b)),
      explication: ['Aire d’un rectangle = longueur × largeur.', `Aire = x × ${b} = ${b}x.`],
      indice: `La longueur est x et la largeur est ${b}.`,
      pieges: [perimetreAuLieuAire(`2x + ${2 * b}`)],
    }),
    () => ({
      consigne: 'Écris l’<strong>aire</strong> de ce carré de côté x.',
      reponse: 'x²',
      figure: rectangle('x', 'x', true),
      explication: ['Aire d’un carré = côté × côté.', 'Aire = x × x = x².'],
      indice: 'Aire d’un carré = côté × côté.',
      pieges: [perimetreAuLieuAire('4x')],
    }),
  ])();
}

function rouge(): Modele {
  const k = entier(2, 6), b = entier(2, 9), d = parmi([0.5, 1.5, 2.5]);
  return parmi<() => Modele>([
    () => ({ consigne: 'Écris la somme de trois entiers consécutifs, le premier étant n.', reponse: '3n + 3', variable: 'n', explication: ['Les trois entiers sont n, n + 1 et n + 2.', 'Leur somme : n + n + 1 + n + 2 = 3n + 3.'], indice: 'Les entiers qui suivent n sont n + 1 et n + 2.' }),
    () => ({ consigne: 'Écris le carré du successeur de n.', reponse: '(n + 1)²', variable: 'n', explication: ['Le successeur de n est n + 1.', 'Son carré : (n + 1)². Les parenthèses sont indispensables : n + 1² vaudrait n + 1.'], indice: 'Écris d’abord le successeur de n, puis mets-le au carré : attention aux parenthèses.', pieges: [['carre-somme', 'n² + 1', 'Tu as écrit n² + 1 : le carré porte sur tout le successeur n + 1, il faut des parenthèses, (n + 1)².']] }),
    () => ({ consigne: 'Écris la différence entre le carré de x et son double.', reponse: 'x² − 2x', explication: ['Le carré de x : x². Son double : 2x.', 'La différence : x² − 2x.'], indice: 'Écris le carré de x et le double de x, puis soustrais.' }),
    () => ({
      consigne: 'Écris l’<strong>aire</strong> de ce rectangle.',
      reponse: `${k}(x + ${b})`,
      figure: rectangle(`x + ${b}`, String(k)),
      explication: ['Aire = longueur × largeur.', `Aire = (x + ${b}) × ${k} = ${k}(x + ${b}) = ${k}x + ${k * b}.`],
      indice: `La longueur est x + ${b} : mets-la entre parenthèses pour la multiplier.`,
      pieges: [sansParentheses(`${k}x + ${b}`, `${k}(x + ${b})`)],
    }),
    () => ({
      consigne: 'Écris le <strong>périmètre</strong> de ce rectangle.',
      reponse: `4x + ${2 * b}`,
      figure: rectangle(`x + ${b}`, 'x'),
      explication: [`Deux longueurs x + ${b} et deux largeurs x.`, `Périmètre = 2(x + ${b}) + 2x = 2x + ${2 * b} + 2x = 4x + ${2 * b}.`],
      indice: `Le rectangle a deux côtés de longueur x + ${b} et deux côtés de longueur x.`,
      pieges: [['demi-perimetre', `2x + ${b}`, `Tu as compté seulement deux côtés (x + ${b} et x) : le rectangle en a quatre.`]],
    }),
    () => ({ consigne: `Un cahier coûte ${nb(d)} € et un stylo coûte x €. Écris le prix de ${k} cahiers et ${b} stylos.`, reponse: `${nb(d * k)} + ${b}x`, explication: [`${k} cahiers : ${k} × ${nb(d)} = ${nb(d * k)} €.`, `${b} stylos : ${b} × x = ${b}x €.`, `Total : ${nb(d * k)} + ${b}x.`], indice: 'Calcule le prix des cahiers, écris celui des stylos avec x, puis additionne.' }),
    () => ({ consigne: 'Écris le périmètre d’un triangle équilatéral de côté x.', reponse: '3x', explication: ['Un triangle équilatéral a 3 côtés de même longueur.', 'Périmètre = x + x + x = 3x.'], indice: 'Un triangle équilatéral a 3 côtés de même longueur.' }),
  ])();
}

/** Une question de la notion demandée, pour l'exemple des fiches méthode. */
export function formuleDeNotion(notion: 'formule-traduire' | 'formule-geometrie'): Question {
  for (;;) {
    const r = q(parmi([vert, orange])());
    if (r.notion === notion) return r;
  }
}

export const formules = paliers({ decouverte, vert: () => q(vert()), orange: () => q(orange()), rouge: () => q(rouge()) });
