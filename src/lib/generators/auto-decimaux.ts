/** Automatismes : calcul mental sur les nombres décimaux. */
import type { Piege, Question } from '../types';
import { paliers, familles } from '../paliers';
import { nb, arrondi } from '../format';
import { entier, parmi, pile, questionNombre } from '../outils';
import { piege } from '../pieges';

/** « 1 dixième », « 3 dixièmes ». */
const dixiemes = (k: number) => `${k} dixième${k > 1 ? 's' : ''}`;

const RANGS: Record<number, string> = { 10: '1 rang', 100: '2 rangs', 1000: '3 rangs' };

/** x × 10, 100, 1000 ou x ÷ 10, 100, 1000. */
export function foisPuissanceDix(x: number, k: 10 | 100 | 1000, fois: boolean): Question {
  const r = arrondi(fois ? x * k : x / k);
  const faux = arrondi(fois ? x / k : x * k);
  return questionNombre('Calcule de tête.', `${nb(x)} ${fois ? '×' : '÷'} ${k}`, r, [
    `${fois ? 'Multiplier' : 'Diviser'} par ${k} : chaque chiffre devient ${k} fois plus ${fois ? 'grand' : 'petit'}, la virgule se déplace de ${RANGS[k]} vers la ${fois ? 'droite' : 'gauche'}.`,
    `${nb(x)} ${fois ? '×' : '÷'} ${k} = ${nb(r)}`,
  ], {
    notion: 'decimaux-10-100-1000',
    indices: [fois ? 'Le résultat doit être plus grand que le nombre de départ.' : 'Le résultat doit être plus petit que le nombre de départ.', `Déplace la virgule de ${RANGS[k]} vers la ${fois ? 'droite' : 'gauche'} (ajoute des zéros si besoin).`],
    pieges: [piege('virgule-sens', faux, `Tu as trouvé ${nb(faux)} : en ${fois ? 'multipliant' : 'divisant'} par ${k}, le nombre devient plus ${fois ? 'grand' : 'petit'}, la virgule va vers la ${fois ? 'droite' : 'gauche'}.`)],
  });
}

/** a + b ou a − b avec des décimaux. */
export function sommeDecimaux(a: number, b: number, moins = false): Question {
  const r = arrondi(moins ? a - b : a + b);
  const pieges: Piege[] = [];
  // 0,7 + 0,5 écrit 0,12 : les dixièmes additionnés comme des entiers, sans retenue.
  const da = Math.round((a % 1) * 10), db = Math.round((b % 1) * 10);
  const unDixieme = (v: number) => Math.abs(v * 10 - Math.round(v * 10)) < 1e-9;
  if (!moins && unDixieme(a) && unDixieme(b) && da + db >= 10) {
    const faux = arrondi(Math.floor(a) + Math.floor(b) + (da + db) / 100);
    pieges.push(piege('retenue-decimale', faux, `Tu as écrit ${nb(faux)} : ${dixiemes(da)} + ${dixiemes(db)} = ${dixiemes(da + db)}, soit 1 unité${da + db > 10 ? ` et ${dixiemes(da + db - 10)}` : ''}.`));
  }
  const ia = Math.floor(a), ib = Math.floor(b);
  const correction = moins
    ? [`${nb(a)} − ${nb(b)} = ${nb(r)}`, `Vérification : ${nb(r)} + ${nb(b)} = ${nb(a)}`]
    : [`Unités : ${ia} + ${ib} = ${ia + ib} ; après la virgule : ${nb(a - ia)} + ${nb(b - ib)} = ${nb(a - ia + b - ib)}`, `${nb(a)} + ${nb(b)} = ${ia + ib} + ${nb(a - ia + b - ib)} = ${nb(r)}`];
  return questionNombre('Calcule de tête.', `${nb(a)} ${moins ? '−' : '+'} ${nb(b)}`, r, correction, {
    notion: 'decimaux-addition',
    indices: ['Aligne les virgules : unités avec unités, dixièmes avec dixièmes.', '10 dixièmes font 1 unité.'],
    pieges,
  });
}

/** d × n, avec d décimal. */
export function produitDecimal(d: number, n: number): Question {
  const r = arrondi(d * n);
  return questionNombre('Calcule de tête.', `${nb(d)} × ${nb(n)}`, r, [
    d === 0.5 ? `Multiplier par 0,5, c’est prendre la moitié : ${nb(n)} ÷ 2 = ${nb(r)}` : `${nb(d)} × ${nb(n)} = ${nb(r)}`,
  ], {
    notion: 'decimaux-produit',
    indices: [d === 0.5 ? 'Multiplier par 0,5, c’est prendre la moitié.' : 'Calcule d’abord sans les virgules.', 'Le résultat a autant de chiffres après la virgule que les deux facteurs ensemble.'],
    pieges: [piege('virgule-produit', arrondi(r * 10), `Tu as trouvé ${nb(r * 10)} : il faut garder autant de chiffres après la virgule que dans les facteurs.`)],
  });
}

/** Découverte : dixièmes écrits en toutes lettres, pas encore de virgule dans l'énoncé. */
function dixiemesEnLettres(a: number, b: number): Question {
  const r = arrondi((a + b) / 10);
  return questionNombre(`Combien font ${dixiemes(a)} + ${dixiemes(b)} ? Écris le résultat avec une virgule.`, undefined, r, [`${dixiemes(a)} + ${dixiemes(b)} = ${dixiemes(a + b)}`, `${dixiemes(a + b)} = ${nb(r)}`], {
    notion: 'decimaux-addition',
    indices: ['Un dixième s’écrit 0,1.', '10 dixièmes font 1 unité.'],
  });
}

function foisDixiemes(k: number, d: number): Question {
  const r = arrondi((k * d) / 10);
  return questionNombre(`Combien font ${k} fois ${dixiemes(d)} ? Écris le résultat avec une virgule.`, undefined, r, [`${k} × ${dixiemes(d)} = ${dixiemes(k * d)}`, `${dixiemes(k * d)} = ${nb(r)}`], {
    notion: 'decimaux-produit',
    indices: [`Compte d’abord en dixièmes : ${k} × ${d}.`, '10 dixièmes font 1 unité.'],
  });
}

const decouverte = familles(
  () => foisPuissanceDix(parmi([1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 13, 25, 37, 45]), 10, false),
  () => dixiemesEnLettres(entier(1, 6), entier(1, 6)),
  () => foisDixiemes(entier(2, 5), entier(1, 4)),
);

/** Décimal à un chiffre après la virgule, non entier. */
const unDixieme = (a: number, b: number) => {
  for (;;) {
    const v = entier(a * 10, b * 10) / 10;
    if (!Number.isInteger(v)) return v;
  }
};

function vert(): Question {
  switch (entier(1, 3)) {
    case 1:
      return foisPuissanceDix(unDixieme(1, 20), parmi([10, 100] as const), pile());
    case 2:
      return sommeDecimaux(unDixieme(0, 5), unDixieme(0, 5));
    default:
      return produitDecimal(0.5, 2 * entier(2, 20));
  }
}

function orange(): Question {
  switch (entier(1, 4)) {
    case 1:
      return foisPuissanceDix(arrondi(entier(101, 999) / 100), parmi([10, 100, 1000] as const), pile());
    case 2: {
      const a = unDixieme(2, 10), b = unDixieme(0, 2);
      return sommeDecimaux(a, b, a > b && pile());
    }
    case 3:
      return sommeDecimaux(1, arrondi(entier(1, 99) / 100), true);
    default:
      return produitDecimal(parmi([0.1, 0.2, 0.3, 0.4, 0.5]), entier(3, 9));
  }
}

function rouge(): Question {
  switch (entier(1, 4)) {
    case 1:
      return foisPuissanceDix(arrondi(entier(1, 99) / 100), parmi([10, 100, 1000] as const), false);
    case 2: {
      const a = unDixieme(1, 10), b = arrondi(entier(101, 999) / 100);
      return sommeDecimaux(a, b, a > b && pile());
    }
    case 3:
      return produitDecimal(parmi([0.2, 0.3, 0.4, 0.5, 0.6, 0.7]), parmi([0.2, 0.3, 0.4, 0.5]));
    default:
      return produitDecimal(parmi([0.25, 2.5, 1.5]), 2 * entier(2, 12));
  }
}

export const autoDecimaux = paliers({ decouverte, vert, orange, rouge });
