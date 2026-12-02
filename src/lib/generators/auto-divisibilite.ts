/** Automatismes : critères de divisibilité par 2, 3, 5, 9 et 10. */
import type { Piege, Question } from '../types';
import { paliers, familles } from '../paliers';
import { entier, parmi, pile, questionChoix, questionNombre } from '../outils';
import { piege } from '../pieges';

const chiffres = (n: number) => String(n).split('').map(Number);
const sommeChiffres = (n: number) => chiffres(n).reduce((a, b) => a + b, 0);

/** Justification courte du critère pour n et d. */
export function critere(n: number, d: number): string {
  const u = n % 10;
  const oui = n % d === 0;
  switch (d) {
    case 2:
      return `Son chiffre des unités est ${u} : ${oui ? 'il est pair, donc ' + n + ' est divisible par 2' : 'il est impair, donc ' + n + ' n’est pas divisible par 2'}.`;
    case 5:
      return `Son chiffre des unités est ${u} : ${oui ? `c’est ${u}, donc ${n} est divisible par 5` : `ce n’est ni 0 ni 5, donc ${n} n’est pas divisible par 5`}.`;
    case 10:
      return `Son chiffre des unités est ${u} : ${oui ? `c’est 0, donc ${n} est divisible par 10` : `ce n’est pas 0, donc ${n} n’est pas divisible par 10`}.`;
    default: {
      const s = sommeChiffres(n);
      return `Somme des chiffres : ${chiffres(n).join(' + ')} = ${s}. ${s} ${s % d === 0 ? 'est' : 'n’est pas'} dans la table de ${d}, donc ${n} ${oui ? 'est' : 'n’est pas'} divisible par ${d}.`;
    }
  }
}

const REGLES: Record<number, string> = {
  2: 'Un nombre est divisible par 2 si son chiffre des unités est pair (0, 2, 4, 6 ou 8).',
  5: 'Un nombre est divisible par 5 si son chiffre des unités est 0 ou 5.',
  10: 'Un nombre est divisible par 10 si son chiffre des unités est 0.',
  3: 'Un nombre est divisible par 3 si la somme de ses chiffres est dans la table de 3.',
  9: 'Un nombre est divisible par 9 si la somme de ses chiffres est dans la table de 9.',
};

/** « n est-il divisible par d ? » (Oui / Non). */
export function estDivisible(n: number, d: number): Question {
  const oui = n % d === 0;
  const pieges: Piege[] = [];
  if (d === 9 && n % 3 === 0 && !oui) pieges.push(piege('critere-3-pour-9', 'Oui', `${n} est divisible par 3, mais pas par 9 : la somme de ses chiffres (${sommeChiffres(n)}) n’est pas dans la table de 9.`));
  if ((d === 3 || d === 9) && !oui && (n % 10) % d === 0 && n % 10 !== 0) pieges.push(piege('dernier-chiffre', 'Oui', `Pour ${d}, on ne regarde pas le dernier chiffre : on additionne tous les chiffres (${sommeChiffres(n)}).`));
  if ((d === 3 || d === 9) && oui && (n % 10) % d !== 0) pieges.push(piege('dernier-chiffre', 'Non', `Pour ${d}, on ne regarde pas le dernier chiffre : on additionne tous les chiffres (${sommeChiffres(n)}).`));
  return questionChoix(`${n} est-il divisible par ${d} ?`, undefined, ['Oui', 'Non'], oui ? 'Oui' : 'Non', [critere(n, d)], {
    notion: 'criteres-divisibilite',
    indices: [REGLES[d], d === 3 || d === 9 ? `Additionne les chiffres de ${n}.` : `Regarde le chiffre des unités de ${n}.`],
    pieges,
  });
}

/** Nombre dont un chiffre est caché, à compléter pour être divisible par d (3 : le plus petit chiffre). */
export function chiffreManquant(avant: string, apres: string, d: 3 | 9): Question {
  const connus = sommeChiffres(Number(`${avant}${apres}`));
  const possibles = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((c) => (connus + c) % d === 0);
  const c = possibles[0];
  const pour3 = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].find((k) => (connus + k) % 3 === 0)!;
  const affiche = `${avant}■${apres}`;
  return questionNombre(
    d === 9 ? `Quel chiffre faut-il mettre à la place de ■ pour que ce nombre soit divisible par 9 ?` : `Quel est le plus petit chiffre qu’on peut mettre à la place de ■ pour que ce nombre soit divisible par 3 ?`,
    affiche,
    c,
    [`Somme des chiffres connus : ${[...avant, ...apres].join(' + ')} = ${connus}.`, `${connus} + ${c} = ${connus + c}, qui est dans la table de ${d}${d === 3 && possibles.length > 1 ? ` (${possibles.join(', ')} conviennent ; le plus petit est ${c})` : ''}.`],
    {
      notion: 'chiffre-manquant',
      indices: [REGLES[d], `Additionne les chiffres connus, puis cherche ce qu’il faut ajouter pour tomber dans la table de ${d}.`],
      pieges: d === 9 && pour3 !== c ? [piege('critere-3-pour-9', pour3, `Avec ${pour3}, la somme des chiffres est ${connus + pour3} : c’est dans la table de 3, mais pas dans celle de 9.`)] : [],
    },
  );
}

/** Chiffres (texte) d'un nombre de `n` chiffres, sans 0 en tête. */
const nombre = (n: number) => String(entier(10 ** (n - 1), 10 ** n - 1));

/** Tire n pour que la réponse soit « Oui » une fois sur deux. */
function tirer(d: number, min: number, max: number): number {
  const oui = pile();
  for (;;) {
    const n = entier(min, max);
    if ((n % d === 0) === oui) return n;
  }
}

const decouverte = familles(
  () => estDivisible(tirer(2, 11, 99), 2),
  () => {
    const d = parmi([5, 10]);
    return estDivisible(tirer(d, 11, 99), d);
  },
);

function vert(): Question {
  const d = parmi([2, 5, 10, 3]);
  return estDivisible(tirer(d, 100, 999), d);
}

function orange(): Question {
  if (entier(1, 3) === 1) {
    const n = nombre(3);
    const i = entier(1, 2);
    return chiffreManquant(n.slice(0, i), n.slice(i), 3);
  }
  const d = parmi([3, 9]);
  return estDivisible(tirer(d, 100, 9999), d);
}

function rouge(): Question {
  if (pile()) {
    for (;;) {
      const n = nombre(entier(3, 4));
      const i = entier(1, n.length - 1);
      const q = chiffreManquant(n.slice(0, i), n.slice(i), 9);
      // 0 et 9 conviennent tous les deux : on évite cette ambiguïté.
      if (q.reponseAttendue !== '0') return q;
    }
  }
  // Divisible par 3 mais pas par 9 une fois sur trois : le piège classique.
  if (entier(1, 3) === 1) {
    for (;;) {
      const n = entier(1000, 99999);
      if (n % 3 === 0 && n % 9 !== 0) return estDivisible(n, 9);
    }
  }
  const d = parmi([3, 9]);
  return estDivisible(tirer(d, 1000, 99999), d);
}

export const autoDivisibilite = paliers({ decouverte, vert, orange, rouge });
