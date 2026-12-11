/**
 * Une épreuve de la Course aux nombres : la ligne de départ, les questions, l'arrivée.
 * Deux façons de courir : s'entraîner (sans chronomètre, corrigé à chaque question) ou
 * prendre le départ (tout le temps de l'épreuve, corrigé à la fin). Dans la course, le
 * lièvre avance avec le chronomètre. Une erreur se voit tout de suite, dans les deux cas :
 * le coureur tremble et grimace, et le compagnon le dit. Les sujets et la correction sont dans lib/course/.
 */
import { epreuve as trouver, epreuveSurprise } from '../lib/course';
import { SURPRISE, record, themeCourse } from '../lib/course/adresses';
import { bonneReponse, juger, type Epreuve, type QuestionCourse } from '../lib/course/base';
import { Deroule, allure } from '../lib/course/deroule';
import { formatCourt, formatLong } from '../lib/chrono';
import { evenementFin } from '../lib/compagnon';
import { charme, hanamaru } from '../lib/decors';
import { chemin, lieuCours, lieuTheme } from '../lib/navigation';
import { themeDeNotion } from '../lib/suivi';
import { MOTS, UNIVERS, trois } from '../lib/univers';
import { LOCAL } from '../lib/local';
import { proposer, reagir } from './avatar';
import { miniClavier } from './clavier';
import { el, empilerFractions } from './dom';
import { demarrerEcran } from './ecran';
import { Journal, adresse, chargerSuivi, eleveConnecte } from './suivi';

const zone = document.querySelector<HTMLElement>('#course')!;
const id = zone.dataset.epreuve!;
let minuterie = 0;
const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? 's' : ''}`;
const bouton = (texte: string, classe: string, faire: () => void) => {
  const b = el('button', { class: `bouton ${classe}`.trim(), type: 'button' }, texte);
  b.addEventListener('click', faire);
  return b;
};
const lEpreuve = (): Epreuve => (id === SURPRISE ? epreuveSurprise() : trouver(id)!);
/** Le meilleur score avant aujourd'hui. */
let ancienRecord: number | null = null;

// ---------- La piste ----------

/** La piste : l'élève avance d'un pas par bonne réponse, et reste sur place s'il se trompe ; le lièvre, s'il court, avec le temps. */
function piste(taille: number, course: boolean) {
  const eleve = el('span', { class: 'coureur eleve', html: UNIVERS.map((u) => `<img class="u-${u.id}" src="${adresse(`univers/${u.portrait}`)}" alt="" loading="lazy"><img class="u-${u.id} grimace" src="${adresse(`univers/${u.grimace}`)}" alt="" loading="lazy">`).join('') });
  let grimace = 0;
  const lievre = el('span', { class: 'coureur lievre', html: charme('lievre') });
  const element = el(
    'div',
    { class: 'piste', role: 'progressbar', 'aria-label': 'Bonnes réponses', 'aria-valuemin': '0', 'aria-valuemax': String(taille), 'aria-valuenow': '0' },
    ...(course ? [el('div', { class: 'couloir' }, lievre)] : []),
    el('div', { class: 'couloir' }, eleve),
    el('span', { class: 'ligne-arrivee' }),
  );
  return {
    element,
    avancer(justes: number) {
      eleve.style.setProperty('--x', String(justes / taille));
      element.setAttribute('aria-valuenow', String(justes));
    },
    /** Il s'est trompé : il tremble et fait la grimace, un court moment. `false` : il se reprend. */
    grimacer(oui = true) {
      clearTimeout(grimace);
      eleve.classList.remove('aie');
      if (!oui) return;
      void eleve.offsetWidth; // Deux erreurs de suite : il tremble deux fois.
      eleve.classList.add('aie');
      grimace = window.setTimeout(() => eleve.classList.remove('aie'), 1800);
    },
    courir: (x: number) => lievre.style.setProperty('--x', String(x)),
  };
}

// ---------- La ligne de départ ----------

function depart() {
  clearInterval(minuterie);
  proposer(() => []);
  const e = lEpreuve();
  const choix = (nom: string, dessin: string, desc: string, teinte: string, libre: boolean) => {
    const b = el('button', { class: `niveau ${teinte}`, type: 'button' }, el('span', { class: 'nom' }, el('span', { class: 'nom-palier', html: `${dessin}<span>${nom}</span>` })), el('span', { class: 'desc', html: desc }));
    b.addEventListener('click', () => courir(e, libre));
    return b;
  };
  const score = el('p', { class: 'record' });
  void eleveConnecte().then((x) => {
    if (x) score.textContent = ancienRecord === null ? '' : `Ton record : ${ancienRecord} / 30.`;
    else score.append(el('a', { href: adresse('compte') }, LOCAL ? 'Connecte-toi' : 'Crée ton espace'), ' pour garder tes records.');
  });
  const p = piste(e.questions.length, true);
  p.avancer(0);
  zone.replaceChildren(
    el('p', { class: 'intro' }, `${e.questions.length} questions, sans calculatrice. Tu ne sais pas ? Passe à la suivante, tu pourras y revenir.`),
    p.element,
    el(
      'div',
      { class: 'departs' },
      choix('Prendre le départ', charme('lievre'), `${e.minutes} minutes, comme le jour de la course. Chaque bonne réponse te fait avancer : arrive au bout avant ${trois(MOTS.lievre)} ! Si tu te trompes, ${trois(MOTS.compagnon)} te le dit. La correction est à la fin.`, 'vert', false),
      choix('M’entraîner', charme('rouleau'), 'Sans chronomètre. La correction vient après chaque question.', 'decouverte', true),
    ),
    score,
  );
}

// ---------- La course ----------

interface Copie { saisie: string; juste: boolean; duree: number }

function courir(e: Epreuve, libre: boolean) {
  const taille = e.questions.length;
  const deroule = new Deroule(taille);
  const copies: (Copie | null)[] = e.questions.map(() => null);
  const journal = new Journal({ theme: themeCourse(id, libre), niveau: null, mode: 'course', taille });
  const duree = e.minutes * 60_000;
  const debut = performance.now();
  let debutQuestion = debut;
  let finie = false;
  /** Ce qui est écrit dans le champ, si c'est lisible : au coup de sifflet, ça compte. */
  let brouillon: () => string = () => '';

  const p = piste(taille, !libre);
  const numero = el('span', { class: 'badge' });
  const chrono = el('span', { class: 'chrono', role: 'timer' });
  const annonce = el('p', { class: 'lecteur', role: 'status' });
  const carte = el('div', { class: 'carte question', tabindex: '-1' });
  zone.replaceChildren(el('div', { class: 'haut' }, numero, el('div', { class: 'haut-droite' }, ...(libre ? [] : [chrono]))), p.element, annonce, carte);
  p.avancer(0);
  window.scrollTo(0, 0);

  const justes = () => copies.filter((c) => c?.juste).length;
  const ecoule = () => performance.now() - debut;
  const noter = (k: number, saisie: string, juste: boolean) => (copies[k] = { saisie, juste, duree: performance.now() - debutQuestion });

  if (!libre) {
    let derniere = false;
    const battre = () => {
      const reste = duree - ecoule();
      chrono.textContent = formatCourt(Math.ceil(reste / 1000) * 1000);
      p.courir(allure(ecoule(), duree));
      if (reste <= 60_000 && !derniere) {
        derniere = true;
        chrono.classList.add('presse');
        annonce.textContent = 'Plus qu’une minute.';
        reagir('chrono', true, 'Plus qu’une minute !');
      }
      if (reste > 0) return;
      const k = deroule.courante, saisie = brouillon().trim();
      if (k !== null && saisie) {
        const { statut } = juger(e.questions[k], saisie);
        if (statut === 'juste' || statut === 'faux') noter(k, saisie, statut === 'juste');
      }
      arriver(true);
    };
    battre();
    minuterie = window.setInterval(battre, 250);
    reagir('chrono', true, 'C’est parti !');
  }

  function arriver(tempsFini = false) {
    if (finie) return;
    finie = true;
    clearInterval(minuterie);
    if (!libre) copies.forEach((c, k) => c && journal.reponse({ notion: e.questions[k].notion ?? 'course', niveau: 'orange', points: c.juste ? 1 : 0, indices: 0, piege: null, duree: c.duree }));
    arrivee(e, libre, copies, journal, Math.min(ecoule(), duree), tempsFini);
  }

  /** `rate` : la réponse d'avant était fausse, le compagnon est en train de le dire. */
  function poser(rate = false) {
    const k = deroule.courante;
    if (k === null) return arriver();
    const x = e.questions[k];
    debutQuestion = performance.now();
    brouillon = () => '';
    numero.textContent = `Question ${k + 1} sur ${taille}`;
    const retour = el('div', { class: 'retour-reponse', role: 'status' });
    const aides = el('div', { class: 'aides' });
    let termine = false;

    const suite = (rate = false) => {
      p.avancer(justes());
      poser(rate);
    };
    /** L'entraînement : la correction, puis la question suivante. */
    const corriger = (saisie: string, juste: boolean) => {
      termine = true;
      deroule.repondre(saisie);
      noter(k, saisie, juste);
      journal.reponse({ notion: x.notion ?? 'course', niveau: 'orange', points: juste ? 1 : 0, indices: 0, piege: null, duree: performance.now() - debutQuestion });
      retour.className = `retour-reponse ${juste ? 'juste' : 'faux'}`;
      if (juste) retour.replaceChildren(el('span', { class: 'fleur', html: hanamaru() }), el('strong', {}, 'Bravo, c’est juste !'), el('p', {}, x.explication));
      else retour.replaceChildren(el('strong', {}, saisie ? 'Pas tout à fait.' : 'On regarde ensemble.'), el('p', {}, 'La bonne réponse : ', el('span', { class: 'attendu' }, bonneReponse(x))), el('p', {}, x.explication));
      empilerFractions(retour);
      carte.querySelectorAll<HTMLElement>('.formulaire button, .clavier, .aides').forEach((b) => (b.hidden = true));
      carte.querySelectorAll('input').forEach((c) => { c.readOnly = true; c.classList.add(juste ? 'juste' : 'faux'); });
      carte.querySelectorAll<HTMLButtonElement>('.choix').forEach((b) => {
        b.disabled = true;
        if (b.dataset.valeur === x.reponses[0]) b.classList.add('ok');
        else if (b.dataset.valeur === saisie) b.classList.add('ko');
      });
      reagir(juste ? 'juste' : 'faux');
      p.grimacer(!juste && saisie !== '');
      p.avancer(justes());
      const suivant = bouton(deroule.courante === null ? 'Voir mon score' : 'Question suivante', 'principal suivant', () => suite());
      carte.append(suivant);
      suivant.focus();
    };
    const donner = (saisie: string) => {
      if (termine || finie) return;
      const v = juger(x, saisie);
      if (v.statut === 'invalide' || (libre && v.statut === 'presque')) {
        retour.className = `retour-reponse ${v.statut}`;
        retour.replaceChildren(el('strong', {}, v.message ?? 'Réessaie.'));
        carte.querySelector('input')?.focus();
        return;
      }
      if (libre) return corriger(saisie, v.statut === 'juste');
      termine = true;
      deroule.repondre(saisie);
      const rate = v.statut !== 'juste';
      noter(k, saisie, !rate);
      p.grimacer(rate);
      annonce.textContent = rate ? `Question ${k + 1} : c’est faux.` : '';
      if (rate) reagir('fauxEnCourse');
      suite(rate);
    };

    const saisie = reponse(x, donner);
    brouillon = saisie.lire;
    if (libre) aides.append(bouton('Je ne sais pas', 'petit', () => corriger('', false)));
    else if (deroule.passable) aides.append(bouton('Passer', 'petit', () => { deroule.passer(); poser(); }));
    // Finir demande deux clics : on ne perd pas sa course par mégarde.
    const finir = bouton(libre ? 'Arrêter là' : 'J’ai fini', 'petit', () => (finir.dataset.sur ? arriver() : ((finir.dataset.sur = '1'), (finir.textContent = 'Vraiment finir ?'))));
    aides.append(finir);

    carte.replaceChildren(...enonce(x), ...saisie.elements, retour, aides);
    empilerFractions(carte);
    (saisie.champ ?? carte).focus({ preventScroll: true });
    if (!rate) reagir('question', libre);
  }
  poser();
}

/** L'énoncé : la question, le calcul, la figure. */
function enonce(x: QuestionCourse): HTMLElement[] {
  return [el('p', { class: 'enonce' }, x.enonce), ...(x.expression ? [el('p', { class: 'expression' }, x.expression)] : []), ...(x.figure ? [el('div', { class: 'figure', html: x.figure })] : [])];
}

/** De quoi répondre : des boutons, deux champs (heures et minutes), ou un champ et ses touches. */
function reponse(x: QuestionCourse, donner: (saisie: string) => void): { elements: HTMLElement[]; champ?: HTMLInputElement; lire: () => string } {
  if (x.choix) {
    const disposition = x.choix.every((c) => c.length <= 6) && x.choix.length === 3 ? 'court' : '';
    const liste = x.choix.map((c) => {
      const b = bouton(c, 'choix', () => donner(c));
      b.dataset.valeur = c;
      return b;
    });
    return { elements: [el('div', { class: `choix-liste ${disposition}`.trim() }, ...liste)], lire: () => '' };
  }
  const champ = (nom: string, mode: string) => el('input', { class: 'saisie', type: 'text', inputmode: mode, autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'done', 'aria-label': nom });
  const valider = el('button', { class: 'bouton principal', type: 'submit' }, 'Valider');
  const formulaire = (lire: () => string, vide: () => boolean, premier: HTMLInputElement, ...enfants: HTMLElement[]) => {
    const f = el('form', { class: 'formulaire' }, ...enfants, valider);
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      if (vide()) premier.focus();
      else donner(lire());
    });
    return f;
  };
  if (x.duree) {
    const h = champ('Heures', 'numeric'), min = champ('Minutes', 'numeric');
    h.maxLength = min.maxLength = 2;
    const vide = () => !h.value.trim() && !min.value.trim();
    const lire = () => (vide() ? '' : `${h.value.trim()} h ${min.value.trim()}`);
    const f = formulaire(lire, vide, h, h, el('span', { class: 'unite' }, 'h'), min, el('span', { class: 'unite' }, 'min'));
    f.classList.add('duree');
    return { elements: [f], champ: h, lire };
  }
  const c = champ('Ta réponse', x.litteral ? 'text' : 'decimal');
  c.placeholder = 'Ta réponse';
  const lire = () => c.value;
  const touches: [string, string][] = [...(x.litteral ? [['x', 'x'] as [string, string]] : []), [',', ','], ['/', '/'], ['−', '-']];
  return { elements: [formulaire(lire, () => !c.value.trim(), c, c, ...(x.unite ? [el('span', { class: 'unite' }, x.unite)] : [])), miniClavier(c, touches)], champ: c, lire };
}

// ---------- L'arrivée ----------

function arrivee(e: Epreuve, libre: boolean, copies: (Copie | null)[], journal: Journal, temps: number, tempsFini: boolean) {
  proposer(() => []);
  const taille = e.questions.length;
  const score = copies.filter((c) => c?.juste).length;
  const faites = copies.filter(Boolean).length;
  const sur = libre ? faites : taille;
  const nouveau = !libre && score > 0 && score > (ancienRecord ?? 0);

  const rejouer = bouton(libre ? 'Recommencer' : 'Courir encore', 'principal', () => courir(lEpreuve(), libre));
  const blocs: Node[] = [
    ...(sur && score / sur >= 0.8 ? [el('div', { class: 'medaille', html: hanamaru() })] : []),
    el('p', { class: 'score' }, `${score} / ${sur}`),
    el('p', { class: 'message', html: !libre && score === taille ? `Tu arrives avant ${trois(MOTS.lievre)} !` : score / sur >= 0.8 ? 'Très belle course !' : score / sur >= 0.5 ? 'Bien couru !' : 'Courage, chaque course fait progresser.' }),
    ...(libre ? [] : [el('p', { class: 'temps' }, tempsFini ? 'Le temps est écoulé.' : `En ${formatLong(temps)}`)]),
    ...(faites < taille && !libre ? [el('p', { class: 'detail-score' }, `${pluriel(taille - faites, 'question')} sans réponse.`)] : []),
  ];
  const mention = el('p', { class: 'record' });
  if (!libre) blocs.push(mention);
  blocs.push(el('div', { class: 'actions' }, rejouer, bouton(libre ? 'Prendre le départ' : 'M’entraîner dessus', '', () => courir(id === SURPRISE ? e : lEpreuve(), !libre)), el('a', { class: 'bouton', href: adresse('course-aux-nombres') }, 'Autre épreuve')));
  blocs.push(...retravailler(e, copies), ...corrections(e, libre, copies));

  const carte = el('div', { class: 'carte question fin-course' }, ...blocs);
  const p = piste(taille, !libre);
  zone.replaceChildren(p.element, carte);
  p.avancer(score);
  p.courir(allure(temps, e.minutes * 60_000));
  empilerFractions(carte);
  window.scrollTo(0, 0);
  rejouer.focus({ preventScroll: true });
  if (sur) reagir(evenementFin(score, sur), true, score === sur && sur >= 10 ? 'Sans faute ! Chapeau !' : undefined);

  void (async () => {
    if (!(await eleveConnecte())) return;
    if (!libre) mention.textContent = nouveau ? (ancienRecord === null ? 'Ton premier score sur cette épreuve.' : `Nouveau record ! L’ancien était de ${ancienRecord}.`) : ancienRecord === null ? '' : `Ton record : ${ancienRecord} / 30.`;
    if (nouveau) ancienRecord = score;
    await journal.fini();
    if (journal.perdues) carte.append(el('p', { class: 'alerte', role: 'alert' }, 'Une partie de cette course n’a pas pu être enregistrée dans ta progression.'));
  })();
}

/** Les notions ratées, avec de quoi les retravailler : la plus ratée d'abord. */
function retravailler(e: Epreuve, copies: (Copie | null)[]): HTMLElement[] {
  const themes = new Map<string, { notion: string; fois: number }>();
  copies.forEach((c, k) => {
    const notion = e.questions[k].notion;
    const t = c && !c.juste && notion ? themeDeNotion(notion) : undefined;
    if (!t) return;
    const deja = themes.get(t.id);
    if (deja) deja.fois++;
    else themes.set(t.id, { notion: notion!, fois: 1 });
  });
  if (!themes.size) return [];
  const liste = [...themes.values()].sort((a, b) => b.fois - a.fois).slice(0, 4);
  return [
    el(
      'section',
      { class: 'retravailler', 'aria-labelledby': 'titre-retravailler' },
      el('h2', { id: 'titre-retravailler' }, 'Pour aller plus vite la prochaine fois'),
      el('ul', {}, ...liste.map(({ notion }) => {
        const t = themeDeNotion(notion)!;
        return el('li', {}, el('span', { class: 'nom-theme' }, t.titre), el('span', { class: 'aides' }, ...(t.chapitre === 'Automatismes' ? [] : [el('a', { class: 'bouton petit', href: adresse(chemin(lieuCours(t))) }, 'Le cours')]), el('a', { class: 'bouton petit', href: adresse(chemin(lieuTheme(t, 'vert', notion))) }, '5 questions')));
      })),
    ),
  ];
}

/** La copie corrigée : ce qui est à revoir, puis ce qui est réussi, replié. */
function corrections(e: Epreuve, libre: boolean, copies: (Copie | null)[]): HTMLElement[] {
  const article = (x: QuestionCourse, k: number) => {
    const c = copies[k];
    return el(
      'li',
      { class: 'copie' },
      el('span', { class: 'numero', 'aria-label': `Question ${k + 1}` }, String(k + 1)),
      el(
        'div',
        {},
        ...enonce(x),
        ...(c?.juste ? [] : [el('p', { class: 'ta-reponse' }, c?.saisie ? `Tu as répondu : ${c.saisie}` : 'Tu n’as pas répondu.')]),
        el('p', {}, 'La bonne réponse : ', el('span', { class: 'attendu' }, bonneReponse(x))),
        el('p', { class: 'explication' }, x.explication),
      ),
    );
  };
  const tous = e.questions.map((x, k) => ({ x, k })).filter(({ k }) => !libre || copies[k]);
  const revoir = tous.filter(({ k }) => !copies[k]?.juste), reussies = tous.filter(({ k }) => copies[k]?.juste);
  return [
    ...(revoir.length ? [el('section', { class: 'copies', 'aria-labelledby': 'titre-revoir' }, el('h2', { id: 'titre-revoir' }, 'La correction'), el('ol', {}, ...revoir.map(({ x, k }) => article(x, k))))] : []),
    ...(reussies.length ? [el('details', { class: 'copies' }, el('summary', {}, `Revoir ${reussies.length > 1 ? `les ${reussies.length} questions réussies` : 'la question réussie'}`), el('ol', {}, ...reussies.map(({ x, k }) => article(x, k))))] : []),
  ];
}

demarrerEcran();
depart();
void chargerSuivi().then((s) => {
  if (!s) return;
  ancienRecord = record(s.series, id);
  const p = zone.querySelector<HTMLElement>('.departs ~ .record');
  if (p && ancienRecord !== null) p.textContent = `Ton record : ${ancienRecord} / 30.`;
});
