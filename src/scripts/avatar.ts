/**
 * Affichage du renard qui accompagne l'élève (voir lib/compagnon.ts pour ses
 * réactions, lib/renard.ts pour son dessin).
 *
 * Il a toujours une place réservée, il ne passe jamais par-dessus la page : dans
 * l'en-tête, qui reste en haut de l'écran, sur téléphone et tablette ; dans une
 * colonne à droite sur grand écran (voir global.css). Il est décoratif : caché
 * aux lecteurs d'écran, sauf le bouton qui le masque.
 *
 * Masqué ou non : choix de la visite, jamais enregistré. Les pages étant
 * séparées, il passe de l'une à l'autre dans l'adresse (?renard=masque).
 */
import { EMOTIONS, VUE_RENARD, dessinerRenard, type NomEmotion } from '../lib/renard';
import { Compagnon, type Evenement } from '../lib/compagnon';
import { FICHIER_PAGE } from '../lib/types';

/** Images par seconde de l'animation. */
const CADENCE = 20;
const ADRESSE_MASQUE = '?renard=masque';

const reduit = window.matchMedia('(prefers-reduced-motion: reduce)');
const compagnon = new Compagnon(performance.now());
let masque = location.search === ADRESSE_MASQUE;
let minuterie = 0;
let image = 0;

function creer<K extends keyof HTMLElementTagNameMap>(tag: K, classe: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = classe;
  return e;
}
function cadre(classe: string): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', VUE_RENARD);
  svg.setAttribute('class', classe);
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  return svg;
}

const racine = creer('div', 'renard');
const scene = creer('div', 'renard-scene');
const bulle = creer('p', 'renard-bulle');
const dessin = cadre('renard-dessin');
const bouton = creer('button', 'renard-bouton');
const croix = creer('span', 'croix');
const libelle = creer('span', 'libelle');
scene.setAttribute('aria-hidden', 'true');
scene.append(bulle, dessin);
bouton.type = 'button';
croix.setAttribute('aria-hidden', 'true');
croix.textContent = '×';
bouton.append(croix, libelle);
racine.append(scene, bouton);

/** Second dessin, dans la fenêtre des fiches : elle recouvre le reste de la page. */
export const renardFiche = cadre('renard-fiche');

// ---------- Dessin ----------

let affichee: NomEmotion | null = null;
function dessiner() {
  minuterie = 0;
  if (masque || document.hidden) return;
  const h = performance.now();
  const { emotion, debut, bulle: texte } = compagnon.humeur(h);
  const fixe = reduit.matches;
  if (!fixe || emotion !== affichee) {
    const contenu = dessinerRenard(emotion, fixe ? 0 : (h - debut) / 1000 / EMOTIONS[emotion].duree);
    dessin.innerHTML = contenu;
    // Vide quand la fenêtre des fiches est fermée : on ne dessine pas pour rien.
    renardFiche.innerHTML = emotion === 'lecture' ? contenu : '';
    if (!fixe && affichee && emotion !== affichee) dessin.animate([{ transform: 'scale(.9)' }, { transform: 'none' }], { duration: 220, easing: 'ease-out' });
    affichee = emotion;
  }
  // Le texte reste en place pendant que la bulle s'efface.
  bulle.classList.toggle('visible', texte !== '');
  if (texte && bulle.dataset.texte !== texte) {
    bulle.dataset.texte = texte;
    bulle.textContent = texte;
  }
  if (!fixe) minuterie = window.setTimeout(() => (image = requestAnimationFrame(dessiner)), 1000 / CADENCE);
  else {
    const delai = compagnon.prochain(h);
    if (Number.isFinite(delai)) minuterie = window.setTimeout(dessiner, delai + 20);
  }
}

/** Redessine tout de suite, et relance (ou arrête) l'animation. */
function relancer() {
  window.clearTimeout(minuterie);
  cancelAnimationFrame(image);
  dessiner();
}

// ---------- Masquer, afficher ----------

function appliquer() {
  document.body.classList.toggle('avec-renard', !masque);
  racine.classList.toggle('masque', masque);
  libelle.textContent = masque ? 'Afficher le renard' : 'Masquer le renard';
  affichee = null;
  relancer();
}

/** À ajouter à l'adresse d'une autre page du site pour y garder le choix de l'élève. */
export const suffixeVisite = () => (masque ? ADRESSE_MASQUE : '');

const AUTRE_PAGE = new RegExp(`^(${Object.values(FICHIER_PAGE).join('|').replaceAll('.', '\\.')})`);

// ---------- Réactions ----------

export function reagir(evenement: Evenement, parler = true) {
  compagnon.reagir(evenement, performance.now(), parler);
  relancer();
}

/** Installe le renard dans l'en-tête de la page. */
export function installerRenard() {
  document.querySelector('.entete')!.append(racine);
  document.body.classList.add('renard-present');
  bouton.addEventListener('click', () => {
    masque = !masque;
    if (!masque) compagnon.reagir('retour', performance.now());
    appliquer();
  });
  // Lien vers une autre page du site : le choix suit.
  document.addEventListener(
    'click',
    (e) => {
      const lien = (e.target as Element).closest('a');
      if (lien && AUTRE_PAGE.test(lien.getAttribute('href') ?? '')) lien.search = suffixeVisite();
    },
    true,
  );
  for (const type of ['pointerdown', 'pointermove', 'keydown', 'input', 'wheel', 'scroll']) {
    window.addEventListener(type, () => compagnon.activite(performance.now()) && relancer(), { passive: true });
  }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) compagnon.activite(performance.now());
    relancer();
  });
  reduit.addEventListener('change', () => {
    affichee = null;
    relancer();
  });
  compagnon.reagir('arrivee', performance.now());
  appliquer();
}
