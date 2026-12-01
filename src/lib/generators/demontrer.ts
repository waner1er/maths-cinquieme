/**
 * Démontrer ou réfuter une affirmation sur les nombres.
 *
 * Différent de « Vrai ou faux » (égalités d'expressions en x) : ici, des
 * affirmations en mots. L'élève apprend que quelques exemples ne prouvent rien,
 * qu'un seul contre-exemple suffit à réfuter, et qu'un calcul avec une lettre
 * démontre pour toutes les valeurs.
 */
import type { Question, Verdict } from '../types';
import { paliers, familles } from '../paliers';
import { entier, parmi, melanger, lire, sansPrefixe, questionChoix } from '../outils';
import { piege } from '../pieges';
import { analyser, versPoly, egaux } from '../parser';
import { estReduite, factorisation } from '../forme';
import { nb, nbp } from '../format';
import { estPremier } from './arithmetique';

const PRENOMS = ['Léa', 'Hugo', 'Inès', 'Noah', 'Jade', 'Sami', 'Lina', 'Tom', 'Maël', 'Zoé'];

export const VRAIE = 'Elle est vraie';
export const FAUSSE = 'Elle est fausse';
export const ON_NE_SAIT_PAS = 'On ne peut pas encore conclure';
const CONCLUSIONS = [VRAIE, FAUSSE, ON_NE_SAIT_PAS];

// ---------- Affirmations fausses (à réfuter) ----------

export interface AffirmationFausse {
  texte: string;
  /** Lettre utilisée dans le texte (« n = » devant la réponse), ou null. */
  lettre: 'n' | null;
  /** Entiers à chercher entre min et max ; absent : tout nombre (décimal, négatif). */
  domaine?: [number, number];
  /** L'affirmation est vraie pour v (v n'est donc pas un contre-exemple). */
  ok(v: number): boolean;
  /** Le calcul pour v, en une phrase. */
  essai(v: number): string;
  /** Contre-exemple donné en correction quand il n'y a pas de domaine. */
  exemple?: number;
  /** Quand il n'y a pas de domaine : quels nombres conviennent. */
  autres?: string;
}

const facteurs = (m: number) => {
  for (let d = 2; d * d <= m; d++) if (m % d === 0) return `${m} = ${d} × ${m / d}`;
  return String(m);
};
const premierOuPas = (m: number) => (estPremier(m) ? `${m} est premier` : `${facteurs(m)} n’est pas premier`);

/** Découverte et Facile : parité, multiples, nombres premiers. */
export const FAUSSES_SIMPLES: AffirmationFausse[] = [
  {
    texte: 'Tout nombre impair est un nombre premier.',
    lettre: null,
    domaine: [1, 30],
    ok: (v) => v % 2 === 0 || estPremier(v),
    essai: (v) => (v % 2 === 0 ? `${v} est pair : il n’est pas concerné` : v === 1 ? '1 est impair, mais il n’est pas premier (il n’a qu’un seul diviseur)' : `${v} est impair et ${premierOuPas(v)}`),
  },
  {
    texte: 'Tout nombre pair est un multiple de 4.',
    lettre: null,
    domaine: [1, 30],
    ok: (v) => v % 2 === 1 || v % 4 === 0,
    essai: (v) => (v % 2 === 1 ? `${v} est impair : il n’est pas concerné` : v % 4 === 0 ? `${v} est pair et ${v} = 4 × ${v / 4}` : `${v} est pair, mais ${v} n’est pas dans la table de 4`),
  },
  {
    texte: 'Tout multiple de 3 est un nombre impair.',
    lettre: null,
    domaine: [1, 30],
    ok: (v) => v % 3 !== 0 || v % 2 === 1,
    essai: (v) => (v % 3 !== 0 ? `${v} n’est pas un multiple de 3 : il n’est pas concerné` : v % 2 === 1 ? `${v} = 3 × ${v / 3} est impair` : `${v} = 3 × ${v / 3} est un multiple de 3, mais il est pair`),
  },
  {
    texte: 'Un nombre qui se termine par 3 est divisible par 3.',
    lettre: null,
    domaine: [1, 100],
    ok: (v) => v % 10 !== 3 || v % 3 === 0,
    essai: (v) => (v % 10 !== 3 ? `${v} ne se termine pas par 3 : il n’est pas concerné` : v % 3 === 0 ? `${v} = 3 × ${v / 3}` : `${v} se termine par 3, mais ${v} n’est pas divisible par 3 (la somme de ses chiffres n’est pas dans la table de 3)`),
  },
  {
    texte: 'Pour tout entier n de 1 à 10, 3n + 1 est un nombre pair.',
    lettre: 'n',
    domaine: [1, 10],
    ok: (v) => (3 * v + 1) % 2 === 0,
    essai: (v) => `3 × ${v} + 1 = ${3 * v + 1}, qui est ${(3 * v + 1) % 2 === 0 ? 'pair' : 'impair'}`,
  },
];

/** Moyen : formules qui marchent pour les premières valeurs, puis échouent. */
export const FAUSSES_FORMULES: AffirmationFausse[] = [
  {
    texte: 'Pour tout entier n de 1 à 10, 2n + 1 est un nombre premier.',
    lettre: 'n',
    domaine: [1, 10],
    ok: (v) => estPremier(2 * v + 1),
    essai: (v) => `2 × ${v} + 1 = ${2 * v + 1}, et ${premierOuPas(2 * v + 1)}`,
  },
  {
    texte: 'Pour tout entier n de 1 à 10, n² + n + 1 est un nombre premier.',
    lettre: 'n',
    domaine: [1, 10],
    ok: (v) => estPremier(v * v + v + 1),
    essai: (v) => `${v}² + ${v} + 1 = ${v * v + v + 1}, et ${premierOuPas(v * v + v + 1)}`,
  },
  {
    texte: 'Pour tout entier n de 1 à 10, 6n − 1 est un nombre premier.',
    lettre: 'n',
    domaine: [1, 10],
    ok: (v) => estPremier(6 * v - 1),
    essai: (v) => `6 × ${v} − 1 = ${6 * v - 1}, et ${premierOuPas(6 * v - 1)}`,
  },
  {
    texte: 'Pour tout entier n de 1 à 10, n² + 1 est un nombre impair.',
    lettre: 'n',
    domaine: [1, 10],
    ok: (v) => (v * v + 1) % 2 === 1,
    essai: (v) => `${v}² + 1 = ${v * v + 1}, qui est ${(v * v + 1) % 2 === 1 ? 'impair' : 'pair'}`,
  },
];

/** Difficile : contre-exemple loin, ou parmi les décimaux et les négatifs. */
export const FAUSSES_DIFFICILES: AffirmationFausse[] = [
  {
    texte: 'Pour tout entier n de 1 à 15, n² − n + 11 est un nombre premier.',
    lettre: 'n',
    domaine: [1, 15],
    ok: (v) => estPremier(v * v - v + 11),
    essai: (v) => `${v}² − ${v} + 11 = ${v * v - v + 11}, et ${premierOuPas(v * v - v + 11)}`,
  },
  {
    texte: 'Le carré d’un nombre est toujours plus grand que ce nombre.',
    lettre: null,
    ok: (v) => v * v > v,
    essai: (v) => `${nbp(v)}² = ${nb(v * v)}, et ${nb(v * v)} ${v * v > v ? '>' : v * v === v ? '=' : '<'} ${nb(v)}`,
    exemple: 0.5,
    autres: 'Tous les nombres entre 0 et 1 conviennent, 0 et 1 compris.',
  },
  {
    texte: 'Le double d’un nombre est toujours plus grand que ce nombre.',
    lettre: null,
    ok: (v) => 2 * v > v,
    essai: (v) => `2 × ${nbp(v)} = ${nb(2 * v)}, et ${nb(2 * v)} ${2 * v > v ? '>' : 2 * v === v ? '=' : '<'} ${nb(v)}`,
    exemple: -3,
    autres: 'Tous les nombres négatifs conviennent, ainsi que 0.',
  },
  {
    texte: 'Si on ajoute 1 à un nombre, puis qu’on prend le carré, on obtient toujours plus que le carré du nombre de départ.',
    lettre: null,
    ok: (v) => (v + 1) ** 2 > v * v,
    essai: (v) => `(${nb(v)} + 1)² = ${nbp(v + 1)}² = ${nb((v + 1) ** 2)} et ${nbp(v)}² = ${nb(v * v)} : ${nb((v + 1) ** 2)} ${(v + 1) ** 2 > v * v ? '>' : (v + 1) ** 2 === v * v ? '=' : '<'} ${nb(v * v)}`,
    exemple: -2,
    autres: 'Tous les nombres inférieurs ou égaux à −0,5 conviennent : −1 ; −3 ; −0,5…',
  },
];

/** Contre-exemples d'une affirmation sur son domaine. */
export function contreExemples(a: AffirmationFausse): number[] {
  if (!a.domaine) return [a.exemple!];
  const r: number[] = [];
  for (let v = a.domaine[0]; v <= a.domaine[1]; v++) if (!a.ok(v)) r.push(v);
  return r;
}

const citer = (texte: string) => `<strong>« ${texte} »</strong>`;

/** « Trouve un contre-exemple » : toute valeur qui réfute est acceptée. */
export function contreExemple(a: AffirmationFausse): Question {
  const ce = contreExemples(a);
  const [min, max] = a.domaine ?? [0, 0];
  const quoi = !a.domaine
    ? 'un nombre (décimal ou négatif si besoin) pour lequel elle est fausse'
    : a.lettre
      ? `une valeur entière de n, entre ${min} et ${max}, pour laquelle elle est fausse`
      : `un nombre entier, entre ${min} et ${max}, pour lequel elle est fausse`;
  const verifier = (saisie: string): Verdict => {
    const r = lire(sansPrefixe(saisie), null);
    if ('statut' in r) return r;
    if (r.poly.length > 1) return { statut: 'invalide', message: 'La réponse doit être un nombre.' };
    const v = r.poly[0];
    if (a.domaine) {
      if (!Number.isInteger(v)) return { statut: 'invalide', message: 'Donne un nombre entier.' };
      if (v < min || v > max) return { statut: 'invalide', message: `Choisis un nombre entre ${min} et ${max}.` };
    }
    return a.ok(v) ? { statut: 'faux' } : { statut: 'juste' };
  };
  const premier = ce[0];
  const autres = ce.slice(1);
  return {
    enonce: `Affirmation : ${citer(a.texte)}<br>Trouve un contre-exemple : ${quoi}.`,
    reponseAttendue: nb(premier),
    verifier,
    correction: [
      `Avec ${a.lettre ? `n = ${nb(premier)}` : nb(premier)} : ${a.essai(premier)}.`,
      'Un seul contre-exemple suffit pour montrer qu’une affirmation est fausse.',
      !a.domaine ? a.autres! : autres.length ? `Autres contre-exemples possibles : ${autres.map(nb).join(' ; ')}.` : `C’est le seul contre-exemple entre ${min} et ${max}.`,
    ],
    variable: null,
    ...(a.lettre ? { prefixe: 'n =' } : {}),
    notion: 'contre-exemple',
    indices: [
      'Un contre-exemple est une valeur pour laquelle l’affirmation est fausse. Essaie des valeurs une par une.',
      a.domaine ? `Teste les valeurs de ${min} à ${max} dans l’ordre et vérifie à chaque fois.` : 'Pense aussi aux nombres entre 0 et 1, à 0 et aux nombres négatifs.',
    ],
  };
}

// ---------- Affirmations vraies (à démontrer) ----------

export interface AffirmationVraie {
  texte: string;
  /** Calcul littéral de départ, s'il n'utilise qu'une lettre n. */
  depart?: string;
  /** Résultat réduit (en n). */
  reduit?: string;
  /** Étapes de la preuve, la dernière conclut. */
  preuve: string[];
  /** La preuve en une ligne (choix de réponse). */
  resume: string;
  /** Un seul exemple (qui ne prouve rien). */
  unExemple: string;
  /** Tests pour quelques valeurs de n. */
  essai(v: number): string;
}

export const VRAIES: AffirmationVraie[] = [
  {
    texte: 'La somme de deux entiers consécutifs est un nombre impair.',
    depart: 'n + (n + 1)',
    reduit: '2n + 1',
    preuve: ['On note n le premier entier ; le suivant est n + 1.', 'n + (n + 1) = n + n + 1 = 2n + 1', '2n est pair, donc 2n + 1 est impair, quel que soit n.'],
    resume: 'n + (n + 1) = 2n + 1, et 2n + 1 est impair',
    unExemple: '3 + 4 = 7, et 7 est impair',
    essai: (v) => `${v} + ${v + 1} = ${2 * v + 1}, impair`,
  },
  {
    texte: 'La somme de trois entiers consécutifs est un multiple de 3.',
    depart: 'n + (n + 1) + (n + 2)',
    reduit: '3n + 3',
    preuve: ['On note n le premier entier ; les suivants sont n + 1 et n + 2.', 'n + (n + 1) + (n + 2) = 3n + 3 = 3(n + 1)', '3(n + 1) est un multiple de 3, quel que soit n.'],
    resume: 'n + (n + 1) + (n + 2) = 3(n + 1), un multiple de 3',
    unExemple: '4 + 5 + 6 = 15 = 3 × 5',
    essai: (v) => `${v} + ${v + 1} + ${v + 2} = ${3 * v + 3} = 3 × ${v + 1}`,
  },
  {
    texte: 'Si on ajoute un entier à son double, on obtient un multiple de 3.',
    depart: 'n + 2n',
    reduit: '3n',
    preuve: ['On note n l’entier ; son double est 2n.', 'n + 2n = 3n', '3n = 3 × n est un multiple de 3, quel que soit n.'],
    resume: 'n + 2n = 3n, un multiple de 3',
    unExemple: '5 + 10 = 15 = 3 × 5',
    essai: (v) => `${v} + ${2 * v} = ${3 * v} = 3 × ${v}`,
  },
  {
    texte: 'La différence entre un entier et le suivant vaut toujours 1.',
    depart: '(n + 1) − n',
    reduit: '1',
    preuve: ['On note n l’entier ; le suivant est n + 1.', '(n + 1) − n = n + 1 − n = 1', 'Le résultat vaut 1, quel que soit n.'],
    resume: '(n + 1) − n = 1 quel que soit n',
    unExemple: '8 − 7 = 1',
    essai: (v) => `${v + 1} − ${v} = 1`,
  },
  {
    texte: 'Le triple d’un entier, augmenté de 6, est un multiple de 3.',
    depart: '3n + 6',
    reduit: '3n + 6',
    preuve: ['On note n l’entier.', '3n + 6 = 3 × n + 3 × 2 = 3(n + 2)', '3(n + 2) est un multiple de 3, quel que soit n.'],
    resume: '3n + 6 = 3(n + 2), un multiple de 3',
    unExemple: '3 × 4 + 6 = 18 = 3 × 6',
    essai: (v) => `3 × ${v} + 6 = ${3 * v + 6} = 3 × ${v + 2}`,
  },
  {
    texte: 'Si on choisit un nombre, qu’on lui ajoute 3, qu’on multiplie par 2, puis qu’on soustrait le double du nombre de départ, on trouve toujours 6.',
    depart: '2(n + 3) − 2n',
    reduit: '6',
    preuve: ['On note n le nombre de départ.', '2(n + 3) − 2n = 2n + 6 − 2n', '= 6, quel que soit n.'],
    resume: '2(n + 3) − 2n = 2n + 6 − 2n = 6',
    unExemple: 'avec 5 : (5 + 3) × 2 − 10 = 6',
    essai: (v) => `(${v} + 3) × 2 − ${2 * v} = 6`,
  },
  {
    texte: 'La somme de deux nombres pairs est un nombre pair.',
    preuve: ['Deux nombres pairs s’écrivent 2a et 2b, avec a et b entiers.', '2a + 2b = 2(a + b)', '2(a + b) est un nombre pair, quels que soient a et b.'],
    resume: '2a + 2b = 2(a + b), un nombre pair',
    unExemple: '4 + 6 = 10, et 10 est pair',
    essai: (v) => `${2 * v} + ${2 * v + 4} = ${4 * v + 4}, pair`,
  },
  {
    texte: 'La somme de deux multiples de 5 est un multiple de 5.',
    preuve: ['Deux multiples de 5 s’écrivent 5a et 5b, avec a et b entiers.', '5a + 5b = 5(a + b)', '5(a + b) est un multiple de 5, quels que soient a et b.'],
    resume: '5a + 5b = 5(a + b), un multiple de 5',
    unExemple: '10 + 15 = 25 = 5 × 5',
    essai: (v) => `${5 * v} + ${5 * v + 5} = ${10 * v + 5} = 5 × ${2 * v + 1}`,
  },
];

export const SIMPLES_VRAIES = VRAIES.slice(0, 4);

// ---------- Que peut-on conclure ? ----------

const EXEMPLES_PREUVE = 'Des exemples qui marchent ne prouvent rien : il faudrait que ce soit vrai pour toutes les valeurs. Seul un calcul avec une lettre le démontre.';
const piegeExemples = (reponse: string) => piege('exemples-preuve', reponse, EXEMPLES_PREUVE);
const piegeContreExemple = piege('contre-exemple-suffit', ON_NE_SAIT_PAS, 'Un seul contre-exemple suffit : dès qu’une valeur ne marche pas, l’affirmation est fausse.');

const INDICES_DEMONSTRATION = [
  'Des exemples qui marchent ne prouvent rien : il faudrait vérifier toutes les valeurs.',
  'Un seul contre-exemple suffit pour réfuter. Un calcul avec une lettre vaut pour toutes les valeurs : c’est une démonstration.',
];

export type Scenario = 'essais' | 'contre-exemple' | 'preuve';

export function conclure(scenario: Scenario, vraies: AffirmationVraie[], fausses: AffirmationFausse[]): Question {
  const qui = parmi(PRENOMS);
  if (scenario === 'preuve') {
    const a = parmi(vraies);
    return questionChoix(
      `Affirmation : ${citer(a.texte)}<br>${qui} écrit : ${a.resume}. Que peut-on conclure ?`,
      undefined,
      CONCLUSIONS,
      VRAIE,
      ['Un calcul avec une lettre est valable pour toutes les valeurs à la fois : c’est une démonstration.', ...a.preuve],
      { notion: 'demonstration', indices: INDICES_DEMONSTRATION },
    );
  }
  if (scenario === 'contre-exemple') {
    const a = parmi(fausses.filter((f) => f.domaine));
    const v = parmi(contreExemples(a));
    return questionChoix(
      `Affirmation : ${citer(a.texte)}<br>${qui} essaie ${a.lettre ? `n = ${v}` : `le nombre ${v}`} : ${a.essai(v)}. Que peut-on conclure ?`,
      undefined,
      CONCLUSIONS,
      FAUSSE,
      [`${a.lettre ? `n = ${v}` : v} est un contre-exemple : l’affirmation ne marche pas pour cette valeur.`, 'Un seul contre-exemple suffit pour montrer qu’une affirmation est fausse.'],
      { notion: 'demonstration', indices: INDICES_DEMONSTRATION, pieges: [piegeContreExemple] },
    );
  }
  // Quelques essais réussis : on ne peut pas conclure, que l'affirmation soit vraie ou fausse.
  const choixVraie = entier(0, 1) === 0;
  if (choixVraie) {
    const a = parmi(vraies);
    const valeurs = troisEssais();
    return questionChoix(
      `Affirmation : ${citer(a.texte)}<br>${qui} a fait trois essais : ${valeurs.map((v) => a.essai(v)).join(' ; ')}. Que peut-on conclure ?`,
      undefined,
      CONCLUSIONS,
      ON_NE_SAIT_PAS,
      ['Quelques exemples qui marchent ne suffisent pas : il faudrait que ce soit vrai pour toutes les valeurs.', 'Ici l’affirmation est vraie, mais seule une démonstration le prouve :', ...a.preuve],
      { notion: 'demonstration', indices: INDICES_DEMONSTRATION, pieges: [piegeExemples(VRAIE)] },
    );
  }
  const a = parmi(fausses.filter((f) => f.domaine && f.lettre));
  const valeurs = [...Array(a.domaine![1]).keys()].map((i) => i + 1).filter((v) => a.ok(v)).slice(0, 3);
  const ce = contreExemples(a)[0];
  return questionChoix(
    `Affirmation : ${citer(a.texte)}<br>${qui} a essayé n = ${valeurs.slice(0, -1).join(', ')} et ${valeurs.at(-1)} : ${valeurs.map((v) => a.essai(v)).join(' ; ')}. Que peut-on conclure ?`,
    undefined,
    CONCLUSIONS,
    ON_NE_SAIT_PAS,
    ['Quelques exemples qui marchent ne suffisent pas : il faudrait que ce soit vrai pour toutes les valeurs.', `D’ailleurs, l’affirmation est fausse : pour n = ${ce}, ${a.essai(ce)}.`],
    { notion: 'demonstration', indices: INDICES_DEMONSTRATION, pieges: [piegeExemples(VRAIE)] },
  );
}

/** Trois valeurs consécutives, à partir d'un entier entre 1 et 5. */
function troisEssais(): number[] {
  const debut = entier(1, 5);
  return [debut, debut + 1, debut + 2];
}

// ---------- Choisir la démonstration ----------

const MSG_PREUVE = 'Quel raisonnement démontre cette affirmation ?';

export function choisirPreuve(a: AffirmationVraie): Question {
  const essais = `Elle marche pour ${troisEssais().map((v) => a.essai(v)).join(' ; ')}`;
  return questionChoix(`On veut démontrer : ${citer(a.texte)}<br>${MSG_PREUVE}`, undefined, melanger([a.resume, a.unExemple, essais]), a.resume, [
    `« ${a.unExemple} » : un seul exemple ne prouve rien.`,
    'Quelques essais réussis ne prouvent rien non plus : il resterait toutes les autres valeurs.',
    'Le calcul avec des lettres est valable pour toutes les valeurs : c’est une démonstration.',
    ...a.preuve,
  ], { notion: 'demonstration', indices: INDICES_DEMONSTRATION, pieges: [piegeExemples(essais), piegeExemples(a.unExemple)] });
}

// ---------- Réduire l'expression d'une démonstration ----------

export function reduirePreuve(a: AffirmationVraie): Question {
  const cible = versPoly(analyser(a.reduit!, { variable: 'n' }));
  const verifier = (saisie: string): Verdict => {
    const r = lire(sansPrefixe(saisie), 'n');
    if ('statut' in r) return r;
    if (!egaux(r.poly, cible)) return { statut: 'faux' };
    if (estReduite(r.arbre) || factorisation(r.arbre) === 'factorisee') return { statut: 'juste' };
    return { statut: 'presque', message: 'Juste, mais réduis encore l’expression.' };
  };
  return {
    enonce: `Pour démontrer ${citer(a.texte)}, on calcule l’expression ci-dessous. Écris-la sous forme réduite.`,
    expression: a.depart!,
    reponseAttendue: a.reduit!,
    verifier,
    correction: a.preuve,
    variable: 'n',
    notion: 'demonstration-calcul',
    indices: ['Enlève les parenthèses, puis regroupe les n ensemble et les nombres ensemble.', `${a.preuve[0]}`],
  };
}

export const AVEC_CALCUL = VRAIES.filter((a) => a.depart && a.depart !== a.reduit);

// ---------- Paliers ----------

const scenario = (): Scenario => parmi(['essais', 'contre-exemple', 'preuve'] as Scenario[]);

/** Découverte : affirmations simples, petits nombres. */
const decouverte = familles(
  () => conclure(scenario(), SIMPLES_VRAIES, FAUSSES_SIMPLES.filter((a) => a.lettre)),
  () => contreExemple(parmi(FAUSSES_SIMPLES.slice(0, 3))),
  () => reduirePreuve(parmi(AVEC_CALCUL.slice(0, 3))),
);

function vert(): Question {
  switch (entier(1, 3)) {
    case 1:
      return conclure(scenario(), SIMPLES_VRAIES, FAUSSES_SIMPLES);
    case 2:
      return contreExemple(parmi(FAUSSES_SIMPLES));
    default:
      return reduirePreuve(parmi(AVEC_CALCUL.slice(0, 3)));
  }
}

function orange(): Question {
  switch (entier(1, 3)) {
    case 1:
      return conclure(scenario(), VRAIES, FAUSSES_FORMULES);
    case 2:
      return contreExemple(parmi(FAUSSES_FORMULES));
    default:
      return choisirPreuve(parmi(VRAIES));
  }
}

function rouge(): Question {
  switch (entier(1, 3)) {
    case 1:
      return contreExemple(parmi(FAUSSES_DIFFICILES));
    case 2:
      return reduirePreuve(parmi(AVEC_CALCUL.slice(1)));
    default:
      return choisirPreuve(parmi(VRAIES.slice(3)));
  }
}

export const demontrer = paliers({ decouverte, vert, orange, rouge });
