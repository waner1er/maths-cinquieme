import type { Question } from '../types';
import { paliers } from '../paliers';
import { evaluer } from '../parser';
import { nb, poly } from '../format';
import { entier, parmi, pile, verifNombre, verifExpression } from '../outils';
import { piege } from '../pieges';
import type { Piege } from '../types';

type Case = [number, number]; // [colonne, ligne]

export interface Motif {
  nom: string;
  cases(n: number): Case[];
  /** Coefficients du nombre de carrés en fonction de n : [c, b, a]. */
  formule: number[];
  /** Comment lire la figure pour trouver la formule. */
  lecture: string;
  quadratique?: boolean;
}

const range = (a: number, b: number) => Array.from({ length: b - a }, (_, i) => a + i);

export const MOTIFS: Motif[] = [
  {
    nom: 'double rangée',
    cases: (n) => range(0, n + 1).flatMap((c) => [[c, 0], [c, 1]] as Case[]),
    formule: [2, 2],
    lecture: 'À l’étape n, il y a 2 rangées de n + 1 carrés : 2(n + 1) = 2n + 2.',
  },
  {
    nom: 'équerre',
    cases: (n) => [...range(0, n + 1).map((r) => [0, r] as Case), ...range(1, n + 1).map((c) => [c, n] as Case)],
    formule: [1, 2],
    lecture: 'À l’étape n, il y a une colonne de n + 1 carrés et une ligne de n carrés : n + 1 + n = 2n + 1.',
  },
  {
    nom: 'croix',
    cases: (n) => [
      [n, n],
      ...range(0, n).flatMap((i) => [[i, n], [2 * n - i, n], [n, i], [n, 2 * n - i]] as Case[]),
    ],
    formule: [1, 4],
    lecture: 'À l’étape n, il y a un carré au centre et 4 branches de n carrés : 4n + 1.',
  },
  {
    nom: 'T',
    cases: (n) => [...range(0, 2 * n + 1).map((c) => [c, 0] as Case), ...range(1, n + 1).map((r) => [n, r] as Case)],
    formule: [1, 3],
    lecture: 'À l’étape n, la barre du haut a 2n + 1 carrés et le pied n carrés : 2n + 1 + n = 3n + 1.',
  },
  {
    nom: 'ligne et tour',
    cases: (n) => [...range(0, 3 * n).map((c) => [c, 2] as Case), [0, 1], [0, 0]],
    formule: [2, 3],
    lecture: 'À l’étape n, il y a une ligne de 3n carrés et 2 carrés posés dessus : 3n + 2.',
  },
  {
    nom: 'carré',
    cases: (n) => range(0, n).flatMap((c) => range(0, n).map((r) => [c, r] as Case)),
    formule: [0, 0, 1],
    lecture: 'À l’étape n, les carrés forment un grand carré de n sur n : n × n = n².',
    quadratique: true,
  },
  {
    nom: 'rectangle',
    cases: (n) => range(0, n + 1).flatMap((c) => range(0, n).map((r) => [c, r] as Case)),
    formule: [0, 1, 1],
    lecture: 'À l’étape n, les carrés forment un rectangle de n + 1 colonnes et n lignes : n(n + 1) = n² + n.',
    quadratique: true,
  },
  {
    nom: 'cadre',
    cases: (n) => {
      const t = n + 2;
      return range(0, t).flatMap((c) => range(0, t).filter((r) => c === 0 || r === 0 || c === t - 1 || r === t - 1).map((r) => [c, r] as Case));
    },
    formule: [4, 4],
    lecture: 'À l’étape n, le cadre a 4 côtés de n carrés plus 4 coins : 4n + 4.',
  },
];

/** SVG des étapes 1, 2 et 3 côte à côte, alignées en bas. */
export function figure(m: Motif, etapes = [1, 2, 3]): string {
  const T = 16, ESPACE = 28, HAUT_TEXTE = 26;
  const blocs = etapes.map((n) => {
    const cases = m.cases(n);
    const l = Math.max(...cases.map(([c]) => c)) + 1;
    const h = Math.max(...cases.map(([, r]) => r)) + 1;
    return { n, cases, l, h };
  });
  const hMax = Math.max(...blocs.map((b) => b.h)) * T;
  let x = 0;
  let contenu = '';
  for (const b of blocs) {
    const largeur = Math.max(b.l * T, 60);
    const ox = x + (largeur - b.l * T) / 2;
    const oy = hMax - b.h * T;
    for (const [c, r] of b.cases) {
      contenu += `<rect class="case" x="${ox + c * T}" y="${oy + r * T}" width="${T}" height="${T}"/>`;
    }
    contenu += `<text x="${x + largeur / 2}" y="${hMax + 20}" text-anchor="middle">Étape ${b.n}</text>`;
    x += largeur + ESPACE;
  }
  const W = x - ESPACE, H = hMax + HAUT_TEXTE;
  return `<svg class="motif" viewBox="-2 -2 ${W + 4} ${H + 4}" role="img" aria-label="Motif aux étapes ${etapes.join(', ')}">${contenu}</svg>`;
}

function debut(m: Motif): string[] {
  const n = [1, 2, 3].map((k) => m.cases(k).length);
  const lignes = [`Étape 1 : ${n[0]} carrés, étape 2 : ${n[1]} carrés, étape 3 : ${n[2]} carrés.`];
  if (!m.quadratique) lignes.push(`On ajoute ${n[1] - n[0]} carrés à chaque étape.`);
  lignes.push(m.lecture);
  return lignes;
}

/** Pièges d'un motif linéaire an + c : proportionnalité à partir de l'étape 1, nombre de départ oublié. */
function piegesMotif(m: Motif, k: number | null): Piege[] {
  if (m.quadratique) return [];
  const [c, a] = m.formule;
  const n1 = evaluer(m.formule, 1);
  const fixes = `${c} carré${c > 1 ? 's' : ''} présent${c > 1 ? 's' : ''}`;
  if (k === null) {
    return [
      piege('constante-oubliee', `${a}n`, `Tu as écrit ${a}n : on ajoute bien ${a} carrés à chaque étape, mais il y a aussi ${fixes} à toutes les étapes.`),
      piege('proportionnalite', `${n1}n`, `Tu as écrit ${n1}n à partir de l’étape 1 : le motif n’est pas proportionnel, on n’ajoute que ${a} carrés à chaque étape.`),
    ];
  }
  return [
    piege('proportionnalite', n1 * k, `Tu as multiplié l’étape 1 (${n1} carrés) par ${k} : le motif n’est pas proportionnel, on n’ajoute que ${a} carrés à chaque étape.`),
    piege('constante-oubliee', a * k, `Tu as calculé ${a} × ${k} : il faut ajouter ${c > 1 ? 'les' : 'le'} ${fixes} à toutes les étapes (${poly(m.formule, 'n')}).`),
  ];
}

export function questionNombre(m: Motif, k: number): Question {
  const total = evaluer(m.formule, k);
  const f = poly(m.formule, 'n');
  return {
    enonce: `Voici les trois premières étapes d’un motif. Combien de carrés y aura-t-il à l’<strong>étape ${k}</strong> ?`,
    figure: figure(m),
    reponseAttendue: nb(total),
    verifier: verifNombre(total),
    correction: [...debut(m), `À l’étape ${k} : on remplace n par ${k} dans ${f}, ce qui donne ${nb(total)} carrés.`],
    variable: null,
    notion: 'motif-etape',
    pieges: piegesMotif(m, k),
    indices: [
      k <= 6 ? 'Compte les carrés des étapes 1, 2 et 3 : combien en ajoute-t-on à chaque étape ?' : 'Trouve d’abord la formule du nombre de carrés en fonction de n, puis remplace n.',
      m.lecture.replace(/ : [^:]*$/, '.'),
    ],
  };
}

export function questionFormule(m: Motif): Question {
  const f = poly(m.formule, 'n');
  return {
    enonce: 'Voici les trois premières étapes d’un motif. Écris, en fonction de <strong>n</strong>, le nombre de carrés à l’étape n.',
    figure: figure(m),
    reponseAttendue: f,
    verifier: verifExpression(m.formule, 'libre', 'n'),
    correction: [...debut(m), `Le nombre de carrés à l’étape n est ${f}.`, `Vérification pour n = 2 : ${nb(evaluer(m.formule, 2))} carrés.`],
    variable: 'n',
    notion: 'motif-formule',
    pieges: piegesMotif(m, null),
    indices: ['Regarde comment chaque étape est construite : rangées, branches, côtés… et ce qui dépend du numéro de l’étape.', m.lecture.replace(/ : [^:]*$/, '.')],
  };
}

export const lineaires = MOTIFS.filter((m) => !m.quadratique);

/** Motifs les plus faciles à lire : double rangée, équerre, croix, ligne et tour. */
const simples = MOTIFS.filter((m) => ['double rangée', 'équerre', 'croix', 'ligne et tour'].includes(m.nom));

export const motifs = paliers({
  // Découverte : étape 4 à 6 d'un motif simple (l'exemple utilise un autre motif ou une autre étape).
  decouverte: () => () => questionNombre(parmi(simples), entier(4, 6)),
  vert: () => questionNombre(parmi(lineaires), entier(4, 6)),
  orange: () => (pile() ? questionNombre(parmi(lineaires), parmi([10, 20, 50])) : questionFormule(parmi(lineaires))),
  rouge: () => {
    const m = parmi(MOTIFS);
    return pile() ? questionFormule(m) : questionNombre(m, parmi(m.quadratique ? [10, 12, 15, 20] : [100, 200]));
  },
});
