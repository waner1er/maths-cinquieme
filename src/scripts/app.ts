/**
 * Interface : une seule page, trois vues pilotées par l'ancre de l'URL.
 *   #                → choix du thème
 *   #theme           → choix du niveau
 *   #theme/niveau    → série de 10 questions
 *   #theme/niveau/notion → courte série ciblée sur une notion du thème (« M'entraîner sur ce point »)
 *   #automatismes    → mode Automatismes (chronomètre, défi du jour, série mélangée)
 *   #automatismes/niveau → série mélangée des sept automatismes
 *   #automatismes/jour   → défi du jour (même série pour tout le monde ce jour-là)
 *   Les automatismes eux-mêmes (#auto-tables…) se jouent comme des thèmes.
 * Rien n'est enregistré d'une visite à l'autre : chaque série est indépendante
 * (pas de compte, pas de score gardé, pas de progression).
 * Niveaux : decouverte, vert, orange, rouge, defi (voir lib/types.ts).
 */
import { AUTOMATISMES, THEMES, theme as trouverTheme, themeDeNotion, voisins } from '../lib/themes';
import { creerSerieAutomatismes, dateDuJour, defiDuJour } from '../lib/automatismes';
import { Chronometre, formatCourt, formatLong, parQuestion, reglages } from '../lib/chrono';
import { DOMAINES, NIVEAUX, ORDRE_NIVEAUX, estNiveau, type Niveau, type Piege, type Question, type Theme } from '../lib/types';
import { apercu, creerSerie, creerSerieCiblee, exemplePalier } from '../lib/serie';
import { suggestion } from '../lib/progression';
import { fiche, exempleFiche, bilanSerie } from '../lib/cours';
import { reconnaitrePiege } from '../lib/pieges';
import { ScoreSerie, ecrireScore, POINT } from '../lib/score';
import { typo } from '../lib/format';

const app = document.getElementById('app')!;

// ---------- Utilitaires DOM ----------

function el<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, string> = {}, ...enfants: (Node | string)[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'html') e.innerHTML = v;
    else e.setAttribute(k, v);
  }
  e.append(...enfants);
  return e;
}

function niveauCourant(n: Niveau | null) {
  if (n) document.body.dataset.niveau = n;
  else delete document.body.dataset.niveau;
}

const nomNiveau = (n: Niveau) => NIVEAUX.find((x) => x.id === n)!.nom;

/**
 * Affiche les fractions « 3/4 » (et « ?/20 ») empilées, dans tous les textes
 * d'un bloc. Le texte lu par un lecteur d'écran reste « 3 sur 4 ».
 */
const FRACTION = /([\d?]+)\/([\d?]+)/g;
function empilerFractions(racine: HTMLElement) {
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
new MutationObserver((mutations) => {
  for (const m of mutations) {
    if (m.type === 'characterData') corrigerTexte(m.target as Text);
    else m.addedNodes.forEach(typographier);
  }
}).observe(document.body, { childList: true, subtree: true, characterData: true });
typographier(document.body);

// ---------- Fiches méthode (fenêtre « Revoir la méthode ») ----------

const dialogue = el('dialog', { class: 'fiches', 'aria-labelledby': 'titre-fiches' });
document.body.append(dialogue);
// Un clic sur le fond (hors du contenu) ferme la fenêtre.
dialogue.addEventListener('click', (e) => {
  if (e.target === dialogue) dialogue.close();
});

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
    const corps = [el('p', { class: 'regle' }, f.regle), zoneExemple, autre];
    if (fiches.length === 1) return el('section', { class: 'fiche' }, el('h3', {}, f.titre), ...corps);
    const d = el('details', { class: 'fiche' }, el('summary', {}, f.titre), ...corps);
    d.open = i === 0;
    return d;
  });
  const corps = el(
    'div',
    { class: 'fiches-corps' },
    el('div', { class: 'fiches-entete' }, el('h2', { id: 'titre-fiches' }, 'Revoir la méthode'), fermer),
    ...(options.intro ? [el('p', { class: 'intro' }, options.intro)] : []),
    ...contenu,
  );
  dialogue.replaceChildren(corps);
  empilerFractions(corps);
  dialogue.showModal();
  corps.scrollTop = 0;
}

// ---------- Vue 1 : thèmes ----------

function vueAccueil() {
  niveauCourant(null);
  const blocs: Node[] = [el('h1', {}, 'Choisis un thème'), el('p', { class: 'intro' }, 'Puis un palier, de Découverte à Défi. Chaque série est indépendante : rien n’est enregistré.')];
  blocs.push(
    el(
      'section',
      { class: 'auto-accueil', 'aria-labelledby': 'titre-auto-accueil' },
      el('h2', { id: 'titre-auto-accueil' }, 'Automatismes'),
      el(
        'div',
        { class: 'auto-liens' },
        el('a', { class: 'auto-carte', href: '#automatismes' }, el('span', { class: 'titre' }, '10 questions rapides'), el('span', { class: 'resume' }, 'Tables, carrés, décimaux, fractions, pourcentages, divisibilité, droites graduées, probabilités')),
        el('a', { class: 'auto-carte jour', href: '#automatismes/jour' }, el('span', { class: 'titre' }, 'Défi du jour'), el('span', { class: 'resume' }, 'La même série pour tout le monde aujourd’hui')),
      ),
    ),
  );
  let numero = 0;
  for (const domaine of DOMAINES) {
    const chapitres: Node[] = [];
    for (const chapitre of domaine.chapitres) {
      const grille = el('div', { class: 'grille' });
      for (const t of THEMES.filter((x) => x.chapitre === chapitre)) {
        numero++;
        grille.append(
          el('a', { class: 'theme', href: `#${t.id}` }, el('span', { class: 'numero' }, String(numero)), el('span', { class: 'titre' }, t.titre), el('span', { class: 'resume' }, t.resume)),
        );
      }
      chapitres.push(el('section', { class: 'chapitre' }, el('h3', {}, chapitre), grille));
    }
    blocs.push(el('section', { class: 'domaine' }, el('h2', {}, domaine.nom), ...chapitres));
  }
  app.replaceChildren(...blocs);
  empilerFractions(app);
  document.title = 'Maths 5e : s’entraîner en autonomie';
}

// ---------- Vue 2 : niveaux ----------

function vueNiveaux(t: Theme) {
  niveauCourant(null);
  const liste = el('div', { class: 'niveaux' });
  for (const n of NIVEAUX) {
    // Exemple de question du palier, toujours le même pour un thème donné.
    const a = apercu(exemplePalier(t.generateur, t.id, n.id));
    liste.append(
      el(
        'a',
        { class: `niveau ${n.id}`, href: `#${t.id}/${n.id}` },
        el('span', { class: 'nom' }, n.nom),
        el('span', { class: 'desc' }, n.description),
        el(
          'span',
          { class: 'apercu' },
          el('span', { class: 'apercu-titre' }, 'Exemple'),
          el('span', { class: 'apercu-consigne' }, a.consigne),
          ...(a.expression ? [el('span', { class: 'apercu-expression' }, a.expression)] : []),
        ),
      ),
    );
  }
  const methode = el('button', { class: 'bouton methode', type: 'button' }, 'Revoir la méthode');
  methode.addEventListener('click', () => ouvrirFiches(t.notions));
  const auto = t.chapitre === 'Automatismes';
  app.replaceChildren(el('a', { class: 'retour', href: auto ? '#automatismes' : '#' }, auto ? '‹ Automatismes' : '‹ Thèmes'), el('h1', {}, t.titre), el('div', { class: 'avant-niveaux' }, el('p', { class: 'intro' }, 'Choisis ton niveau.'), methode), liste);
  empilerFractions(liste);
  document.title = `${t.titre} – Maths 5e`;
  (liste.firstElementChild as HTMLElement).focus();
}

// ---------- Vue 3 : exercices ----------

/** Exemple résolu : au-dessus de la question (Découverte) et dans les fiches méthode. */
function blocExemple(ex: Question): HTMLElement {
  const contenu: Node[] = [el('p', { class: 'titre-exemple' }, 'Exemple résolu'), el('p', { class: 'enonce', html: ex.enonce })];
  if (ex.expression) contenu.push(el('p', { class: 'expression' }, ex.expression));
  if (ex.figure) contenu.push(el('div', { class: 'figure', html: ex.figure }));
  contenu.push(
    el('ol', { class: 'etapes' }, ...ex.correction.map((c) => el('li', {}, c))),
    el('p', { class: 'reponse-exemple' }, 'Réponse : ', el('strong', {}, ex.reponseAttendue)),
  );
  return el('section', { class: 'exemple', 'aria-label': 'Exemple résolu' }, ...contenu);
}

/**
 * Lien vers une série. Si l'adresse est déjà celle de la page (rejouer la même
 * série ciblée), l'ancre ne change pas : on relance la vue nous-mêmes.
 */
function lienSerie(href: string, classe: string, texte: string): HTMLAnchorElement {
  const a = el('a', { class: classe, href }, texte);
  a.addEventListener('click', (e) => {
    if (decodeURIComponent(location.hash) === decodeURIComponent(href)) {
      e.preventDefault();
      router();
    }
  });
  return a;
}

/** Adresse de la série ciblée sur une notion, au palier donné (dans le thème qui la travaille). */
const adresseCiblee = (notion: string, niveau: Niveau) => `#${themeDeNotion(notion)!.id}/${niveau}/${notion}`;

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
    retour: { href: `#${t.id}`, texte: '‹ Niveaux' },
    titre: t.titre,
    ...(ficheCible ? { sousTitre: el('p', { class: 'cible' }, el('strong', {}, 'Entraînement ciblé : '), ficheCible.titre) } : {}),
    chrono: reglages.chronometre && t.chapitre === 'Automatismes',
    terminer: (points, zone, duree) => finSerie(t, niveau, cible, points, serie.length, zone, duree),
  });
}

/** Déroulé d'une série : une question à la fois, puis l'écran de fin. */
function jouerSerie(cfg: ConfigSerie) {
  const items = cfg.items;
  const taille = items.length;
  let index = 0;
  const points = new ScoreSerie();

  const barre = el('div', { class: 'barre' }, el('div', { class: 'remplissage' }));
  const compteur = el('span', { class: 'compteur' });
  const zone = el('section', { class: 'question carte' });
  const badge = el('span', { class: 'badge' }, cfg.badge ?? nomNiveau(items[0].niveau));
  // Chronomètre : il tourne pendant qu'une question attend sa réponse, pas pendant la correction.
  const chrono = cfg.chrono ? new Chronometre() : null;
  const affichageChrono = el('span', { class: 'chrono', role: 'timer', 'aria-label': 'Temps de réponse' });
  const majChrono = () => {
    if (chrono) affichageChrono.textContent = `⏱ ${formatCourt(chrono.ecoule())}`;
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
    el('div', { class: 'progression' }, barre, compteur),
    zone,
  );

  function majProgression() {
    (barre.firstElementChild as HTMLElement).style.width = `${(index / taille) * 100}%`;
    compteur.textContent = `Question ${Math.min(index + 1, taille)} / ${taille} · Score ${ecrireScore(points.score)}`;
    barre.setAttribute('role', 'progressbar');
    barre.setAttribute('aria-valuenow', String(index));
    barre.setAttribute('aria-valuemax', String(taille));
  }

  function afficher(item: ItemSerie) {
    const { q, niveau, theme: t } = item;
    // Le Défi se joue sans aide : ni indice, ni fiche pendant la série.
    const avecAides = niveau !== 'defi' && !cfg.sansAide;
    majProgression();
    chrono?.demarrer();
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
    const majIndice = () => {
      boutonIndice.textContent = montres === 0 ? 'Un indice' : 'Un autre indice';
      boutonIndice.hidden = termine || montres >= indices.length;
    };
    const montrerIndice = () => {
      listeIndices.append(el('li', {}, el('strong', {}, indices.length > 1 ? `Indice ${montres + 1} : ` : 'Indice : '), indices[montres]));
      empilerFractions(listeIndices);
      montres++;
      majIndice();
    };
    boutonIndice.addEventListener('pointerdown', (e) => e.preventDefault()); // garde le focus dans le champ
    boutonIndice.addEventListener('click', () => {
      if (termine || montres >= indices.length) return;
      demandes++;
      montrerIndice();
    });
    majIndice();
    if (niveau === 'decouverte' && indices.length) montrerIndice();
    if (avecAides) {
      const boutonMethode = el('button', { class: 'bouton petit', type: 'button' }, 'Revoir la méthode');
      boutonMethode.addEventListener('click', () => ouvrirFiches([q.notion ?? ''], { eviter: q }));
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
      if (juste) {
        retour.className = 'retour-reponse juste';
        retour.replaceChildren(el('strong', {}, gagnes < POINT ? 'C’est juste ! Avec un indice, tu gagnes un demi-point.' : 'Bravo, c’est juste !'));
      } else {
        retour.className = 'retour-reponse faux';
        const etapes = el('ol', { class: 'etapes' }, ...q.correction.map((c) => el('li', {}, c)));
        retour.replaceChildren(
          el('strong', {}, 'Pas tout à fait.'),
          ...(piege ? [el('p', { class: 'piege' }, el('span', { class: 'piege-titre' }, 'Le piège'), piege.message)] : []),
          el('p', {}, 'La bonne réponse : ', el('span', { class: 'attendu' }, q.reponseAttendue)),
          el('p', { class: 'titre-etapes' }, 'Correction'),
          etapes,
        );
        empilerFractions(retour);
      }
      majProgression();
      suivant.hidden = false;
      suivant.focus();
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
    const form = el('form', { class: 'formulaire' }, ...(q.prefixe ? [el('span', { class: 'prefixe' }, q.prefixe)] : []), champ, valider);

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
        champ.focus();
        return;
      }
      conclure(saisie, v.statut === 'juste', () => {
        champ.readOnly = true;
        valider.disabled = true;
        clavier.querySelectorAll('button').forEach((b) => (b.disabled = true));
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
    if (chapitre === 'Fractions' || donnees || idTheme === 'auto-fractions' || q.notion === 'droite-graduee-fraction') touches.push(['/', '/']);
    else if (chapitre !== 'Proportionnalité' && chapitre !== 'Fonctions') touches.push(['²', '²']);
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
    const effacer = el('button', { class: 'touche effacer', type: 'button', 'aria-label': 'Effacer' }, '⌫');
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
    chrono?.arreter();
    cfg.terminer(points, zone, chrono?.ecoule());
    empilerFractions(zone);
    window.scrollTo(0, 0);
  }

  afficher(items[0]);
}


/** Message sous le score. */
function messageScore(taux: number): string {
  return taux === 1 ? 'Parfait !' : taux >= 0.8 ? 'Très bien !' : taux >= 0.5 ? 'Bien, continue comme ça.' : 'Courage, rejoue pour progresser.';
}

/** Lignes de score communes aux deux écrans de fin. */
function blocsScore(points: ScoreSerie, taille: number, duree?: number): Node[] {
  const { score, aides } = points;
  return [
    el('p', { class: 'score' }, `${ecrireScore(score)} / ${taille}`),
    el('p', { class: 'message' }, messageScore(score / taille)),
    ...(duree !== undefined ? [el('p', { class: 'temps' }, `⏱ Temps de réponse : ${formatLong(duree)} (${parQuestion(duree, taille)} par question)`)] : []),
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
    const liens: HTMLElement[] = conseil.paliers.map((p) => el('a', { class: `bouton palier ${p}`, href: `#${t.id}/${p}` }, `Palier ${nomNiveau(p)}`));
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
  if (cible && erreurs.length) actions.push(el('a', { class: 'bouton', href: `#${t.id}/${niveau}` }, 'Série complète'));
  actions.push(el('a', { class: 'bouton', href: `#${t.id}` }, 'Changer de niveau'), t.chapitre === 'Automatismes' ? el('a', { class: 'bouton', href: '#automatismes' }, 'Automatismes') : el('a', { class: 'bouton', href: '#' }, 'Autre thème'));
  blocs.push(el('div', { class: 'actions' }, ...actions));
  zone.replaceChildren(...blocs);
  (premierLien ?? rejouer).focus({ preventScroll: true });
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
      lienSerie(adresseCiblee(f.id, palier(f.id)), 'bouton principal entrainer', 'M’entraîner sur ce point'),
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
    lien = el('a', { class: 'bouton principal', href: `#${t.id}/${niveau}` }, 'Série complète');
  } else if (dessus) {
    texte = `Tout est juste ! Pour aller plus loin, passe au palier ${nomNiveau(dessus)}.`;
    lien = el('a', { class: `bouton palier ${dessus}`, href: `#${t.id}/${dessus}` }, `Palier ${nomNiveau(dessus)}`);
  } else {
    const autre = voisins(t)[0];
    texte = autre ? `Tout est juste, même en Défi ! Pour aller plus loin, relève le Défi « ${autre.titre} ».` : 'Tout est juste, même en Défi ! Ce thème est maîtrisé.';
    lien = autre ? el('a', { class: 'bouton palier defi', href: `#${autre.id}/defi` }, `Défi : ${autre.titre}`) : null;
  }
  return el('section', { class: 'plus-loin', role: 'status' }, el('h2', {}, 'Pour aller plus loin'), el('p', {}, texte), ...(lien ? [lien] : []));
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
    { class: 'defi-jour', href: '#automatismes/jour' },
    el('span', { class: 'titre' }, 'Défi du jour'),
    el('span', { class: 'date' }, dateLisible(date)),
    el('span', { class: 'resume' }, 'La même série pour tout le monde aujourd’hui : 3 questions faciles, 4 moyennes, 3 difficiles. Une nouvelle série chaque jour.'),
  );

  const paliers = el('div', { class: 'paliers-auto' }, ...NIVEAUX.map((n) => el('a', { class: `bouton palier ${n.id}`, href: `#automatismes/${n.id}` }, n.nom)));

  const grille = el('div', { class: 'grille' });
  AUTOMATISMES.forEach((t, i) => {
    grille.append(el('a', { class: 'theme', href: `#${t.id}` }, el('span', { class: 'numero' }, String(i + 1)), el('span', { class: 'titre' }, t.titre), el('span', { class: 'resume' }, t.resume)));
  });

  app.replaceChildren(
    el('a', { class: 'retour', href: '#' }, '‹ Thèmes'),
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

/** Série mélangée des sept automatismes, au palier choisi. */
function vueSerieAutomatismes(niveau: Niveau) {
  niveauCourant(niveau);
  document.title = `Automatismes (${nomNiveau(niveau)}) – Maths 5e`;
  const serie = creerSerieAutomatismes(niveau);
  jouerSerie({
    items: serie.map((x) => ({ q: x.q, theme: x.famille, niveau: x.niveau })),
    retour: { href: '#automatismes', texte: '‹ Automatismes' },
    titre: 'Automatismes : tout mélanger',
    chrono: reglages.chronometre,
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
    retour: { href: '#automatismes', texte: '‹ Automatismes' },
    titre: 'Défi du jour',
    sousTitre: el('p', { class: 'cible' }, el('strong', {}, dateLisible(date)), ' · la même série pour tout le monde, sans indice'),
    badge: 'Défi du jour',
    sansAide: true,
    chrono: reglages.chronometre,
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
      const liens: HTMLElement[] = conseil.paliers.map((p) => el('a', { class: `bouton palier ${p}`, href: `#automatismes/${p}` }, `Palier ${nomNiveau(p)}`));
      premierLien = liens[0] ?? null;
      blocs.push(el('div', { class: `conseil ${conseil.type}`, role: 'status' }, el('p', {}, message), ...(liens.length ? [el('div', { class: 'liens-conseil' }, ...liens)] : [])));
    }
  }
  const aRevoir = bilanSerie(detail);
  if (aRevoir.length) blocs.push(blocBilan(aRevoir, opts.palier ?? (() => opts.niveau ?? 'vert')));
  const rejouer = el('button', { class: 'bouton principal', type: 'button' }, opts.jour ? 'Refaire le défi' : 'Nouvelle série');
  rejouer.addEventListener('click', opts.rejouer);
  const actions: HTMLElement[] = [rejouer, el('a', { class: 'bouton', href: '#automatismes' }, 'Automatismes'), el('a', { class: 'bouton', href: '#' }, 'Autre thème')];
  if (!erreurs.length && !premierLien) premierLien = rejouer;
  blocs.push(el('div', { class: 'actions' }, ...actions));
  zone.replaceChildren(...blocs);
  (premierLien ?? rejouer).focus({ preventScroll: true });
}

// ---------- Routage ----------

function router() {
  const [idTheme, niveau, notion] = decodeURIComponent(location.hash.slice(1)).split('/');
  const t = idTheme ? trouverTheme(idTheme) : undefined;
  window.scrollTo(0, 0);
  if (dialogue.open) dialogue.close();
  if (idTheme === 'automatismes') {
    if (niveau === 'jour') return vueDefiDuJour();
    if (estNiveau(niveau)) return vueSerieAutomatismes(niveau);
    return vueAutomatismes();
  }
  // Adresses inconnues (dont les anciennes #mes-erreurs, #tableau-de-bord, #profils) : l'accueil.
  if (!t) return vueAccueil();
  // Notion inconnue de ce thème : on joue la série complète.
  if (estNiveau(niveau)) return vueSerie(t, niveau, notion && t.notions.includes(notion) ? notion : undefined);
  return vueNiveaux(t);
}

window.addEventListener('hashchange', router);
router();
