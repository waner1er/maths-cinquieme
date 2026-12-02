/** Statistiques : lire un diagramme en barres ou un diagramme circulaire (figures SVG). */
import type { Piege, Question, Verdict } from '../types';
import { paliers, familles } from '../paliers';
import { nb, arrondi } from '../format';
import { entier, parmi, pile, melanger, questionNombre, questionChoix } from '../outils';
import { piege } from '../pieges';
import { F, txt, questionExacte, verifExacte } from '../fractions';
import { figureBarres, figureCirculaire, type Barre, type Part } from '../figures';

interface Enquete {
  sujet: string;
  noms: string[];
}

export const ENQUETES: Enquete[] = [
  { sujet: 'leur sport préféré', noms: ['Foot', 'Basket', 'Danse', 'Judo', 'Tennis', 'Rugby'] },
  { sujet: 'leur fruit préféré', noms: ['Pomme', 'Banane', 'Kiwi', 'Fraise', 'Poire'] },
  { sujet: 'leur façon de venir au collège', noms: ['À pied', 'Vélo', 'Bus', 'Voiture'] },
  { sujet: 'leur animal préféré', noms: ['Chat', 'Chien', 'Lapin', 'Cheval', 'Oiseau'] },
];

const intro = (e: Enquete) => `On a demandé à des élèves ${e.sujet}.`;

// ---------- Diagramme en barres ----------

/** Réglage de la grille : écart entre deux lignes, un nombre écrit toutes les `etiquette` lignes. */
interface Grille {
  graduation: number;
  etiquette: number;
  max: number;
}

/** Barres de valeurs distinctes (multiples de la graduation), une plus grande que toutes les autres. */
export function barresAuHasard(e: Enquete, n: number, g: Grille): Barre[] {
  const noms = melanger(e.noms).slice(0, n);
  for (;;) {
    const v = noms.map(() => g.graduation * entier(1, g.max / g.graduation));
    const m = Math.max(...v);
    if (v.filter((x) => x === m).length === 1) return noms.map((nom, i) => ({ nom, valeur: v[i] }));
  }
}

export type TypeBarres = 'lire' | 'max' | 'total' | 'ecart' | 'frequence';

export function lireBarres(e: Enquete, barres: Barre[], g: Grille, type: TypeBarres): Question {
  const figure = figureBarres(barres, g.max, g.graduation, g.etiquette);
  const base = { figure, notion: 'diagramme-barres' };
  const b = parmi(barres);
  const lecture = (x: Barre) => `La barre ${x.nom} monte jusqu’à ${nb(x.valeur)}`;
  const pasUnite = (x: Barre): Piege[] => (g.graduation !== 1 ? [piege('pas-unite', x.valeur / g.graduation, `Tu as compté les lignes de la grille une par une : ici, une ligne vaut ${nb(g.graduation)}.`)] : []);
  const indiceGrille = g.graduation === 1 ? 'Une ligne de la grille vaut 1.' : `Regarde les nombres écrits sur l’axe : une ligne de la grille vaut ${nb(g.graduation)}.`;
  switch (type) {
    case 'lire':
      return questionNombre(`${intro(e)} Combien d’élèves ont répondu « ${b.nom} » ?`, undefined, b.valeur, [indiceGrille, `${lecture(b)} : ${nb(b.valeur)} élèves.`], { ...base, indices: [`Repère la barre ${b.nom} et suis son sommet jusqu’à l’axe vertical.`, indiceGrille], pieges: pasUnite(b) });
    case 'max': {
      const m = barres.reduce((a, x) => (x.valeur > a.valeur ? x : a));
      return questionChoix(`${intro(e)} Quelle réponse a été la plus choisie ?`, undefined, barres.map((x) => x.nom), m.nom, [`La barre la plus haute est celle de ${m.nom} (${nb(m.valeur)} élèves).`], { ...base, indices: ['Cherche la barre la plus haute.', 'La hauteur d’une barre est l’effectif de la réponse.'] });
    }
    case 'total': {
      const N = barres.reduce((s, x) => s + x.valeur, 0);
      return questionNombre(`${intro(e)} Combien d’élèves ont répondu en tout ?`, undefined, N, [`On lit chaque barre : ${barres.map((x) => `${x.nom} ${nb(x.valeur)}`).join(', ')}.`, `Total : ${barres.map((x) => nb(x.valeur)).join(' + ')} = ${nb(N)}.`], { ...base, indices: [indiceGrille, 'Lis la hauteur de chaque barre, puis additionne.'] });
    }
    case 'ecart': {
      const [x, y] = [...barres].sort((p, q) => q.valeur - p.valeur);
      return questionNombre(`${intro(e)} Combien d’élèves de plus ont répondu « ${x.nom} » plutôt que « ${y.nom} » ?`, undefined, x.valeur - y.valeur, [`${lecture(x)}, la barre ${y.nom} jusqu’à ${nb(y.valeur)}.`, `${nb(x.valeur)} − ${nb(y.valeur)} = ${nb(x.valeur - y.valeur)}.`], { ...base, indices: [indiceGrille, 'Lis les deux barres, puis calcule la différence.'], pieges: pasUnite(x).length && x.valeur !== y.valeur ? [piege('pas-unite', (x.valeur - y.valeur) / g.graduation, `Tu as compté les lignes de la grille une par une : ici, une ligne vaut ${nb(g.graduation)}.`)] : [] });
    }
    case 'frequence': {
      const N = barres.reduce((s, x) => s + x.valeur, 0);
      const f = F(b.valeur, N);
      return questionExacte(`${intro(e)} Quelle est la fréquence de la réponse « ${b.nom} » ?`, f, [`Effectif de ${b.nom} : ${nb(b.valeur)} ; effectif total : ${barres.map((x) => nb(x.valeur)).join(' + ')} = ${N}.`, `Fréquence : ${b.valeur}/${N}${txt(f) !== `${b.valeur}/${N}` ? ` = ${txt(f)}` : ''}.`], {
        ...base,
        indices: ['Fréquence = effectif de la réponse ÷ effectif total.', 'Lis toutes les barres pour trouver l’effectif total. Tu peux répondre par une fraction, un décimal ou un pourcentage.'],
        pieges: [piege('effectif-au-lieu-frequence', b.valeur, `${nb(b.valeur)}, c’est l’effectif de ${b.nom} : la fréquence le divise par l’effectif total (${N}).`)],
      });
    }
  }
}

// ---------- Diagramme circulaire ----------

/** Partage de `total` parts égales en `k` secteurs (au moins une part chacun), tailles distinctes si possible. */
export function partsAuHasard(e: Enquete, k: number, total: number): Part[] {
  const noms = melanger(e.noms).slice(0, k);
  const p = Array(k).fill(1) as number[];
  for (let r = total - k; r > 0; r--) p[entier(0, k - 1)]++;
  return noms.map((nom, i) => ({ nom, parts: p[i] }));
}

export type TypeCirculaire = 'fraction' | 'effectif' | 'pourcentage' | 'angle';

/** Accepte « 25 », « 25 % » ou une écriture exacte de la proportion. */
function verifPourcentage(f: ReturnType<typeof F>) {
  const v = verifExacte(f);
  return (s: string): Verdict => {
    const r = v(s);
    return r.statut === 'juste' || /%\s*$/.test(s) ? r : v(`${s} %`).statut === 'juste' ? { statut: 'juste' } : r;
  };
}

export function lireCirculaire(e: Enquete, parts: Part[], total: number, type: TypeCirculaire, N = 0): Question {
  const figure = figureCirculaire(parts, total);
  const p = parmi(parts);
  const f = F(p.parts, total);
  const fr = `${p.parts}/${total}`;
  const lecture = `Le disque est partagé en ${total} parts égales ; le secteur ${p.nom} en occupe ${p.parts} : ${fr}${txt(f) !== fr ? ` = ${txt(f)}` : ''} du disque.`;
  const base = { figure, notion: 'diagramme-circulaire', indices: ['Compte les parts égales du disque (les traits fins), puis celles du secteur.', 'La fraction du disque est : parts du secteur ÷ parts du disque.'] };
  switch (type) {
    case 'fraction':
      return questionExacte(`${intro(e)} Quelle fraction du disque représente le secteur « ${p.nom} » ?`, f, [lecture], {
        ...base,
        pieges: [piege('effectif-au-lieu-frequence', p.parts, `${p.parts}, c’est le nombre de parts du secteur : la fraction le compare aux ${total} parts du disque.`), piege('fraction-inversee', `${total}/${p.parts}`, 'Tu as écrit la fraction à l’envers : les parts du secteur en haut, toutes les parts du disque en bas.')],
      });
    case 'effectif': {
      const v = arrondi((N * p.parts) / total);
      return questionNombre(`${intro(e)} ${N} élèves ont répondu. Combien ont répondu « ${p.nom} » ?`, undefined, v, [lecture, `${fr} de ${N} : ${N} ÷ ${total} = ${nb(N / total)}, puis ${nb(N / total)} × ${p.parts} = ${nb(v)} élèves.`], {
        ...base,
        pieges: p.parts > 1 ? [piege('une-seule-part', N / total, `${nb(N / total)} élèves, c’est une seule part du disque : le secteur ${p.nom} en a ${p.parts}.`)] : [],
      });
    }
    case 'pourcentage': {
      const pc = arrondi((100 * p.parts) / total);
      return { ...questionExacte(`${intro(e)} Quel pourcentage des élèves ont répondu « ${p.nom} » ?`, f, [lecture, `${txt(f)} = ${nb(pc)}/100 = ${nb(pc)} %.`], base), reponseAttendue: `${nb(pc)} %`, verifier: verifPourcentage(f) };
    }
    case 'angle': {
      const a = (360 * p.parts) / total;
      return questionNombre(`${intro(e)} Quelle est la mesure (en degrés) de l’angle du secteur « ${p.nom} » ?`, undefined, a, [lecture, `Le disque entier fait 360° : ${fr} de 360°, c’est 360 ÷ ${total} × ${p.parts} = ${nb(a)}°.`], {
        ...base,
        pieges: p.parts > 1 ? [piege('une-seule-part', 360 / total, `${nb(360 / total)}°, c’est l’angle d’une seule part : le secteur ${p.nom} en a ${p.parts}.`)] : [],
      });
    }
  }
}

const GRILLES = {
  decouverte: { graduation: 1, etiquette: 1, max: 8 },
  vert: { graduation: 1, etiquette: 2, max: 12 },
  orange: { graduation: 2, etiquette: 5, max: 30 },
  rouge: { graduation: 5, etiquette: 4, max: 80 },
};

const barres = (g: Grille, n: number, types: TypeBarres[]) => {
  const e = parmi(ENQUETES);
  return lireBarres(e, barresAuHasard(e, n, g), g, parmi(types));
};
const circulaire = (total: number, k: number, types: TypeCirculaire[], N = 0) => {
  const e = parmi(ENQUETES);
  return lireCirculaire(e, partsAuHasard(e, k, total), total, parmi(types), N);
};

const decouverte = familles(
  () => barres(GRILLES.decouverte, 3, ['lire']),
  () => barres(GRILLES.decouverte, 3, ['max']),
  () => circulaire(4, 3, ['fraction']),
);

function vert(): Question {
  if (pile()) return barres(GRILLES.vert, entier(3, 4), ['lire', 'lire', 'max', 'total']);
  return circulaire(parmi([4, 8]), 3, ['fraction']);
}

function orange(): Question {
  if (pile()) return barres(GRILLES.orange, 4, ['lire', 'ecart', 'total']);
  const total = parmi([6, 8]);
  return circulaire(total, entier(3, 4), ['fraction', 'effectif'], total * entier(3, 10));
}

function rouge(): Question {
  if (pile()) return barres(GRILLES.rouge, 4, ['lire', 'ecart', 'frequence']);
  const total = parmi([8, 10, 12]);
  return circulaire(total, 4, total === 12 ? ['effectif', 'angle'] : ['effectif', 'pourcentage', 'angle'], total * entier(10, 40));
}

export const diagrammes = paliers({ decouverte, vert, orange, rouge });
