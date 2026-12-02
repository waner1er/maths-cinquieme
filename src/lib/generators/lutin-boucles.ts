/** Pensée informatique : déplacements d'un lutin répétés par une boucle. */
import type { Question } from '../types';
import { paliers, familles } from '../paliers';
import { nb } from '../format';
import { entier, parmi, pile, questionNombre } from '../outils';
import { piege } from '../pieges';
import { avancer, executer, guil, programmeHtml, repeter, tourner, type Instr, type Sens, type Variante } from '../blocs';
import { avecDepart, piegesBouclePosition, questionPosition, type Taille } from './lutin';

const sens = (): Sens => (pile() ? 'droite' : 'gauche');
const MOYENNE: Taille = [6, 5];
const GRANDE: Taille = [7, 6];

/** Position d'arrivée après un programme avec boucle. */
export function positionBoucle(fabrique: () => Instr[], taille: Taille): Question {
  const [prog, l] = avecDepart(fabrique, taille);
  return questionPosition(prog, l, taille, 'lutin-boucle-position', piegesBouclePosition(prog, l, taille));
}

/** Cases parcourues (nombre de pas) en exécutant le programme d'une certaine façon. */
const pas = (prog: readonly Instr[], v: Variante = {}) => executer(prog, { ...v, lutin: { x: 0, y: 0, dir: 1 } }).chemin.length - 1;

const INDICES_DISTANCE = ['Compte les pas d’un seul tour de boucle, puis multiplie par le nombre de tours.', 'N’oublie pas les blocs « avancer » placés avant ou après la boucle : ils ne sont faits qu’une fois.'];

/** « De combien de cases le lutin avance-t-il en tout ? » : avant, une boucle, après. */
export function distance(avant: number, tours: number, parTour: number[], apres: number): Question {
  const corps: Instr[] = parTour.flatMap((a, i) => [avancer(a), ...(i < parTour.length - 1 || pile() ? [tourner(sens())] : [])]);
  const prog: Instr[] = [...(avant ? [avancer(avant)] : []), repeter(tours, ...corps), ...(apres ? [avancer(apres)] : [])];
  const unTour = parTour.reduce((s, a) => s + a, 0);
  const total = pas(prog);
  const correction = [
    `À chaque tour, le lutin avance de ${parTour.length > 1 ? `${parTour.map(nb).join(' + ')} = ` : ''}${nb(unTour)} case${unTour > 1 ? 's' : ''}. Les blocs ${guil('tourner')} ne le font pas avancer.`,
    `La boucle fait ${tours} tours : ${tours} × ${unTour} = ${tours * unTour}.`,
    ...(avant || apres ? [`Avec ${[avant ? `${avant} avant la boucle` : '', apres ? `${apres} après` : ''].filter(Boolean).join(' et ')}, ${[avant, tours * unTour, apres].filter(Boolean).join(' + ')} = ${total}.`] : []),
  ];
  return questionNombre('De combien de cases le lutin avance-t-il en tout ?', undefined, total, correction, {
    figure: programmeHtml(prog),
    notion: 'lutin-distance',
    indices: INDICES_DISTANCE,
    pieges: [
      piege('boucle-un-tour-de-trop', pas(prog, { tours: (n) => n + 1 }), 'Tu as compté un tour de trop : « répéter n fois » fait exactement n tours.'),
      piege('boucle-une-seule-fois', pas(prog, { tours: () => 1 }), 'Tu as compté un seul tour : les pas de la boucle sont refaits à chaque tour.'),
    ],
  });
}

const decouverte = familles(
  () => positionBoucle(() => [repeter(entier(2, 3), avancer(1))], [5, 4]),
  () => distance(0, entier(2, 5), [entier(1, 3)], 0),
);

function vert(): Question {
  if (pile()) return distance(pile() ? entier(1, 4) : 0, entier(2, 6), [entier(1, 5)], 0);
  return positionBoucle(() => [repeter(entier(2, 3), avancer(entier(1, 2)), tourner(sens()))], MOYENNE);
}

function orange(): Question {
  if (pile()) return distance(entier(0, 3), entier(3, 6), [entier(1, 4), entier(1, 4)], entier(0, 3));
  return positionBoucle(
    () =>
      parmi([
        // escalier
        () => { const s = sens(); return [repeter(entier(2, 4), avancer(1), tourner(s), avancer(1), tourner(s === 'droite' ? 'gauche' : 'droite'))]; },
        // carré : le lutin revient à son départ
        () => { const s = sens(); return [repeter(4, avancer(entier(1, 3)), tourner(s))]; },
        () => [avancer(entier(1, 2)), repeter(entier(2, 3), avancer(entier(1, 2)), tourner(sens()))],
      ])(),
    GRANDE,
  );
}

function rouge(): Question {
  if (pile()) return distance(entier(1, 5), entier(4, 9), [entier(2, 5), entier(1, 4), entier(1, 3)].slice(0, parmi([2, 3])), entier(1, 5));
  return positionBoucle(
    () =>
      parmi([
        () => { const s = sens(); return [repeter(entier(3, 5), avancer(entier(1, 2)), tourner(s), avancer(1), tourner(s === 'droite' ? 'gauche' : 'droite')), tourner(sens()), avancer(entier(1, 3))]; },
        () => [repeter(2, avancer(entier(1, 3)), tourner(sens()), avancer(entier(1, 2)), tourner(sens()))],
        () => { const s = sens(); return [repeter(entier(2, 3), avancer(entier(1, 2)), tourner(s), tourner(s)), avancer(entier(1, 3))]; },
      ])(),
    GRANDE,
  );
}

export const lutinBoucles = paliers({ decouverte, vert, orange, rouge });
