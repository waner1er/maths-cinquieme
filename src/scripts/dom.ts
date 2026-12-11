/** Outils d'affichage communs à tous les écrans : éléments, fractions empilées, typographie. */
import { typo } from '../lib/format';

/** Crée un élément ; l'attribut `html` donne son contenu. */
export function el<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, string> = {}, ...enfants: (Node | string)[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'html') e.innerHTML = v;
    else e.setAttribute(k, v);
  }
  e.append(...enfants);
  return e;
}

/**
 * Affiche les fractions « 3/4 » (et « ?/20 ») empilées, dans tous les textes
 * d'un bloc. Le texte lu par un lecteur d'écran reste « 3 sur 4 ».
 */
const FRACTION = /([\d?]+)\/([\d?]+)/g;
export function empilerFractions(racine: HTMLElement) {
  const marcheur = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT);
  const textes: Text[] = [];
  for (let n = marcheur.nextNode(); n; n = marcheur.nextNode()) {
    const t = n as Text;
    if (/[\d?]\/[\d?]/.test(t.data) && !t.parentElement?.closest('svg, .frac, input')) textes.push(t);
  }
  for (const t of textes) {
    const morceaux: (Node | string)[] = [];
    let dernier = 0;
    for (const m of t.data.matchAll(FRACTION)) {
      morceaux.push(t.data.slice(dernier, m.index));
      morceaux.push(
        el(
          'span',
          { class: 'frac' },
          el('span', { class: 'num', 'aria-hidden': 'true' }, m[1]),
          el('span', { class: 'den', 'aria-hidden': 'true' }, m[2]),
          el('span', { class: 'lecteur' }, `${m[1]} sur ${m[2]}`),
        ),
      );
      dernier = m.index! + m[0].length;
    }
    morceaux.push(t.data.slice(dernier));
    t.replaceWith(...morceaux);
  }
}

/**
 * Typographie française (espace fine insécable devant ? ! : ;) appliquée à tous
 * les textes affichés, au fur et à mesure qu'ils sont ajoutés à la page.
 * Les écritures mathématiques (expressions, fractions, figures) ne sont pas touchées.
 */
const HORS_TYPO = '.expression, .apercu-expression, .frac, svg, script, style';
function corrigerTexte(t: Text) {
  if (t.parentElement?.closest(HORS_TYPO)) return;
  const nouveau = typo(t.data, t.previousSibling !== null);
  if (nouveau !== t.data) t.data = nouveau;
}
function typographier(racine: Node) {
  if (racine.nodeType === Node.TEXT_NODE) return corrigerTexte(racine as Text);
  const marcheur = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT);
  for (let n = marcheur.nextNode(); n; n = marcheur.nextNode()) corrigerTexte(n as Text);
}
/** Corrige la page entière, puis tout ce qui s'y ajoute. */
export function suivreTypographie() {
  new MutationObserver((mutations) => {
    for (const m of mutations) {
      // Rien à corriger dans un dessin (celui du renard change vingt fois par seconde).
      if (m.target instanceof SVGElement) continue;
      if (m.type === 'characterData') corrigerTexte(m.target as Text);
      else m.addedNodes.forEach(typographier);
    }
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
  typographier(document.body);
}
