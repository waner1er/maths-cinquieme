/** Statistiques : moyenne d'une liste, moyenne à partir d'un tableau d'effectifs, valeur manquante. */
import type { Piege, Question } from '../types';
import { paliers, familles } from '../paliers';
import { nb, arrondi } from '../format';
import { entier, parmi, pile, questionNombre } from '../outils';
import { piege } from '../pieges';
import { tableau } from '../figures';

const PRENOMS = ['Léa', 'Tom', 'Inès', 'Noé', 'Sami', 'Jade', 'Hugo', 'Lina'];
const somme = (t: number[]) => t.reduce((s, x) => s + x, 0);

/** `n` valeurs entre a et b dont la moyenne a au plus `decimales` chiffre après la virgule. */
export function valeursMoyenne(n: number, a: number, b: number, decimales: 0 | 1): number[] {
  for (;;) {
    const v = Array.from({ length: n }, () => entier(a, b));
    if ((somme(v) * 10 ** decimales) % n === 0) return v;
  }
}

/** Moyenne d'une liste de notes (ou de températures). */
export function moyenneListe(valeurs: number[], temperatures = false): Question {
  const S = somme(valeurs), n = valeurs.length, m = arrondi(S / n);
  const enonce = temperatures ? `Pendant ${n} jours, on a relevé la température à midi (en °C) : ${valeurs.join(' ; ')}. Quelle est la température moyenne ?` : `${parmi(PRENOMS)} a eu ces notes : ${valeurs.join(' ; ')}. Quelle est sa moyenne ?`;
  return questionNombre(enonce, undefined, m, [`On additionne toutes les valeurs : ${valeurs.join(' + ')} = ${S}.`, `On divise par le nombre de valeurs (${n}) : ${S} ÷ ${n} = ${nb(m)}.`], {
    notion: 'moyenne',
    indices: ['Additionne toutes les valeurs.', `Divise la somme par le nombre de valeurs, ici ${n}.`],
    pieges: [piege('moyenne-somme', S, `${S}, c’est la somme des valeurs : il faut encore la diviser par ${n}.`)],
  });
}

/** Note à obtenir pour atteindre la moyenne `m` avec `n` notes. */
export function valeurManquante(connues: number[], m: number): Question {
  const n = connues.length + 1, S = somme(connues), x = n * m - S;
  return questionNombre(`${parmi(PRENOMS)} a eu ces notes : ${connues.join(' ; ')}. Quelle note lui faut-il au prochain contrôle pour avoir exactement ${m} de moyenne sur ces ${n} notes ?`, undefined, x, [`Pour une moyenne de ${m} avec ${n} notes, la somme des notes doit être ${n} × ${m} = ${n * m}.`, `Somme actuelle : ${connues.join(' + ')} = ${S}. Il manque ${n * m} − ${S} = ${x}.`], {
    notion: 'moyenne',
    indices: [`Moyenne = somme ÷ ${n}. Quelle doit être la somme des ${n} notes ?`, 'Retire de cette somme les notes déjà obtenues.'],
  });
}

/** Moyenne à partir d'un tableau de valeurs et d'effectifs. */
export function moyennePonderee(valeurs: number[], effectifs: number[], nom = 'Note'): Question {
  const S = somme(valeurs.map((v, i) => v * effectifs[i])), N = somme(effectifs), m = arrondi(S / N);
  const pieges: Piege[] = [piege('moyenne-somme', S, `${S}, c’est la somme de toutes les valeurs : il faut encore la diviser par l’effectif total, ${N}.`)];
  const simple = arrondi(somme(valeurs) / valeurs.length);
  if (Number.isInteger(simple * 10)) pieges.push(piege('moyenne-non-ponderee', simple, `Tu as fait la moyenne des ${valeurs.length} valeurs du tableau sans tenir compte des effectifs : chaque valeur compte autant de fois que son effectif.`));
  return questionNombre('Ce tableau donne les résultats d’une classe. Quelle est la moyenne de la classe ?', undefined, m, [`Somme de toutes les valeurs (chacune autant de fois que son effectif) : ${valeurs.map((v, i) => `${v} × ${effectifs[i]}`).join(' + ')} = ${S}.`, `Effectif total : ${effectifs.join(' + ')} = ${N}. Moyenne : ${S} ÷ ${N} = ${nb(m)}.`], {
    figure: tableau([
      { entete: nom, valeurs },
      { entete: 'Effectif', valeurs: effectifs },
    ]),
    notion: 'moyenne-ponderee',
    indices: ['Chaque valeur compte autant de fois que son effectif : multiplie chaque valeur par son effectif, puis additionne.', 'Divise ensuite par l’effectif total (le nombre de personnes), pas par le nombre de colonnes.'],
    pieges,
  });
}

/** Tableau de valeurs et d'effectifs dont la moyenne a au plus une décimale. */
function ponderee(tirerValeurs: () => number[], max: number, decimales: 0 | 1): Question {
  for (;;) {
    const valeurs = tirerValeurs();
    const e = valeurs.map(() => entier(1, max));
    const S = somme(valeurs.map((v, i) => v * e[i])), N = somme(e);
    if ((S * 10 ** decimales) % N === 0) return moyennePonderee(valeurs, e);
  }
}

/** Valeurs distinctes et croissantes. */
function distinctes(n: number, a: number, b: number): number[] {
  const s = new Set<number>();
  while (s.size < n) s.add(entier(a, b));
  return [...s].sort((x, y) => x - y);
}

const decouverte = familles(
  () => moyenneListe(valeursMoyenne(parmi([2, 3]), 5, 20, 0)),
  () => ponderee(() => distinctes(2, 5, 20), 3, 0),
);

function vert(): Question {
  if (entier(1, 3) < 3) return moyenneListe(valeursMoyenne(parmi([3, 4, 5]), 6, 20, 0), pile());
  return ponderee(() => distinctes(3, 8, 18), 5, 0);
}

function orange(): Question {
  switch (entier(1, 3)) {
    case 1:
      return moyenneListe(valeursMoyenne(parmi([4, 5, 6]), 4, 20, 1), pile());
    case 2:
      return ponderee(() => distinctes(3, 6, 20), 8, 1);
    default: {
      const m = entier(10, 14);
      for (;;) {
        const connues = Array.from({ length: entier(2, 3) }, () => entier(7, 18));
        const x = (connues.length + 1) * m - somme(connues);
        if (x >= 4 && x <= 20) return valeurManquante(connues, m);
      }
    }
  }
}

function rouge(): Question {
  switch (entier(1, 3)) {
    case 1:
      return moyenneListe(valeursMoyenne(parmi([5, 6, 8]), 2, 20, 1), pile());
    case 2:
      return ponderee(() => distinctes(4, 5, 20), 9, 1);
    default: {
      const m = entier(11, 15);
      for (;;) {
        const connues = Array.from({ length: entier(3, 4) }, () => entier(6, 19));
        const x = (connues.length + 1) * m - somme(connues);
        if (x >= 2 && x <= 20) return valeurManquante(connues, m);
      }
    }
  }
}

export const moyenne = paliers({ decouverte, vert, orange, rouge });
