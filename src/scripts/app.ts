/**
 * Interface. Chaque écran a son adresse (lib/navigation.ts) et sa page HTML. Les pages
 * d'un domaine partagent leur script, qui ne joue que les thèmes de ce domaine : de
 * l'une à l'autre, on change d'écran sans recharger (voir aller et router).
 *   /domaine/chapitre → accueil du domaine, sur les fiches d'un chapitre (components/Accueil.astro)
 *   /domaine/chapitre/theme → choix du niveau
 *   /domaine/chapitre/theme/cours → le cours du thème (lib/lecons/)
 *   /domaine/chapitre/theme/niveau → série de 10 questions
 *   … ?notion=       → courte série ciblée sur une notion du thème (« M'entraîner sur ce point »)
 *   /automatismes    → mode Automatismes (chronomètre, défi du jour, série mélangée)
 *   Les automatismes eux-mêmes (/automatismes/carres…) se jouent comme des thèmes.
 * Ne pas écrire d'adresse à la main : `lien`, `lienTheme`, `lienChapitre`.
 * En ligne, rien n'est enregistré d'une visite à l'autre : chaque série est indépendante.
 * Version locale (lib/local.ts) : les réponses d'un élève connecté sont enregistrées par
 * le serveur (scripts/suivi.ts), et l'accueil le conseille (scripts/accueil-suivi.ts).
 * Niveaux : decouverte, vert, orange, rouge, defi (voir lib/types.ts).
 */
import { AUTOMATISMES, theme as trouverTheme, themeDeNotion, voisins } from '../lib/registre';
import { COURS, chemin, cleChapitre, cleDomaine, lieuAutomatismes, lieuCours, lieuTheme, lireAncienneAncre, lireChemin, titrePage, type Lieu, type Teinte } from '../lib/navigation';
import { EFFACER, PATTE } from '../lib/icones';
import { CHARME_PALIER, charme, hanamaru, type Charme } from '../lib/decors';
import { creerSerieAutomatismes, dateDuJour, defiDuJour } from '../lib/automatismes';
import { Chronometre, formatCourt, formatLong, parQuestion, reglages } from '../lib/chrono';
import { CHAPITRES_GEOMETRIE, CHAPITRES_INFORMATIQUE, DOMAINES, NIVEAUX, ORDRE_NIVEAUX, type Chapitre, type Clic, type InfoTheme, type Niveau, type Page, type Piege, type Question, type Theme } from '../lib/types';
import { caseSous, noeudProche, position, texteCases, type Noeud } from '../lib/clic';
import { apercu, creerSerie, creerSerieCiblee, exemplePalier } from '../lib/serie';
import { suggestion } from '../lib/progression';
import { fiche, exempleFiche, bilanSerie } from '../lib/cours/base';
import { lecon } from '../lib/lecons/base';
import { INFOS_THEMES } from '../lib/catalogue';
import { LOCAL } from '../lib/local';
import { RESSENTIS, type Ressenti } from '../lib/suivi';
import { Journal, afficherCompte, coursLu, eleveConnecte, type InfosSerie } from './suivi';
import { installerSuiviAccueil } from './accueil-suivi';
import { reconnaitrePiege } from '../lib/pieges';
import { ScoreSerie, ecrireScore, POINT } from '../lib/score';
import { el, empilerFractions, suivreTypographie } from './dom';
import { evenementFin } from '../lib/compagnon';
import { aRetenir, garderChoix, installerRenard, proposer, reagir, renardFiche, type Aide } from './avatar';

suivreTypographie();
const app = document.getElementById('app')!;

/**
 * Page en cours (une par domaine, voir `Page`) : elle ne connaît que les
 * générateurs de son domaine. Les automatismes sont avec les nombres.
 */
const PAGE = (document.body.dataset.page ?? 'index') as Page;
/** L'accueil du domaine, écrit dans components/Accueil.astro. */
const accueil = document.getElementById('accueil')!;
/** Chapitres du domaine, dans l'ordre. */
const CHAPITRES_PAGE = DOMAINES.find((d) => d.page === PAGE)!.chapitres;
/** Racine du site (« / », « /maths-cinquieme/ »…). Lue une fois : elle est relative à la première adresse. */
const RACINE = new URL(document.documentElement.dataset.racine!, location.href).pathname;
/** Lien vers un écran ; vers un thème, un palier ou une notion ; vers les fiches du chapitre d'un thème. */
const lien = (l: Lieu) => RACINE + chemin(l);
const lienTheme = (t: Theme, niveau?: Niveau, notion?: string) => lien(lieuTheme(t, niveau, notion));
const lienChapitre = (t: Theme) => lien({ ...lieuTheme(t), theme: undefined });
const lienCours = (t: InfoTheme) => lien(lieuCours(t));
const ACCUEIL = lien({ page: PAGE });
const LIEN_AUTOMATISMES = lien(lieuAutomatismes());
const adresseTousLesCours = RACINE + COURS;

/** L'écran d'une adresse du site (undefined : elle n'en est pas une). */
function lireAdresse(url: URL | Location): Lieu | undefined {
  if (url.origin !== location.origin || !url.pathname.startsWith(RACINE)) return undefined;
  return lireChemin(url.pathname.slice(RACINE.length), new URLSearchParams(url.search).get('notion'));
}

/** Va à un écran ; s'il y est déjà, le relance (rejouer la même série ciblée). */
function aller(l: Lieu, url = new URL(lien(l), location.href)) {
  garderChoix(url);
  if (l.page !== PAGE) return location.assign(url);
  if (url.href !== location.href) history.pushState(null, '', url);
  router();
}

/** Un clic sur un lien du site change d'écran sans recharger la page. */
document.addEventListener('click', (e) => {
  if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = (e.target as Element).closest('a');
  if (!a || a.target) return;
  const url = new URL(a.href);
  const l = lireAdresse(url);
  if (!l) return;
  e.preventDefault();
  aller(l, url);
});

function niveauCourant(n: Niveau | null) {
  if (n) document.body.dataset.niveau = n;
  else delete document.body.dataset.niveau;
}

const nomNiveau = (n: Niveau) => NIVEAUX.find((x) => x.id === n)!.nom;

// ---------- Fiches méthode (fenêtre « Revoir la méthode ») ----------

const dialogue = el('dialog', { class: 'fiches', 'aria-labelledby': 'titre-fiches' });
document.body.append(dialogue);
// Un clic sur le fond (hors du contenu) ferme la fenêtre.
dialogue.addEventListener('click', (e) => {
  if (e.target === dialogue) dialogue.close();
});
dialogue.addEventListener('close', () => reagir('ficheFermee'));

/**
 * Ouvre les fiches méthode des notions données. Une seule fiche : affichée en
 * entier ; plusieurs : repliables, la première ouverte.
 * `eviter` : question en cours, pour que l'exemple soit différent.
 */
function ouvrirFiches(ids: string[], options: { eviter?: Question; intro?: string } = {}) {
  const fiches = ids.map(fiche).filter((f) => f !== undefined);
  if (!fiches.length) return;
  const fermer = el('button', { class: 'bouton petit', type: 'button' }, 'Fermer');
  fermer.addEventListener('click', () => dialogue.close());
  const contenu = fiches.map((f, i) => {
    const zoneExemple = el('div', { class: 'zone-exemple' });
    const tirer = () => {
      zoneExemple.replaceChildren(blocExemple(exempleFiche(f, options.eviter)));
      empilerFractions(zoneExemple);
    };
    tirer();
    const autre = el('button', { class: 'bouton petit', type: 'button' }, 'Un autre exemple');
    autre.addEventListener('click', tirer);
    const t = themeDeNotion(f.id);
    const boutons = el('div', { class: 'aides' }, autre, ...(t && lecon(t.id) && !document.body.dataset.niveau ? [el('a', { class: 'bouton petit', href: lienCours(t) }, 'Lire tout le cours')] : []));
    const corps = [el('p', { class: 'regle' }, f.regle), zoneExemple, boutons];
    if (fiches.length === 1) return el('section', { class: 'fiche' }, el('h3', {}, f.titre), ...corps);
    const d = el('details', { class: 'fiche' }, el('summary', {}, f.titre), ...corps);
    d.open = i === 0;
    return d;
  });
  const corps = el(
    'div',
    { class: 'fiches-corps' },
    el('div', { class: 'fiches-entete' }, renardFiche, el('h2', { id: 'titre-fiches' }, 'Revoir la méthode'), fermer),
    ...(options.intro ? [el('p', { class: 'intro' }, options.intro)] : []),
    ...contenu,
  );
  dialogue.replaceChildren(corps);
  empilerFractions(corps);
  dialogue.showModal();
  reagir('fiche');
  corps.scrollTop = 0;
}

// ---------- Vue 1 : accueil ----------

/** La page prend la teinte du domaine, et sa pilule est marquée dans le bandeau. */
function marquerDomaine(d: Teinte) {
  document.body.dataset.domaine = d;
  for (const lien of document.querySelectorAll<HTMLElement>('[data-lien-domaine]')) {
    if (lien.dataset.lienDomaine === d) lien.setAttribute('aria-current', 'true');
    else lien.removeAttribute('aria-current');
  }
}

/** Montre l'accueil du domaine, sur l'un de ses chapitres. */
function vueAccueil(lieu: Lieu) {
  niveauCourant(null);
  const c = cleChapitre(lieu.chapitre ?? CHAPITRES_PAGE[0]);
  marquerDomaine(cleDomaine(PAGE));
  app.replaceChildren();
  app.hidden = true;
  accueil.hidden = false;
  for (const bloc of accueil.querySelectorAll<HTMLElement>('[data-chapitre-accueil]')) bloc.hidden = bloc.dataset.chapitreAccueil !== c;
  for (const lien of accueil.querySelectorAll<HTMLElement>('[data-chapitre]')) {
    if (lien.dataset.chapitre === c) lien.setAttribute('aria-current', 'true');
    else lien.removeAttribute('aria-current');
  }
  document.title = titrePage(lieu);
}
empilerFractions(accueil);

// ---------- Vue 2 : niveaux ----------

function vueNiveaux(t: Theme) {
  niveauCourant(null);
  const liste = el('div', { class: 'niveaux' });
  // Exemple de question de chaque palier, toujours le même pour un thème donné.
  const exemples = NIVEAUX.map((n) => apercu(exemplePalier(t.generateur, t.id, n.id)));
  // Même consigne partout : elle est dite une seule fois, au-dessus.
  const commune = exemples.every((a) => a.expression && a.consigne === exemples[0].consigne) ? exemples[0].consigne : '';
  for (const [rang, n] of NIVEAUX.entries()) {
    // Difficulté : de une à cinq empreintes de renard.
    const nom = el('span', { class: 'nom' }, el('span', { class: 'nom-palier', html: `${charme(CHARME_PALIER[n.id])}<span>${n.nom}</span>` }), el('span', { class: 'pattes', html: PATTE.repeat(rang + 1) }));
    const a = exemples[rang];
    liste.append(
      el(
        'a',
        { class: `niveau ${n.id}`, href: lienTheme(t, n.id) },
        nom,
        el('span', { class: 'desc' }, n.description),
        el(
          'span',
          { class: 'apercu' },
          ...(commune ? [] : [el('span', { class: 'apercu-consigne' }, a.consigne)]),
          ...(a.expression ? [el('span', { class: 'apercu-expression' }, a.expression)] : []),
        ),
      ),
    );
  }
  const methode = el('button', { class: 'bouton methode', type: 'button' }, 'Revoir la méthode');
  methode.addEventListener('click', () => ouvrirFiches(t.notions));
  const cours = lecon(t.id);
  proposer(() => [...(cours ? [{ texte: 'Lire le cours', faire: () => aller(lieuCours(t)) }] : []), { texte: 'Revoir la méthode', faire: () => ouvrirFiches(t.notions) }]);
  // Le cours d'abord : les paliers viennent après.
  const bandeau = cours
    ? el('a', { class: 'vers-cours', href: lienCours(t) }, el('span', { class: 'pastille', html: charme('rouleau') }), el('span', { class: 'vers-cours-texte' }, el('span', { class: 'titre' }, 'Lire le cours'), el('span', { class: 'resume' }, 'La règle, la méthode et un exemple, avant de t’entraîner.')))
    : null;
  app.replaceChildren(el('a', { class: 'retour', href: lienChapitre(t) }, t.chapitre), el('h1', {}, t.titre), ...(bandeau ? [bandeau] : []), el('div', { class: 'avant-niveaux' }, el('p', { class: 'intro' }, commune ? `Choisis ton niveau. Un exemple pour chacun, avec la consigne « ${commune.replace(/\.$/, '')} ».` : 'Choisis ton niveau. Un exemple pour chacun :'), methode), liste);
  empilerFractions(liste);
  document.title = `${t.titre} – Maths 5e`;
  (liste.firstElementChild as HTMLElement).focus();
}

// ---------- Le cours d'un thème ----------

/** Petit titre accompagné d'un dessin. */
const titreCharme = (nom: Charme, texte: string) => el('p', { class: 'titre-charme' }, el('span', { class: 'dessin', html: charme(nom) }), texte);

/** Le cours : pour chaque notion, l'explication, la règle, la méthode, un exemple et le piège. */
function vueCours(t: Theme) {
  niveauCourant(null);
  document.body.dataset.ecran = 'cours';
  document.title = titrePage(lieuCours(t));
  const l = lecon(t.id)!;
  const notions = t.notions.map((n) => ({ f: fiche(n)!, p: l.parties[n] }));
  const parties = notions.map(({ f, p }) => {
    const zoneExemple = el('div', { class: 'zone-exemple' });
    const tirer = () => {
      zoneExemple.replaceChildren(blocExemple(exempleFiche(f)));
      empilerFractions(zoneExemple);
    };
    tirer();
    const autre = el('button', { class: 'bouton petit', type: 'button' }, 'Un autre exemple');
    autre.addEventListener('click', tirer);
    return el(
      'section',
      { class: 'partie carte', id: f.id, tabindex: '-1', 'aria-labelledby': `cours-${f.id}` },
      el('h2', { id: `cours-${f.id}` }, f.titre),
      el('p', {}, p.texte),
      el('div', { class: 'a-retenir' }, titreCharme('etoile', 'À retenir'), el('p', {}, f.regle)),
      el('div', { class: 'methode-cours' }, titreCharme('onigiri', 'La méthode'), el('ol', { class: 'etapes' }, ...p.methode.map((e) => el('li', {}, e)))),
      zoneExemple,
      el('p', { class: 'piege' }, el('span', { class: 'piege-titre' }, 'Le piège'), p.piege),
      el('div', { class: 'aides' }, el('a', { class: 'bouton principal', href: adresseCiblee(f.id, 'decouverte') }, 'M’entraîner sur ce point'), autre),
    );
  });
  // Plusieurs notions : un sommaire mène à chacune.
  const sommaire = el('ol', { class: 'plan-cours' });
  parties.forEach((partie, i) => {
    const b = el('button', { type: 'button' }, notions[i].f.titre);
    b.addEventListener('click', () => {
      partie.scrollIntoView({ block: 'start' });
      partie.focus({ preventScroll: true });
    });
    sommaire.append(el('li', {}, b));
  });
  const rang = INFOS_THEMES.findIndex((x) => x.id === t.id);
  const suivant = INFOS_THEMES[rang + 1];
  const fin = el(
    'section',
    { class: 'fin-cours carte', 'aria-labelledby': 'fin-cours' },
    el('h2', { id: 'fin-cours' }, 'À toi de jouer !'),
    el('p', {}, 'Choisis ton palier. En Découverte, un exemple résolu t’accompagne à chaque question.'),
    el('div', { class: 'paliers-auto' }, ...NIVEAUX.map((n) => el('a', { class: `bouton palier ${n.id}`, href: lienTheme(t, n.id) }, n.nom))),
    el('div', { class: 'suite-cours' }, el('a', { href: adresseTousLesCours }, 'Tous les cours'), ...(suivant ? [el('a', { href: lien(lieuCours(suivant)) }, `Cours suivant : ${suivant.titre}`)] : [])),
  );
  app.replaceChildren(
    el('a', { class: 'retour', href: lienTheme(t) }, 'Exercices'),
    el('h1', {}, t.titre),
    el('p', { class: 'ouverture-cours' }, l.intro),
    ...(l.mots ? [el('section', { class: 'mots', 'aria-labelledby': 'mots-cours' }, el('h2', { id: 'mots-cours' }, 'Les mots à connaître'), el('dl', {}, ...l.mots.map(([mot, sens]) => el('div', {}, el('dt', {}, mot), el('dd', {}, sens)))))] : []),
    ...(parties.length > 1 ? [el('nav', { 'aria-label': 'Dans ce cours' }, sommaire)] : []),
    ...parties,
    fin,
  );
  empilerFractions(app);
  // Le renard lit avec l'élève.
  reagir('fiche');
  if (LOCAL) {
    // Arrivé à la fin : le cours est lu.
    const guetteur = new IntersectionObserver((vus) => {
      if (!vus.some((v) => v.isIntersecting)) return;
      guetteur.disconnect();
      void coursLu(t.id);
    });
    guetteur.observe(fin);
  }
}

// ---------- Vue 3 : exercices ----------

/** Exemple résolu : au-dessus de la question (Découverte) et dans les fiches méthode. */
function blocExemple(ex: Question): HTMLElement {
  const contenu: Node[] = [el('p', { class: 'titre-exemple' }, 'Exemple résolu'), el('p', { class: 'enonce', html: ex.enonce })];
  if (ex.expression) contenu.push(el('p', { class: 'expression' }, ex.expression));
  if (ex.figure) {
    const fig = el('div', { class: 'figure', html: ex.figure });
    // Réponse au clic : la solution est dessinée sur la figure.
    if (ex.clic) dessiner(calque(fig.querySelector('svg')!), ex.clic, ex.clic.solution, 'g-solution');
    contenu.push(fig);
  }
  contenu.push(
    el('ol', { class: 'etapes' }, ...ex.correction.map((c) => el('li', {}, c))),
    el('p', { class: 'reponse-exemple' }, 'Réponse : ', el('strong', {}, texteReponse(ex))),
  );
  return el('section', { class: 'exemple', 'aria-label': 'Exemple résolu' }, ...contenu);
}

/** Adresse de la série ciblée sur une notion, au palier donné (dans le thème qui la travaille). */
const adresseCiblee = (notion: string, niveau: Niveau) => lienTheme(themeDeNotion(notion)!, niveau, notion);

/** Une question d'une série, avec le thème et le palier d'où elle vient. */
interface ItemSerie {
  q: Question;
  theme: Theme;
  niveau: Niveau;
}

interface ConfigSerie {
  items: ItemSerie[];
  /** Lien de retour, en haut à gauche. */
  retour: { href: string; texte: string };
  titre: string;
  /** Ligne sous le titre (série ciblée). */
  sousTitre?: Node;
  /** Texte de la pastille en haut à droite (par défaut : le palier de la première question). */
  badge?: string;
  /** Sans indice ni fiche pendant la série (Défi, défi du jour). */
  sansAide?: boolean;
  /** Chronomètre (automatismes, si le réglage est activé) : temps de réponse seulement. */
  chrono?: boolean;
  /** Version locale : ce qu'est cette série, pour la progression de l'élève. */
  suivi: Omit<InfosSerie, 'taille'>;
  /** Écran de fin : `zone` reçoit le score et le bilan ; `duree` : temps de réponse (chronomètre). */
  terminer(points: ScoreSerie, zone: HTMLElement, duree?: number): void;
}

/**
 * Série de questions d'un thème. `cible` : notion d'une courte série ciblée
 * (5 questions).
 */
function vueSerie(t: Theme, niveau: Niveau, cible?: string) {
  niveauCourant(niveau);
  const ficheCible = cible ? fiche(cible) : undefined;
  document.title = ficheCible ? `${ficheCible.titre} (${nomNiveau(niveau)}) – Maths 5e` : `${t.titre} (${nomNiveau(niveau)}) – Maths 5e`;
  const serie = cible ? creerSerieCiblee(t.generateur, niveau, cible) : creerSerie(t.generateur, niveau);
  jouerSerie({
    items: serie.map((q) => ({ q, theme: t, niveau })),
    retour: { href: lienTheme(t), texte: 'Niveaux' },
    titre: t.titre,
    ...(ficheCible ? { sousTitre: el('p', { class: 'cible' }, el('strong', {}, 'Entraînement ciblé : '), ficheCible.titre) } : {}),
    chrono: reglages.chronometre && t.chapitre === 'Automatismes',
    suivi: { theme: t.id, niveau, mode: cible ? 'ciblee' : 'theme' },
    terminer: (points, zone, duree) => finSerie(t, niveau, cible, points, serie.length, zone, duree),
  });
}

/** Déroulé d'une série : une question à la fois, puis l'écran de fin. */
function jouerSerie(cfg: ConfigSerie) {
  const items = cfg.items;
  const taille = items.length;
  let index = 0;
  const points = new ScoreSerie();
  const journal = LOCAL ? new Journal({ ...cfg.suivi, taille }) : null;

  // Le fil des questions : une perle par question, de la couleur de la réponse.
  const perles = items.map((_, i) => el('li', { class: 'perle' }, String(i + 1)));
  const fil = el('ol', { class: 'perles', role: 'progressbar', 'aria-label': 'Questions faites', 'aria-valuemin': '0', 'aria-valuemax': String(taille) }, ...perles);
  const compteur = el('span', { class: 'compteur' });
  const zone = el('section', { class: 'question carte' });
  const badge = el('span', { class: 'badge' }, cfg.badge ?? nomNiveau(items[0].niveau));
  // Chronomètre : il tourne pendant qu'une question attend sa réponse, pas pendant la correction.
  const chrono = cfg.chrono ? new Chronometre() : null;
  const affichageChrono = el('span', { class: 'chrono', role: 'timer', 'aria-label': 'Temps de réponse' });
  const majChrono = () => {
    if (chrono) affichageChrono.textContent = formatCourt(chrono.ecoule());
  };
  if (chrono) {
    majChrono();
    const minuterie = window.setInterval(() => {
      // La vue a été remplacée (autre adresse) : on arrête la minuterie.
      if (!affichageChrono.isConnected) window.clearInterval(minuterie);
      else majChrono();
    }, 250);
  }
  app.replaceChildren(
    el('div', { class: 'haut' }, el('a', { class: 'retour', href: cfg.retour.href }, cfg.retour.texte), el('div', { class: 'haut-droite' }, ...(chrono ? [affichageChrono] : []), badge)),
    el('h1', { class: 'petit' }, cfg.titre),
    ...(cfg.sousTitre ? [cfg.sousTitre] : []),
    el('div', { class: 'progression' }, fil, compteur),
    zone,
  );

  function majProgression() {
    perles.forEach((p, i) => p.classList.toggle('courante', i === index));
    compteur.textContent = `Question ${Math.min(index + 1, taille)} / ${taille} · Score ${ecrireScore(points.score)}`;
    fil.setAttribute('aria-valuenow', String(index));
  }

  function afficher(item: ItemSerie) {
    const { q, niveau, theme: t } = item;
    // Le Défi se joue sans aide : ni indice, ni fiche pendant la série.
    const avecAides = niveau !== 'defi' && !cfg.sansAide;
    majProgression();
    chrono?.demarrer();
    const debut = performance.now();
    // Le renard : déterminé au début d'un Défi, stressé par le chronomètre, sinon il
    // réfléchit. Il ne parle pas à chaque question.
    const defi = index === 0 && document.body.dataset.niveau === 'defi';
    reagir(defi ? 'defi' : chrono ? 'chrono' : 'question', index % 3 === 0);
    const retour = el('div', { class: 'retour-reponse', role: 'status' });
    const blocs: Node[] = [];
    if (q.exemple) blocs.push(blocExemple(q.exemple), el('p', { class: 'a-toi' }, 'À toi !'));
    const origine = q.origine ? trouverTheme(q.origine) : undefined;
    if (origine) blocs.push(el('p', { class: 'origine' }, `Question de : ${origine.titre}`));
    blocs.push(el('p', { class: 'enonce', html: q.enonce }));
    if (q.expression) blocs.push(el('p', { class: 'expression' }, q.expression));
    if (q.figure) blocs.push(el('div', { class: 'figure', html: q.figure }));

    let termine = false;

    // Indices progressifs et fiche méthode. En Découverte, le premier indice est
    // visible d'emblée et ne coûte rien ; chaque indice demandé ensuite fait
    // passer la question à un demi-point.
    const indices = avecAides ? (q.indices ?? []) : [];
    let montres = 0;
    let demandes = 0;
    const listeIndices = el('ul', { class: 'indices' });
    const boutonIndice = el('button', { class: 'bouton petit', type: 'button' });
    // Le coût est annoncé avant le clic (il n'est compté qu'une fois par question).
    const coute = () => demandes === 0;
    const libelleIndice = () => `${montres === 0 ? 'Un indice' : 'Un autre indice'}${coute() ? ' (½ point)' : ''}`;
    const majIndice = () => {
      boutonIndice.textContent = libelleIndice();
      boutonIndice.hidden = termine || montres >= indices.length;
    };
    const montrerIndice = () => {
      listeIndices.append(el('li', {}, el('strong', {}, indices.length > 1 ? `Indice ${montres + 1} : ` : 'Indice : '), indices[montres]));
      empilerFractions(listeIndices);
      montres++;
      majIndice();
    };
    boutonIndice.addEventListener('pointerdown', (e) => e.preventDefault()); // garde le focus dans le champ
    const demanderIndice = () => {
      if (termine || montres >= indices.length) return;
      const texte = indices[montres];
      demandes++;
      montrerIndice();
      reagir('indice', true, aRetenir('Un indice', texte));
    };
    boutonIndice.addEventListener('click', demanderIndice);
    majIndice();
    if (niveau === 'decouverte' && indices.length) montrerIndice();
    const methode = () => ouvrirFiches([q.notion ?? ''], { eviter: q });
    // Ce que propose le renard quand on clique sur lui : les mêmes aides que sous la question.
    proposer(() => {
      const aides: Aide[] = [];
      if (!termine && montres < indices.length) aides.push({ texte: montres === 0 ? 'Un indice' : 'Un autre indice', ...(coute() ? { detail: 'La question vaudra un demi-point.' } : {}), faire: demanderIndice });
      if (avecAides && q.notion && fiche(q.notion)) aides.push({ texte: 'Revoir la méthode', faire: methode });
      return aides;
    });
    if (avecAides) {
      const boutonMethode = el('button', { class: 'bouton petit', type: 'button' }, 'Revoir la méthode');
      boutonMethode.addEventListener('click', methode);
      const barre = el('div', { class: 'aides' });
      if (indices.length) barre.append(boutonIndice);
      if (q.notion && fiche(q.notion)) barre.append(boutonMethode);
      blocs.push(listeIndices, barre);
    }
    const suivant = el('button', { class: 'bouton principal suivant', type: 'button', hidden: '' }, index === taille - 1 ? 'Voir mon score' : 'Question suivante');
    suivant.addEventListener('click', () => {
      index++;
      if (index < taille) afficher(items[index]);
      else fin();
    });

    function conclure(saisie: string, juste: boolean, desactiver: () => void) {
      termine = true;
      chrono?.arreter();
      majChrono();
      desactiver();
      majIndice();
      // Erreur typique reconnue : son message passe en tête de la correction.
      const piege: Piege | undefined = juste ? undefined : reconnaitrePiege(q, saisie);
      const gagnes = points.repondre(q, juste, demandes, t.id, piege);
      if (q.notion) journal?.reponse({ notion: q.notion, niveau, points: gagnes, indices: demandes, piege: piege?.id ?? null, duree: performance.now() - debut });
      if (juste) {
        retour.className = 'retour-reponse juste';
        retour.replaceChildren(el('span', { class: 'fleur', html: hanamaru() }), el('strong', {}, gagnes < POINT ? 'C’est juste ! Avec un indice, tu gagnes un demi-point.' : 'Bravo, c’est juste !'));
      } else {
        retour.className = 'retour-reponse faux';
        const etapes = el('ol', { class: 'etapes' }, ...q.correction.map((c) => el('li', {}, c)));
        retour.replaceChildren(
          el('strong', {}, 'Pas tout à fait.'),
          ...(piege ? [el('p', { class: 'piege' }, el('span', { class: 'piege-titre' }, 'Le piège'), piege.message)] : []),
          el('p', {}, 'La bonne réponse : ', el('span', { class: 'attendu' }, texteReponse(q))),
          el('p', { class: 'titre-etapes' }, 'Correction'),
          etapes,
        );
        empilerFractions(retour);
      }
      perles[index].classList.add(!juste ? 'faux' : gagnes < POINT ? 'demi' : 'juste');
      // Le renard rappelle le point du cours : le piège reconnu, sinon la règle de la notion.
      const regle = q.notion ? fiche(q.notion)?.regle : undefined;
      if (juste) reagir(gagnes < POINT ? 'justeIndice' : 'juste');
      else reagir('faux', true, piege ? aRetenir('Le piège', piege.message) : regle ? aRetenir('À retenir', regle) : undefined);
      majProgression();
      suivant.hidden = false;
      suivant.focus();
    }

    if (q.clic) {
      const c = q.clic;
      const fig = zoneFigure(blocs);
      const inter = figureInteractive(fig, c);
      const consigne = el('p', { class: 'aide-clic' }, c.consigne ?? (c.mode === 'point' ? `Touche la figure pour placer le point ${c.nom ?? ''}, puis valide. Au clavier : flèches, puis Espace.` : 'Touche les cases pour les cocher (touche encore pour décocher), puis valide. Au clavier : flèches, puis Espace.'));
      const valider = el('button', { class: 'bouton principal', type: 'button' }, 'Valider');
      const effacer = el('button', { class: 'bouton', type: 'button' }, 'Tout effacer');
      effacer.addEventListener('click', () => inter.effacer());
      valider.addEventListener('click', () => {
        if (termine) return;
        const saisie = inter.saisie();
        if (!saisie) {
          retour.className = 'retour-reponse invalide';
          retour.replaceChildren(el('strong', {}, c.consigne ? 'Touche d’abord une case de la figure.' : c.mode === 'point' ? `Place d’abord le point ${c.nom ?? ''} sur la figure.` : 'Coche d’abord des cases sur la figure.'));
          return;
        }
        const v = q.verifier(saisie);
        if (v.statut === 'presque' || v.statut === 'invalide') {
          retour.className = `retour-reponse ${v.statut}`;
          retour.replaceChildren(el('strong', {}, v.message ?? 'Réessaie.'));
          reagir(v.statut === 'presque' ? 'presque' : 'illisible');
          return;
        }
        conclure(saisie, v.statut === 'juste', () => {
          valider.hidden = true;
          effacer.hidden = true;
          inter.corriger();
        });
      });
      zone.replaceChildren(...blocs, consigne, el('div', { class: 'actions-clic' }, ...(c.mode === 'cases' ? [effacer] : []), valider), retour, suivant);
      empilerFractions(zone);
      inter.element.focus({ preventScroll: true });
      return;
    }

    if (q.choix) {
      const boutons = q.choix.map((c) => {
        const b = el('button', { class: 'bouton choix', type: 'button', 'data-valeur': c }, c);
        b.addEventListener('click', () => {
          if (termine) return;
          const juste = q.verifier(c).statut === 'juste';
          b.classList.add(juste ? 'ok' : 'ko');
          if (!juste) boutons.find((x) => x.dataset.valeur === q.reponseAttendue)?.classList.add('ok');
          conclure(c, juste, () => boutons.forEach((x) => (x.disabled = true)));
        });
        return b;
      });
      // Disposition : symboles (< = >) sur une ligne, phrases sur une colonne.
      const disposition = q.choix.every((c) => c.length <= 5) ? 'court' : q.choix.some((c) => c.length > 24) ? 'long phrases' : q.choix.length > 2 ? 'long' : '';
      blocs.push(el('div', { class: `choix-liste ${disposition}`.trim() }, ...boutons));
      zone.replaceChildren(...blocs, retour, suivant);
      empilerFractions(zone);
      boutons[0].focus();
      return;
    }

    const champ = el('input', {
      class: 'saisie',
      type: 'text',
      inputmode: q.variable ? 'text' : 'decimal',
      autocomplete: 'off',
      autocapitalize: 'off',
      autocorrect: 'off',
      spellcheck: 'false',
      enterkeyhint: 'done',
      'aria-label': 'Ta réponse',
      placeholder: 'Ta réponse',
    });
    const valider = el('button', { class: 'bouton principal', type: 'submit' }, 'Valider');
    const rappel = el('span', { class: 'rappel', 'aria-hidden': 'true' }, 'Ta réponse');
    rappel.hidden = true;
    const form = el('form', { class: 'formulaire' }, rappel, ...(q.prefixe ? [el('span', { class: 'prefixe' }, q.prefixe)] : []), champ, valider);

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (termine) return;
      const saisie = champ.value.trim();
      if (!saisie) {
        champ.focus();
        return;
      }
      const v = q.verifier(saisie);
      if (v.statut === 'presque' || v.statut === 'invalide') {
        retour.className = `retour-reponse ${v.statut}`;
        retour.replaceChildren(el('strong', {}, v.message ?? 'Réessaie.'));
        reagir(v.statut === 'presque' ? 'presque' : 'illisible');
        champ.focus();
        return;
      }
      conclure(saisie, v.statut === 'juste', () => {
        // La correction prend la place du clavier : elle se lit sans défiler.
        champ.readOnly = true;
        champ.classList.add(v.statut);
        rappel.hidden = false;
        valider.hidden = true;
        clavier.hidden = true;
      });
    });

    // Mini clavier : insère le caractère à la position du curseur
    const touches: [string, string][] = [];
    const idTheme = q.origine ?? t.id;
    if (q.variable) touches.push([q.variable, q.variable]);
    // Fractions : la barre de fraction remplace le carré.
    const chapitre = trouverTheme(idTheme)?.chapitre;
    // Probabilités, fréquences : fraction, décimal ou pourcentage.
    const donnees = chapitre === 'Statistiques' || chapitre === 'Probabilités' || idTheme === 'auto-probabilites';
    const geometrie = (CHAPITRES_GEOMETRIE as readonly (Chapitre | undefined)[]).includes(chapitre);
    const informatique = (CHAPITRES_INFORMATIQUE as readonly (Chapitre | undefined)[]).includes(chapitre);
    if (chapitre === 'Fractions' || donnees || idTheme === 'auto-fractions' || q.notion === 'droite-graduee-fraction') touches.push(['/', '/']);
    else if (chapitre !== 'Proportionnalité' && chapitre !== 'Fonctions' && !geometrie && !informatique) touches.push(['²', '²']);
    // Géométrie : π pour les valeurs exactes, point-virgule pour les coordonnées.
    if (q.reponseAttendue.includes('π')) touches.push(['π', 'π']);
    if (q.reponseAttendue.includes(';')) touches.push([';', ' ; ']);
    if (donnees || idTheme === 'pourcentages') touches.push(['%', '%']);
    if (idTheme === 'carres' || idTheme === 'arithmetique') touches.push(['³', '³']);
    touches.push(['(', '('], [')', ')'], ['×', '×'], ['−', '-']);
    if (!q.variable) touches.push([',', ',']);
    const clavier = el('div', { class: 'clavier', 'aria-label': 'Clavier' });
    for (const [label, valeur] of touches) {
      const b = el('button', { class: 'touche', type: 'button', 'aria-label': `Insérer ${label}` }, label);
      b.addEventListener('pointerdown', (e) => e.preventDefault()); // garde le focus dans le champ
      b.addEventListener('click', () => {
        const debut = champ.selectionStart ?? champ.value.length;
        const fin = champ.selectionEnd ?? debut;
        champ.setRangeText(valeur, debut, fin, 'end');
        champ.focus();
      });
      clavier.append(b);
    }
    const effacer = el('button', { class: 'touche effacer', type: 'button', 'aria-label': 'Effacer', html: EFFACER });
    effacer.addEventListener('pointerdown', (e) => e.preventDefault());
    effacer.addEventListener('click', () => {
      const debut = champ.selectionStart ?? champ.value.length;
      const fin = champ.selectionEnd ?? debut;
      if (debut === fin && debut > 0) champ.setRangeText('', debut - 1, fin, 'end');
      else champ.setRangeText('', debut, fin, 'end');
      champ.focus();
    });
    clavier.append(effacer);

    zone.replaceChildren(...blocs, form, clavier, retour, suivant);
    empilerFractions(zone);
    champ.focus();
  }

  function fin() {
    index = taille;
    majProgression();
    compteur.textContent = 'Série terminée';
    proposer(() => []);
    chrono?.arreter();
    cfg.terminer(points, zone, chrono?.ecoule());
    if (LOCAL && journal) void blocRessenti(journal, zone);
    reagir(evenementFin(points.score, taille));
    empilerFractions(zone);
    window.scrollTo(0, 0);
  }

  afficher(items[0]);
}


/** Version locale : « C'était comment ? », sous le score. La réponse ajuste les conseils. */
async function blocRessenti(journal: Journal, zone: HTMLElement) {
  if (!(await eleveConnecte())) return;
  const boutons = ([1, 2, 3] as Ressenti[]).map((n) => {
    const b = el('button', { class: 'bouton petit', type: 'button', 'aria-pressed': 'false' }, RESSENTIS[n]);
    b.addEventListener('click', () => {
      boutons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      void journal.ressenti(n);
    });
    return b;
  });
  const bloc = el('div', { class: 'ressenti', role: 'group', 'aria-label': 'Comment as-tu trouvé cette série ?' }, el('p', {}, 'Comment as-tu trouvé cette série ?'), el('div', { class: 'aides' }, ...boutons));
  const alerte = el('p', { class: 'alerte', role: 'alert' });
  zone.querySelector('.message')?.after(bloc, alerte);
  await journal.fini();
  if (journal.perdues) alerte.textContent = 'Une partie de cette série n’a pas pu être enregistrée dans ta progression.';
}

/** Message sous le score. */
function messageScore(taux: number): string {
  return taux === 1 ? 'Parfait !' : taux >= 0.8 ? 'Très bien !' : taux >= 0.5 ? 'Bien, continue comme ça.' : 'Courage, rejoue pour progresser.';
}

/** Lignes de score communes aux deux écrans de fin. */
function blocsScore(points: ScoreSerie, taille: number, duree?: number): Node[] {
  const { score, aides } = points;
  // 8/10 ou plus : le hanamaru, la fleur des copies réussies.
  const fleur = score / taille >= 0.8;
  return [
    ...(fleur ? [el('div', { class: 'medaille', html: hanamaru() })] : []),
    el('p', { class: 'score' }, `${ecrireScore(score)} / ${taille}`),
    el('p', { class: 'message' }, messageScore(score / taille)),
    ...(score === taille ? [el('p', { class: 'detail-score' }, 'Tu as un hanamaru : la fleur que les profs dessinent au Japon sur les copies parfaites.')] : []),
    ...(duree !== undefined ? [el('p', { class: 'temps' }, `Temps de réponse : ${formatLong(duree)} (${parQuestion(duree, taille)} par question)`)] : []),
    ...(aides.length ? [el('p', { class: 'detail-score' }, aides.length > 1 ? `Dont ${aides.length} réponses justes après un indice (un demi-point chacune).` : 'Dont une réponse juste après un indice (un demi-point).')] : []),
  ];
}

/** Fin d'une série de thème (complète ou ciblée). Rien n'est enregistré. */
function finSerie(t: Theme, niveau: Niveau, cible: string | undefined, points: ScoreSerie, taille: number, zone: HTMLElement, duree?: number) {
  const { score, erreurs, detail } = points;
  const rejouer = el('button', { class: 'bouton principal', type: 'button' }, cible ? 'Encore 5 questions' : 'Rejouer');
  rejouer.addEventListener('click', () => vueSerie(t, niveau, cible));
  const blocs: Node[] = blocsScore(points, taille, duree);
  // Suggestion de palier d'après cette série (séries complètes seulement).
  const conseil = cible ? null : suggestion(score, taille, niveau);
  const aRevoir = bilanSerie(detail);
  let premierLien: HTMLElement | null = null;
  if (conseil && !(conseil.type === 'monter' && !erreurs.length)) {
    const liens: HTMLElement[] = conseil.paliers.map((p) => el('a', { class: `bouton palier ${p}`, href: lienTheme(t, p) }, `Palier ${nomNiveau(p)}`));
    premierLien = liens[0] ?? null;
    blocs.push(el('div', { class: `conseil ${conseil.type}`, role: 'status' }, el('p', {}, conseil.message), ...(liens.length ? [el('div', { class: 'liens-conseil' }, ...liens)] : [])));
  }
  if (aRevoir.length) blocs.push(blocBilan(aRevoir, () => niveau));
  else if (!erreurs.length) {
    const plusLoin = blocPlusLoin(t, niveau, cible);
    premierLien ??= plusLoin.querySelector('a');
    blocs.push(plusLoin);
  }
  const actions: HTMLElement[] = [rejouer];
  // (tout juste : « Série complète » est déjà proposée dans « Pour aller plus loin »)
  if (cible && erreurs.length) actions.push(el('a', { class: 'bouton', href: lienTheme(t, niveau) }, 'Série complète'));
  actions.push(el('a', { class: 'bouton', href: lienTheme(t) }, 'Changer de niveau'), el('a', { class: 'bouton', href: lienChapitre(t) }, t.chapitre === 'Automatismes' ? 'Automatismes' : 'Autre thème'));
  blocs.push(el('div', { class: 'actions' }, ...actions));
  zone.replaceChildren(...blocs);
  (premierLien ?? rejouer).focus({ preventScroll: true });
}

/** Bouton vers le cours d'une notion, si elle en a un. */
function coursDe(notion: string): HTMLElement[] {
  const t = themeDeNotion(notion);
  return t && lecon(t.id) ? [el('a', { class: 'bouton', href: lienCours(t) }, 'Revoir le cours')] : [];
}

/** Bilan de cours : pour chaque notion ratée, la règle, le piège reconnu, un exemple résolu et un entraînement ciblé. */
function blocBilan(points: ReturnType<typeof bilanSerie>, palier: (notion: string) => Niveau): HTMLElement {
  const articles = points.map((pt) => {
    const f = pt.fiche;
    const nb = pt.erreurs > 1 ? `${pt.erreurs} erreurs` : '1 erreur';
    return el(
      'article',
      { class: 'point-bilan' },
      el('h3', {}, f.titre, ' ', el('span', { class: 'nb-erreurs' }, `(${nb})`)),
      ...(pt.piege ? [el('p', { class: 'piege' }, el('span', { class: 'piege-titre' }, 'Le piège'), pt.piege.message)] : []),
      el('p', { class: 'regle' }, f.regle),
      blocExemple(exempleFiche(f, pt.questions)),
      el('div', { class: 'aides' }, el('a', { class: 'bouton principal entrainer', href: adresseCiblee(f.id, palier(f.id)) }, 'M’entraîner sur ce point'), ...coursDe(f.id)),
    );
  });
  return el(
    'section',
    { class: 'bilan', 'aria-labelledby': 'titre-bilan' },
    el('h2', { id: 'titre-bilan' }, 'Ce que tu dois revoir'),
    ...(points.length > 1 ? [el('p', { class: 'intro' }, 'De la notion la plus ratée à la moins ratée.')] : []),
    ...articles,
  );
}

/** Tout est juste : proposer d'aller plus loin. */
function blocPlusLoin(t: Theme, niveau: Niveau, cible?: string): HTMLElement {
  const i = ORDRE_NIVEAUX.indexOf(niveau);
  const dessus = ORDRE_NIVEAUX[i + 1];
  let texte: string;
  let lien: HTMLElement | null;
  if (cible) {
    texte = 'Ce point est acquis. Reprends la série complète pour tout mélanger.';
    lien = el('a', { class: 'bouton principal', href: lienTheme(t, niveau) }, 'Série complète');
  } else if (dessus) {
    texte = `Tout est juste ! Pour aller plus loin, passe au palier ${nomNiveau(dessus)}.`;
    lien = el('a', { class: `bouton palier ${dessus}`, href: lienTheme(t, dessus) }, `Palier ${nomNiveau(dessus)}`);
  } else {
    const autre = voisins(t)[0];
    texte = autre ? `Tout est juste, même en Défi ! Pour aller plus loin, relève le Défi « ${autre.titre} ».` : 'Tout est juste, même en Défi ! Ce thème est maîtrisé.';
    lien = autre ? el('a', { class: 'bouton palier defi', href: lienTheme(autre, 'defi') }, `Défi : ${autre.titre}`) : null;
  }
  return el('section', { class: 'plus-loin', role: 'status' }, el('h2', {}, 'Pour aller plus loin'), el('p', {}, texte), ...(lien ? [lien] : []));
}

// ---------- Figures interactives (réponse au clic, phase 5) ----------

const NS = 'http://www.w3.org/2000/svg';
function svgEl(tag: string, attrs: Record<string, string | number>): SVGElement {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  return e;
}

/** Calque où l'on dessine les réponses, au-dessus de la figure. */
function calque(svg: SVGSVGElement): SVGGElement {
  let g = svg.querySelector<SVGGElement>('g.g-calque');
  if (!g) {
    g = svgEl('g', { class: 'g-calque' }) as SVGGElement;
    svg.append(g);
  }
  return g;
}

/** Dessine des nœuds (points) ou des cases sur le calque. */
function dessiner(g: SVGGElement, c: Clic, noeuds: readonly Noeud[], classe: string, nom?: string) {
  for (const [i, j] of noeuds) {
    if (c.mode === 'cases') {
      const [x, y] = position(c, i, j + 1);
      g.append(svgEl('rect', { x, y, width: c.u, height: c.u, class: `g-marque ${classe}` }));
    } else {
      const [x, y] = position(c, i, j);
      g.append(svgEl('circle', { cx: x, cy: y, r: classe === 'g-solution' ? 9 : 6, class: `g-marque ${classe}` }));
      if (nom) {
        const t = svgEl('text', { x: x + 9, y: y - 9, class: `g-etiquette ${classe}` });
        t.textContent = nom;
        g.append(t);
      }
    }
  }
}

/** Texte de la bonne réponse dans la correction : les cases sont dessinées sur la figure. */
function texteReponse(q: Question): string {
  if (q.clic?.mode === 'cases') return 'les cases en vert sur la figure';
  return q.clic ? `${q.reponseAttendue} (en vert sur la figure)` : q.reponseAttendue;
}

/** Le bloc figure d'une question (dernier ajouté), marqué « interactive ». */
function zoneFigure(blocs: Node[]): HTMLElement {
  const fig = [...blocs].reverse().find((b): b is HTMLElement => b instanceof HTMLElement && b.classList.contains('figure'))!;
  fig.classList.add('interactive');
  return fig;
}

/**
 * Figure interactive : un point à placer (nœud le plus proche du clic) ou des
 * cases à cocher. Au clavier : flèches pour déplacer le curseur, Espace ou
 * Entrée pour placer le point ou cocher la case ; le lecteur d'écran annonce la
 * position du curseur.
 */
function figureInteractive(fig: HTMLElement, c: Clic) {
  const svg = fig.querySelector('svg')!;
  const g = calque(svg);
  const cle = ([i, j]: Noeud) => `${i}:${j}`;
  const fixes = new Set((c.fixes ?? []).map(cle));
  const choisis = new Map<string, Noeud>();
  let curseur: Noeud = [Math.round((c.xmin + c.xmax) / 2), Math.round((c.ymin + c.ymax) / 2)];
  let actif = true;
  let corrige = false;
  const description = el('p', { class: 'lecteur', id: `desc-${Math.random().toString(36).slice(2)}` }, svg.getAttribute('aria-label') ?? '');
  const annonce = el('p', { class: 'lecteur', 'aria-live': 'polite' });
  fig.append(description, annonce);
  fig.setAttribute('tabindex', '0');
  fig.setAttribute('role', 'application');
  fig.setAttribute('aria-roledescription', 'figure interactive');
  fig.setAttribute('aria-label', c.consigne ? `${c.consigne.replace(/\. Au clavier.*$/, '')} : flèches pour déplacer le curseur, Espace pour choisir la case.` : c.mode === 'point' ? `Placer le point ${c.nom ?? ''} : flèches pour déplacer le curseur, Espace pour placer le point.` : 'Cocher des cases : flèches pour déplacer le curseur, Espace pour cocher ou décocher la case.');
  fig.setAttribute('aria-describedby', description.id);

  const position1 = ([i, j]: Noeud) => (c.mode === 'point' ? (c.annonce?.(i, j) ?? `${i} ; ${j}`) : `colonne ${i + 1}, ligne ${j + 1}`);
  function etat(n: Noeud): string {
    if (c.mode === 'point') return choisis.has(cle(n)) ? (c.consigne ? 'case choisie' : `point ${c.nom ?? ''} placé ici`) : '';
    return fixes.has(cle(n)) ? 'case de la figure' : choisis.has(cle(n)) ? 'cochée' : 'vide';
  }
  const annoncer = () => {
    annonce.textContent = [position1(curseur), etat(curseur)].filter(Boolean).join(', ');
  };

  function rendre() {
    g.replaceChildren();
    if (corrige) dessiner(g, c, c.solution, 'g-solution');
    const sol = new Set(c.solution.map(cle));
    const liste = [...choisis.values()];
    if (corrige) {
      dessiner(g, c, liste.filter((n) => sol.has(cle(n))), 'g-choix', c.nom);
      dessiner(g, c, liste.filter((n) => !sol.has(cle(n))), 'g-faux', c.nom);
    } else dessiner(g, c, liste, 'g-choix', c.nom);
    if (actif && document.activeElement === fig) {
      if (c.mode === 'cases') {
        const [x, y] = position(c, curseur[0], curseur[1] + 1);
        g.append(svgEl('rect', { x: x + 2, y: y + 2, width: c.u - 4, height: c.u - 4, class: 'g-curseur' }));
      } else {
        const [x, y] = position(c, curseur[0], curseur[1]);
        g.append(svgEl('circle', { cx: x, cy: y, r: 10, class: 'g-curseur' }));
      }
    }
  }

  function basculer(n: Noeud) {
    if (!actif) return;
    if (c.mode === 'point') {
      choisis.clear();
      choisis.set(cle(n), n);
    } else if (!fixes.has(cle(n))) {
      if (choisis.has(cle(n))) choisis.delete(cle(n));
      else choisis.set(cle(n), n);
    }
    curseur = n;
    rendre();
    annoncer();
  }

  svg.addEventListener('click', (e) => {
    if (!actif) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse());
    const n = c.mode === 'point' ? noeudProche(c, p.x, p.y) : caseSous(c, p.x, p.y);
    if (n) basculer(n);
  });
  fig.addEventListener('keydown', (e) => {
    if (!actif) return;
    const pas: Record<string, Noeud> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
    if (pas[e.key]) {
      e.preventDefault();
      const [dx, dy] = pas[e.key];
      curseur = [Math.min(c.xmax, Math.max(c.xmin, curseur[0] + dx)), Math.min(c.ymax, Math.max(c.ymin, curseur[1] + dy))];
      rendre();
      annoncer();
    } else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      basculer(curseur);
    }
  });
  fig.addEventListener('focus', () => {
    rendre();
    annoncer();
  });
  fig.addEventListener('blur', rendre);
  rendre();

  return {
    element: fig,
    /** Réponse sous forme de texte, pour `verifier` ; vide si rien n'est choisi. */
    saisie(): string {
      const liste = [...choisis.values()];
      if (!liste.length) return '';
      return c.mode === 'point' ? (c.texte?.(liste[0][0], liste[0][1]) ?? '') : texteCases(liste);
    },
    effacer() {
      if (!actif) return;
      choisis.clear();
      rendre();
      annoncer();
    },
    /** Fin de la question : la solution est dessinée en vert, les erreurs en rouge. */
    corriger() {
      actif = false;
      corrige = true;
      fig.removeAttribute('role');
      fig.removeAttribute('tabindex');
      rendre();
    },
  };
}

// ---------- Automatismes ----------

/** « mercredi 2 décembre » à partir de « 2026-12-02 ». */
function dateLisible(date: string): string {
  const [a, m, j] = date.split('-').map(Number);
  return new Date(a, m - 1, j).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
}

/** Page du mode Automatismes : chronomètre, défi du jour, série mélangée, automatismes un par un. */
function vueAutomatismes() {
  niveauCourant(null);
  // Chronomètre : réglage de la visite, jamais enregistré (décision 8).
  const caseChrono = el('input', { type: 'checkbox', role: 'switch', id: 'reglage-chrono' });
  caseChrono.checked = reglages.chronometre;
  caseChrono.addEventListener('change', () => {
    reglages.chronometre = caseChrono.checked;
    reagir(caseChrono.checked ? 'chrono' : 'repos');
  });
  const reglage = el(
    'div',
    { class: 'reglage' },
    el('label', { for: 'reglage-chrono' }, caseChrono, el('span', { class: 'nom-reglage' }, 'Chronomètre')),
    el('p', { class: 'aide-reglage' }, 'Mesure ton temps de réponse. Réglage valable pour cette visite seulement.'),
  );

  const date = dateDuJour();
  const jour = el(
    'a',
    { class: 'defi-jour', href: lien(lieuAutomatismes('jour')) },
    el('span', { class: 'titre' }, 'Défi du jour'),
    el('span', { class: 'date' }, dateLisible(date)),
    el('span', { class: 'resume' }, 'La même série pour tout le monde aujourd’hui : 3 questions faciles, 4 moyennes, 3 difficiles. Une nouvelle série chaque jour.'),
  );

  const paliers = el('div', { class: 'paliers-auto' }, ...NIVEAUX.map((n) => el('a', { class: `bouton palier ${n.id}`, href: lien(lieuAutomatismes('melange', n.id)) }, n.nom)));

  const grille = el('div', { class: 'grille' });
  AUTOMATISMES.forEach((t) => {
    grille.append(el('a', { class: 'theme', href: lienTheme(t) }, el('span', { class: 'titre' }, t.titre), el('span', { class: 'resume' }, t.resume)));
  });

  app.replaceChildren(
    el('a', { class: 'retour', href: ACCUEIL }, 'Accueil'),
    el('h1', {}, 'Automatismes'),
    el('p', { class: 'intro' }, 'Des questions courtes, corrigées tout de suite. Quelques minutes, souvent : c’est comme ça qu’on gagne en vitesse.'),
    reglage,
    jour,
    el('section', { class: 'chapitre' }, el('h2', {}, 'Tout mélanger'), el('p', { class: 'intro' }, '10 questions : chaque automatisme au moins une fois. Choisis ton palier.'), paliers),
    el('section', { class: 'chapitre' }, el('h2', {}, 'Un automatisme à la fois'), grille),
  );
  empilerFractions(app);
  document.title = 'Automatismes – Maths 5e';
}

/** Série mélangée de tous les automatismes, au palier choisi. */
function vueSerieAutomatismes(niveau: Niveau) {
  niveauCourant(niveau);
  document.title = `Automatismes (${nomNiveau(niveau)}) – Maths 5e`;
  const serie = creerSerieAutomatismes(niveau);
  jouerSerie({
    items: serie.map((x) => ({ q: x.q, theme: x.famille, niveau: x.niveau })),
    retour: { href: LIEN_AUTOMATISMES, texte: 'Automatismes' },
    titre: 'Automatismes : tout mélanger',
    chrono: reglages.chronometre,
    suivi: { theme: null, niveau, mode: 'melange' },
    terminer: (points, zone, duree) => finAutomatismes(points, serie.length, zone, duree, { niveau, rejouer: () => vueSerieAutomatismes(niveau) }),
  });
}

/** Défi du jour : la série est la même pour tout le monde ce jour-là (graine faite de la date). */
function vueDefiDuJour() {
  niveauCourant('defi');
  const date = dateDuJour();
  document.title = 'Défi du jour – Maths 5e';
  const serie = defiDuJour(date);
  jouerSerie({
    items: serie.map((x) => ({ q: x.q, theme: x.famille, niveau: x.niveau })),
    retour: { href: LIEN_AUTOMATISMES, texte: 'Automatismes' },
    titre: 'Défi du jour',
    sousTitre: el('p', { class: 'cible' }, el('strong', {}, dateLisible(date)), ' · la même série pour tout le monde, sans indice'),
    badge: 'Défi du jour',
    sansAide: true,
    chrono: reglages.chronometre,
    suivi: { theme: null, niveau: null, mode: 'jour' },
    terminer: (points, zone, duree) => finAutomatismes(points, serie.length, zone, duree, { jour: true, palier: (n) => serie.find((x) => x.q.notion === n)?.niveau ?? 'vert', rejouer: vueDefiDuJour }),
  });
}

/** Fin d'une série mélangée ou du défi du jour. Rien n'est enregistré. */
function finAutomatismes(points: ScoreSerie, taille: number, zone: HTMLElement, duree: number | undefined, opts: { niveau?: Niveau; jour?: boolean; palier?: (notion: string) => Niveau; rejouer: () => void }) {
  const { score, erreurs, detail } = points;
  const blocs: Node[] = blocsScore(points, taille, duree);
  let premierLien: HTMLElement | null = null;
  if (opts.jour) {
    blocs.push(el('div', { class: 'conseil', role: 'status' }, el('p', {}, score === taille ? 'Défi du jour réussi sans faute ! Reviens demain pour une nouvelle série.' : 'Reviens demain pour une nouvelle série. En attendant, entraîne-toi sur ce que tu as raté.')));
  } else if (opts.niveau) {
    const conseil = suggestion(score, taille, opts.niveau);
    if (conseil) {
      const message = conseil.type === 'maitrise' ? 'Défi réussi à 8/10 ou plus : tes automatismes sont solides !' : conseil.message;
      const liens: HTMLElement[] = conseil.paliers.map((p) => el('a', { class: `bouton palier ${p}`, href: lien(lieuAutomatismes('melange', p)) }, `Palier ${nomNiveau(p)}`));
      premierLien = liens[0] ?? null;
      blocs.push(el('div', { class: `conseil ${conseil.type}`, role: 'status' }, el('p', {}, message), ...(liens.length ? [el('div', { class: 'liens-conseil' }, ...liens)] : [])));
    }
  }
  const aRevoir = bilanSerie(detail);
  if (aRevoir.length) blocs.push(blocBilan(aRevoir, opts.palier ?? (() => opts.niveau ?? 'vert')));
  const rejouer = el('button', { class: 'bouton principal', type: 'button' }, opts.jour ? 'Refaire le défi' : 'Nouvelle série');
  rejouer.addEventListener('click', opts.rejouer);
  const actions: HTMLElement[] = [rejouer, el('a', { class: 'bouton', href: LIEN_AUTOMATISMES }, 'Automatismes'), el('a', { class: 'bouton', href: ACCUEIL }, 'Autre thème')];
  if (!erreurs.length && !premierLien) premierLien = rejouer;
  blocs.push(el('div', { class: 'actions' }, ...actions));
  zone.replaceChildren(...blocs);
  (premierLien ?? rejouer).focus({ preventScroll: true });
}

// ---------- Routage ----------

function router() {
  // Adresse d'avant (#reduire/rouge) : la nouvelle la remplace.
  const ancien = lireAncienneAncre(location.hash);
  const lieu = ancien ?? lireAdresse(location) ?? { page: PAGE };
  if (ancien) {
    const url = new URL(lien(ancien), location.href);
    garderChoix(url);
    if (ancien.page !== PAGE) return location.replace(url);
    history.replaceState(null, '', url);
  } else if (location.pathname !== RACINE && location.pathname.endsWith('/')) {
    // Les serveurs ajoutent une barre à la fin.
    history.replaceState(null, '', location.pathname.replace(/\/+$/, '') + location.search);
  }
  const t = lieu.theme ? trouverTheme(lieu.theme) : undefined;
  const automatismes = lieu.chapitre === 'Automatismes';
  const chezSoi = !t && !automatismes;
  // D'une breloque à l'autre, on reste où l'on est dans la page.
  if (accueil.hidden || !chezSoi) window.scrollTo(0, 0);
  if (dialogue.open) dialogue.close();
  reagir('repos');
  proposer(() => [{ texte: 'Défi du jour', detail: '10 questions', faire: () => aller(lieuAutomatismes('jour')) }]);
  delete document.body.dataset.ecran;
  if (chezSoi) return vueAccueil(lieu);
  accueil.hidden = true;
  // Les breloques ne descendent le long du fil qu'en arrivant sur la page.
  accueil.querySelector('.guirlande')!.classList.remove('arrivee');
  app.hidden = false;
  marquerDomaine(automatismes ? 'automatismes' : cleDomaine(PAGE));
  if (t && lieu.cours) return vueCours(t);
  if (t) return lieu.niveau ? vueSerie(t, lieu.niveau, lieu.notion) : vueNiveaux(t);
  if (lieu.mode === 'jour') return vueDefiDuJour();
  if (lieu.mode === 'melange' && lieu.niveau) return vueSerieAutomatismes(lieu.niveau);
  return vueAutomatismes();
}

/**
 * Démarre l'application. Appelé par le script de chaque page (page-*.ts) après
 * l'enregistrement des générateurs de son domaine : l'ordre d'exécution des
 * modules partagés entre pages n'est pas garanti au build.
 */
export function demarrer() {
  installerRenard();
  // Liens écrits dans la page : absolus, pour rester justes quand l'adresse change.
  for (const a of document.querySelectorAll('a')) a.href = a.href;
  window.addEventListener('popstate', router);
  if (LOCAL) {
    void afficherCompte();
    void installerSuiviAccueil(accueil, lien);
  }
  router();
}
