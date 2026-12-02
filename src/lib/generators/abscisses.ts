/** Repérage sur une droite graduée : lire une abscisse, placer un point au clic. */
import type { Piege, Question } from '../types';
import { paliers, familles } from '../paliers';
import { nb, nbp, arrondi } from '../format';
import { entier, parmi, verifNombre } from '../outils';
import { piege } from '../pieges';
import { figureDroite, lireDroite, repereDroite } from './auto-droites';

const N = 10;

/** Lire l'abscisse de A (réutilise la droite des automatismes, avec la notion du thème). */
export function lireAbscisse(debut: number, pas: number, repere: number, rang: number): Question {
  return { ...lireDroite(debut, pas, N, repere, rang), notion: 'abscisse-lire' };
}

/**
 * Placer le point B d'abscisse donnée : la droite est graduée de `pas` en `pas`
 * à partir de `debut` (étiquettes aux rangs 0 et `repere`).
 */
export function placerAbscisse(debut: number, pas: number, repere: number, rang: number): Question {
  const v = arrondi(debut + rang * pas), fin = arrondi(debut + repere * pas);
  const valeur = (k: number) => arrondi(debut + k * pas);
  const pieges: Piege[] = [];
  // Une graduation comptée pour 1 : l'élève avance de (v − début) graduations.
  const k1 = arrondi(v - debut);
  if (pas !== 1 && Number.isInteger(k1) && k1 >= 0 && k1 <= N) pieges.push(piege('pas-unite', nb(valeur(k1)), `Tu as compté 1 par graduation : ici, une graduation vaut ${nb(pas)}.`));
  // Du mauvais côté de zéro.
  const k2 = arrondi((-v - debut) / pas);
  if (v !== 0 && Number.isInteger(k2) && k2 >= 0 && k2 <= N) pieges.push(piege('signe-oppose', nb(-v), `Tu as placé ${nb(-v)} au lieu de ${nb(v)} : ${v < 0 ? 'un nombre négatif est à gauche de zéro' : 'un nombre positif est à droite de zéro'}.`));
  const zero = arrondi(-debut / pas);
  return {
    enonce: `Place le point B d’abscisse ${nb(v)} sur la droite graduée.`,
    figure: figureDroite({ n: N, etiquettes: [{ rang: 0, texte: nb(debut) }, { rang: repere, texte: nb(fin) }] }),
    reponseAttendue: nb(v),
    verifier: verifNombre(v),
    correction: [
      repere === 1 ? `Une graduation vaut ${nb(fin)} − ${nbp(debut)} = ${nb(pas)}.` : `Entre ${nb(debut)} et ${nb(fin)}, il y a ${repere} intervalles : une graduation vaut ${nb(arrondi(fin - debut))} ÷ ${repere} = ${nb(pas)}.`,
      `${nb(v)} est à ${rang} graduation${rang > 1 ? 's' : ''} de ${nb(debut)} : B est sur la graduation n° ${rang}${zero > 0 && zero <= N && Number.isInteger(zero) ? `, à ${Math.abs(rang - zero)} graduation${Math.abs(rang - zero) > 1 ? 's' : ''} ${rang < zero ? 'à gauche' : 'à droite'} de 0` : ''}.`,
    ],
    variable: null,
    notion: 'abscisse-placer',
    indices: [`Trouve d’abord ce que vaut une graduation.`, `Compte ensuite combien de graduations séparent ${nb(debut)} de ${nb(v)}.`],
    pieges,
    clic: { mode: 'point', ...repereDroite(N), solution: [[rang, 0]], nom: 'B', texte: (i) => nb(valeur(i)), annonce: (i) => `graduation n° ${i}` },
  };
}

const rangLibre = (interdits: number[]) => {
  for (;;) {
    const k = entier(1, N);
    if (!interdits.includes(k)) return k;
  }
};

/** Droite des nombres relatifs : début négatif, zéro sur une graduation. */
function relatifs(pas: number) {
  return { debut: arrondi(-pas * entier(2, 8)), pas };
}

const decouverte = familles(
  () => placerAbscisse(0, 1, 1, rangLibre([1])),
  () => lireAbscisse(0, 1, 1, rangLibre([1])),
);

function vert(): Question {
  const pas = parmi([1, 2, 5, 10]);
  const debut = pas * entier(0, 4);
  return parmi([placerAbscisse, lireAbscisse])(debut, pas, 1, rangLibre([1]));
}

function orange(): Question {
  const { debut, pas } = relatifs(parmi([1, 1, 2, 5]));
  return parmi([placerAbscisse, lireAbscisse])(debut, pas, 1, rangLibre([1, -debut / pas]));
}

function rouge(): Question {
  const { debut, pas } = relatifs(parmi([0.5, 0.1, 0.2, 0.25]));
  const repere = parmi([2, 4, 5].filter((r) => r !== -debut / pas));
  return parmi([placerAbscisse, lireAbscisse])(debut, pas, repere, rangLibre([repere, arrondi(-debut / pas)]));
}

export const abscisses = paliers({ decouverte, vert, orange, rouge });
