/** Automatismes : pourcentages simples (1 %, 10 %, 50 %) et ceux qui s'en déduisent. */
import type { Piege, Question } from '../types';
import { paliers, familles } from '../paliers';
import { nb, arrondi } from '../format';
import { entier, parmi, pile, questionNombre } from '../outils';
import { piege } from '../pieges';

/** « 50 % » avec une espace insécable. */
export const pc = (p: number) => `${p} %`;

/** Comment obtenir p % à partir de 1 %, 10 % ou 50 % : diviseur, puis multiplicateur éventuel. */
const RECETTES: Record<number, { diviseur: number; fois?: number; texte: string }> = {
  50: { diviseur: 2, texte: '50 %, c’est la moitié' },
  10: { diviseur: 10, texte: '10 %, c’est le dixième' },
  1: { diviseur: 100, texte: '1 %, c’est le centième' },
  25: { diviseur: 4, texte: '25 %, c’est le quart' },
  20: { diviseur: 10, fois: 2, texte: '20 %, c’est 2 fois 10 %' },
  30: { diviseur: 10, fois: 3, texte: '30 %, c’est 3 fois 10 %' },
  5: { diviseur: 20, texte: '5 %, c’est la moitié de 10 %' },
  2: { diviseur: 100, fois: 2, texte: '2 %, c’est 2 fois 1 %' },
  75: { diviseur: 4, fois: 3, texte: '75 %, c’est 3 fois le quart' },
};

export const SIMPLES = [1, 10, 50];

/** p % de q. */
export function pourcentage(p: number, q: number): Question {
  const rec = RECETTES[p];
  const r = arrondi((q * p) / 100);
  const correction: string[] = [];
  if (p === 5) correction.push(`10 % de ${nb(q)} = ${nb(q / 10)}`, `5 % en est la moitié : ${nb(q / 10)} ÷ 2 = ${nb(r)}`);
  else if (rec.fois) correction.push(`${rec.texte}.`, `${nb(q)} ÷ ${rec.diviseur} = ${nb(q / rec.diviseur)}, puis ${nb(q / rec.diviseur)} × ${rec.fois} = ${nb(r)}`);
  else correction.push(`${rec.texte} : ${nb(q)} ÷ ${rec.diviseur} = ${nb(r)}`);
  const pieges: Piege[] = [];
  // Erreur fréquente : diviser par le pourcentage lui-même (20 % → ÷ 20), ou se tromper de 10 et 100.
  if (!SIMPLES.includes(p) && Number.isInteger(arrondi((q / p) * 100))) pieges.push(piege('pourcentage-diviseur', arrondi(q / p), `Tu as divisé par ${p} : ${pc(p)}, c’est ${p} pour 100, pas « une part sur ${p} ». ${rec.texte}.`));
  if (p === 10) pieges.push(piege('pourcentage-diviseur', arrondi(q / 100), `Tu as divisé par 100 : c’est 1 % qui est le centième ; 10 %, c’est le dixième.`));
  if (p === 1) pieges.push(piege('pourcentage-diviseur', arrondi(q / 10), `Tu as divisé par 10 : c’est 10 % qui est le dixième ; 1 %, c’est le centième.`));
  return questionNombre('Calcule de tête.', `${pc(p)} de ${nb(q)}`, r, correction, {
    notion: SIMPLES.includes(p) ? 'pourcentage-simple' : 'pourcentage-compose',
    indices: [`${rec.texte}.`, rec.fois ? `Calcule d’abord ${nb(q)} ÷ ${rec.diviseur}, puis multiplie par ${rec.fois}.` : p === 5 ? `Calcule d’abord 10 % de ${nb(q)}.` : `Calcule ${nb(q)} ÷ ${rec.diviseur}.`],
    pieges,
  });
}

const decouverte = familles(
  () => pourcentage(50, 2 * entier(2, 50)),
  () => pourcentage(10, 10 * entier(1, 10)),
);

function vert(): Question {
  switch (entier(1, 3)) {
    case 1:
      return pourcentage(50, 2 * entier(5, 100));
    case 2:
      return pourcentage(10, 10 * entier(2, 50));
    default:
      return pourcentage(1, 100 * entier(2, 20));
  }
}

function orange(): Question {
  switch (entier(1, 4)) {
    case 1:
      return pourcentage(10, entier(11, 99));
    case 2:
      return pourcentage(1, 10 * entier(11, 99));
    case 3:
      return pourcentage(parmi([20, 30]), 10 * entier(2, 30));
    default:
      return pourcentage(25, 4 * entier(2, 25));
  }
}

function rouge(): Question {
  switch (entier(1, 4)) {
    case 1:
      return pourcentage(5, 20 * entier(2, 20));
    case 2:
      return pourcentage(75, 4 * entier(2, 25));
    case 3:
      return pourcentage(parmi([1, 2]), entier(11, 99));
    default:
      return pourcentage(pile() ? 50 : 10, arrondi(entier(11, 99) / 10));
  }
}

export const autoPourcentages = paliers({ decouverte, vert, orange, rouge });
