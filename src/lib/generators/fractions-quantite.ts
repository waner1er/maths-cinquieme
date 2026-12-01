/** Fraction d'une quantité et petits problèmes avec des fractions. */
import type { Question } from '../types';
import { paliers, familles } from '../paliers';
import { entier, parmi, pile, questionNombre } from '../outils';
import { F, fr, pgcd, ppcm, questionFraction, etapesSimplification, den } from '../fractions';
import { piege } from '../pieges';

const PRENOMS = ['Léa', 'Hugo', 'Inès', 'Noah', 'Jade', 'Sami', 'Lina', 'Tom', 'Maël', 'Zoé'];

/** Numérateur premier avec d, entre 1 et d − 1. */
export const numerateur = (d: number) => parmi([...Array(d - 1).keys()].map((i) => i + 1).filter((n) => pgcd(n, d) === 1));

/** Étapes de « n/d de q » : on partage en d, puis on prend n parts. */
const etapes = (n: number, d: number, q: number, unite = '') => [
  `Prendre ${fr(n, d)} de ${q}${unite}, c’est partager ${q}${unite} en ${d} parts égales et en prendre ${n}.`,
  `Une part : ${q} ÷ ${d} = ${q / d}${unite}`,
  ...(n === 1 ? [] : [`${n} parts : ${n} × ${q / d} = ${(n * q) / d}${unite}`]),
];

/** « Calcule n/d de q. » */
/** Indices de « n/d de q » : partager, puis prendre n parts. */
const indicesQuantite = (n: number, d: number, q: number) => [`Partage ${q} en ${d} parts égales, puis prends-en ${n}.`, `Une part : ${q} ÷ ${d} = ${q / d}.`];

/** Piège : une seule part calculée (q ÷ d) au lieu de n parts. */
const uneSeulePart = (n: number, d: number, q: number) => (n > 1 ? [piege('une-seule-part', q / d, `Tu as calculé une seule part (${q} ÷ ${d} = ${q / d}) : il faut en prendre ${n}, soit ${n} × ${q / d}.`)] : []);

export function deQuantite(n: number, d: number, k: number): Question {
  const q = d * k;
  return questionNombre('Calcule.', `${fr(n, d)} de ${q}`, n * k, etapes(n, d, q), { notion: 'fraction-quantite', indices: indicesQuantite(n, d, q), pieges: uneSeulePart(n, d, q) });
}

interface Contexte {
  texte: (n: number, d: number, q: number) => string;
  unite: string;
  /** Si vrai, la question porte sur ce qu'il reste. */
  reste?: boolean;
}

const CONTEXTES: Contexte[] = [
  { texte: (n, d, q) => `Une classe compte ${q} élèves. ${fr(n, d)} des élèves sont demi-pensionnaires. Combien d’élèves sont demi-pensionnaires ?`, unite: '' },
  { texte: (n, d, q) => `${parmi(PRENOMS)} a ${q} € et dépense ${fr(n, d)} de cette somme. Combien d’euros sont dépensés ?`, unite: ' €' },
  { texte: (n, d, q) => `Un trajet mesure ${q} km. On en a déjà parcouru ${fr(n, d)}. Combien de kilomètres a-t-on parcourus ?`, unite: ' km' },
  { texte: (n, d, q) => `Un club compte ${q} membres. ${fr(n, d)} des membres font du foot. Combien de membres ne font pas de foot ?`, unite: '', reste: true },
  { texte: (n, d, q) => `${parmi(PRENOMS)} a ${q} € et dépense ${fr(n, d)} de cette somme. Combien d’euros reste-t-il ?`, unite: ' €', reste: true },
];

/** Problème : une fraction d'une quantité, ou ce qu'il en reste. */
export function probleme(n: number, d: number, k: number, reste: boolean): Question {
  const q = d * k;
  const c = parmi(CONTEXTES.filter((x) => Boolean(x.reste) === reste));
  const pris = n * k;
  return questionNombre(c.texte(n, d, q), undefined, reste ? q - pris : pris, [
    ...etapes(n, d, q, c.unite),
    ...(reste ? [`Il reste ${q} − ${pris} = ${q - pris}${c.unite}.`] : []),
  ], {
    notion: 'fraction-quantite',
    indices: reste ? [`Calcule d’abord ${fr(n, d)} de ${q}, puis ce qu’il reste.`, `Une part : ${q} ÷ ${d} = ${q / d}.`] : indicesQuantite(n, d, q),
    pieges: reste ? [piege('reste-oublie', pris, `Tu as calculé ${fr(n, d)} de ${q}, soit ${pris}${c.unite} : la question demande ce qu’il reste, ${q} − ${pris}.`)] : uneSeulePart(n, d, q),
  });
}

/** Fraction restante : 1 − a/b − c/d. */
export function fractionRestante(): Question {
  for (;;) {
    const [b, d] = parmi([[2, 3], [3, 4], [2, 5], [4, 6], [3, 6], [2, 6], [4, 8], [3, 5], [5, 10]] as [number, number][]);
    const a = numerateur(b), c = numerateur(d);
    const m = ppcm(b, d);
    const reste = m - (a * m) / b - (c * m) / d;
    if (reste <= 0) continue;
    const [p1, p2] = [parmi(PRENOMS), parmi(PRENOMS)];
    if (p1 === p2) continue;
    const r = F(reste, m);
    return questionFraction(
      `${p1} mange ${fr(a, b)} d’une pizza et ${p2} en mange ${fr(c, d)}. Quelle fraction de la pizza reste-t-il ?`,
      undefined,
      r,
      [
        `La pizza entière, c’est 1. Dénominateur commun : ${m}.`,
        [[a, b], [c, d]].filter(([, de]) => de !== m).map(([nu, de]) => `${fr(nu, de)} = ${fr((nu * m) / de, m)}`).join(' et '),
        `Part mangée : ${fr((a * m) / b, m)} + ${fr((c * m) / d, m)} = ${fr((a * m) / b + (c * m) / d, m)}. Il reste ${fr(m, m)} − ${fr((a * m) / b + (c * m) / d, m)} = ${fr(reste, m)}.`,
        ...(den(r) === m ? [] : etapesSimplification(reste, m)),
      ],
      { notion: 'fraction-restante', pieges: [piege('reste-oublie', fr((a * m) / b + (c * m) / d, m), `Tu as calculé la part mangée (${fr((a * m) / b + (c * m) / d, m)}) : la question demande ce qu’il reste, 1 − ${fr((a * m) / b + (c * m) / d, m)}.`)], indices: [`La pizza entière, c’est 1 = ${fr(m, m)}. Calcule la part mangée, puis enlève-la.`, `Écris les deux fractions avec le dénominateur ${m}.`] },
    );
  }
}

/** Retrouver le tout : les n/d d'un nombre valent v. */
export function retrouverTout(n: number, d: number, k: number): Question {
  const tout = d * k, v = n * k;
  return questionNombre(`${fr(n, d)} d’un nombre est égal à ${v}. Quel est ce nombre ?`, undefined, tout, [
    `${n} parts valent ${v}, donc une part vaut ${v} ÷ ${n} = ${k}.`,
    `Le nombre entier contient ${d} parts : ${d} × ${k} = ${tout}.`,
    `Vérification : ${fr(n, d)} de ${tout} = ${n} × ${tout / d} = ${v}.`,
  ], { notion: 'fraction-retrouver-tout', indices: [`${n} parts valent ${v}. Combien vaut une part ?`, `Le nombre entier contient ${d} parts.`], pieges: [
    ...((v * n) % d === 0 ? [piege('fraction-du-resultat', (v * n) / d, `Tu as calculé ${fr(n, d)} de ${v} : ici ${v} est déjà la partie, on cherche le nombre entier.`)] : []),
    ...(n > 1 ? [piege('une-seule-part', k, `Tu as trouvé une seule part (${v} ÷ ${n} = ${k}) : le nombre entier contient ${d} parts.`)] : []),
  ] });
}

/** Part d'un ensemble exprimée en fraction : 12 filles sur 30 élèves. */
export function quellePart(): Question {
  const d = parmi([4, 5, 6, 8, 10]);
  const n = numerateur(d), k = entier(2, 6);
  const total = d * k, partie = n * k;
  const r = F(partie, total);
  return questionFraction(`Sur ${total} billes, ${partie} sont rouges. Quelle fraction des billes est rouge ?`, undefined, r, [
    `${partie} billes sur ${total} : la fraction est ${fr(partie, total)}.`,
    ...etapesSimplification(partie, total),
  ], { notion: 'fraction-proportion', indices: ['La fraction, c’est la partie sur le total.', `Écris ${fr(partie, total)}, puis simplifie-la.`], pieges: [piege('fraction-inversee', fr(total, partie), `Tu as écrit la fraction à l’envers : c’est la partie (${partie}) sur le total (${total}).`)] });
}

const decouverte = familles(
  () => {
    const d = entier(2, 5);
    return deQuantite(1, d, entier(2, 10));
  },
  () => {
    const d = entier(3, 5);
    return deQuantite(numerateur(d), d, entier(2, 10));
  },
);

function vert(): Question {
  switch (entier(1, 2)) {
    case 1: {
      const d = entier(2, 10);
      return deQuantite(numerateur(d), d, entier(2, 12));
    }
    default: {
      const d = entier(2, 6);
      return probleme(numerateur(d), d, entier(2, 8), false);
    }
  }
}

function orange(): Question {
  switch (entier(1, 3)) {
    case 1: {
      const d = entier(3, 10);
      return probleme(numerateur(d), d, entier(3, 12), true);
    }
    case 2: {
      const d = entier(3, 10);
      return probleme(numerateur(d), d, entier(5, 20), false);
    }
    default:
      return quellePart();
  }
}

function rouge(): Question {
  switch (entier(1, 3)) {
    case 1:
      return fractionRestante();
    case 2: {
      const d = entier(3, 10);
      return retrouverTout(numerateur(d), d, entier(3, 15));
    }
    default: {
      const d = parmi([6, 8, 12, 15, 20, 25]);
      return pile() ? probleme(numerateur(d), d, entier(4, 20), true) : deQuantite(numerateur(d), d, entier(5, 40));
    }
  }
}

export const fractionsQuantite = paliers({ decouverte, vert, orange, rouge });
