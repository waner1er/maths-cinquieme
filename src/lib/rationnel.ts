/**
 * Nombres rationnels exacts (numérateur / dénominateur en BigInt), pour les
 * fractions : 1/3 + 1/6 = 1/2 sans erreur d'arrondi.
 */

export interface Rationnel {
  readonly n: bigint;
  /** Toujours strictement positif. */
  readonly d: bigint;
}

function pgcd(a: bigint, b: bigint): bigint {
  if (a < 0n) a = -a;
  if (b < 0n) b = -b;
  while (b) [a, b] = [b, a % b];
  return a;
}

/** Fraction réduite, dénominateur positif. */
export function rat(n: bigint | number, d: bigint | number = 1n): Rationnel {
  let N = BigInt(n), D = BigInt(d);
  if (D === 0n) throw new RangeError('Dénominateur nul');
  if (D < 0n) [N, D] = [-N, -D];
  const g = pgcd(N, D) || 1n;
  return { n: N / g, d: D / g };
}

export const ZERO = rat(0);
export const UN = rat(1);

/**
 * Convertit un nombre décimal JavaScript en rationnel exact, en passant par son
 * écriture décimale la plus courte : 0.1 → 1/10 (et non 3602879701896397/36028797018963968).
 */
export function depuisNombre(v: number): Rationnel {
  if (!Number.isFinite(v)) throw new RangeError('Nombre non fini');
  if (Number.isInteger(v)) return rat(BigInt(v));
  const [mantisse, exp = '0'] = String(v).toLowerCase().split('e');
  const [entiere, decimale = ''] = mantisse.split('.');
  const signe = entiere.startsWith('-') ? -1n : 1n;
  const chiffres = BigInt((entiere.replace('-', '') || '0') + decimale);
  const e = Number(exp) - decimale.length;
  return e >= 0 ? rat(signe * chiffres * 10n ** BigInt(e)) : rat(signe * chiffres, 10n ** BigInt(-e));
}

export const plus = (a: Rationnel, b: Rationnel) => rat(a.n * b.d + b.n * a.d, a.d * b.d);
export const moins = (a: Rationnel, b: Rationnel) => rat(a.n * b.d - b.n * a.d, a.d * b.d);
export const fois = (a: Rationnel, b: Rationnel) => rat(a.n * b.n, a.d * b.d);
export const oppose = (a: Rationnel) => rat(-a.n, a.d);
export function divise(a: Rationnel, b: Rationnel): Rationnel {
  if (b.n === 0n) throw new RangeError('Division par zéro');
  return rat(a.n * b.d, a.d * b.n);
}
export const egal = (a: Rationnel, b: Rationnel) => a.n === b.n && a.d === b.d;
export const estNul = (a: Rationnel) => a.n === 0n;
export const estEntier = (a: Rationnel) => a.d === 1n;
export const versNombre = (a: Rationnel) => Number(a.n) / Number(a.d);
export const compare = (a: Rationnel, b: Rationnel) => {
  const x = a.n * b.d - b.n * a.d;
  return x < 0n ? -1 : x > 0n ? 1 : 0;
};

/** Écriture française : « 3/4 », « −5 », « 7/2 ». */
export function texte(a: Rationnel): string {
  const s = a.n < 0n ? '−' : '';
  const n = a.n < 0n ? -a.n : a.n;
  return a.d === 1n ? `${s}${n}` : `${s}${n}/${a.d}`;
}
