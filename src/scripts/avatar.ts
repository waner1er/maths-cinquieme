/**
 * Affichage du compagnon de l'élève : le renard, ou celui de l'univers choisi (univers/avatars.ts
 * pour son dessin et ses phrases, lib/compagnon.ts pour ses réactions).
 *
 * Sa place et le clic qui ouvre son menu sont dans components/Mascot.astro, sa mise
 * en page dans site.css. Il a toujours une place réservée, en bas à droite : il ne
 * passe jamais par-dessus la question. Le dessin est caché aux lecteurs d'écran ; le
 * menu, la bulle et le bouton qui le masque ne le sont pas.
 *
 * Masqué ou non : choix de la visite, jamais enregistré. Les pages étant
 * séparées, il passe de l'une à l'autre dans l'adresse (?renard=masque).
 */
import { type NomEmotion } from '../lib/renard';
import { AVATARS } from '../univers/avatars';
import { Compagnon, type Evenement } from '../lib/compagnon';
import { adresse } from './suivi';
import { installerUnivers, mot, suivreUnivers, univers } from './univers';

/** Écrans où la bulle a la place d'un point de cours (colonne de droite, voir site.css). */
const large = window.matchMedia('(min-width: 1100px)');

const reduit = window.matchMedia('(prefers-reduced-motion: reduce)');
const compagnon = new Compagnon(performance.now());
/** Le compagnon de l'univers en cours. */
let avatar = AVATARS.kawaii;
let masque = new URLSearchParams(location.search).get('renard') === 'masque';
let minuterie = 0;
let image = 0;

const racine = document.querySelector<HTMLElement>('.renard')!;
const bulle = racine.querySelector<HTMLElement>('.renard-bulle')!;
const menu = racine.querySelector<HTMLElement>('.renard-menu')!;
const dessin = racine.querySelector<SVGSVGElement>('.renard-dessin')!;
const bouton = racine.querySelector<HTMLButtonElement>('.renard-bouton')!;
const libelle = racine.querySelector<HTMLElement>('.libelle')!;

/** Second dessin, dans la fenêtre des fiches : elle recouvre le reste de la page. */
export const renardFiche = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
renardFiche.setAttribute('class', 'renard-fiche');
renardFiche.setAttribute('aria-hidden', 'true');
renardFiche.setAttribute('focusable', 'false');

// ---------- Dessin ----------

/** Dessine le compagnon. Une planche d'images n'est posée qu'une fois : ensuite, on déplace son cadrage. */
function peindre(svg: SVGSVGElement, emotion: NomEmotion, secondes: number) {
  const { planche } = avatar;
  if (!planche) {
    svg.innerHTML = avatar.dessiner(emotion, secondes);
    return;
  }
  const { fichier, cote, colonnes, taille } = planche;
  if (svg.dataset.planche !== fichier) {
    svg.dataset.planche = fichier;
    svg.innerHTML = `<svg width="${cote}" height="${cote}"><image href="${adresse(fichier)}" width="${taille[0]}" height="${taille[1]}"/></svg>`;
  }
  const { rang, haut } = planche.image(emotion, secondes);
  const cadre = svg.firstElementChild!;
  cadre.setAttribute('viewBox', `${(rang % colonnes) * cote} ${Math.floor(rang / colonnes) * cote} ${cote} ${cote}`);
  cadre.setAttribute('y', String(-haut));
}
function effacer(svg: SVGSVGElement) {
  svg.replaceChildren();
  delete svg.dataset.planche;
}

let affichee: NomEmotion | null = null;
function dessiner() {
  minuterie = 0;
  if (masque || document.hidden) return;
  const h = performance.now();
  const { emotion, debut, bulle: texte } = compagnon.humeur(h);
  const fixe = reduit.matches;
  if (!fixe || emotion !== affichee) {
    const secondes = fixe ? 0 : Math.max(0, h - debut) / 1000;
    peindre(dessin, emotion, secondes);
    // Vide quand la fenêtre des fiches est fermée : on ne dessine pas pour rien.
    if (emotion === 'lecture') peindre(renardFiche, emotion, secondes);
    else effacer(renardFiche);
    if (!fixe && affichee && emotion !== affichee) dessin.animate([{ transform: 'scale(.9)' }, { transform: 'none' }], { duration: 220, easing: 'ease-out' });
    affichee = emotion;
  }
  // Le texte reste en place pendant que la bulle s'efface.
  bulle.classList.toggle('visible', texte !== '');
  if (texte && bulle.dataset.texte !== texte) {
    bulle.dataset.texte = texte;
    bulle.textContent = texte;
    bulle.classList.toggle('longue', texte.length > 45);
  }
  if (!fixe) minuterie = window.setTimeout(() => (image = requestAnimationFrame(dessiner)), 1000 / avatar.cadence);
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
  libelle.textContent = `${masque ? 'Afficher' : 'Masquer'} ${mot('compagnon')}`;
  affichee = null;
  relancer();
}

/** Garde dans une adresse du site le choix de l'élève. */
export function garderChoix(url: URL) {
  if (masque) url.searchParams.set('renard', 'masque');
}

// ---------- Réactions ----------

/** `texte` : indice ou point du cours, dit à la place d'une phrase (grand écran : il faut de la place). */
export function reagir(evenement: Evenement, parler = true, texte?: string) {
  compagnon.reagir(evenement, performance.now(), parler, large.matches ? texte : undefined);
  relancer();
}
/** Un titre, puis le texte à la ligne (la bulle met la première ligne en gras). */
export const aRetenir = (titre: string, texte: string) => `${titre}\n${texte}`;

// ---------- Le menu du renard ----------

/** Une aide proposée par le renard quand on clique sur lui. */
export interface Aide {
  texte: string;
  /** Ce que ça coûte, ou ce que c'est, en petit. */
  detail?: string;
  faire(): void;
}
let aides: () => Aide[] = () => [];
/** Ce que propose le renard à partir de maintenant (demandé à chaque ouverture du menu). */
export function proposer(liste: () => Aide[]) {
  aides = liste;
}

function remplirMenu() {
  const question = document.createElement('p');
  question.textContent = 'Je peux t’aider ?';
  const choix = [...aides(), { texte: 'Encourage-moi', faire: () => reagir('encouragement') } as Aide].map((a) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'renard-choix';
    b.append(a.texte);
    if (a.detail) b.append(Object.assign(document.createElement('small'), { textContent: a.detail }));
    b.addEventListener('click', () => a.faire());
    return b;
  });
  menu.replaceChildren(question, ...choix);
}

/** Le compagnon prend la forme de l'univers. */
function changerUnivers() {
  avatar = AVATARS[univers()];
  compagnon.phrases = avatar.phrases;
  for (const svg of [dessin, renardFiche]) {
    effacer(svg);
    svg.setAttribute('viewBox', avatar.planche ? `0 0 ${avatar.planche.cote} ${avatar.planche.cote}` : avatar.vue);
  }
  const nom = mot('compagnon');
  racine.setAttribute('aria-label', nom[0].toUpperCase() + nom.slice(1));
  racine.querySelector('.lecteur')!.textContent = `Demander de l’aide ${mot('auCompagnon')}`;
}

/** Met le compagnon en route. */
export function installerRenard() {
  changerUnivers();
  installerUnivers();
  suivreUnivers(() => {
    changerUnivers();
    // Le nouveau venu se présente, même s'il était masqué.
    masque = false;
    compagnon.reagir('arrivee', performance.now());
    appliquer();
  });
  document.addEventListener('renard:menu', remplirMenu);
  bouton.addEventListener('click', () => {
    masque = !masque;
    if (!masque) compagnon.reagir('retour', performance.now());
    appliquer();
  });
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
  // Régulièrement, un mot d'encouragement, s'il n'a rien d'autre à dire ni à montrer.
  window.setInterval(() => {
    if (!masque && !document.hidden && menu.hidden && compagnon.encourager(performance.now())) relancer();
  }, 5000);
  compagnon.reagir('arrivee', performance.now());
  appliquer();
}
