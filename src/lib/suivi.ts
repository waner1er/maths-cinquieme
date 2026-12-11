/**
 * Ce que les réponses d'un élève disent de lui. Module pur (pas de
 * DOM, pas de réseau) : le serveur donne les réponses, ce module en tire l'état de
 * chaque notion, une note de difficulté, et des conseils (cours à relire, exercices).
 *
 * L'état d'une notion vient de ses 20 dernières réponses, les plus récentes comptant
 * davantage : une vieille erreur finit par s'effacer, un progrès se voit vite.
 */
import { INFOS_AUTOMATISMES, INFOS_THEMES } from './catalogue';
import { ORDRE_NIVEAUX, type InfoTheme, type Niveau } from './types';

/** Une réponse enregistrée. `le` : date en millisecondes ; `duree` : temps de réponse en millisecondes. */
export interface Reponse {
  serie: string;
  notion: string;
  niveau: Niveau;
  /** 0, ½ (juste avec un indice) ou 1. */
  points: number;
  piege: string | null;
  duree: number;
  le: number;
}
export type Mode = 'theme' | 'ciblee' | 'melange' | 'jour' | 'course';
/** Comment l'élève a trouvé la série. */
export type Ressenti = 1 | 2 | 3;
export const RESSENTIS: Record<Ressenti, string> = { 1: 'Facile', 2: 'Juste bien', 3: 'Difficile' };

export interface Serie {
  id: string;
  /** Thème joué (null : automatismes mélangés, défi du jour ; « can-… » : une Course aux nombres, lib/course/). */
  theme: string | null;
  /** Palier (null : défi du jour). */
  niveau: Niveau | null;
  mode: Mode;
  taille: number;
  le: number;
  ressenti: Ressenti | null;
  /** Questions faites, et points gagnés. */
  faites: number;
  points: number;
}
export interface Suivi {
  reponses: Reponse[];
  series: Serie[];
  /** Cours lus : thème → date de la dernière lecture. */
  cours: Record<string, number>;
}

export type Etat = 'nouveau' | 'a-revoir' | 'fragile' | 'en-route' | 'acquis';
/** Du plus urgent au plus tranquille. */
export const ETATS: Record<Etat, { nom: string; charme: 'graine' | 'pousse' | 'bouton' | 'fleur' }> = {
  nouveau: { nom: 'Pas encore vu', charme: 'graine' },
  'a-revoir': { nom: 'À revoir', charme: 'pousse' },
  fragile: { nom: 'Fragile', charme: 'pousse' },
  'en-route': { nom: 'En bonne voie', charme: 'bouton' },
  acquis: { nom: 'Acquis', charme: 'fleur' },
};
/** Note de difficulté d'une notion pour cet élève. */
export type Difficulte = 1 | 2 | 3 | 4 | 5;
export const DIFFICULTES: Record<Difficulte, string> = { 1: 'très facile pour toi', 2: 'plutôt facile', 3: 'encore hésitant', 4: 'difficile', 5: 'très difficile' };

const THEMES: InfoTheme[] = [...INFOS_THEMES, ...INFOS_AUTOMATISMES];
const themeDe = new Map(THEMES.flatMap((t) => t.notions.map((n) => [n, t] as const)));
/** Le thème d'une notion. */
export const themeDeNotion = (notion: string): InfoTheme | undefined => themeDe.get(notion);
export const themeParId = (id: string): InfoTheme | undefined => THEMES.find((t) => t.id === id);

const MEMOIRE = 20;
const OUBLI = 0.9;
/** En dessous, on ne sait pas encore juger. */
const MINIMUM = 3;

export interface BilanNotion {
  notion: string;
  theme: InfoTheme;
  etat: Etat;
  /** De 0 à 1 : réussite récente. */
  taux: number;
  /** null : pas assez de réponses. */
  difficulte: Difficulte | null;
  /** Nombre de réponses, et d'erreurs, parmi les 20 dernières. */
  reponses: number;
  erreurs: number;
  derniere: number;
  /** Dernière erreur (0 : aucune). */
  derniereErreur: number;
  /** Palier de la dernière réponse. */
  niveau: Niveau;
  /** Erreur typique qui revient (au moins deux fois). */
  piege?: { id: string; fois: number };
}

const noter = (taux: number): Difficulte => (taux >= 0.9 ? 1 : taux >= 0.75 ? 2 : taux >= 0.6 ? 3 : taux >= 0.4 ? 4 : 5);

/** Dernier ressenti de l'élève sur chaque thème. */
function ressentis(suivi: Suivi): Map<string, Ressenti> {
  const m = new Map<string, Ressenti>();
  for (const s of [...suivi.series].sort((a, b) => a.le - b.le)) if (s.theme && s.ressenti) m.set(s.theme, s.ressenti);
  return m;
}

/** Le bilan de chaque notion déjà travaillée. */
export function bilanNotions(suivi: Suivi): Map<string, BilanNotion> {
  const parNotion = new Map<string, Reponse[]>();
  for (const r of suivi.reponses) {
    const l = parNotion.get(r.notion);
    if (l) l.push(r);
    else parNotion.set(r.notion, [r]);
  }
  const avis = ressentis(suivi);
  const bilans = new Map<string, BilanNotion>();
  for (const [notion, toutes] of parNotion) {
    const theme = themeDe.get(notion);
    if (!theme) continue;
    const r = toutes.sort((a, b) => b.le - a.le).slice(0, MEMOIRE);
    let somme = 0, poids = 0;
    r.forEach((x, k) => {
      somme += x.points * OUBLI ** k;
      poids += OUBLI ** k;
    });
    const taux = somme / poids;
    const fautes = r.filter((x) => x.points === 0);
    const pieges = new Map<string, number>();
    for (const f of fautes) if (f.piege) pieges.set(f.piege, (pieges.get(f.piege) ?? 0) + 1);
    const pire = [...pieges].sort((a, b) => b[1] - a[1])[0];
    // Une notion est acquise quand elle tient au moins au palier Moyen.
    const solide = r.some((x) => x.points === 1 && ORDRE_NIVEAUX.indexOf(x.niveau) >= 2);
    const assez = r.length >= MINIMUM;
    const etat: Etat = !assez ? (fautes.length >= 2 ? 'a-revoir' : 'nouveau') : taux < 0.5 ? 'a-revoir' : taux < 0.75 ? 'fragile' : taux >= 0.85 && solide && r.length >= 5 ? 'acquis' : 'en-route';
    // L'élève a trouvé le thème difficile : la note monte d'un cran.
    const difficulte = assez ? (Math.min(5, noter(taux) + (avis.get(theme.id) === 3 ? 1 : 0)) as Difficulte) : null;
    bilans.set(notion, {
      notion,
      theme,
      etat,
      taux,
      difficulte,
      reponses: r.length,
      erreurs: fautes.length,
      derniere: r[0].le,
      derniereErreur: fautes[0]?.le ?? 0,
      niveau: r[0].niveau,
      ...(pire && pire[1] >= 2 ? { piege: { id: pire[0], fois: pire[1] } } : {}),
    });
  }
  return bilans;
}

/** État d'un thème : celui de sa notion la plus fragile ; acquis quand toutes ses notions le sont. */
export function etatTheme(t: InfoTheme, bilans: Map<string, BilanNotion>): Etat {
  const etats = t.notions.map((n) => bilans.get(n)?.etat ?? 'nouveau');
  for (const e of ['a-revoir', 'fragile'] as const) if (etats.includes(e)) return e;
  if (etats.every((e) => e === 'acquis')) return 'acquis';
  return etats.some((e) => e !== 'nouveau') || t.notions.some((n) => bilans.has(n)) ? 'en-route' : 'nouveau';
}

/** Notions difficiles, de la plus difficile à la moins difficile (celles qu'on ne peut pas encore noter, à la fin). */
export const difficultes = (bilans: Map<string, BilanNotion>): BilanNotion[] =>
  [...bilans.values()].filter((b) => b.etat === 'a-revoir' || b.etat === 'fragile').sort((a, b) => Number(a.difficulte === null) - Number(b.difficulte === null) || a.taux - b.taux || b.derniere - a.derniere);

/** Palier conseillé pour retravailler une notion : le dernier joué, ou celui d'en dessous si c'est encore trop dur. */
export function palierConseille(b: BilanNotion): Niveau {
  const i = Math.min(ORDRE_NIVEAUX.indexOf(b.niveau), 3); // le Défi mélange les thèmes : on revient à Difficile
  return ORDRE_NIVEAUX[Math.max(0, b.taux < 0.4 ? i - 1 : i)];
}

export interface Conseil {
  type: 'revoir' | 'rafraichir' | 'monter' | 'decouvrir';
  theme: InfoTheme;
  raison: string;
  niveau: Niveau;
  notion?: string;
  /** Commencer par relire le cours. */
  cours: boolean;
}

const JOUR = 86_400_000;
/** Une notion sue se rafraîchit au bout de deux semaines. */
const RAPPEL = 14 * JOUR;
const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? 's' : ''}`;

/** Ce que l'élève devrait faire maintenant, du plus utile au moins utile (un conseil par thème). */
export function conseils(suivi: Suivi, maintenant: number, max = 4): Conseil[] {
  const bilans = bilanNotions(suivi);
  const liste: Conseil[] = [];
  const pris = new Set<string>();
  const ajouter = (c: Conseil) => {
    if (pris.has(c.theme.id)) return;
    pris.add(c.theme.id);
    liste.push(c);
  };

  // 1. Les difficultés : le cours d'abord, s'il n'a pas été relu depuis la dernière erreur.
  for (const b of difficultes(bilans)) {
    if (liste.length >= 2) break;
    const aUnCours = b.theme.chapitre !== 'Automatismes';
    const cours = aUnCours && (suivi.cours[b.theme.id] ?? 0) < b.derniereErreur;
    const raison = b.erreurs ? `${pluriel(b.erreurs, 'erreur')} sur tes ${pluriel(b.reponses, 'dernière réponse').replace('dernière réponses', 'dernières réponses')}.` : 'Tu as souvent eu besoin d’un indice.';
    ajouter({ type: 'revoir', theme: b.theme, notion: b.notion, niveau: palierConseille(b), cours, raison: `${raison}${cours ? ' Commence par relire le cours.' : ''}` });
  }
  // 2. Passer au palier suivant : dernière série complète d'un thème à 8/10 ou plus.
  const vus = new Set<string>();
  for (const s of [...suivi.series].sort((a, b) => b.le - a.le)) {
    if (s.mode !== 'theme' || !s.theme || !s.niveau || s.faites < s.taille || vus.has(s.theme)) continue;
    vus.add(s.theme);
    const suivant = ORDRE_NIVEAUX[ORDRE_NIVEAUX.indexOf(s.niveau) + 1];
    const theme = themeParId(s.theme);
    if (!theme || !suivant || s.points / s.taille < 0.8) continue;
    ajouter({ type: 'monter', theme, niveau: suivant, cours: false, raison: 'Tu as eu au moins 8 sur 10 à ta dernière série : le palier suivant est à ta portée.' });
    break;
  }
  // 3. Rafraîchir ce qui n'a pas été vu depuis longtemps.
  const ancien = [...bilans.values()].filter((b) => (b.etat === 'acquis' || b.etat === 'en-route') && maintenant - b.derniere > RAPPEL).sort((a, b) => a.derniere - b.derniere)[0];
  if (ancien) ajouter({ type: 'rafraichir', theme: ancien.theme, notion: ancien.notion, niveau: palierConseille(ancien), cours: false, raison: `Tu savais le faire, mais tu ne l’as pas revu depuis ${Math.floor((maintenant - ancien.derniere) / JOUR)} jours.` });
  // 4. Découvrir : le prochain thème jamais travaillé, d'abord dans le chapitre en cours.
  const jamais = INFOS_THEMES.filter((t) => !t.notions.some((n) => bilans.has(n)));
  const dernier = [...bilans.values()].filter((b) => b.theme.chapitre !== 'Automatismes').sort((a, b) => b.derniere - a.derniere)[0]?.theme;
  const nouveau = jamais.find((t) => t.chapitre === dernier?.chapitre) ?? jamais[0];
  if (nouveau) ajouter({ type: 'decouvrir', theme: nouveau, niveau: 'decouverte', cours: !suivi.cours[nouveau.id], raison: bilans.size ? 'Tu ne l’as pas encore travaillé.' : 'Un bon début : lis le cours, puis fais ta première série.' });
  return liste.slice(0, max);
}
