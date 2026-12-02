/** Volumes : pavé droit et cube, prisme droit à base triangulaire, cylindre (avec π). */
import type { Piege, Question } from '../types';
import { paliers, familles } from '../paliers';
import { nb, arrondi } from '../format';
import { decimal, entier, parmi, pile, questionNombre } from '../outils';
import { piege } from '../pieges';
import { figureSolide } from '../figures-geo';
import { arrondisPi, canoniquePi, textePi, verifPi } from '../mesures';

const U = 'cm';

/** Volume d'un pavé droit (cube si les trois dimensions sont égales). */
export function volumePave(L: number, l: number, h: number): Question {
  const v = arrondi(L * l * h), cube = L === l && l === h;
  return questionNombre(`Calcule le volume de ce ${cube ? 'cube' : 'pavé droit'}, en ${U}³.`, undefined, v, [cube ? `Volume d’un cube = côté × côté × côté.` : `Volume d’un pavé droit = longueur × largeur × hauteur.`, `${nb(L)} × ${nb(l)} × ${nb(h)} = ${nb(v)} : le volume est ${nb(v)}\u00a0${U}³.`], {
    figure: figureSolide(cube ? 'cube' : 'pave', [nb(L), nb(l), nb(h)], U),
    notion: 'volume-pave',
    indices: ['Le volume compte les cubes de 1 cm de côté qu’on peut ranger dans le solide.', cube ? 'Multiplie le côté trois fois par lui-même.' : 'Multiplie les trois dimensions : longueur, largeur et hauteur.'],
    pieges: [piege('somme-au-lieu-produit', arrondi(L + l + h), `Tu as additionné les dimensions : le volume s’obtient en les multipliant.`)],
  });
}

/** Volume d'un prisme droit à base triangulaire : base b, hauteur du triangle hb, longueur du prisme p. */
export function volumePrisme(b: number, hb: number, p: number): Question {
  const base = arrondi((b * hb) / 2), v = arrondi(base * p);
  return questionNombre(`Calcule le volume de ce prisme droit, en ${U}³.`, undefined, v, [`Volume d’un prisme droit = aire de la base × hauteur du prisme. La base est un triangle : ${nb(b)} × ${nb(hb)} ÷ 2 = ${nb(base)}\u00a0${U}².`, `${nb(base)} × ${nb(p)} = ${nb(v)} : le volume est ${nb(v)}\u00a0${U}³.`], {
    figure: figureSolide('prisme', [nb(b), nb(hb), nb(p)], U),
    notion: 'volume-prisme',
    indices: ['Volume d’un prisme droit = aire de la base × hauteur du prisme (la longueur des arêtes qui relient les deux bases).', 'La base est un triangle : son aire est base × hauteur ÷ 2.'],
    pieges: [piege('triangle-sans-moitie', arrondi(b * hb * p), `L’aire du triangle de base est ${nb(b)} × ${nb(hb)} ÷ 2 : tu as oublié de diviser par 2.`)],
  });
}

/** Volume d'un cylindre de rayon r (ou de diamètre, si `diametre`) et de hauteur h. */
export function volumeCylindre(mesure: number, diametre: boolean, h: number, exacte: boolean): Question {
  const r = diametre ? arrondi(mesure / 2) : mesure, k = arrondi(r * r * h);
  const ecrire = (c: number) => (exacte ? textePi(c) : nb(arrondisPi(c)[0]));
  const pieges: Piege[] = [piege('aire-perimetre', ecrire(arrondi(2 * r * h)), `Tu as utilisé 2 × π × rayon (le périmètre du cercle) : l’aire de la base est π × rayon × rayon.`)];
  if (diametre) pieges.push(piege('diametre-rayon', ecrire(arrondi(mesure * mesure * h)), `${nb(mesure)}\u00a0${U} est le diamètre : le rayon est la moitié, ${nb(r)}\u00a0${U}.`));
  return {
    enonce: `Calcule le volume de ce cylindre${diametre ? ` (diamètre ${nb(mesure)}\u00a0${U})` : ''}. ${exacte ? `Donne la valeur exacte, en ${U}³, avec π.` : `Donne une valeur arrondie au dixième, en ${U}³ (touche π, ou π ≈ 3,14).`}`,
    figure: figureSolide('cylindre', [nb(r), nb(h)], U),
    reponseAttendue: ecrire(k),
    verifier: verifPi(k, exacte),
    canonique: canoniquePi,
    correction: [
      `Volume d’un cylindre = aire de la base × hauteur, et l’aire de la base est π × rayon × rayon${diametre ? ` (rayon = ${nb(mesure)} ÷ 2 = ${nb(r)}\u00a0${U})` : ''}.`,
      `π × ${nb(r)} × ${nb(r)} × ${nb(h)} = ${textePi(k)}${exacte ? '' : ` ≈ ${nb(arrondisPi(k)[0])}`} : le volume est ${exacte ? '' : 'environ '}${ecrire(k)}\u00a0${U}³.`,
    ],
    variable: null,
    notion: 'volume-cylindre',
    indices: ['Volume d’un cylindre = aire du disque de base × hauteur.', `L’aire du disque de base est π × rayon × rayon${diametre ? ' ; le rayon est la moitié du diamètre' : ''}.`],
    pieges,
  };
}

const decouverte = familles(
  () => volumePave(entier(2, 6), entier(2, 5), entier(2, 5)),
  () => volumePrisme(2 * entier(1, 4), entier(2, 6), entier(2, 8)),
  () => volumeCylindre(entier(1, 5), false, entier(2, 9), true),
);

function vert(): Question {
  return parmi([
    () => volumePave(entier(3, 12), entier(2, 8), entier(2, 10)),
    () => {
      const c = entier(2, 10);
      return volumePave(c, c, c);
    },
    () => volumePrisme(entier(2, 8), 2 * entier(1, 5), entier(3, 12)),
    () => volumeCylindre(entier(2, 8), false, entier(2, 12), true),
  ])();
}

function orange(): Question {
  return parmi([
    () => volumePave(decimal(2, 10), entier(2, 8), entier(2, 6)),
    () => volumePrisme(entier(3, 12), entier(3, 9), entier(4, 15)),
    () => volumeCylindre(2 * entier(2, 8), true, entier(2, 15), true),
  ])();
}

function rouge(): Question {
  return parmi([
    () => volumePave(decimal(2, 10), decimal(2, 6), entier(2, 9)),
    () => volumePrisme(decimal(2, 9), entier(2, 8), entier(3, 15)),
    () => (pile() ? volumeCylindre(entier(2, 10), false, entier(2, 20), false) : volumeCylindre(2 * entier(2, 10), true, decimal(2, 12), false)),
  ])();
}

export const volumes = paliers({ decouverte, vert, orange, rouge });
