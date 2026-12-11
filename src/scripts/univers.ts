/**
 * L'univers choisi dans le bandeau (lib/univers.ts). L'attribut data-univers de la page, posé
 * dès le chargement (layouts/Layout.astro), fait foi ; le choix est gardé dans le navigateur, et
 * dans le compte de l'élève connecté en version locale (scripts/suivi.ts).
 */
import { CLE_UNIVERS, MOTS, UNIVERS, type Univers } from '../lib/univers';

export const univers = (): Univers => (UNIVERS.find((u) => u.id === document.documentElement.dataset.univers) ?? UNIVERS[0]).id;
/** Un texte de lib/univers.ts, dans l'univers en cours. */
export const mot = (nom: keyof typeof MOTS): string => MOTS[nom][univers()];

const suites: (() => void)[] = [];
/** Appelle `faire` à chaque changement d'univers. */
export const suivreUnivers = (faire: () => void) => void suites.push(faire);

const choix = () => document.querySelectorAll<HTMLButtonElement>('[data-choix-univers]');
function marquer() {
  for (const b of choix()) b.setAttribute('aria-pressed', String(b.dataset.choixUnivers === univers()));
}

/** Passe à cet univers, tout de suite, et le garde pour les pages suivantes. */
export function choisirUnivers(u: Univers) {
  if (u === univers()) return;
  const poser = () => {
    document.documentElement.dataset.univers = u;
    marquer();
    for (const s of suites) s();
  };
  try {
    localStorage.setItem(CLE_UNIVERS, u);
  } catch {
    // Navigateur qui refuse : le choix vaut pour cette page.
  }
  if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(poser);
  else poser();
}

/** Le menu du bandeau (components/MenuUnivers.astro). */
export function installerUnivers() {
  marquer();
  for (const b of choix()) b.addEventListener('click', () => choisirUnivers(b.dataset.choixUnivers as Univers));
}
