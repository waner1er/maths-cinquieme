/** Aires : triangle, parallélogramme, disque (valeur exacte avec π ou arrondi annoncé). */
import type { Piege, Question } from '../types';
import { paliers, familles } from '../paliers';
import { nb, arrondi } from '../format';
import { decimal, entier, parmi, pile, questionNombre } from '../outils';
import { piege } from '../pieges';
import { figureDisque, figureParallelogramme, figureTriangle } from '../figures-geo';
import { arrondisPi, canoniquePi, textePi, verifPi } from '../mesures';

const U = 'cm';

/** Aire d'un triangle de base b et de hauteur h ; `autre` : longueur d'un autre côté, dessinée pour distraire. */
export function aireTriangle(b: number, h: number, autre?: number): Question {
  const a = arrondi((b * h) / 2);
  const pieges: Piege[] = [piege('triangle-sans-moitie', arrondi(b * h), `Tu as calculé base × hauteur = ${nb(b * h)} : c’est l’aire du rectangle, il faut encore diviser par 2.`)];
  if (autre) pieges.push(piege('cote-au-lieu-hauteur', arrondi((b * autre) / 2), `${nb(autre)}\u00a0cm est la longueur d’un côté, pas la hauteur : la hauteur est le segment en pointillés, perpendiculaire à la base.`));
  return questionNombre(`Calcule l’aire de ce triangle, en ${U}².`, undefined, a, [`Aire d’un triangle = base × hauteur ÷ 2.`, `${nb(b)} × ${nb(h)} ÷ 2 = ${nb(b * h)} ÷ 2 = ${nb(a)} : l’aire est ${nb(a)}\u00a0${U}².`], {
    figure: figureTriangle(nb(b), nb(h), U, autre ? nb(autre) : undefined),
    notion: 'aire-triangle',
    indices: ['Un triangle, c’est la moitié d’un rectangle qui a même base et même hauteur.', 'Multiplie la base par la hauteur (en pointillés), puis divise par 2.'],
    pieges,
  });
}

/** Aire d'un parallélogramme de base b et de hauteur h ; `oblique` : le côté penché, dessiné aussi. */
export function aireParallelogramme(b: number, h: number, oblique?: number): Question {
  const a = arrondi(b * h);
  const pieges: Piege[] = oblique ? [piege('cote-au-lieu-hauteur', arrondi(b * oblique), `${nb(oblique)}\u00a0cm est la longueur du côté penché, pas la hauteur : la hauteur est perpendiculaire à la base (en pointillés).`)] : [];
  pieges.push(piege('triangle-sans-moitie', arrondi(a / 2), `Pas de division par 2 pour un parallélogramme : son aire est base × hauteur, comme un rectangle.`));
  return questionNombre(`Calcule l’aire de ce parallélogramme, en ${U}².`, undefined, a, [`Aire d’un parallélogramme = base × hauteur.`, `${nb(b)} × ${nb(h)} = ${nb(a)} : l’aire est ${nb(a)}\u00a0${U}².`], {
    figure: figureParallelogramme(nb(b), nb(h), U, oblique ? nb(oblique) : undefined),
    notion: 'aire-parallelogramme',
    indices: ['En découpant un triangle et en le déplaçant, un parallélogramme devient un rectangle.', 'Multiplie la base par la hauteur (le segment en pointillés).'],
    pieges,
  });
}

/**
 * Aire d'un disque. `mesure` : le rayon, ou le diamètre si `diametre`.
 * `exacte` : réponse avec π ; sinon arrondi au dixième.
 */
export function aireDisque(mesure: number, diametre: boolean, exacte: boolean): Question {
  const r = diametre ? arrondi(mesure / 2) : mesure, k = arrondi(r * r);
  const consigne = exacte ? `Donne la valeur exacte, en ${U}², avec π (par exemple 7π).` : `Donne une valeur arrondie au dixième, en ${U}² (touche π de la calculatrice, ou π ≈ 3,14).`;
  const ecrire = (c: number) => (exacte ? textePi(c) : nb(arrondisPi(c)[0]));
  const pieges: Piege[] = [piege('aire-perimetre', ecrire(arrondi(2 * r)), `Tu as calculé 2 × π × rayon : c’est le périmètre du cercle. L’aire, c’est π × rayon × rayon.`)];
  if (diametre) pieges.push(piege('diametre-rayon', ecrire(arrondi(mesure * mesure)), `${nb(mesure)}\u00a0${U} est le diamètre : le rayon est la moitié, ${nb(r)}\u00a0${U}.`));
  const fin = exacte ? `L’aire exacte est ${textePi(k)}\u00a0${U}².` : `${nb(k)} × π ≈ ${nb(arrondisPi(k)[0])} : l’aire est environ ${nb(arrondisPi(k)[0])}\u00a0${U}² (avec π ≈ 3,14 : ${nb(arrondisPi(k)[1])}\u00a0${U}²).`;
  return {
    enonce: `Calcule l’aire de ce disque. ${consigne}`,
    figure: figureDisque(nb(mesure), U, diametre),
    reponseAttendue: exacte ? textePi(k) : nb(arrondisPi(k)[0]),
    verifier: verifPi(k, exacte),
    canonique: canoniquePi,
    correction: [...(diametre ? [`Le rayon est la moitié du diamètre : ${nb(mesure)} ÷ 2 = ${nb(r)}\u00a0${U}.`] : []), `Aire d’un disque = π × rayon × rayon = π × ${nb(r)} × ${nb(r)} = ${textePi(k)}.`, fin],
    variable: null,
    notion: 'aire-disque',
    indices: [diametre ? 'Attention : la mesure donnée est celle du diamètre. Le rayon en est la moitié.' : 'Aire d’un disque = π × rayon × rayon.', exacte ? `Calcule rayon × rayon, puis écris le résultat suivi de π.` : 'Calcule π × rayon × rayon à la calculatrice, puis arrondis au dixième.'],
    pieges,
  };
}

const decouverte = familles(
  () => aireTriangle(2 * entier(1, 6), entier(2, 9)),
  () => aireParallelogramme(entier(2, 9), entier(2, 9)),
  () => aireDisque(entier(1, 9), false, true),
);

function vert(): Question {
  return parmi([() => aireTriangle(entier(3, 12), 2 * entier(2, 6)), () => aireParallelogramme(entier(3, 15), entier(2, 12)), () => aireDisque(entier(2, 12), false, true)])();
}

function orange(): Question {
  return parmi([
    () => {
      const b = entier(4, 15), h = entier(3, 10);
      return aireTriangle(b, h, h + entier(1, 4));
    },
    () => {
      const h = entier(3, 10);
      return aireParallelogramme(entier(4, 15), h, h + entier(1, 4));
    },
    () => aireDisque(2 * entier(2, 10), true, true),
  ])();
}

function rouge(): Question {
  return parmi([
    () => {
      const h = decimal(2, 9);
      return aireTriangle(entier(3, 14), h, arrondi(h + entier(1, 3)));
    },
    () => {
      const h = decimal(2, 8);
      return aireParallelogramme(decimal(3, 12), h, arrondi(h + entier(1, 3)));
    },
    () => (pile() ? aireDisque(entier(2, 15), false, false) : aireDisque(2 * entier(2, 12), true, false)),
  ])();
}

export const aires = paliers({ decouverte, vert, orange, rouge });
