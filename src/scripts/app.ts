/**
 * Interface : une seule page, trois vues pilotées par l'ancre de l'URL.
 *   #                → choix du thème
 *   #theme           → choix du niveau
 *   #theme/niveau    → série de 10 questions
 * Niveaux : decouverte, vert, orange, rouge, defi (voir lib/types.ts).
 */
import { THEMES, theme as trouverTheme } from '../lib/themes';
import { CHAPITRES, NIVEAUX, estNiveau, type Niveau, type Question, type Theme } from '../lib/types';
import { apercu, creerSerie, exemplePalier, TAILLE_SERIE } from '../lib/serie';
import { Stockage } from '../lib/stockage';
import { suggestion } from '../lib/progression';

const app = document.getElementById('app')!;

// ---------- Données de l'élève (localStorage, voir lib/stockage.ts) ----------

const stockage = new Stockage();
const lireRecord = (t: string, n: Niveau) => stockage.record(t, n);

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

// ---------- Vue 1 : thèmes ----------

function vueAccueil() {
  niveauCourant(null);
  const blocs: Node[] = [el('h1', {}, 'Choisis un thème')];
  let numero = 0;
  for (const chapitre of CHAPITRES) {
    const grille = el('div', { class: 'grille' });
    for (const t of THEMES.filter((x) => x.chapitre === chapitre)) {
      numero++;
      const records = el('span', { class: 'records' });
      for (const n of NIVEAUX) {
        const r = lireRecord(t.id, n.id);
        records.append(el('span', { class: `pastille ${n.id}`, title: `${n.nom} : ${r === null ? 'pas encore joué' : `meilleur score ${r}/10`}` }, r === null ? '–' : String(r)));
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
        el('span', { class: 'record' }, r === null ? 'Pas encore joué' : `Meilleur score : ${r} / 10`),
      ),
    );
  }
  app.replaceChildren(el('a', { class: 'retour', href: '#' }, '‹ Thèmes'), el('h1', {}, t.titre), el('p', { class: 'intro' }, 'Choisis ton niveau.'), liste);
  empilerFractions(liste);
  document.title = `${t.titre} – Maths 5e`;
  (liste.firstElementChild as HTMLElement).focus();
}

// ---------- Vue 3 : exercices ----------

/** Palier Découverte : exemple résolu affiché au-dessus de la question. */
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

function vueSerie(t: Theme, niveau: Niveau) {
  niveauCourant(niveau);
  document.title = `${t.titre} (${nomNiveau(niveau)}) – Maths 5e`;
  const serie = creerSerie(t.generateur, niveau);
  let index = 0;
  let score = 0;
  const erreurs: string[] = [];

  const barre = el('div', { class: 'barre' }, el('div', { class: 'remplissage' }));
  const compteur = el('span', { class: 'compteur' });
  const zone = el('section', { class: 'question carte' });
  app.replaceChildren(
    el('div', { class: 'haut' }, el('a', { class: 'retour', href: `#${t.id}` }, '‹ Niveaux'), el('span', { class: 'badge' }, nomNiveau(niveau))),
    el('h1', { class: 'petit' }, t.titre),
    el('div', { class: 'progression' }, barre, compteur),
    zone,
  );

  function majProgression() {
    (barre.firstElementChild as HTMLElement).style.width = `${(index / TAILLE_SERIE) * 100}%`;
    compteur.textContent = `Question ${Math.min(index + 1, TAILLE_SERIE)} / ${TAILLE_SERIE} · Score ${score}`;
    barre.setAttribute('role', 'progressbar');
    barre.setAttribute('aria-valuenow', String(index));
    barre.setAttribute('aria-valuemax', String(TAILLE_SERIE));
  }

  function afficher(q: Question) {
    majProgression();
    const retour = el('div', { class: 'retour-reponse', role: 'status' });
    const blocs: Node[] = [];
    if (q.exemple) blocs.push(blocExemple(q.exemple), el('p', { class: 'a-toi' }, 'À toi !'));
    const origine = q.origine ? trouverTheme(q.origine) : undefined;
    if (origine) blocs.push(el('p', { class: 'origine' }, `Question de : ${origine.titre}`));
    blocs.push(el('p', { class: 'enonce', html: q.enonce }));
    if (q.expression) blocs.push(el('p', { class: 'expression' }, q.expression));
    if (q.figure) blocs.push(el('div', { class: 'figure', html: q.figure }));

    let termine = false;
    const suivant = el('button', { class: 'bouton principal suivant', type: 'button', hidden: '' }, index === TAILLE_SERIE - 1 ? 'Voir mon score' : 'Question suivante');
    suivant.addEventListener('click', () => {
      index++;
      if (index < serie.length) afficher(serie[index]);
      else fin();
    });

    function conclure(juste: boolean, desactiver: () => void) {
      termine = true;
      desactiver();
      if (juste) {
        score++;
        retour.className = 'retour-reponse juste';
        retour.replaceChildren(el('strong', {}, 'Bravo, c’est juste !'));
      } else {
        erreurs.push(q.notion ?? q.origine ?? t.id);
        retour.className = 'retour-reponse faux';
        const etapes = el('ol', { class: 'etapes' }, ...q.correction.map((c) => el('li', {}, c)));
        retour.replaceChildren(el('strong', {}, 'Pas tout à fait.'), el('p', {}, 'La bonne réponse : ', el('span', { class: 'attendu' }, q.reponseAttendue)), el('p', { class: 'titre-etapes' }, 'Correction'), etapes);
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
          conclure(juste, () => boutons.forEach((x) => (x.disabled = true)));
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
      conclure(v.statut === 'juste', () => {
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
    index = TAILLE_SERIE;
    majProgression();
    compteur.textContent = 'Série terminée';
    const record = stockage.enregistrerSerie({ theme: t.id, niveau, score, total: TAILLE_SERIE, erreurs });
    const meilleur = lireRecord(t.id, niveau);
    const message = score === 10 ? 'Parfait !' : score >= 8 ? 'Très bien !' : score >= 5 ? 'Bien, continue comme ça.' : 'Courage, rejoue pour progresser.';
    const rejouer = el('button', { class: 'bouton principal', type: 'button' }, 'Rejouer');
    rejouer.addEventListener('click', () => vueSerie(t, niveau));
    const blocs: Node[] = [
      el('p', { class: 'score' }, `${score} / ${TAILLE_SERIE}`),
      el('p', { class: 'message' }, message),
      el('p', { class: 'meilleur' }, record && score > 0 ? 'Nouveau record !' : meilleur !== null ? `Meilleur score : ${meilleur} / ${TAILLE_SERIE}` : ''),
    ];
    const conseil = suggestion(stockage.profil.historique, t.id, niveau);
    let premierLien: HTMLElement | null = null;
    if (conseil) {
      const liens = conseil.paliers.map((p) => el('a', { class: `bouton palier ${p}`, href: `#${t.id}/${p}` }, `Palier ${nomNiveau(p)}`));
      premierLien = liens[0] ?? null;
      blocs.push(el('div', { class: `conseil ${conseil.type}`, role: 'status' }, el('p', {}, conseil.message), ...(liens.length ? [el('div', { class: 'liens-conseil' }, ...liens)] : [])));
    }
    blocs.push(el('div', { class: 'actions' }, rejouer, el('a', { class: 'bouton', href: `#${t.id}` }, 'Changer de niveau'), el('a', { class: 'bouton', href: '#' }, 'Autre thème')));
    zone.replaceChildren(...blocs);
    (premierLien ?? rejouer).focus();
  }

  afficher(serie[0]);
}

// ---------- Routage ----------

function router() {
  const [idTheme, niveau] = decodeURIComponent(location.hash.slice(1)).split('/');
  const t = idTheme ? trouverTheme(idTheme) : undefined;
  window.scrollTo(0, 0);
  if (!t) return vueAccueil();
  if (estNiveau(niveau)) return vueSerie(t, niveau);
  return vueNiveaux(t);
}

window.addEventListener('hashchange', router);
router();
