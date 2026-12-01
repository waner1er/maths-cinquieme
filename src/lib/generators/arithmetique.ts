import type { Question, Verdict } from '../types';
import { paliers, familles } from '../paliers';
import type { Noeud } from '../parser';
import { exposant } from '../format';
import { entier, parmi, pile, lire, questionNombre, questionChoix } from '../outils';

const OUI = 'Oui';
const NON = 'Non';

export function estPremier(n: number): boolean {
  if (n < 2 || !Number.isInteger(n)) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
}

export function diviseurs(n: number): number[] {
  const r: number[] = [];
  for (let d = 1; d <= n; d++) if (n % d === 0) r.push(d);
  return r;
}

const sommeChiffres = (n: number) => String(n).split('').reduce((s, c) => s + Number(c), 0);
const detailChiffres = (n: number) => String(n).split('').join(' + ');

/** Décomposition en facteurs premiers : [[2, 2], [3, 1]] pour 12. */
export function decomposer(n: number): [number, number][] {
  const r: [number, number][] = [];
  for (let p = 2; n > 1; p++) {
    let e = 0;
    while (n % p === 0) {
      n /= p;
      e++;
    }
    if (e) r.push([p, e]);
  }
  return r;
}

const ecrireDecompo = (d: [number, number][]) => d.map(([p, e]) => p + exposant(e)).join(' × ');

function divisibilite(n: number, d: 3 | 9): Question {
  const s = sommeChiffres(n);
  const oui = s % d === 0;
  return questionChoix(`Le nombre ${n} est-il divisible par ${d} ?`, undefined, [OUI, NON], oui ? OUI : NON, [
    `Un nombre est divisible par ${d} si la somme de ses chiffres est divisible par ${d}.`,
    `${detailChiffres(n)} = ${s}`,
    oui ? `${s} est divisible par ${d}, donc ${n} aussi : ${n} = ${d} × ${n / d}.` : `${s} n’est pas divisible par ${d}, donc ${n} non plus.`,
  ]);
}

function premier(n: number): Question {
  const p = estPremier(n);
  const plusPetitDiviseur = diviseurs(n).find((d) => d > 1 && d < n);
  return questionChoix(`Le nombre ${n} est-il premier ?`, undefined, [OUI, NON], p ? OUI : NON, [
    'Un nombre premier a exactement deux diviseurs : 1 et lui-même.',
    p ? `${n} n’est divisible que par 1 et par ${n} : il est premier.` : `${n} = ${plusPetitDiviseur} × ${n / plusPetitDiviseur!} : il a d’autres diviseurs que 1 et ${n}, il n’est pas premier.`,
    'Les nombres premiers jusqu’à 30 : 2, 3, 5, 7, 11, 13, 17, 19, 23, 29.',
  ]);
}

/** « Donne un diviseur de n autre que 1 et n » : plusieurs réponses possibles. */
function unDiviseur(n: number): Question {
  const liste = diviseurs(n);
  const possibles = liste.filter((d) => d !== 1 && d !== n);
  const verifier = (saisie: string): Verdict => {
    const r = lire(saisie, null);
    if ('statut' in r) return r;
    const v = r.poly[0];
    if (r.poly.length > 1 || !Number.isInteger(v)) return { statut: 'invalide', message: 'Donne un nombre entier.' };
    if (v === 1 || v === n) return { statut: 'presque', message: `${v} est bien un diviseur de ${n}, mais on en demande un autre que 1 et ${n}.` };
    return possibles.includes(v) ? { statut: 'juste' } : { statut: 'faux' };
  };
  return {
    enonce: `Donne un diviseur de ${n}, autre que 1 et ${n}.`,
    reponseAttendue: String(parmi(possibles)),
    verifier,
    correction: [`d est un diviseur de ${n} si la division de ${n} par d tombe juste.`, `Les diviseurs de ${n} sont : ${liste.join(' ; ')}.`, `Toute réponse parmi ${possibles.join(' ; ')} convient.`],
    variable: null,
  };
}

function nombreDiviseurs(n: number): Question {
  const liste = diviseurs(n);
  const paires: string[] = [];
  for (const d of liste) if (d * d <= n) paires.push(`${d} × ${n / d}`);
  return questionNombre(`Combien le nombre ${n} a-t-il de diviseurs ?`, undefined, liste.length, [
    `On cherche les produits égaux à ${n} : ${paires.join(' ; ')}.`,
    `Les diviseurs de ${n} sont : ${liste.join(' ; ')}.`,
    `${n} a donc ${liste.length} diviseurs.`,
  ]);
}

function plusPetitMultiple(k: number, seuil: number): Question {
  const m = (Math.floor(seuil / k) + 1) * k;
  return questionNombre(`Quel est le plus petit multiple de ${k} strictement supérieur à ${seuil} ?`, undefined, m, [
    `Les multiples de ${k} sont les résultats de la table de ${k}.`,
    `${k} × ${m / k - 1} = ${m - k}, c’est encore ≤ ${seuil}.`,
    `${k} × ${m / k} = ${m} : c’est le premier qui dépasse ${seuil}.`,
  ]);
}

/** Facteurs d'un produit saisi : 2 × 2 × 3, 2² × 3. Renvoie null si ce n'est pas un produit de nombres ou puissances. */
function facteursSaisis(n: Noeud): { base: number; exp: number }[] | null {
  const liste = n.k === 'produit' ? n.facteurs : [n];
  const r: { base: number; exp: number }[] = [];
  for (const f of liste) {
    if (f.k === 'num') r.push({ base: f.v, exp: 1 });
    else if (f.k === 'puissance' && f.base.k === 'num') r.push({ base: f.base.v, exp: f.exp });
    else return null;
  }
  return r;
}

function decomposition(n: number): Question {
  const d = decomposer(n);
  const verifier = (saisie: string): Verdict => {
    const r = lire(saisie, null);
    if ('statut' in r) return r;
    const facteurs = facteursSaisis(r.arbre);
    const valeurJuste = r.poly.length === 1 && Math.abs(r.poly[0] - n) < 1e-9;
    if (!facteurs) return valeurJuste ? { statut: 'presque', message: 'Juste, mais écris un produit de facteurs premiers, par exemple 2 × 3 × 5.' } : { statut: 'faux' };
    if (!valeurJuste) return { statut: 'faux' };
    const nonPremier = facteurs.find((f) => !estPremier(f.base));
    if (nonPremier) return { statut: 'presque', message: `Juste, mais ${nonPremier.base} n’est pas premier : continue à le décomposer.` };
    return { statut: 'juste' };
  };
  const etapes: string[] = [];
  let reste = n;
  for (const [p, e] of d) {
    for (let i = 0; i < e; i++) {
      if (reste === p) break; // le dernier quotient est premier : on s'arrête
      etapes.push(`${reste} = ${p} × ${reste / p}`);
      reste /= p;
    }
  }
  const produit = d.flatMap(([p, e]) => Array(e).fill(p)).join(' × ');
  const puissances = ecrireDecompo(d);
  return {
    enonce: 'Décompose ce nombre en produit de facteurs premiers.',
    expression: String(n),
    reponseAttendue: ecrireDecompo(d),
    verifier,
    correction: ['On divise par le plus petit nombre premier possible, et on recommence avec le quotient.', ...etapes, produit === puissances ? `Donc ${n} = ${produit}` : `Donc ${n} = ${produit} = ${puissances}`],
    variable: null,
  };
}

/** Chiffre manquant pour que le nombre soit divisible par 3 ou 9. */
function chiffreManquant(d: 3 | 9): Question {
  const avant = entier(1, 9), apres = entier(0, 9), centaine = pile();
  const nombre = (c: number) => (centaine ? Number(`${avant}${c}${apres}`) : Number(`${avant}${apres}${c}`));
  const ecrit = centaine ? `${avant}?${apres}` : `${avant}${apres}?`;
  const possibles = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((c) => nombre(c) % d === 0);
  const verifier = (saisie: string): Verdict => {
    const t = saisie.trim();
    if (!/^\d$/.test(t)) return { statut: 'invalide', message: 'Donne un seul chiffre, de 0 à 9.' };
    return possibles.includes(Number(t)) ? { statut: 'juste' } : { statut: 'faux' };
  };
  const s = avant + apres;
  return {
    enonce: `Par quel chiffre remplacer « ? » pour que le nombre soit divisible par ${d} ?`,
    expression: ecrit,
    reponseAttendue: String(possibles[0]),
    verifier,
    correction: [
      `La somme des chiffres doit être divisible par ${d}. Sans le chiffre manquant, elle vaut ${avant} + ${apres} = ${s}.`,
      `Chiffres possibles : ${possibles.join(' ; ')} (par exemple ${nombre(possibles[0])} : ${detailChiffres(nombre(possibles[0]))} = ${sommeChiffres(nombre(possibles[0]))}).`,
    ],
    variable: null,
  };
}

/** Nombres à décomposer : produits de petits premiers. */
function nombreCompose(max: number): number {
  for (;;) {
    let n = 1;
    const k = entier(2, 4);
    for (let i = 0; i < k; i++) n *= parmi([2, 2, 3, 3, 5, 7]);
    if (n <= max && n > 10) return n;
  }
}

const AVEC_DIVISEURS = [12, 18, 20, 24, 28, 30, 32, 36, 40, 42, 45, 48, 50, 54, 56, 60, 63, 64, 72, 75, 80, 84, 90, 96, 100];

/** Découverte : nombres à deux chiffres, petites tables, premiers jusqu'à 15. */
const decouverte = familles(
  () => divisibilite(entier(12, 99), 3),
  () => unDiviseur(parmi([6, 8, 10, 12, 14, 15, 16, 18, 20])),
  () => plusPetitMultiple(entier(2, 5), entier(10, 30)),
  () => premier(entier(2, 15)),
);

function vert(): Question {
  switch (entier(1, 4)) {
    case 1:
      return divisibilite(entier(20, 999), 3);
    case 2:
      return unDiviseur(parmi(AVEC_DIVISEURS));
    case 3:
      return plusPetitMultiple(entier(3, 9), entier(20, 80));
    default:
      return premier(entier(2, 30));
  }
}

function orange(): Question {
  switch (entier(1, 4)) {
    case 1:
      return divisibilite(entier(100, 9999), 9);
    case 2:
      return nombreDiviseurs(parmi([12, 16, 18, 20, 24, 28, 30, 36, 40, 45, 48]));
    case 3:
      return premier(parmi([9, 15, 21, 25, 27, 2, 11, 17, 19, 23, 29]));
    default:
      return decomposition(nombreCompose(60));
  }
}

function rouge(): Question {
  switch (entier(1, 3)) {
    case 1:
      return decomposition(nombreCompose(300));
    case 2:
      return chiffreManquant(parmi([3, 9]));
    default:
      return plusPetitMultiple(entier(11, 25), entier(100, 300));
  }
}

export const arithmetique = paliers({ decouverte, vert, orange, rouge });
