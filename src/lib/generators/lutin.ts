/** Pensée informatique : déplacer un lutin sur une grille (case d'arrivée au clic, orientation finale). */
import type { Piege, Question } from '../types';
import { paliers, familles } from '../paliers';
import { entier, melanger, parmi, pile, questionChoix } from '../outils';
import { piege } from '../pieges';
import { DIRECTIONS, avancer, canoniqueCase, duo, executer, figureGrille, journal, programmeHtml, texteCase, texteDepart, tourner, verifCase, type Direction, type Instr, type Lutin, type Sens, type Variante } from '../blocs';

/** Taille d'une grille : colonnes, lignes. */
export type Taille = [number, number];

/** Le lutin reste-t-il dans la grille pendant tout le programme ? */
function resteDedans(prog: readonly Instr[], depart: Lutin, [c, l]: Taille, v: Variante = {}): boolean {
  return executer(prog, { ...v, lutin: depart }).chemin.every(([x, y]) => x >= 0 && x < c && y >= 0 && y < l);
}

/** Départ au hasard (direction imposée ou non) d'où le lutin ne sort pas de la grille ; null s'il n'y en a pas. */
export function depart(prog: readonly Instr[], taille: Taille, dir?: Direction): Lutin | null {
  const candidats: Lutin[] = [];
  for (let x = 0; x < taille[0]; x++) for (let y = 0; y < taille[1]; y++) for (const d of dir === undefined ? ([0, 1, 2, 3] as Direction[]) : [dir]) candidats.push({ x, y, dir: d });
  // ordre au hasard : le premier départ qui convient
  for (const l of melanger(candidats)) if (resteDedans(prog, l, taille)) return l;
  return null;
}

/** Case d'arrivée, si le lutin reste dans la grille (sinon null : piège impossible à cliquer). */
function arrivee(prog: readonly Instr[], l: Lutin, taille: Taille, v: Variante = {}): string | null {
  if (!resteDedans(prog, l, taille, v)) return null;
  const f = executer(prog, { ...v, lutin: l }).lutin!;
  return texteCase(f.x, f.y);
}

const INDICES_POSITION = ['Suis le lutin bloc par bloc, avec ton doigt sur la grille. Il avance dans la direction où il regarde.', '« tourner à droite » : il tourne comme les aiguilles d’une montre ; « à gauche » : dans l’autre sens. Tourner ne le fait pas avancer.'];
const INDICES_ORIENTATION = ['Seuls les blocs « tourner » changent sa direction : avancer ne la change pas.', 'Tourner à droite : haut → droite → bas → gauche → haut. Tourner à gauche : dans l’autre sens.'];

/** « Où arrive le lutin ? » : réponse au clic sur la grille. */
export function questionPosition(prog: Instr[], l: Lutin, taille: Taille, notion: 'lutin-position' | 'lutin-boucle-position', pieges: (Piege | null)[] = []): Question {
  const f = executer(prog, { lutin: l }).lutin!;
  const { svg, repere } = figureGrille(taille[0], taille[1], l, prog);
  const inverse = arrivee(prog, l, taille, { rotations: 'inversees' });
  const oubli = arrivee(prog, l, taille, { rotations: 'ignorees' });
  const tous: (Piege | null)[] = [
    inverse ? piege('droite-gauche-inversees', inverse, 'Tu as tourné du mauvais côté : à droite, c’est dans le sens des aiguilles d’une montre, du point de vue du lutin.') : null,
    oubli ? piege('rotation-oubliee', oubli, 'Tu as oublié de faire tourner le lutin : après « tourner », il avance dans sa nouvelle direction.') : null,
    ...pieges,
  ];
  return {
    enonce: `Le lutin avance d’une case à chaque pas. Où arrive-t-il ? ${texteDepart(l)}`,
    figure: duo(programmeHtml(prog), svg),
    reponseAttendue: texteCase(f.x, f.y),
    verifier: verifCase(f.x, f.y),
    canonique: canoniqueCase,
    correction: [texteDepart(l), ...journal(prog, { lutin: l }), `Il arrive dans la case ${texteCase(f.x, f.y)}.`],
    variable: null,
    notion,
    indices: INDICES_POSITION,
    pieges: tous.filter((p): p is Piege => p !== null),
    clic: { mode: 'point', ...repere, solution: [[f.x, f.y]], consigne: 'Touche la case d’arrivée du lutin, puis valide. Au clavier : flèches, puis Espace.' },
  };
}

/** Pièges de position dus à la boucle (un tour de trop, un seul tour), s'ils restent dans la grille. */
export function piegesBouclePosition(prog: readonly Instr[], l: Lutin, taille: Taille): (Piege | null)[] {
  const trop = arrivee(prog, l, taille, { tours: (n) => n + 1 });
  const une = arrivee(prog, l, taille, { tours: () => 1 });
  return [
    trop ? piege('boucle-un-tour-de-trop', trop, 'Tu as fait un tour de trop : « répéter n fois » fait exactement n tours.') : null,
    une ? piege('boucle-une-seule-fois', une, 'Tu as fait un seul tour : les blocs de la boucle sont exécutés à chaque tour.') : null,
  ];
}

/** « Vers où le lutin est-il tourné à la fin ? » */
export function questionOrientation(prog: Instr[], l: Lutin, taille: Taille): Question {
  const f = executer(prog, { lutin: l }).lutin!;
  const { svg } = figureGrille(taille[0], taille[1], l, prog);
  const dir = (v: Variante) => DIRECTIONS[executer(prog, { ...v, lutin: l }).lutin!.dir];
  return questionChoix('Vers où le lutin est-il tourné à la fin du programme ?', undefined, [...DIRECTIONS], DIRECTIONS[f.dir], [texteDepart(l), ...journal(prog, { lutin: l }), `À la fin, il est tourné ${DIRECTIONS[f.dir]}.`], {
    figure: duo(programmeHtml(prog), svg),
    notion: 'lutin-orientation',
    indices: INDICES_ORIENTATION,
    pieges: [
      piege('droite-gauche-inversees', dir({ rotations: 'inversees' }), 'Tu as tourné du mauvais côté : à droite, c’est dans le sens des aiguilles d’une montre (haut → droite → bas → gauche).'),
      piege('rotation-oubliee', dir({ rotations: 'ignorees' }), 'Tu as oublié des rotations : chaque bloc « tourner » change la direction du lutin d’un quart de tour.'),
    ],
  });
}

const sens = (): Sens => (pile() ? 'droite' : 'gauche');

/** Tire un programme et un départ possible dans la grille. */
export function avecDepart(fabrique: () => Instr[], taille: Taille, dir?: Direction): [Instr[], Lutin] {
  for (;;) {
    const prog = fabrique();
    const l = depart(prog, taille, dir);
    if (l) return [prog, l];
  }
}

// Tailles des grilles par palier (lisibles sur téléphone).
const PETITE: Taille = [5, 4];
const MOYENNE: Taille = [6, 5];
const GRANDE: Taille = [7, 6];

export const positionSimple = (taille: Taille, dir?: Direction) => {
  const [prog, l] = avecDepart(() => [avancer(entier(1, 3)), tourner(sens()), avancer(entier(1, 3))], taille, dir);
  return questionPosition(prog, l, taille, 'lutin-position');
};

export const orientationSimple = (taille: Taille, tours: number) => {
  const [prog, l] = avecDepart(() => Array.from({ length: tours }, () => [avancer(entier(1, 2)), tourner(sens())]).flat(), taille);
  return questionOrientation(prog, l, taille);
};

const decouverte = familles(
  () => positionSimple(PETITE, 1),
  () => orientationSimple(PETITE, 1),
);

function vert(): Question {
  return pile() ? positionSimple(MOYENNE) : orientationSimple(MOYENNE, 2);
}

function orange(): Question {
  if (pile()) return orientationSimple(MOYENNE, 3);
  const [prog, l] = avecDepart(() => [avancer(entier(1, 3)), tourner(sens()), avancer(entier(1, 3)), tourner(sens()), avancer(entier(1, 3))], GRANDE);
  return questionPosition(prog, l, GRANDE, 'lutin-position');
}

function rouge(): Question {
  if (pile()) {
    // tourner deux fois de suite : demi-tour
    const [prog, l] = avecDepart(() => {
      const s = sens();
      return parmi([
        [avancer(entier(2, 4)), tourner(s), tourner(s), avancer(entier(1, 3)), tourner(sens()), avancer(entier(1, 3))],
        [avancer(entier(1, 3)), tourner(sens()), avancer(entier(1, 3)), tourner(sens()), avancer(entier(1, 2)), tourner(sens()), avancer(entier(1, 3))],
      ]);
    }, GRANDE);
    return questionPosition(prog, l, GRANDE, 'lutin-position');
  }
  return orientationSimple(GRANDE, entier(4, 5));
}

export const lutin = paliers({ decouverte, vert, orange, rouge });
