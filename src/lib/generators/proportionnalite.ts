/** Proportionnalité : reconnaître une situation, trouver le coefficient, compléter un tableau. */
import type { Piege, Question } from '../types';
import { paliers, familles } from '../paliers';
import { nb, arrondi } from '../format';
import { entier, parmi, pile, questionNombre, questionChoix } from '../outils';
import { piege } from '../pieges';
import { F, txt } from '../fractions';
import { tableau, figureCourbe } from '../figures';

const OUI_NON = ['Oui', 'Non'];
const GRANDEURS: [string, string][] = [
  ['Nombre de cahiers', 'Prix (€)'],
  ['Durée (min)', 'Distance (km)'],
  ['Masse (kg)', 'Prix (€)'],
  ['Nombre de personnes', 'Farine (g)'],
  ['Nombre de paquets', 'Nombre de biscuits'],
];

/** `n` valeurs distinctes entre 1 et `max`, croissantes. */
export function abscisses(n: number, max: number): number[] {
  const s = new Set<number>();
  while (s.size < n) s.add(entier(1, max));
  return [...s].sort((a, b) => a - b);
}

/** y ÷ x écrit simplement : décimal s'il tombe juste, sinon fraction. */
const quotient = (y: number, x: number) => (Number.isInteger(arrondi((y * 1000) / x)) ? nb(y / x) : txt(F(y, x)));

function tab(xs: (number | string)[], ys: (number | string)[], g: [string, string]) {
  return tableau([
    { entete: g[0], valeurs: xs },
    { entete: g[1], valeurs: ys },
  ]);
}

/** Tableau proportionnel (coefficient k) ou non (une case décalée, ou y = x + b). */
export function reconnaitreTableau(xs: number[], ys: number[]): Question {
  const k = ys[0] / xs[0];
  const prop = ys.every((y, i) => Math.abs(y - k * xs[i]) < 1e-9);
  const j = prop ? xs.length - 1 : ys.findIndex((y, i) => Math.abs(y - k * xs[i]) > 1e-9);
  const correction = prop
    ? [`On divise chaque nombre de la 2e ligne par celui du dessus : ${xs.map((x, i) => `${nb(ys[i])} ÷ ${nb(x)} = ${nb(k)}`).join(' ; ')}.`, `On trouve toujours ${nb(k)} : c’est un tableau de proportionnalité, de coefficient ${nb(k)}.`]
    : [`${nb(ys[0])} ÷ ${nb(xs[0])} = ${quotient(ys[0], xs[0])}, mais ${nb(ys[j])} ÷ ${nb(xs[j])} = ${quotient(ys[j], xs[j])}.`, 'On ne multiplie pas toujours par le même nombre : ce n’est pas un tableau de proportionnalité.'];
  const croissant = ys.every((y, i) => i === 0 || y > ys[i - 1]);
  const pieges: Piege[] = !prop && croissant ? [piege('augmente-ensemble', 'Oui', 'Les deux lignes augmentent ensemble, mais ça ne suffit pas : il faut multiplier chaque colonne par le même nombre.')] : [];
  return questionChoix('Ce tableau est-il un tableau de proportionnalité ?', undefined, OUI_NON, prop ? 'Oui' : 'Non', correction, {
    figure: tab(xs, ys, parmi(GRANDEURS)),
    notion: 'proportionnalite-reconnaitre',
    indices: ['Divise chaque nombre de la 2e ligne par le nombre du dessus.', 'Si tu trouves toujours le même nombre, c’est un tableau de proportionnalité.'],
    pieges,
  });
}

/** Tableau de 3 ou 4 colonnes, proportionnel ou non. */
function tableauAuHasard(n: number, xmax: number, kmax: number, decimal = false): Question {
  const xs = abscisses(n, xmax);
  const k = decimal && pile() ? parmi([1.5, 2.5, 0.5, 1.2]) : entier(2, kmax);
  let ys = xs.map((x) => arrondi(k * x));
  if (pile()) {
    if (pile()) {
      const b = entier(1, 6);
      ys = xs.map((x) => x + b);
    } else {
      const j = entier(1, n - 1);
      ys[j] = arrondi(ys[j] + parmi([-2, -1, 1, 2, 3]));
      if (j < n - 1 && ys[j] >= ys[j + 1]) ys[j] = arrondi(ys[j + 1] - 1);
      if (ys[j] <= ys[j - 1]) return tableauAuHasard(n, xmax, kmax, decimal);
    }
  }
  return reconnaitreTableau(xs, ys);
}

const SITUATIONS: { texte: string; prop: boolean; ensemble?: boolean; pourquoi: string }[] = [
  { texte: 'le prix payé et le nombre de baguettes achetées (toutes au même prix)', prop: true, pourquoi: 'Deux fois plus de baguettes coûtent deux fois plus cher : on multiplie toujours par le prix d’une baguette.' },
  { texte: 'la distance parcourue et la durée du trajet, à vitesse constante', prop: true, pourquoi: 'À vitesse constante, en deux fois plus de temps, on parcourt deux fois plus de distance.' },
  { texte: 'le périmètre d’un carré et la longueur de son côté', prop: true, pourquoi: 'Le périmètre est toujours égal à 4 fois le côté : on multiplie toujours par 4.' },
  { texte: 'la masse de farine et le nombre de crêpes, avec la même recette', prop: true, pourquoi: 'Pour deux fois plus de crêpes, il faut deux fois plus de farine.' },
  { texte: 'le nombre de roues et le nombre de vélos', prop: true, pourquoi: 'Chaque vélo a 2 roues : on multiplie toujours le nombre de vélos par 2.' },
  { texte: 'la taille d’un enfant et son âge', prop: false, ensemble: true, pourquoi: 'Un enfant de 10 ans ne mesure pas deux fois plus qu’un enfant de 5 ans : la taille augmente, mais pas proportionnellement.' },
  { texte: 'l’aire d’un carré et la longueur de son côté', prop: false, ensemble: true, pourquoi: 'Un carré de côté 2 cm a une aire de 4 cm², un carré de côté 4 cm a une aire de 16 cm² : le côté double, l’aire est multipliée par 4.' },
  { texte: 'le prix d’une course de taxi (une somme fixe au départ, puis un prix par kilomètre) et la distance parcourue', prop: false, ensemble: true, pourquoi: 'La somme fixe du départ est payée même pour 0 km : le prix n’est pas proportionnel à la distance.' },
  { texte: 'la pointure et l’âge d’une personne', prop: false, ensemble: true, pourquoi: 'À 30 ans, on ne chausse pas deux fois plus grand qu’à 15 ans : il n’y a pas de coefficient.' },
  { texte: 'la température dehors et l’heure de la journée', prop: false, pourquoi: 'La température monte puis redescend dans la journée : il n’y a pas de coefficient.' },
];

export function situation(i: number): Question {
  const s = SITUATIONS[i];
  return questionChoix(`Y a-t-il proportionnalité entre ${s.texte} ?`, undefined, OUI_NON, s.prop ? 'Oui' : 'Non', [s.pourquoi, s.prop ? 'C’est une situation de proportionnalité.' : 'Ce n’est pas une situation de proportionnalité.'], {
    notion: 'proportionnalite-reconnaitre',
    indices: ['Si l’une des grandeurs double, l’autre double-t-elle aussi ?', 'Pense à un exemple avec des nombres.'],
    pieges: s.ensemble ? [piege('augmente-ensemble', 'Oui', 'Les deux grandeurs augmentent ensemble, mais pas proportionnellement : quand l’une double, l’autre ne double pas.')] : [],
  });
}

/** Graphique : droite passant par l'origine (proportionnel), droite qui n'y passe pas, ou courbe. */
export function graphique(type: 0 | 1 | 2): Question {
  const a = entier(2, 4);
  const b = entier(2, 6);
  const f = [(x: number) => a * x, (x: number) => a * x + b, (x: number) => (x * x) / 2][type];
  const xs = type === 2 ? [0, 2, 4, 6, 8] : [0, 1, 2, 3, 4, 5, 6, 7];
  const pts = xs.map((x) => [x, f(x)] as [number, number]);
  const ymax = 4 * Math.ceil(f(xs[xs.length - 1]) / 4);
  const fig = figureCourbe(pts, { xmax: 8, xpas: 1, ymax, ypas: 2, yetiquette: 2, xnom: 'quantité', ynom: 'prix (€)' }, true);
  const correction = [
    ['Les points sont alignés et la droite passe par l’origine du repère (le point (0 ; 0)).', 'Les points sont alignés, mais pas avec l’origine : pour une quantité 0, le prix vaut ' + nb(b) + '.', 'Les points ne sont pas alignés : ils forment une courbe.'][type],
    type === 0 ? 'C’est une situation de proportionnalité.' : 'Ce n’est pas une situation de proportionnalité.',
  ];
  return questionChoix('Ce graphique représente-t-il une situation de proportionnalité ?', undefined, OUI_NON, type === 0 ? 'Oui' : 'Non', correction, {
    figure: fig,
    notion: 'proportionnalite-reconnaitre',
    indices: ['Une situation de proportionnalité est représentée par des points alignés avec l’origine du repère.', 'Les points sont-ils alignés ? La droite passe-t-elle par le point (0 ; 0) ?'],
    pieges: type === 0 ? [] : [piege('augmente-ensemble', 'Oui', 'Les deux grandeurs augmentent ensemble, mais il faut aussi des points alignés avec l’origine du repère.')],
  });
}

/** Coefficient de proportionnalité d'un tableau. */
export function coefficient(xs: number[], k: number): Question {
  const ys = xs.map((x) => arrondi(k * x));
  return questionNombre('Ce tableau est un tableau de proportionnalité. Par quel nombre multiplie-t-on la 1re ligne pour obtenir la 2e ?', undefined, k, [`On divise un nombre de la 2e ligne par celui du dessus : ${nb(ys[0])} ÷ ${nb(xs[0])} = ${nb(k)}.`, `Vérification : ${xs.slice(1).map((x, i) => `${nb(x)} × ${nb(k)} = ${nb(ys[i + 1])}`).join(' ; ')}.`], {
    figure: tab(xs, ys, parmi(GRANDEURS)),
    notion: 'proportionnalite-coefficient',
    indices: ['Le coefficient est le nombre par lequel on multiplie la 1re ligne.', `Calcule ${nb(ys[0])} ÷ ${nb(xs[0])}.`],
    pieges: [piege('coefficient-inverse', txt(F(xs[0] * 10, Math.round(ys[0] * 10))), `Tu as divisé dans le mauvais sens (${nb(xs[0])} ÷ ${nb(ys[0])}) : on cherche le nombre qui fait passer de la 1re ligne à la 2e.`)],
  });
}

/** Tableau à compléter : la case `j` de la ligne `ligne` (1 ou 2) est inconnue. */
export function completer(xs: number[], k: number, j: number, ligne: 1 | 2): Question {
  const ys = xs.map((x) => arrondi(k * x));
  const a = j === 0 ? 1 : 0; // colonne connue servant au calcul du coefficient
  const v = ligne === 2 ? ys[j] : xs[j];
  const figure = tab(xs.map((x, i) => (ligne === 1 && i === j ? '?' : x)), ys.map((y, i) => (ligne === 2 && i === j ? '?' : y)), parmi(GRANDEURS));
  const correction = [`Coefficient : ${nb(ys[a])} ÷ ${nb(xs[a])} = ${nb(k)} (on multiplie la 1re ligne par ${nb(k)}).`, ligne === 2 ? `On multiplie par ${nb(k)} : ${nb(xs[j])} × ${nb(k)} = ${nb(v)}.` : `On fait l’inverse, on divise par ${nb(k)} : ${nb(ys[j])} ÷ ${nb(k)} = ${nb(v)}.`];
  const pieges = [ligne === 2 ? piege('proportion-additive', arrondi(ys[a] + xs[j] - xs[a]), `Tu as ajouté l’écart (${nb(xs[j])} − ${nb(xs[a])}) : dans un tableau de proportionnalité, on multiplie, on n’ajoute pas.`) : piege('proportion-additive', arrondi(xs[a] + ys[j] - ys[a]), `Tu as ajouté l’écart (${nb(ys[j])} − ${nb(ys[a])}) : dans un tableau de proportionnalité, on multiplie, on n’ajoute pas.`)];
  if (ligne === 1) pieges.push(piege('coefficient-inverse', arrondi(ys[j] * k), `Tu as multiplié par ${nb(k)} : pour remonter de la 2e ligne à la 1re, on divise.`));
  return questionNombre('Ce tableau est un tableau de proportionnalité. Quel nombre faut-il écrire à la place du « ? » ?', undefined, v, correction, {
    figure,
    notion: 'proportionnalite-completer',
    indices: ['Cherche d’abord le coefficient avec une colonne complète.', ligne === 2 ? 'Multiplie ensuite par ce coefficient.' : 'Pour passer de la 2e ligne à la 1re, on divise par le coefficient.'],
    pieges,
  });
}

const OBJETS: [string, string][] = [
  ['cahier', 'cahiers'],
  ['stylo', 'stylos'],
  ['croissant', 'croissants'],
  ['place de cinéma', 'places de cinéma'],
  ['ticket de bus', 'tickets de bus'],
];

/** Quatrième proportionnelle en situation : a objets coûtent a × u ; prix de b objets. */
export function prixQuantite(a: number, b: number, u: number): Question {
  const [s, p] = parmi(OBJETS);
  const pa = arrondi(a * u), r = arrondi(b * u);
  return questionNombre(`${a} ${p} coûtent ${nb(pa)} €. Combien coûtent ${b} ${p} (en €) ?`, undefined, r, [`Le prix est proportionnel au nombre d’objets. Un ${s} coûte ${nb(pa)} ÷ ${a} = ${nb(u)} €.`, `${b} ${p} coûtent ${b} × ${nb(u)} = ${nb(r)} €.`], {
    notion: 'proportionnalite-completer',
    indices: ['Le prix est proportionnel au nombre d’objets.', 'Calcule d’abord le prix d’un seul objet.'],
    pieges: [piege('proportion-additive', arrondi(pa + b - a), `Tu as ajouté ${b - a} € parce qu’il y a ${b - a} ${p} de plus : il faut passer par le prix d’un objet et multiplier.`)],
  });
}

const rangInconnu = (n: number) => entier(0, n - 1);

const decouverte = familles(
  () => tableauAuHasard(3, 6, 5),
  () => coefficient(abscisses(3, 8), entier(2, 5)),
  () => completer(abscisses(3, 8), entier(2, 5), rangInconnu(3), 2),
);

function vert(): Question {
  switch (entier(1, 3)) {
    case 1:
      return tableauAuHasard(parmi([3, 4]), 10, 9);
    case 2:
      return coefficient(abscisses(3, 10), entier(2, 9));
    default:
      return completer(abscisses(4, 10), entier(2, 9), rangInconnu(4), 2);
  }
}

function orange(): Question {
  switch (entier(1, 4)) {
    case 1:
      return situation(entier(0, SITUATIONS.length - 1));
    case 2:
      return coefficient(abscisses(3, 12).map((x) => 2 * x), parmi([1.5, 2.5, 0.5, 1.2, 3.5]));
    case 3:
      return completer(abscisses(4, 12), entier(2, 12), rangInconnu(4), 1);
    default:
      return completer(abscisses(4, 10).map((x) => 2 * x), parmi([1.5, 2.5, 0.5]), rangInconnu(4), 2);
  }
}

function rouge(): Question {
  switch (entier(1, 4)) {
    case 1:
      return graphique(parmi([0, 0, 1, 2] as const));
    case 2: {
      const [a, b] = parmi([[3, 5], [4, 6], [4, 10], [6, 9], [5, 8], [3, 7]]);
      return prixQuantite(a, b, parmi([0.8, 1.2, 1.5, 2.4, 0.6, 3.5, 1.25]));
    }
    case 3:
      return coefficient(abscisses(3, 6).map((x) => 5 * x), parmi([0.4, 0.6, 1.4, 2.2, 0.8]));
    default:
      return completer(abscisses(4, 8).map((x) => 4 * x), parmi([0.75, 1.25, 2.5, 1.5]), rangInconnu(4), pile() ? 1 : 2);
  }
}

export const proportionnalite = paliers({ decouverte, vert, orange, rouge });
