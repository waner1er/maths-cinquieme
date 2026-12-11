/**
 * « Mon jardin de maths ». Ce qu'il faut faire maintenant, ce qui résiste,
 * puis chaque thème, une plante qui pousse à mesure qu'il est su. Les calculs sont dans
 * lib/suivi.ts ; ici, seulement l'affichage.
 */
// Le titre des notions vient des fiches de tous les domaines.
import '../lib/domaines/tous';
import { INFOS_THEMES } from '../lib/catalogue';
import { fiche } from '../lib/cours/base';
import { nomSerieCourse } from '../lib/course/adresses';
import { CHARME_PALIER, charme } from '../lib/decors';
import { NOMS_BANDEAU, chemin, cleDomaine, lieuCours, lieuTheme, type Lieu } from '../lib/navigation';
import { LOCAL } from '../lib/local';
import { PIEGES } from '../lib/pieges';
import { DIFFICULTES, ETATS, RESSENTIS, bilanNotions, conseils, difficultes, etatTheme, palierConseille, themeParId, type BilanNotion, type Etat, type Serie, type Suivi } from '../lib/suivi';
import { DOMAINES, NIVEAUX } from '../lib/types';
import { actionsConseil, titreConseil } from './accueil-suivi';
import { el, empilerFractions } from './dom';
import { demarrerEcran } from './ecran';
import { mot, suivreUnivers } from './univers';
import { adresse, api, avatarEleve, eleveConnecte, type Eleve } from './suivi';

demarrerEcran();
const zone = document.querySelector<HTMLElement>('#progres')!;
const lien = (l: Lieu) => adresse(chemin(l));
const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? 's' : ''}`;
const ecrire = (x: number) => String(x).replace('.', ',');
const jour = (ms: number) => new Date(ms).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
const section = (id: string, titre: string, ...contenu: (Node | string)[]) => el('section', { class: 'bloc-jardin', 'aria-labelledby': id }, el('h2', { id }, titre), ...contenu);

function accueil(e: Eleve, suivi: Suivi, bilans: Map<string, BilanNotion>): HTMLElement {
  const questions = suivi.series.reduce((n, s) => n + s.faites, 0);
  const acquises = [...bilans.values()].filter((b) => b.etat === 'acquis').length;
  const texte = !questions
    ? mot('pret')
    : `Tu as répondu à ${pluriel(questions, 'question')}${acquises ? `, et ${acquises > 1 ? `${acquises} ${mot('acquises')}` : mot('uneAcquise')}` : ''}.`;
  return el('div', { class: 'identite' }, el('span', { class: 'pastille avatar-eleve', html: avatarEleve(e) }), el('p', {}, el('strong', {}, `Bonjour ${e.pseudo} !`), ` ${texte}`), el('a', { class: 'bouton petit', href: adresse('compte') }, LOCAL ? 'Mon compte' : 'Réglages'));
}

function quoiFaire(suivi: Suivi): HTMLElement {
  const liste = conseils(suivi, Date.now());
  return section(
    'quoi-faire',
    'Que faire maintenant ?',
    el(
      'ol',
      { class: 'conseils' },
      ...liste.map((c) =>
        el(
          'li',
          {},
          el('span', { class: 'pastille', html: charme(CHARME_PALIER[c.niveau]) }),
          el('div', {}, el('h3', {}, titreConseil(c)), ...(c.notion && fiche(c.notion) ? [el('p', { class: 'notion' }, fiche(c.notion)!.titre)] : []), el('p', {}, c.raison)),
          el('div', { class: 'aides' }, ...actionsConseil(c, lien)),
        ),
      ),
    ),
  );
}

/** La note de difficulté : de une à cinq perles, et les mots pour le dire. */
function note(b: BilanNotion): HTMLElement {
  const n = b.difficulte;
  if (!n) return el('span', {}, 'trop tôt pour le dire');
  return el('span', { class: 'note' }, el('span', { class: 'perles-note', 'aria-hidden': 'true' }, ...Array.from({ length: 5 }, (_, i) => el('i', i < n ? { class: 'pleine' } : {}))), el('span', {}, `${DIFFICULTES[n]} `, el('span', { class: 'lecteur' }, `(${n} sur 5)`)));
}

function mesDifficultes(bilans: Map<string, BilanNotion>): HTMLElement {
  const liste = difficultes(bilans);
  if (!liste.length) return section('difficultes', 'Mes difficultés', el('p', {}, bilans.size ? 'Rien ne te résiste pour le moment. Essaie un palier plus haut pour voir !' : 'Après ta première série, tu verras ici ce qui te résiste, avec le cours et les exercices pour t’aider.'));
  return section(
    'difficultes',
    'Mes difficultés',
    el('p', { class: 'intro-bloc' }, `De la plus difficile à la moins difficile. ${mot('perles')}`),
    el(
      'ul',
      { class: 'difficultes' },
      ...liste.map((b) =>
        el(
          'li',
          {},
          el('div', {}, el('h3', {}, fiche(b.notion)?.titre ?? b.theme.titre), el('p', { class: 'resume' }, `${b.theme.titre} · ${pluriel(b.erreurs, 'erreur')} sur ${pluriel(b.reponses, 'question')}`), ...(b.piege && PIEGES[b.piege.id] ? [el('p', { class: 'ton-piege' }, `Ton piège : ${PIEGES[b.piege.id].toLowerCase()} (${b.piege.fois} fois).`)] : [])),
          note(b),
          el(
            'div',
            { class: 'aides' },
            ...(b.theme.chapitre === 'Automatismes' ? [] : [el('a', { class: 'bouton petit', href: lien(lieuCours(b.theme)) }, 'Lire le cours')]),
            el('a', { class: 'bouton petit principal', href: lien(lieuTheme(b.theme, palierConseille(b), b.notion)) }, '5 questions'),
          ),
        ),
      ),
    ),
  );
}

function jardin(bilans: Map<string, BilanNotion>): HTMLElement {
  const legende = (['nouveau', 'fragile', 'en-route', 'acquis'] as Etat[]).map((e) => el('li', {}, el('span', { html: charme(ETATS[e].charme) }), e === 'fragile' ? 'À revoir ou fragile' : ETATS[e].nom));
  return section(
    'jardin',
    mot('plantations'),
    el('ul', { class: 'legende' }, ...legende),
    ...DOMAINES.map((d) =>
      el(
        'section',
        { class: 'parcelle', 'data-teinte': cleDomaine(d.page), 'aria-label': NOMS_BANDEAU[d.page].nom },
        el('h3', {}, NOMS_BANDEAU[d.page].nom),
        el(
          'ul',
          { class: 'plantes' },
          ...INFOS_THEMES.filter((t) => d.chapitres.includes(t.chapitre)).map((t) => {
            const etat = etatTheme(t, bilans);
            return el('li', { class: etat }, el('a', { href: lien(lieuTheme(t)) }, el('span', { class: 'plante', html: charme(ETATS[etat].charme) }), el('span', { class: 'nom' }, t.titre), el('span', { class: etat === 'nouveau' ? 'lecteur' : `etat ${etat}` }, ETATS[etat].nom)));
          }),
        ),
      ),
    ),
  );
}

const nomSerie = (s: Serie) => (s.mode === 'course' && s.theme ? nomSerieCourse(s.theme) : s.mode === 'jour' ? 'Défi du jour' : s.theme ? (themeParId(s.theme)?.titre ?? 'Série') : 'Automatismes mélangés') + (s.mode === 'ciblee' ? ' (entraînement ciblé)' : '');
/** Une vraie course est toujours allée au bout (du temps, ou des questions) : sur 30, même si tout n'est pas fait. */
const score = (s: Serie) => (s.mode === 'course' && !s.theme?.endsWith('-libre') ? `${ecrire(s.points)} / ${s.taille}` : `${ecrire(s.points)} / ${s.faites}${s.faites < s.taille ? ' (pas finie)' : ''}`);
function dernieresSeries(suivi: Suivi): HTMLElement | null {
  const liste = suivi.series.slice(0, 10);
  if (!liste.length) return null;
  const tete = el('tr', {}, ...['Jour', 'Série', 'Palier', 'Score', 'Ton avis'].map((x) => el('th', { scope: 'col' }, x)));
  const lignes = liste.map((s) =>
    el(
      'tr',
      {},
      el('td', { 'data-nom': 'Jour' }, jour(s.le)),
      el('th', { scope: 'row' }, nomSerie(s)),
      el('td', { 'data-nom': 'Palier' }, NIVEAUX.find((n) => n.id === s.niveau)?.nom ?? '–'),
      el('td', { 'data-nom': 'Score' }, score(s)),
      el('td', { 'data-nom': 'Ton avis' }, s.ressenti ? RESSENTIS[s.ressenti] : '–'),
    ),
  );
  return section('series', 'Mes dernières séries', el('table', { class: 'series' }, el('thead', {}, tete), el('tbody', {}, ...lignes)));
}

async function afficher() {
  const e = await eleveConnecte();
  if (!e) {
    zone.replaceChildren(el('p', { class: 'intro' }, `${LOCAL ? 'Connecte-toi' : mot('creePour')} pour voir tes progrès, ce qui te résiste et quoi travailler ensuite.`), el('a', { class: 'bouton principal', href: adresse('compte') }, LOCAL ? 'Se connecter' : mot('creer')));
    return;
  }
  try {
    const suivi = await api<Suivi>('suivi');
    const bilans = bilanNotions(suivi);
    const series = dernieresSeries(suivi);
    zone.replaceChildren(accueil(e, suivi, bilans), quoiFaire(suivi), mesDifficultes(bilans), jardin(bilans), ...(series ? [series] : []));
    empilerFractions(zone);
  } catch (erreur) {
    const encore = el('button', { class: 'bouton', type: 'button' }, 'Réessayer');
    encore.addEventListener('click', () => void afficher());
    zone.replaceChildren(el('p', { class: 'alerte', role: 'alert' }, (erreur as Error).message), encore);
  }
}
void afficher();
// Les mots du jardin changent avec l'univers.
suivreUnivers(() => void afficher());
