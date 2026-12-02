/**
 * Interface : une seule page, trois vues pilotées par l'ancre de l'URL.
 *   #                → choix du thème
 *   #theme           → choix du niveau
 *   #theme/niveau    → série de 10 questions
 *   #theme/niveau/notion → courte série ciblée sur une notion du thème (« M'entraîner sur ce point »)
 *   #mes-erreurs     → série de révision des notions dues aujourd'hui (« Mes erreurs »)
 *   #tableau-de-bord → progression, dernières séries, état des notions
 * Niveaux : decouverte, vert, orange, rouge, defi (voir lib/types.ts).
 */
import { THEMES, theme as trouverTheme, themeDeNotion, voisins } from '../lib/themes';
import { CHAPITRES, NIVEAUX, ORDRE_NIVEAUX, estNiveau, type Niveau, type Piege, type Question, type Theme } from '../lib/types';
import { apercu, creerSerie, creerSerieCiblee, exemplePalier } from '../lib/serie';
import { Stockage } from '../lib/stockage';
import { suggestion } from '../lib/progression';
import { fiche, exempleFiche, bilanSerie } from '../lib/cours';
import { reconnaitrePiege } from '../lib/pieges';
import { ScoreSerie, ecrireScore, POINT } from '../lib/score';
import { typo } from '../lib/format';
import { ADRESSE_REVISION, connues, creerSerieRevision, palierRevision } from '../lib/mes-erreurs';
import { ecartJours, jour, type Changement, type Revision } from '../lib/revisions';
import { prochainExercice } from '../lib/prochain';
import { ADRESSE_PROFILS, PRENOM_MAX, PROFILS_MAX, aDesDonnees, choixAOuverture, listeProfils, nomAffiche, premiereCreation, resumeProfil, type Resultat as ResultatProfil } from '../lib/profils';
import { ADRESSE_TABLEAU, compterEtats, dateRelative, dernieresSeries, etatsNotions, progressionParChapitre, SERIES_MAITRISE, type EtatNotion, type NotionSuivie } from '../lib/tableau-de-bord';

const app = document.getElementById('app')!;

// ---------- Données de l'élève (localStorage, voir lib/stockage.ts) ----------

const stockage = new Stockage();
const lireRecord = (t: string, n: Niveau) => stockage.record(t, n);
/** Le profil de cette visite a été choisi (ou il n'y avait rien à choisir). */
let profilChoisi = !choixAOuverture(stockage.tout);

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
  const blocs: Node[] = [el('h1', {}, 'Choisis un thème')];
  // En-tête de l'accueil : suggestion à gauche, « Mes erreurs » et tableau de bord à droite (sur grand écran).
  const haut = el('div', { class: 'haut-accueil' });
  const prochain = blocProchain();
  if (prochain) haut.append(prochain);
  const cotes = el('div', { class: 'cotes-accueil' });
  const carte = carteMesErreurs();
  if (carte) cotes.append(carte);
  cotes.append(el('a', { class: 'lien-tableau', href: `#${ADRESSE_TABLEAU}` }, el('span', { class: 'titre' }, 'Mon tableau de bord'), el('span', { class: 'resume' }, 'Ma progression, mes dernières séries, mes notions')));
  haut.append(cotes);
  blocs.push(haut);
  let numero = 0;
  for (const chapitre of CHAPITRES) {
    const grille = el('div', { class: 'grille' });
    for (const t of THEMES.filter((x) => x.chapitre === chapitre)) {
      numero++;
      const records = el('span', { class: 'records' });
      for (const n of NIVEAUX) {
        const r = lireRecord(t.id, n.id);
        records.append(el('span', { class: `pastille ${n.id}`, title: `${n.nom} : ${r === null ? 'pas encore joué' : `meilleur score ${ecrireScore(r)}/10`}` }, r === null ? '–' : ecrireScore(r)));
      }
      grille.append(
        el('a', { class: 'theme', href: `#${t.id}` }, el('span', { class: 'numero' }, String(numero)), el('span', { class: 'titre' }, t.titre), el('span', { class: 'resume' }, t.resume), records),
      );
    }
    blocs.push(el('section', { class: 'chapitre' }, el('h2', {}, chapitre), grille));
  }
  app.replaceChildren(...blocs);
  empilerFractions(app);
  document.title = 'Maths 5e : s’entraîner en autonomie';
}

// ---------- « Mes erreurs » (répétition espacée, voir lib/revisions.ts) ----------

/** Notions de la liste (connues de l'application), à revoir aujourd'hui ou plus tard. */
const listeMesErreurs = () => connues(Object.values(stockage.suivi));
const dueAujourdhui = () => connues(stockage.aRevoir());
const titreNotion = (notion: string) => fiche(notion)?.titre ?? notion;

/** « aujourd'hui », « demain », « dans 3 jours ». */
function quand(echeance: string): string {
  const n = ecartJours(jour(new Date()), echeance);
  return n <= 0 ? 'aujourd’hui' : n === 1 ? 'demain' : `dans ${n} jours`;
}

const notions = (n: number) => (n > 1 ? `${n} notions` : '1 notion');

/** Carte de l'accueil : nombre de notions à revoir aujourd'hui (rien si la liste est vide). */
function carteMesErreurs(): HTMLElement | null {
  const liste = listeMesErreurs();
  if (!liste.length) return null;
  const n = dueAujourdhui().length;
  const prochaine = liste.map((r) => r.echeance).sort()[0];
  return el(
    'a',
    { class: `mes-erreurs${n ? ' a-faire' : ''}`, href: `#${ADRESSE_REVISION}` },
    el('span', { class: 'titre' }, 'Mes erreurs'),
    el('span', { class: 'resume' }, n ? `${notions(n)} à revoir aujourd’hui, avec d’autres nombres.` : `Rien à revoir aujourd’hui. Prochaine révision : ${quand(prochaine)}.`),
    el('span', { class: 'compte', 'aria-hidden': 'true' }, String(n)),
  );
}

/**
 * « Que faire maintenant ? » : une seule suggestion, avec la raison
 * (choix dans lib/prochain.ts). Sur l'accueil et en fin de série.
 */
function blocProchain(): HTMLElement | null {
  const p = prochainExercice(stockage.profil.historique, stockage.suivi);
  if (!p) return null;
  const classe = p.type === 'revision' ? 'bouton principal' : `bouton palier ${p.niveau}`;
  return el(
    'section',
    { class: `prochain ${p.type}`, 'aria-labelledby': 'titre-prochain' },
    el('h2', { id: 'titre-prochain' }, 'Que faire maintenant ?'),
    el('p', {}, p.raison),
    lienSerie(p.href, classe, p.libelle),
  );
}

/** Liste des notions à revoir, avec leur échéance. */
function listeRevisions(liste: readonly Revision[]): HTMLElement {
  return el(
    'ul',
    { class: 'liste-revisions' },
    ...[...liste]
      .sort((a, b) => (a.echeance < b.echeance ? -1 : a.echeance > b.echeance ? 1 : 0))
      .map((r) => el('li', {}, el('span', { class: 'notion' }, titreNotion(r.notion)), el('span', { class: 'quand' }, `${nomNiveau(palierRevision(r))} · ${quand(r.echeance)}`))),
  );
}

/** #mes-erreurs : la série de révision, ou la liste si rien n'est dû aujourd'hui. */
function vueMesErreurs() {
  const dues = dueAujourdhui();
  const items = dues.length ? creerSerieRevision(dues) : [];
  if (items.length) return vueRevision(items);
  niveauCourant(null);
  document.title = 'Mes erreurs – Maths 5e';
  const liste = listeMesErreurs();
  app.replaceChildren(
    el('a', { class: 'retour', href: '#' }, '‹ Thèmes'),
    el('h1', {}, 'Mes erreurs'),
    el(
      'section',
      { class: 'carte suivi-revision' },
      ...(liste.length
        ? [el('p', {}, 'Rien à revoir aujourd’hui. Voici quand reviendront les notions de ta liste :'), listeRevisions(liste)]
        : [el('p', {}, 'Ta liste est vide. Quand tu rates une question, sa notion y est ajoutée : tu la revois le lendemain avec d’autres nombres, puis 3 jours et 7 jours plus tard si tu réussis.')]),
      el('a', { class: 'bouton principal', href: '#' }, 'Choisir un thème'),
    ),
  );
}

// ---------- Tableau de bord (calculs dans lib/tableau-de-bord.ts) ----------

const ETATS: { id: EtatNotion; titre: string }[] = [
  { id: 'a-revoir', titre: 'À revoir' },
  { id: 'en-cours', titre: 'En cours' },
  { id: 'maitrisee', titre: 'Maîtrisées' },
  { id: 'nouvelle', titre: 'Pas encore travaillées' },
];

const series = (n: number) => (n > 1 ? `${n} séries` : '1 série');

/** Une ligne de notion : titre, thème, et ce qui explique son état. */
function ligneNotion(n: NotionSuivie): HTMLElement {
  const aujourdhui = jour(new Date());
  let detail: string;
  if (n.revision) {
    const palier = nomNiveau(palierRevision(n.revision));
    detail = n.etat === 'a-revoir' ? `Mes erreurs · ${palier} · à revoir ${quand(n.revision.echeance)}` : `Mes erreurs · ${palier} · réussie en révision, à revoir ${quand(n.revision.echeance)}`;
  } else if (n.etat === 'maitrisee') detail = `${series(n.reussites)} réussies d’affilée · ${dateRelative(n.dernierJour!, aujourdhui)}`;
  else if (n.etat === 'en-cours') detail = n.reussites ? `${series(n.reussites)} réussie sur ${SERIES_MAITRISE} · ${dateRelative(n.dernierJour!, aujourdhui)}` : `Pas encore réussie sans aide · ${dateRelative(n.dernierJour!, aujourdhui)}`;
  else detail = '';
  const palier: Niveau = n.revision ? palierRevision(n.revision) : 'vert';
  return el(
    'li',
    { class: `notion-etat ${n.etat}` },
    el('a', { href: adresseCiblee(n.notion, palier) }, el('span', { class: 'nom' }, titreNotion(n.notion)), el('span', { class: 'theme-notion' }, n.theme.titre), ...(detail ? [el('span', { class: 'detail' }, detail)] : [])),
  );
}

/** « Mes notions » : compteurs puis une liste dépliable par état. */
function blocNotions(): HTMLElement {
  const notions = etatsNotions(stockage.profil.historique, stockage.suivi);
  const c = compterEtats(notions);
  const compteurs = el(
    'div',
    { class: 'compteurs' },
    ...ETATS.slice(0, 3).map((e) => el('span', { class: `compteur-etat ${e.id}` }, el('span', { class: 'nombre' }, String(c[e.id])), el('span', { class: 'libelle' }, e.titre))),
  );
  const listes = ETATS.filter((e) => c[e.id]).map((e) => {
    const d = el(
      'details',
      { class: `etat ${e.id}` },
      el('summary', {}, `${e.titre} (${c[e.id]})`),
      el('ul', { class: 'liste-notions' }, ...notions.filter((n) => n.etat === e.id).map(ligneNotion)),
    );
    if (e.id === 'a-revoir' || e.id === 'en-cours') d.open = true;
    return d;
  });
  return el(
    'section',
    { class: 'carte bloc-tableau', 'aria-labelledby': 'titre-notions' },
    el('h2', { id: 'titre-notions' }, 'Mes notions'),
    compteurs,
    el(
      'p',
      { class: 'regle-etats' },
      `Une notion est maîtrisée quand ses ${SERIES_MAITRISE} dernières séries sont réussies sans erreur ni indice. Elle est à revoir quand elle est dans « Mes erreurs » et que sa révision est due (ou pas encore faite). Touche une notion pour t’entraîner dessus.`,
    ),
    ...listes,
  );
}

/** Progression par chapitre : pour chaque thème, les paliers joués. */
function blocProgression(): HTMLElement {
  const aujourdhui = jour(new Date());
  const chapitres = progressionParChapitre(stockage.profil.historique, stockage.profil.records);
  const section = el('section', { class: 'carte bloc-tableau', 'aria-labelledby': 'titre-progression' }, el('h2', { id: 'titre-progression' }, 'Ma progression'));
  for (const ch of chapitres) {
    const liste = el('ul', { class: 'progression-themes' });
    for (const st of ch.themes) {
      const joues = st.paliers.filter((p) => p.meilleur !== null || p.series > 0);
      const resume = st.derniereActivite ? `Dernière activité : ${dateRelative(st.derniereActivite, aujourdhui)}` : 'Pas encore joué';
      const extra = st.ciblees ? ` · ${st.ciblees > 1 ? `${st.ciblees} entraînements ciblés` : '1 entraînement ciblé'}` : '';
      liste.append(
        el(
          'li',
          { class: `theme-progression${joues.length || st.derniereActivite ? '' : ' jamais'}` },
          el('a', { class: 'nom', href: `#${st.theme.id}` }, st.theme.titre),
          el('span', { class: 'activite' }, resume + extra),
          ...(joues.length
            ? [
                el(
                  'ul',
                  { class: 'paliers-joues' },
                  ...joues.map((p) =>
                    el(
                      'li',
                      {},
                      el('span', { class: `pastille ${p.niveau}` }, nomNiveau(p.niveau)),
                      el('span', { class: 'meilleur' }, p.meilleur === null ? '–' : `${ecrireScore(p.meilleur)} / 10`),
                      el('span', { class: 'detail' }, p.series ? `${series(p.series)} · ${dateRelative(p.dernierJour!, aujourdhui)}` : 'record d’avant l’historique'),
                    ),
                  ),
                ),
              ]
            : []),
        ),
      );
    }
    section.append(el('h3', {}, ch.chapitre), liste);
  }
  return section;
}

/** Les dernières séries, de la plus récente à la plus ancienne. */
function blocDernieres(): HTMLElement {
  const aujourdhui = jour(new Date());
  const lignes = dernieresSeries(stockage.profil.historique);
  const section = el('section', { class: 'carte bloc-tableau', 'aria-labelledby': 'titre-dernieres' }, el('h2', { id: 'titre-dernieres' }, 'Mes dernières séries'));
  if (!lignes.length) {
    section.append(el('p', {}, 'Aucune série pour l’instant. Choisis un thème pour commencer !'));
    return section;
  }
  section.append(
    el(
      'ul',
      { class: 'dernieres-series' },
      ...lignes.map((l) => {
        const titre = l.type === 'revision' ? 'Mes erreurs' : (l.theme?.titre ?? 'Thème retiré');
        const etiquettes: HTMLElement[] = [];
        if (l.niveau) etiquettes.push(el('span', { class: `pastille ${l.niveau}` }, nomNiveau(l.niveau)));
        if (l.type === 'revision') etiquettes.push(el('span', { class: 'type-serie' }, `Révision · ${notions(l.nbNotions ?? 0)}`));
        if (l.type === 'ciblee') etiquettes.push(el('span', { class: 'type-serie' }, `Ciblée : ${titreNotion(l.notion!)}`));
        const taux = l.total > 0 ? l.score / l.total : 0;
        return el(
          'li',
          { class: l.type },
          el('span', { class: 'nom' }, titre),
          el('span', { class: `score-serie${taux >= 0.8 ? ' bon' : taux < 0.5 ? ' faible' : ''}` }, `${ecrireScore(l.score)} / ${l.total}`),
          el('span', { class: 'etiquettes' }, ...etiquettes, el('span', { class: 'quand' }, dateRelative(l.jour, aujourdhui))),
        );
      }),
    ),
  );
  return section;
}

/** #tableau-de-bord */
function vueTableauDeBord() {
  niveauCourant(null);
  document.title = 'Mon tableau de bord – Maths 5e';
  const blocs: Node[] = [el('a', { class: 'retour', href: '#' }, '‹ Thèmes'), el('h1', {}, 'Mon tableau de bord')];
  const prochain = blocProchain();
  if (prochain) blocs.push(prochain);
  blocs.push(el('div', { class: 'grille-tableau' }, blocNotions(), blocProgression(), blocDernieres()));
  app.replaceChildren(...blocs);
  empilerFractions(app);
}

// ---------- Profils (prénoms, règles dans lib/profils.ts) ----------
// Les prénoms ne passent jamais par innerHTML : el() les insère comme texte.

/** Prénom du profil actif, dans l'en-tête, avec un lien pour en changer. */
const puceProfil = el('a', { class: 'profil-actif', href: `#${ADRESSE_PROFILS}` });
puceProfil.hidden = true;
document.querySelector('.entete')?.append(puceProfil);

function majEntete() {
  puceProfil.hidden = !profilChoisi;
  if (!profilChoisi) return;
  const nom = nomAffiche(stockage.profil);
  puceProfil.replaceChildren(el('span', { class: 'prenom' }, nom), el('span', { class: 'changer', 'aria-hidden': 'true' }, 'Changer'));
  puceProfil.setAttribute('aria-label', `Profil de ${nom}. Changer de profil`);
}

/** Le profil est choisi : on va là où l'adresse le demandait (l'accueil depuis #profils). */
function entrer() {
  profilChoisi = true;
  edition = null;
  modeGestion = false;
  const [id] = decodeURIComponent(location.hash.slice(1)).split('/');
  if (id === ADRESSE_PROFILS) location.hash = '';
  else router();
}

/** Profil en cours de modification sur l'écran des profils. */
let edition: { id: string; mode: 'renommer' | 'supprimer' } | null = null;
/** Boutons « Renommer » et « Supprimer » visibles. */
let modeGestion = false;
let compteurChamps = 0;

/** Formulaire d'un prénom : champ, bouton, message d'erreur sous le champ. */
function formPrenom(o: { label: string; bouton: string; valeur?: string; action: (prenom: string) => ResultatProfil; succes: () => void; annuler?: () => void }): HTMLFormElement {
  const id = `prenom-${++compteurChamps}`;
  const champ = el('input', {
    id,
    class: 'saisie',
    type: 'text',
    maxlength: String(PRENOM_MAX),
    autocomplete: 'off',
    autocapitalize: 'words',
    spellcheck: 'false',
    enterkeyhint: 'done',
    'aria-describedby': `${id}-erreur`,
  });
  champ.value = o.valeur ?? '';
  const erreur = el('p', { id: `${id}-erreur`, class: 'erreur-prenom', role: 'alert' });
  const boutons: HTMLElement[] = [el('button', { class: 'bouton principal', type: 'submit' }, o.bouton)];
  if (o.annuler) {
    const annuler = el('button', { class: 'bouton', type: 'button' }, 'Annuler');
    annuler.addEventListener('click', o.annuler);
    boutons.push(annuler);
  }
  const form = el('form', { class: 'form-prenom' }, el('label', { for: id }, o.label), el('div', { class: 'ligne-prenom' }, champ, ...boutons), erreur);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const r = o.action(champ.value);
    if (r.ok) return o.succes();
    erreur.textContent = r.erreur;
    champ.setAttribute('aria-invalid', 'true');
    champ.focus();
  });
  return form;
}

/** « 12 séries · hier », ou « Pas encore de série ». */
function texteResume(id: string): string {
  const p = stockage.tout.profils[id];
  const r = resumeProfil(p);
  if (r.series) return `${series(r.series)} · ${dateRelative(r.dernierJour!, jour(new Date()))}`;
  return aDesDonnees(p) ? 'Des meilleurs scores, pas encore de série' : 'Pas encore de série';
}

/** « 2 séries, la dernière hier » (dans une phrase). */
function resumePhrase(p: Parameters<typeof resumeProfil>[0]): string {
  const r = resumeProfil(p);
  return r.series ? `${series(r.series)}, la dernière ${dateRelative(r.dernierJour!, jour(new Date()))}` : 'des meilleurs scores';
}

/** Une carte de la liste des profils (choisir, renommer, supprimer). */
function carteProfil(id: string, nb: number): HTMLElement {
  const p = stockage.tout.profils[id];
  const nom = nomAffiche(p);
  const actuel = profilChoisi && id === stockage.idActif;
  const li = el('li', { class: `profil${actuel ? ' actif' : ''}` });

  if (edition?.id === id && edition.mode === 'renommer') {
    li.append(
      formPrenom({
        label: `Nouveau prénom pour « ${nom} »`,
        bouton: 'Enregistrer',
        valeur: p.nom === nom ? nom : '',
        action: (prenom) => stockage.renommerProfil(id, prenom),
        succes: () => {
          edition = null;
          vueProfils();
        },
        annuler: () => {
          edition = null;
          vueProfils();
        },
      }),
    );
    return li;
  }

  if (edition?.id === id && edition.mode === 'supprimer') {
    const r = resumeProfil(p);
    const oui = el('button', { class: 'bouton danger', type: 'button' }, 'Oui, supprimer');
    const non = el('button', { class: 'bouton', type: 'button' }, 'Annuler');
    oui.addEventListener('click', () => {
      const etaitActif = id === stockage.idActif;
      if (stockage.supprimerProfil(id).ok && etaitActif) profilChoisi = false;
      edition = null;
      majEntete();
      vueProfils();
    });
    non.addEventListener('click', () => {
      edition = null;
      vueProfils();
    });
    li.classList.add('confirmer-suppression');
    li.append(
      el('p', {}, el('strong', {}, `Supprimer le profil « ${nom} » ?`)),
      el('p', {}, `${r.series ? `Ses ${series(r.series)}, ses records` : 'Ses records'} et sa liste « Mes erreurs » seront effacés de cet appareil. C’est définitif.`),
      el('div', { class: 'ligne-prenom' }, oui, non),
    );
    li.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') non.click();
    });
    return li;
  }

  const choisir = el(
    'button',
    { class: 'choisir-profil', type: 'button' },
    el('span', { class: 'prenom' }, nom),
    el('span', { class: 'resume' }, texteResume(id)),
    ...(actuel ? [el('span', { class: 'actuel' }, 'Profil actuel')] : []),
  );
  choisir.addEventListener('click', () => {
    stockage.changerProfil(id);
    entrer();
  });
  li.append(choisir);
  if (modeGestion) {
    const renommer = el('button', { class: 'bouton petit', type: 'button' }, 'Renommer');
    renommer.addEventListener('click', () => {
      edition = { id, mode: 'renommer' };
      vueProfils();
    });
    const gestion = el('div', { class: 'gestion' }, renommer);
    if (nb > 1) {
      const supprimer = el('button', { class: 'bouton petit danger-contour', type: 'button' }, 'Supprimer');
      supprimer.addEventListener('click', () => {
        edition = { id, mode: 'supprimer' };
        vueProfils();
      });
      gestion.append(supprimer);
    }
    li.append(gestion);
  }
  return li;
}

/** Première visite (ou données d'avant les profils) : donner un prénom au profil existant. */
function vuePremierProfil() {
  const p = stockage.profil;
  const sansPrenom = el('button', { class: 'bouton petit lien-discret', type: 'button' }, 'Continuer sans prénom');
  sansPrenom.addEventListener('click', entrer);
  let blocs: Node[];
  if (aDesDonnees(p)) {
    blocs = [
      el('h1', {}, 'Qui s’entraîne ?'),
      el(
        'section',
        { class: 'carte premier-profil' },
        el('p', {}, `Des résultats sont déjà enregistrés sur cet appareil (${resumePhrase(p)}). À qui sont-ils ? Donne-leur un prénom : ils seront gardés tels quels.`),
        formPrenom({ label: 'Prénom de la personne qui a joué ces séries', bouton: 'Enregistrer', action: (prenom) => stockage.renommerProfil(stockage.idActif, prenom), succes: () => vueProfils() }),
        el('p', { class: 'note' }, 'Ensuite, chacun pourra ajouter son prénom : frères et sœurs gardent leurs résultats à part, sans mot de passe.'),
        sansPrenom,
      ),
    ];
  } else {
    blocs = [
      el('h1', {}, 'Bienvenue !'),
      el(
        'section',
        { class: 'carte premier-profil' },
        el('p', {}, 'Écris ton prénom : tes records, tes séries et ta liste « Mes erreurs » seront enregistrés à ton nom, sur cet appareil. Pas besoin de mot de passe.'),
        formPrenom({ label: 'Ton prénom', bouton: 'C’est parti', action: (prenom) => stockage.renommerProfil(stockage.idActif, prenom), succes: entrer }),
        el('p', { class: 'note' }, 'Frères et sœurs sur la même tablette ? Chacun pourra ajouter son prénom avec le bouton « Changer », en haut de la page.'),
        sansPrenom,
      ),
    ];
  }
  app.replaceChildren(...(profilChoisi ? [el('a', { class: 'retour', href: '#' }, '‹ Thèmes')] : []), ...blocs);
  app.querySelector<HTMLInputElement>('.saisie')?.focus();
}

/** #profils, et à l'ouverture : « Qui s'entraîne ? ». */
function vueProfils() {
  niveauCourant(null);
  document.title = 'Qui s’entraîne ? – Maths 5e';
  majEntete();
  if (premiereCreation(stockage.tout)) return vuePremierProfil();
  const profils = listeProfils(stockage.tout);
  const blocs: Node[] = [];
  if (profilChoisi) blocs.push(el('a', { class: 'retour', href: '#' }, '‹ Thèmes'));
  blocs.push(
    el('h1', {}, 'Qui s’entraîne ?'),
    el('p', { class: 'intro' }, 'Touche ton prénom. Chacun garde ses records, ses séries et sa liste « Mes erreurs ».'),
    el('ul', { class: 'liste-profils' }, ...profils.map(({ id }) => carteProfil(id, profils.length))),
  );
  if (profils.length < PROFILS_MAX) {
    blocs.push(
      el(
        'section',
        { class: 'carte ajout-profil' },
        formPrenom({ label: 'Nouveau prénom', bouton: 'Ajouter', action: (prenom) => stockage.creerProfil(prenom), succes: entrer }),
      ),
    );
  } else blocs.push(el('p', { class: 'note' }, `${PROFILS_MAX} profils au plus sur un appareil : supprime un profil pour en ajouter un autre.`));
  const gerer = el('button', { class: 'bouton petit', type: 'button', 'aria-pressed': String(modeGestion) }, modeGestion ? 'Terminer' : 'Renommer ou supprimer un profil');
  gerer.addEventListener('click', () => {
    modeGestion = !modeGestion;
    edition = null;
    vueProfils();
  });
  blocs.push(el('div', { class: 'gerer-profils' }, gerer));
  app.replaceChildren(...blocs);
  const cible = edition ? app.querySelector<HTMLElement>('.profil .saisie, .confirmer-suppression .bouton:last-child') : null;
  cible?.focus();
}

// ---------- Vue 2 : niveaux ----------

function vueNiveaux(t: Theme) {
  niveauCourant(null);
  const liste = el('div', { class: 'niveaux' });
  for (const n of NIVEAUX) {
    const r = lireRecord(t.id, n.id);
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
        el('span', { class: 'record' }, r === null ? 'Pas encore joué' : `Meilleur score : ${ecrireScore(r)} / 10`),
      ),
    );
  }
  const methode = el('button', { class: 'bouton methode', type: 'button' }, 'Revoir la méthode');
  methode.addEventListener('click', () => ouvrirFiches(t.notions));
  app.replaceChildren(el('a', { class: 'retour', href: '#' }, '‹ Thèmes'), el('h1', {}, t.titre), el('div', { class: 'avant-niveaux' }, el('p', { class: 'intro' }, 'Choisis ton niveau.'), methode), liste);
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
  /** Révision : la couleur et le badge suivent le palier de chaque question. */
  palierParQuestion?: boolean;
  /** Écran de fin : `zone` reçoit le score et le bilan. */
  terminer(points: ScoreSerie, zone: HTMLElement): void;
}

/**
 * Série de questions d'un thème. `cible` : notion d'une courte série ciblée
 * (5 questions), qui ne compte pas pour les records.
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
    terminer: (points, zone) => finSerie(t, niveau, cible, points, serie.length, zone),
  });
}

/** Série de révision « Mes erreurs » : notions dues aujourd'hui, paliers mêlés. */
function vueRevision(items: ItemSerie[]) {
  niveauCourant(items[0].niveau);
  document.title = 'Mes erreurs – Maths 5e';
  jouerSerie({
    items,
    retour: { href: '#', texte: '‹ Thèmes' },
    titre: 'Mes erreurs',
    sousTitre: el('p', { class: 'cible' }, el('strong', {}, 'Révision : '), `${notions(new Set(items.map((i) => i.q.notion)).size)}, avec d’autres nombres`),
    palierParQuestion: true,
    terminer: (points, zone) => finRevision(items, points, zone),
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
  const badge = el('span', { class: 'badge' }, nomNiveau(items[0].niveau));
  app.replaceChildren(
    el('div', { class: 'haut' }, el('a', { class: 'retour', href: cfg.retour.href }, cfg.retour.texte), badge),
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
    const avecAides = niveau !== 'defi';
    if (cfg.palierParQuestion) {
      niveauCourant(niveau);
      badge.textContent = nomNiveau(niveau);
    }
    majProgression();
    const retour = el('div', { class: 'retour-reponse', role: 'status' });
    const blocs: Node[] = [];
    if (q.exemple) blocs.push(blocExemple(q.exemple), el('p', { class: 'a-toi' }, 'À toi !'));
    const origine = q.origine ? trouverTheme(q.origine) : cfg.palierParQuestion ? t : undefined;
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
      desactiver();
      majIndice();
      // Erreur typique reconnue : son message passe en tête de la correction.
      const piege: Piege | undefined = juste ? undefined : reconnaitrePiege(q, saisie);
      const gagnes = points.repondre(q, juste, demandes, t.id, piege, niveau);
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
    if (trouverTheme(idTheme)?.chapitre === 'Fractions') touches.push(['/', '/']);
    else touches.push(['²', '²']);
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
    cfg.terminer(points, zone);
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
function blocsScore(points: ScoreSerie, taille: number): Node[] {
  const { score, aides } = points;
  return [
    el('p', { class: 'score' }, `${ecrireScore(score)} / ${taille}`),
    el('p', { class: 'message' }, messageScore(score / taille)),
    ...(aides.length ? [el('p', { class: 'detail-score' }, aides.length > 1 ? `Dont ${aides.length} réponses justes après un indice (un demi-point chacune).` : 'Dont une réponse juste après un indice (un demi-point).')] : []),
  ];
}

/** Notions ajoutées (ou remises) dans « Mes erreurs » par la série qui vient d'être enregistrée. */
function noteMesErreurs(changements: readonly Changement[]): HTMLElement | null {
  const ajoutees = changements.filter((c) => c.issue === 'nouvelle' || c.issue === 'ratee').length;
  if (!ajoutees) return null;
  return el(
    'p',
    { class: 'note-revision' },
    ajoutees > 1 ? `Ces ${ajoutees} notions vont dans ` : 'Cette notion va dans ',
    el('a', { href: `#${ADRESSE_REVISION}` }, '« Mes erreurs »'),
    ajoutees > 1 ? ' : tu les reverras demain, avec d’autres nombres.' : ' : tu la reverras demain, avec d’autres nombres.',
  );
}

/** Fin d'une série de thème (complète ou ciblée). */
function finSerie(t: Theme, niveau: Niveau, cible: string | undefined, points: ScoreSerie, taille: number, zone: HTMLElement) {
  const { score, erreurs, aides, pieges, detail } = points;
  const posees = [...new Set(points.resultats.map((r) => r.notion))];
  const record = stockage.enregistrerSerie({ theme: t.id, niveau, score, total: taille, erreurs, aides, pieges, notions: posees, ...(cible ? { cible } : {}) }, points.resultats);
  const meilleur = lireRecord(t.id, niveau);
  const rejouer = el('button', { class: 'bouton principal', type: 'button' }, cible ? 'Encore 5 questions' : 'Rejouer');
  rejouer.addEventListener('click', () => vueSerie(t, niveau, cible));
  const [lScore, lMessage, ...lAides] = blocsScore(points, taille);
  const blocs: Node[] = [lScore, lMessage, el('p', { class: 'meilleur' }, cible ? '' : record && score > 0 ? 'Nouveau record !' : meilleur !== null ? `Meilleur score : ${ecrireScore(meilleur)} / ${taille}` : ''), ...lAides];
  // Suggestion de palier (séries complètes seulement). Le bilan ci-dessous
  // remplace l'ancien bouton « Revoir la méthode ».
  const conseil = cible ? null : suggestion(stockage.profil.historique, t.id, niveau);
  const aRevoir = bilanSerie(detail);
  let premierLien: HTMLElement | null = null;
  if (conseil && !(conseil.type === 'monter' && !erreurs.length)) {
    const liens: HTMLElement[] = conseil.paliers.map((p) => el('a', { class: `bouton palier ${p}`, href: `#${t.id}/${p}` }, `Palier ${nomNiveau(p)}`));
    premierLien = liens[0] ?? null;
    blocs.push(el('div', { class: `conseil ${conseil.type}`, role: 'status' }, el('p', {}, conseil.message), ...(liens.length ? [el('div', { class: 'liens-conseil' }, ...liens)] : [])));
  }
  if (aRevoir.length) {
    const bilan = blocBilan(aRevoir, () => niveau);
    const note = noteMesErreurs(stockage.derniersChangements);
    if (note) bilan.append(note);
    blocs.push(bilan);
  } else if (!erreurs.length) {
    const plusLoin = blocPlusLoin(t, niveau, cible);
    premierLien ??= plusLoin.querySelector('a');
    blocs.push(plusLoin);
  }
  const prochain = blocProchain();
  if (prochain) blocs.push(prochain);
  const actions: HTMLElement[] = [rejouer];
  // (tout juste : « Série complète » est déjà proposée dans « Pour aller plus loin »)
  if (cible && erreurs.length) actions.push(el('a', { class: 'bouton', href: `#${t.id}/${niveau}` }, 'Série complète'));
  actions.push(el('a', { class: 'bouton', href: `#${t.id}` }, 'Changer de niveau'), el('a', { class: 'bouton', href: '#' }, 'Autre thème'));
  blocs.push(el('div', { class: 'actions' }, ...actions));
  zone.replaceChildren(...blocs);
  (premierLien ?? rejouer).focus({ preventScroll: true });
}

/** Fin d'une série de révision : notions sorties de la liste, notions qui restent, bilan de cours. */
function finRevision(items: readonly ItemSerie[], points: ScoreSerie, zone: HTMLElement) {
  const { score, erreurs, aides, pieges, detail, resultats } = points;
  const niveaux = resultats.filter((r) => !r.juste).map((r) => r.niveau);
  const travaillees = [...new Set(items.map((i) => i.q.notion).filter((n): n is string => !!n))];
  stockage.enregistrerSerie({ theme: ADRESSE_REVISION, niveau: 'revision', score, total: items.length, erreurs, aides, pieges, niveaux, notions: travaillees, revision: true }, resultats);
  const changements = stockage.derniersChangements;
  const blocs: Node[] = blocsScore(points, items.length);

  // Ce que la série a changé dans la liste.
  const sorties = changements.filter((c) => c.issue === 'sortie');
  const restent = changements.filter((c) => c.apres);
  const raison: Record<Changement['issue'], string> = {
    nouvelle: 'ratée aujourd’hui',
    ratee: 'ratée aujourd’hui',
    aidee: 'réussie avec un indice',
    avancee: 'réussie',
    sortie: '',
  };
  const suivi = el('section', { class: 'suivi-revision', 'aria-labelledby': 'titre-suivi' }, el('h2', { id: 'titre-suivi' }, 'Ta liste « Mes erreurs »'));
  if (sorties.length) {
    suivi.append(
      el('h3', {}, sorties.length > 1 ? `${sorties.length} notions sorties de ta liste` : 'Une notion sortie de ta liste'),
      el('ul', { class: 'liste-revisions sorties' }, ...sorties.map((c) => el('li', {}, el('span', { class: 'notion' }, titreNotion(c.notion)), el('span', { class: 'quand' }, 'réussie trois fois, à quelques jours d’écart')))),
    );
  }
  if (restent.length) {
    suivi.append(
      el('h3', {}, 'Encore à revoir'),
      el('ul', { class: 'liste-revisions' }, ...restent.map((c) => el('li', {}, el('span', { class: 'notion' }, titreNotion(c.notion)), el('span', { class: 'quand' }, `${raison[c.issue]} · à revoir ${quand(c.apres!.echeance)}`)))),
    );
  }
  const encore = dueAujourdhui();
  if (encore.length) suivi.append(el('p', {}, `Il reste ${notions(encore.length)} à revoir aujourd’hui.`));
  else if (!listeMesErreurs().length) suivi.append(el('p', {}, 'Ta liste est vide : bravo !'));
  blocs.push(suivi);

  // Bilan de cours des notions ratées, au palier où chacune a été révisée.
  const palierDe = (notion: string) => items.find((i) => i.q.notion === notion)?.niveau ?? 'vert';
  const aRevoir = bilanSerie(detail);
  if (aRevoir.length) blocs.push(blocBilan(aRevoir, palierDe));
  // Plus rien à revoir aujourd'hui : la suite (sinon « Continuer la révision » suffit).
  const encorePrevu = encore.length ? null : blocProchain();
  if (encorePrevu) blocs.push(encorePrevu);

  const actions: HTMLElement[] = [];
  if (encore.length) actions.push(lienSerie(`#${ADRESSE_REVISION}`, 'bouton principal', 'Continuer la révision'));
  actions.push(el('a', { class: `bouton${encore.length ? '' : ' principal'}`, href: '#' }, 'Choisir un thème'));
  blocs.push(el('div', { class: 'actions' }, ...actions));
  zone.replaceChildren(...blocs);
  actions[0].focus({ preventScroll: true });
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

// ---------- Routage ----------

function router() {
  const [idTheme, niveau, notion] = decodeURIComponent(location.hash.slice(1)).split('/');
  const t = idTheme ? trouverTheme(idTheme) : undefined;
  window.scrollTo(0, 0);
  if (dialogue.open) dialogue.close();
  majEntete();
  // À l'ouverture (plusieurs profils, ou profil sans prénom) : d'abord « Qui s'entraîne ? ».
  if (idTheme === ADRESSE_PROFILS || !profilChoisi) return vueProfils();
  if (idTheme === ADRESSE_REVISION) return vueMesErreurs();
  if (idTheme === ADRESSE_TABLEAU) return vueTableauDeBord();
  if (!t) return vueAccueil();
  // Notion inconnue de ce thème : on joue la série complète.
  if (estNiveau(niveau)) return vueSerie(t, niveau, notion && t.notions.includes(notion) ? notion : undefined);
  return vueNiveaux(t);
}

window.addEventListener('hashchange', router);
router();
