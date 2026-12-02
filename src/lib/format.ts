/** Mise en forme française des nombres et des expressions. */

export const MOINS = '−';
export const FOIS = '×';

/** Arrondit pour éviter les 0,30000000000000004. */
export function arrondi(v: number): number {
  return Math.round(v * 1e9) / 1e9;
}

/** 3.5 → « 3,5 », −2 → « −2 ». */
export function nb(v: number): string {
  const r = arrondi(v);
  const s = String(Math.abs(r)).replace('.', ',');
  return (r < 0 ? MOINS : '') + s;
}

/** Écriture avec les milliers séparés par une espace fine insécable : 6 100 000 ; 0,000 25 n'est pas groupé. */
export function milliers(v: number): string {
  const [e, d] = nb(v).split(',');
  return e.replace(/\B(?=(\d{3})+$)/g, '\u202f') + (d ? `,${d}` : '');
}

/** Nombre entre parenthèses s'il est négatif : (−3). */
export function nbp(v: number): string {
  return arrondi(v) < 0 ? `(${nb(v)})` : nb(v);
}

const EXP = ['', '', '²', '³', '⁴', '⁵', '⁶'];
export function exposant(e: number): string {
  return EXP[e] ?? `^${e}`;
}

/** Monôme a·xᵈ, sans signe de tête si `premier` est faux (le signe est géré par l'appelant). */
export function monome(coef: number, deg: number, v = 'x'): string {
  const a = Math.abs(arrondi(coef));
  if (deg === 0) return nb(a);
  const lettre = v + exposant(deg);
  return (a === 1 ? '' : nb(a)) + lettre;
}

/**
 * Écrit une suite de termes [coef, degré] dans l'ordre donné :
 * [[3,1],[-2,0]] → « 3x − 2 ». Les coefficients nuls sont ignorés.
 */
export function termes(liste: [number, number][], v = 'x'): string {
  let s = '';
  for (const [c, d] of liste) {
    if (arrondi(c) === 0) continue;
    if (s === '') s = (c < 0 ? MOINS : '') + monome(c, d, v);
    else s += (c < 0 ? ` ${MOINS} ` : ' + ') + monome(c, d, v);
  }
  return s || '0';
}

/** Polynôme [c, b, a] → « ax² + bx + c » (degré décroissant). */
export function poly(p: number[], v = 'x'): string {
  const liste: [number, number][] = [];
  for (let d = p.length - 1; d >= 0; d--) liste.push([p[d], d]);
  return termes(liste, v);
}

/** Signe et valeur pour écrire « a + b » ou « a − b » selon le signe de b. */
export function plus(b: number): string {
  return arrondi(b) < 0 ? ` ${MOINS} ${nb(-b)}` : ` + ${nb(b)}`;
}

/** Met en forme une expression saisie avec - et * : remplace par − et ×. */
export function joli(s: string): string {
  return s.replace(/\*/g, FOIS).replace(/-/g, MOINS);
}

/** Espace fine insécable, à placer devant « ? », « ! », « : » et « ; ». */
export const ESPACE_FINE = '\u202f';

/**
 * Typographie française d'un texte affiché : espace fine insécable devant ? ! : ;
 * et à l'intérieur des guillemets « ». Une espace ordinaire (ou insécable) déjà
 * présente est remplacée ; une ponctuation collée au mot reçoit son espace.
 *
 * Ne touche pas aux écritures mathématiques : « 3:4 » ou « ?/20 » (la ponctuation
 * n'y est pas suivie d'une espace), ni à un « ? » qui remplace un nombre après
 * un signe d'opération (« x + ? = 7 »).
 * `debutDeTexte` : le texte suit un autre morceau (nœud DOM voisin) ; une espace
 * en tout début est alors traitée comme si un mot la précédait.
 */
export function typo(texte: string, debutDeTexte = false): string {
  let t = texte
    .replace(/([^\s=+−×÷<>(«/-])[   ]*([?!:;])(?=[\s»)]|$)/gu, `$1${ESPACE_FINE}$2`)
    .replace(/«[   ]*/g, `«${ESPACE_FINE}`)
    .replace(/[   ]*»/g, `${ESPACE_FINE}»`);
  if (debutDeTexte) t = t.replace(/^[  ]+([?!:;])(?=[\s»)]|$)/u, `${ESPACE_FINE}$1`);
  return t;
}
