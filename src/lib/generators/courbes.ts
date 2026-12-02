/** Fonctions (première approche) : lire une courbe (image, antécédent, maximum), « en fonction de ». */
import type { Piege, Question } from '../types';
import { paliers, familles } from '../paliers';
import { nb } from '../format';
import { entier, parmi, pile, questionNombre, questionChoix } from '../outils';
import { piege } from '../pieges';
import { figureCourbe, type Axes } from '../figures';

/** Une situation : nom des grandeurs, unités, et forme de la courbe. */
interface Situation {
  /** Courbe croissante (un antécédent unique) ou qui monte puis descend (un maximum). */
  croissante: boolean;
  xnom: string;
  ynom: string;
  /** « la température », « la hauteur de la plante ». */
  grandeur: string;
  /** « au bout de 3 h » : temps écrit avec son unité. */
  quand: (x: number) => string;
  /** Unité de la grandeur : « °C », « cm ». */
  unite: string;
  /** Question « À quel moment… ? » complète. */
  quelMoment: string;
}

export const SITUATIONS: Situation[] = [
  { croissante: false, xnom: 'temps (h)', ynom: 'température (°C)', grandeur: 'la température', quand: (x) => `au bout de ${x} h`, unite: '°C', quelMoment: 'Au bout de combien d’heures' },
  { croissante: true, xnom: 'temps (semaines)', ynom: 'hauteur (cm)', grandeur: 'la hauteur de la plante', quand: (x) => `au bout de ${x} semaine${x > 1 ? 's' : ''}`, unite: 'cm', quelMoment: 'Au bout de combien de semaines' },
  { croissante: true, xnom: 'temps (min)', ynom: 'distance (km)', grandeur: 'la distance parcourue', quand: (x) => `au bout de ${x} min`, unite: 'km', quelMoment: 'Au bout de combien de minutes' },
  { croissante: false, xnom: 'temps (s)', ynom: 'hauteur (m)', grandeur: 'la hauteur du ballon', quand: (x) => `au bout de ${x} s`, unite: 'm', quelMoment: 'Au bout de combien de secondes' },
];

/** Grille selon le palier : écart des lignes, nombre de lignes en tout, étiquettes. */
interface Grille {
  ypas: number;
  lignes: number;
  yetiquette: number;
}

/** Valeurs aux abscisses 0 à 8 : croissantes, ou montant puis descendant (maximum unique). */
export function valeurs(croissante: boolean, g: Grille): number[] {
  for (;;) {
    const v: number[] = [entier(croissante ? 0 : 1, 3)];
    const sommet = entier(3, 5);
    for (let x = 1; x <= 8; x++) v.push(v[x - 1] + (croissante || x <= sommet ? entier(1, 2) : -entier(1, 2)));
    if (Math.max(...v) <= g.lignes && Math.min(...v) >= 0) return v.map((k) => k * g.ypas);
  }
}

function axes(s: Situation, g: Grille): Axes {
  return { xmax: 8, xpas: 1, ymax: g.lignes * g.ypas, ypas: g.ypas, yetiquette: g.yetiquette, xnom: s.xnom, ynom: s.ynom };
}

const indiceGrille = (g: Grille) => (g.ypas === 1 ? 'Sur l’axe vertical, une ligne de la grille vaut 1.' : `Sur l’axe vertical, une ligne de la grille vaut ${nb(g.ypas)} : regarde les nombres écrits.`);

/** Lire l'image : la valeur de la grandeur à l'instant x. */
export function lireImage(s: Situation, ys: number[], g: Grille, x: number): Question {
  const y = ys[x];
  const pieges: Piege[] = [];
  if (g.ypas !== 1) pieges.push(piege('pas-unite', y / g.ypas, `Tu as compté les lignes de la grille une par une : une ligne vaut ${nb(g.ypas)}.`));
  const memes = ys.map((v, i) => (v === x ? i : -1)).filter((i) => i >= 0);
  if (memes.length === 1) pieges.push(piege('image-antecedent', memes[0], `Tu as cherché ${x} sur l’axe vertical : ${x} est un temps, il se lit sur l’axe horizontal.`));
  return questionNombre(`Ce graphique donne ${s.grandeur} en fonction du temps. Quelle est ${s.grandeur} ${s.quand(x)} (en ${s.unite}) ?`, undefined, y, [`On part de ${x} sur l’axe horizontal (${s.xnom}), on monte jusqu’à la courbe, puis on lit sur l’axe vertical.`, `${s.grandeur[0].toUpperCase()}${s.grandeur.slice(1)} ${s.quand(x)} est ${nb(y)} ${s.unite}.`], {
    figure: figureCourbe(ys.map((v, i) => [i, v]), axes(s, g)),
    notion: 'courbe-image',
    indices: [`Pars de ${x} sur l’axe horizontal et monte jusqu’à la courbe.`, indiceGrille(g)],
    pieges,
  });
}

/** Lire un antécédent (courbe croissante) : à quel moment la grandeur vaut-elle v ? */
export function lireAntecedent(s: Situation, ys: number[], g: Grille, x: number): Question {
  const v = ys[x];
  const pieges: Piege[] = v <= 8 && v !== x ? [piege('image-antecedent', ys[v], `Tu as lu la courbe pour ${v} sur l’axe horizontal : ici, ${nb(v)} ${s.unite} se cherche sur l’axe vertical.`)] : [];
  return questionNombre(`Ce graphique donne ${s.grandeur} en fonction du temps. ${s.quelMoment} ${s.grandeur} atteint-elle ${nb(v)} ${s.unite} ?`, undefined, x, [`On part de ${nb(v)} sur l’axe vertical (${s.ynom}), on va horizontalement jusqu’à la courbe, puis on descend sur l’axe horizontal.`, `On lit ${x} : c’est ${s.quand(x)}.`], {
    figure: figureCourbe(ys.map((y, i) => [i, y]), axes(s, g)),
    notion: 'courbe-antecedent',
    indices: [`Cette fois, pars de ${nb(v)} sur l’axe vertical.`, 'Va jusqu’à la courbe, puis descends sur l’axe horizontal.'],
    pieges,
  });
}

/** Lire le maximum : à quel moment la grandeur est-elle la plus grande ? */
export function lireMaximum(s: Situation, ys: number[], g: Grille): Question {
  const m = Math.max(...ys), x = ys.indexOf(m);
  return questionNombre(`Ce graphique donne ${s.grandeur} en fonction du temps. ${s.quelMoment} ${s.grandeur} est-elle la plus grande ?`, undefined, x, [`Le point le plus haut de la courbe correspond à ${nb(m)} ${s.unite}.`, `On descend sur l’axe horizontal : on lit ${x}.`], {
    figure: figureCourbe(ys.map((y, i) => [i, y]), axes(s, g)),
    notion: 'courbe-antecedent',
    indices: ['Cherche le point le plus haut de la courbe.', 'La réponse est un temps : lis-la sur l’axe horizontal.'],
    pieges: [piege('image-antecedent', m, `${nb(m)} ${s.unite}, c’est la plus grande valeur : la question demande à quel moment, il faut lire l’axe horizontal.`)],
  });
}

/** Vocabulaire : quelle grandeur est donnée en fonction de quelle autre ? */
export function enFonctionDe(s: Situation, ys: number[], g: Grille): Question {
  const temps = 'le temps';
  const choix = [`${s.grandeur[0].toUpperCase()}${s.grandeur.slice(1)} en fonction du temps`, `Le temps en fonction de ${s.grandeur}`];
  return questionChoix('Que représente ce graphique ?', undefined, choix, choix[0], [`On lit ${s.grandeur} sur l’axe vertical et ${temps} sur l’axe horizontal.`, `Le graphique donne ${s.grandeur} en fonction du temps : on choisit un temps, on lit la valeur correspondante.`], {
    figure: figureCourbe(ys.map((y, i) => [i, y]), axes(s, g)),
    notion: 'courbe-image',
    indices: ['La grandeur qu’on choisit est sur l’axe horizontal.', 'La grandeur lue « en fonction de » l’autre est sur l’axe vertical.'],
  });
}

const GRILLES: Record<'simple' | 'moyen' | 'difficile', Grille> = {
  simple: { ypas: 1, lignes: 12, yetiquette: 2 },
  moyen: { ypas: 2, lignes: 15, yetiquette: 5 },
  difficile: { ypas: 5, lignes: 14, yetiquette: 2 },
};

type Type = 'image' | 'antecedent' | 'maximum' | 'vocabulaire';

function tirer(g: Grille, types: Type[]): Question {
  const type = parmi(types);
  const s = parmi(SITUATIONS.filter((x) => (type === 'antecedent' ? x.croissante : type === 'maximum' ? !x.croissante : true)));
  const ys = valeurs(s.croissante, g);
  switch (type) {
    case 'image':
      return lireImage(s, ys, g, entier(1, 8));
    case 'antecedent':
      return lireAntecedent(s, ys, g, entier(1, 8));
    case 'maximum':
      return lireMaximum(s, ys, g);
    default:
      return enFonctionDe(s, ys, g);
  }
}

const decouverte = familles(
  () => tirer(GRILLES.simple, ['image']),
  () => tirer(GRILLES.simple, ['vocabulaire']),
);

const vert = () => tirer(GRILLES.simple, ['image', 'image', 'antecedent', 'vocabulaire']);
const orange = () => tirer(pile() ? GRILLES.moyen : GRILLES.simple, ['image', 'antecedent', 'maximum']);
const rouge = () => tirer(parmi([GRILLES.moyen, GRILLES.difficile]), ['image', 'antecedent', 'maximum']);

export const courbes = paliers({ decouverte, vert, orange, rouge });
