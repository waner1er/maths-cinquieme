/**
 * Adresses du site. Une seule règle :
 *
 *   /domaine/chapitre/theme/niveau        (/informatique/boucles/repeter-n-fois/facile)
 *
 * Chaque morceau est le nom affiché à l'écran, en minuscules et sans accent ; en
 * enlever un, c'est remonter d'un écran. Les automatismes n'ont pas de chapitres
 * (/automatismes/tables-de-multiplication/facile) ; ils ont en plus
 * /automatismes/serie-melangee/facile et /automatismes/defi-du-jour. Une série
 * ciblée ajoute sa notion : ?notion=priorites-produit. Chaque thème a aussi son cours
 * (/informatique/boucles/repeter-n-fois/cours) ; /cours les liste tous.
 *
 * Les adresses d'avant (index.html#reduire/rouge, geometrie.html#aires…) mènent
 * encore au bon écran : voir `lireAncienneAncre`.
 */
import { INFOS_AUTOMATISMES, INFOS_THEMES } from './catalogue';
import { DOMAINES, NIVEAUX, estNiveau, type Chapitre, type InfoTheme, type Niveau, type Page } from './types';

/** Domaine, dans les adresses ; c'est aussi sa teinte (son pastel). « automatismes » : le mode à part. */
export type Teinte = 'nombres' | 'donnees' | 'geometrie' | 'informatique' | 'automatismes' | 'cours' | 'course' | 'progres';

export const cleDomaine = (page: Page): Teinte => (page === 'index' ? 'nombres' : page);

/** Nom du domaine dans le bandeau : entier sur ordinateur, un mot sur téléphone. */
export const NOMS_BANDEAU: Record<Page, { nom: string; court: string }> = {
  index: { nom: 'Nombres et calculs', court: 'Nombres' },
  donnees: { nom: 'Données et probabilités', court: 'Données' },
  geometrie: { nom: 'Espace et géométrie', court: 'Géométrie' },
  informatique: { nom: 'Pensée informatique', court: 'Informatique' },
};

/** « Aires et conversions » → « aires-et-conversions ». */
export const slug = (texte: string): string =>
  texte
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export const cleChapitre = (c: Chapitre): string => slug(c);

/** Page qui joue un chapitre (les automatismes : avec les nombres). */
export const pageDuChapitre = (c: Chapitre): Page => DOMAINES.find((d) => d.chapitres.includes(c))?.page ?? 'index';

/** Un écran du site. Sans chapitre : l'accueil du domaine. */
export interface Lieu {
  page: Page;
  chapitre?: Chapitre;
  /** Identifiant du thème dans le catalogue. */
  theme?: string;
  niveau?: Niveau;
  notion?: string;
  /** Le cours du thème. */
  cours?: true;
  /** Automatismes : la série mélangée (avec son niveau) ou le défi du jour. */
  mode?: 'melange' | 'jour';
}

const THEMES: InfoTheme[] = [...INFOS_THEMES, ...INFOS_AUTOMATISMES];
const CHAPITRES: Chapitre[] = [...DOMAINES.flatMap((d) => d.chapitres), 'Automatismes'];
const MELANGE = 'serie-melangee';
const JOUR = 'defi-du-jour';
/** Page de tous les cours, et dernier morceau de l'adresse d'un cours. */
export const COURS = 'cours';

const slugNiveau = (n: Niveau) => slug(NIVEAUX.find((x) => x.id === n)!.nom);

/** Écran d'un thème. */
export const lieuTheme = (t: InfoTheme, niveau?: Niveau, notion?: string): Lieu => ({ page: pageDuChapitre(t.chapitre), chapitre: t.chapitre, theme: t.id, niveau, notion });
/** Cours d'un thème. */
export const lieuCours = (t: InfoTheme): Lieu => ({ page: pageDuChapitre(t.chapitre), chapitre: t.chapitre, theme: t.id, cours: true });
/** Écran des automatismes. */
export const lieuAutomatismes = (mode?: Lieu['mode'], niveau?: Niveau): Lieu => ({ page: 'index', chapitre: 'Automatismes', mode, niveau });

/** Chemin d'un écran, depuis la racine du site : « nombres/operations/priorites-operatoires/facile ». */
export function chemin(l: Lieu): string {
  const morceaux: string[] = l.chapitre === 'Automatismes' ? ['automatismes'] : [cleDomaine(l.page), ...(l.chapitre ? [cleChapitre(l.chapitre)] : [])];
  if (l.mode === 'jour') morceaux.push(JOUR);
  else if (l.mode === 'melange' && l.niveau) morceaux.push(MELANGE, slugNiveau(l.niveau));
  else if (l.theme) {
    morceaux.push(slug(THEMES.find((t) => t.id === l.theme)!.titre));
    if (l.cours) morceaux.push(COURS);
    else if (l.niveau) morceaux.push(slugNiveau(l.niveau));
  }
  return morceaux.join('/') + (l.theme && l.niveau && l.notion ? `?notion=${l.notion}` : '');
}

/** L'écran d'un chemin (undefined : il n'existe pas). Le chemin vide est la page d'accueil du site. */
export function lireChemin(chemin: string, notion?: string | null): Lieu | undefined {
  const [a, ...suite] = chemin.split('/').filter((x) => x && x !== 'index.html');
  if (!a) return { page: 'index' };
  let chapitre: Chapitre | undefined = 'Automatismes';
  if (a !== 'automatismes') {
    const domaine = DOMAINES.find((d) => cleDomaine(d.page) === a);
    if (!domaine) return undefined;
    if (!suite.length) return { page: domaine.page };
    const cle = suite.shift();
    chapitre = domaine.chapitres.find((x) => cleChapitre(x) === cle);
    if (!chapitre) return undefined;
  }
  const [b, c, ...reste] = suite;
  if (reste.length) return undefined;
  if (!b) return { page: pageDuChapitre(chapitre), chapitre };
  if (c === COURS) {
    const info = INFOS_THEMES.find((x) => x.chapitre === chapitre && slug(x.titre) === b);
    return info && lieuCours(info);
  }
  const niveau = NIVEAUX.find((n) => slug(n.nom) === c)?.id;
  if (c && !niveau) return undefined;
  if (chapitre === 'Automatismes') {
    if (b === JOUR) return c ? undefined : lieuAutomatismes('jour');
    if (b === MELANGE) return niveau && lieuAutomatismes('melange', niveau);
  }
  const t = THEMES.find((x) => x.chapitre === chapitre && slug(x.titre) === b);
  return t && lieuTheme(t, niveau, niveau && notion && t.notions.includes(notion) ? notion : undefined);
}

/** Tous les écrans : une page est construite pour chacun (pages/[...chemin].astro). */
export function tousLesLieux(): Lieu[] {
  const niveaux = NIVEAUX.map((n) => n.id);
  return [
    ...DOMAINES.map((d) => ({ page: d.page })),
    ...CHAPITRES.map((chapitre) => ({ page: pageDuChapitre(chapitre), chapitre })),
    ...THEMES.flatMap((t) => [lieuTheme(t), ...niveaux.map((n) => lieuTheme(t, n))]),
    ...INFOS_THEMES.map(lieuCours),
    ...niveaux.map((n) => lieuAutomatismes('melange', n)),
    lieuAutomatismes('jour'),
  ];
}

/** Titre d'un écran, dans l'onglet du navigateur. */
export function titrePage(l: Lieu): string {
  const nom = l.mode === 'jour' ? 'Défi du jour' : l.theme ? THEMES.find((t) => t.id === l.theme)!.titre : l.chapitre;
  if (l.cours) return `Cours : ${nom} – Maths 5e`;
  return nom ? `${nom} – Maths 5e` : 'Maths 5e : s’entraîner en autonomie';
}

/**
 * Fichiers d'avant les adresses par écran, et l'accueil qui les remplace. La barre finale
 * compte : pour /geometrie, GitHub Pages peut donner geometrie.html, qui se renverrait à lui-même.
 */
export const ANCIENNES_PAGES = DOMAINES.filter((d) => d.page !== 'index').map((d) => ({ fichier: d.page, accueil: `${cleDomaine(d.page)}/` }));

/** L'écran d'une adresse d'avant : #theme/niveau/notion, #domaine/chapitre, #automatismes/niveau… */
export function lireAncienneAncre(hash: string): Lieu | undefined {
  const [a = '', b = '', c = ''] = hash.replace(/^#/, '').split('/');
  if (a === 'automatismes') return b === 'jour' ? lieuAutomatismes('jour') : estNiveau(b) ? lieuAutomatismes('melange', b) : lieuAutomatismes();
  const t = THEMES.find((x) => x.id === a);
  if (t) return lieuTheme(t, estNiveau(b) ? b : undefined, estNiveau(b) && t.notions.includes(c) ? c : undefined);
  const domaine = DOMAINES.find((x) => cleDomaine(x.page) === a);
  return domaine && { page: domaine.page, chapitre: domaine.chapitres.find((x) => cleChapitre(x) === b) };
}
