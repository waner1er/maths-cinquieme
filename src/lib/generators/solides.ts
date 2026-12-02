/** Solides : perspective cavalière (nom, faces, arêtes, sommets) et patrons (choix sur figures). */
import type { Question } from '../types';
import { paliers, familles } from '../paliers';
import { parmi, pile, questionChoix, questionNombre } from '../outils';
import { piege } from '../pieges';
import { figurePatron, figurePatronCases, figureSolide, NOMS_SOLIDES, type Solide } from '../figures-geo';
import type { Noeud } from '../clic';

const CHOIX_SOLIDES = Object.values(NOMS_SOLIDES);

// ---------- Perspective ----------

export type Element = 'faces' | 'arêtes' | 'sommets';
/** Nombre total, et nombre visible sur le dessin (arêtes cachées en pointillés). */
const COMPTES: Record<'cube' | 'pave' | 'prisme', Record<Element, [number, number]>> = {
  cube: { faces: [6, 3], arêtes: [12, 9], sommets: [8, 7] },
  pave: { faces: [6, 3], arêtes: [12, 9], sommets: [8, 7] },
  prisme: { faces: [5, 3], arêtes: [9, 6], sommets: [6, 5] },
};

export function nommerSolide(s: Solide): Question {
  const raison: Record<Solide, string> = {
    cube: 'Six faces carrées, toutes identiques : c’est un cube.',
    pave: 'Six faces rectangulaires, opposées deux à deux identiques : c’est un pavé droit.',
    prisme: 'Deux faces triangulaires identiques et parallèles, reliées par des rectangles : c’est un prisme droit.',
    cylindre: 'Deux disques identiques et parallèles, reliés par une surface courbe : c’est un cylindre.',
  };
  return questionChoix('Quel est ce solide, dessiné en perspective cavalière ?', undefined, CHOIX_SOLIDES, NOMS_SOLIDES[s], ['En perspective cavalière, la face avant est en vraie grandeur et les arêtes cachées sont en pointillés.', raison[s]], {
    figure: figureSolide(s),
    notion: 'perspective',
    indices: ['Regarde la forme de la face avant, et s’il y a des faces courbes.', 'Un carré à l’avant ne suffit pas pour un cube : toutes les arêtes doivent avoir la même longueur.'],
  });
}

export function compterSolide(s: 'cube' | 'pave' | 'prisme', e: Element): Question {
  const [total, visibles] = COMPTES[s][e];
  const nom = NOMS_SOLIDES[s].toLowerCase();
  const detail: Record<Element, string> = {
    faces: s === 'prisme' ? '2 faces triangulaires (les bases) et 3 faces rectangulaires' : '6 faces : dessus et dessous, avant et arrière, gauche et droite',
    arêtes: s === 'prisme' ? '3 arêtes pour chaque triangle de base, et 3 arêtes qui les relient' : '4 arêtes en haut, 4 en bas et 4 verticales',
    sommets: s === 'prisme' ? '3 sommets pour chaque triangle de base' : '4 sommets en haut et 4 en bas',
  };
  return questionNombre(`Combien ce ${nom} a-t-il ${e === 'arêtes' ? 'd’arêtes' : `de ${e}`} ?`, undefined, total, [`On compte aussi ce qui est caché : les arêtes en pointillés et les faces de derrière.`, `${detail[e]} : ${total} ${e} en tout.`], {
    figure: figureSolide(s),
    notion: 'perspective',
    indices: ['N’oublie pas ce qui est caché derrière le solide : les pointillés sont des arêtes cachées.', e === 'faces' ? 'Compte les faces deux par deux : dessus et dessous, avant et arrière…' : e === 'arêtes' ? 'Compte les arêtes de la face avant, celles de la face arrière, puis celles qui les relient.' : 'Compte les sommets de la face avant, puis ceux de la face arrière.'],
    pieges: [piege('aretes-cachees', visibles, `Tu as compté seulement ce qu’on voit : il y a ${total - visibles} ${e === 'faces' ? 'faces cachées' : e === 'arêtes' ? 'arêtes cachées (en pointillés)' : `sommet${total - visibles > 1 ? 's' : ''} caché${total - visibles > 1 ? 's' : ''}`}.`)],
  });
}

// ---------- Patrons ----------

type Face = 'B' | 'H' | 'N' | 'S' | 'E' | 'O';
interface Cube {
  dessous: Face;
  dessus: Face;
  nord: Face;
  sud: Face;
  est: Face;
  ouest: Face;
}

/** Fait rouler le cube d'une case dans une direction (dx, dy). */
function rouler(c: Cube, dx: number, dy: number): Cube {
  if (dx === 1) return { ...c, dessous: c.est, est: c.dessus, dessus: c.ouest, ouest: c.dessous };
  if (dx === -1) return { ...c, dessous: c.ouest, ouest: c.dessus, dessus: c.est, est: c.dessous };
  if (dy === 1) return { ...c, dessous: c.nord, nord: c.dessus, dessus: c.sud, sud: c.dessous };
  return { ...c, dessous: c.sud, sud: c.dessus, dessus: c.nord, nord: c.dessous };
}

/**
 * Six carrés forment-ils un patron de cube ? On fait rouler un cube sur les
 * cases, d'une case à sa voisine : c'est un patron si chaque case reçoit une
 * face différente du cube.
 */
export function estPatronCube(cases: Noeud[]): boolean {
  if (cases.length !== 6) return false;
  const cle = (i: number, j: number) => `${i}:${j}`;
  const ici = new Set(cases.map(([i, j]) => cle(i, j)));
  const faces = new Map<string, Face>();
  const file: [number, number, Cube][] = [[cases[0][0], cases[0][1], { dessous: 'B', dessus: 'H', nord: 'N', sud: 'S', est: 'E', ouest: 'O' }]];
  faces.set(cle(cases[0][0], cases[0][1]), 'B');
  while (file.length) {
    const [i, j, c] = file.shift()!;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const k = cle(i + dx, j + dy);
      if (!ici.has(k) || faces.has(k)) continue;
      const r = rouler(c, dx, dy);
      faces.set(k, r.dessous);
      file.push([i + dx, j + dy, r]);
    }
  }
  return faces.size === 6 && new Set(faces.values()).size === 6;
}

/** Six cases voisines tirées au hasard (forme d'un seul tenant), ramenées contre les bords. */
export function sixCases(): Noeud[] {
  const cases: Noeud[] = [[0, 0]];
  while (cases.length < 6) {
    const [i, j] = parmi(cases), [dx, dy] = parmi([[1, 0], [-1, 0], [0, 1], [0, -1]]);
    const n: Noeud = [i + dx, j + dy];
    if (!cases.some((c) => c[0] === n[0] && c[1] === n[1])) cases.push(n);
  }
  const mi = Math.min(...cases.map((c) => c[0])), mj = Math.min(...cases.map((c) => c[1]));
  return cases.map(([i, j]) => [i - mi, j - mj]);
}

/** Forme de 6 cases, patron de cube ou non selon `patron` (la forme tient dans 5 × 4 cases). */
export function formeCube(patron: boolean): Noeud[] {
  for (;;) {
    const c = sixCases();
    if (Math.max(...c.map((x) => x[0])) > 4 || Math.max(...c.map((x) => x[1])) > 3) continue;
    if (estPatronCube(c) === patron) return c;
  }
}

export function patronCube(cases: Noeud[]): Question {
  const oui = estPatronCube(cases);
  return questionChoix('Cette figure est-elle un patron de cube ?', undefined, ['Oui', 'Non'], oui ? 'Oui' : 'Non', ['Un patron de cube a 6 carrés qui, une fois pliés, recouvrent chacun une face différente du cube.', oui ? 'En pliant la figure autour d’un carré pris pour le dessous, chaque carré vient sur une face différente : c’est un patron de cube.' : 'En pliant la figure, deux carrés viennent sur la même face du cube (et une face reste vide) : ce n’est pas un patron de cube.'], {
    figure: figurePatronCases(cases),
    notion: 'patron',
    indices: ['Choisis un carré pour le dessous du cube, et imagine les autres se replier autour.', 'Un carré de 2 × 2 cases, ou plus de 4 carrés alignés, ne peut pas faire partie d’un patron de cube.'],
    pieges: oui ? [] : [piege('patron-superposition', 'Oui', 'Il y a bien 6 carrés, mais au pliage deux carrés se superposent : il faut que chaque carré aille sur une face différente.')],
  });
}

export function patronSolide(s: Solide): Question {
  const raison: Record<Solide, string> = {
    cube: 'Six carrés identiques : en pliant, on obtient un cube.',
    pave: 'Six rectangles, deux à deux identiques : en pliant, on obtient un pavé droit.',
    prisme: 'Deux triangles identiques (les bases) et trois rectangles : en pliant, on obtient un prisme droit à base triangulaire.',
    cylindre: 'Deux disques (les bases) et un rectangle qui s’enroule autour : en pliant, on obtient un cylindre.',
  };
  return questionChoix('Quel solide obtient-on en pliant ce patron ?', undefined, CHOIX_SOLIDES, NOMS_SOLIDES[s], ['Les faces du patron sont les faces du solide : leur forme indique le solide.', raison[s]], {
    figure: figurePatron(s),
    notion: 'patron',
    indices: ['Regarde la forme des faces : carrés, rectangles, triangles, disques ?', 'Les deux faces qui se ressemblent et sont à l’opposé l’une de l’autre sont les bases.'],
  });
}

const SOLIDES: Solide[] = ['cube', 'pave', 'prisme', 'cylindre'];

const decouverte = familles(
  () => nommerSolide(parmi(SOLIDES)),
  () => patronSolide(parmi(SOLIDES)),
  () => compterSolide(parmi(['cube', 'pave'] as const), parmi(['faces', 'sommets'] as const)),
);

function vert(): Question {
  return parmi([() => nommerSolide(parmi(SOLIDES)), () => patronSolide(parmi(SOLIDES)), () => compterSolide(parmi(['cube', 'pave'] as const), parmi(['faces', 'arêtes', 'sommets'] as const))])();
}

function orange(): Question {
  return parmi([() => compterSolide('prisme', parmi(['faces', 'arêtes', 'sommets'] as const)), () => patronCube(formeCube(pile()))])();
}

function rouge(): Question {
  return pile() ? patronCube(formeCube(pile())) : compterSolide(parmi(['cube', 'pave', 'prisme'] as const), parmi(['arêtes', 'sommets'] as const));
}

export const solides = paliers({ decouverte, vert, orange, rouge });
