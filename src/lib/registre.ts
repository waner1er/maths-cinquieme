/**
 * Registre des thèmes jouables sur la page en cours.
 *
 * Chaque page (une par domaine, voir `Page` dans types.ts) n'embarque que ses
 * générateurs : son module de domaine (src/lib/domaines/) les enregistre ici.
 * Les tests enregistrent tout (src/lib/themes.ts).
 *
 * L'ordre des thèmes est celui du catalogue, quel que soit l'ordre d'enregistrement.
 */
import type { Generateur, Niveau, Question, Theme } from './types';
import { INFOS_AUTOMATISMES, INFOS_THEMES } from './catalogue';
import { alea } from './hasard';
import { parmi } from './outils';

/** Thèmes du programme enregistrés (ordre du catalogue). */
export const THEMES: Theme[] = [];
/** Automatismes enregistrés (ordre du catalogue). */
export const AUTOMATISMES: Theme[] = [];
/** Thèmes et automatismes, pour les recherches par identifiant ou par notion. */
export const TOUS_LES_THEMES: Theme[] = [];

/** Part des questions du Défi empruntées aux thèmes voisins du même chapitre. */
export const PART_VOISINS = 0.4;

// Générateurs d'origine de chaque thème (avant l'ajout des voisins au Défi).
const BASES = new Map<string, Generateur>();
// Un seul objet Theme par identifiant, même après plusieurs enregistrements.
const OBJETS = new Map<string, Theme>();

/** Thèmes du même chapitre, hors celui-ci. */
export const voisins = (t: Theme): Theme[] => TOUS_LES_THEMES.filter((v) => v.chapitre === t.chapitre && v.id !== t.id);

/** Générateur d'un thème sans les questions des voisins en Défi. */
export const generateurDeBase = (t: Theme): Generateur => BASES.get(t.id)!;

/**
 * Défi : le générateur du thème mélange déjà ses trois niveaux ; on y ajoute des
 * questions des thèmes voisins, marquées de leur thème d'origine.
 */
function avecDefi(t: Theme): Generateur {
  return {
    generate(niveau: Niveau): Question {
      const base = BASES.get(t.id)!;
      if (niveau !== 'defi') return base.generate(niveau);
      const autres = voisins(t);
      if (autres.length && alea() < PART_VOISINS) {
        const v = parmi(autres);
        return { ...BASES.get(v.id)!.generate('defi'), origine: v.id };
      }
      return base.generate('defi');
    },
  };
}

/** Enregistre les générateurs d'une page (identifiant du catalogue → générateur). */
export function enregistrer(generateurs: Record<string, Generateur>) {
  for (const [id, g] of Object.entries(generateurs)) {
    const info = INFOS_THEMES.find((t) => t.id === id) ?? INFOS_AUTOMATISMES.find((t) => t.id === id);
    if (!info) throw new Error(`Thème inconnu du catalogue : ${id}`);
    BASES.set(id, g);
    if (!OBJETS.has(id)) {
      const t = { ...info } as Theme;
      t.generateur = avecDefi(t);
      OBJETS.set(id, t);
    }
  }
  const liste = (infos: typeof INFOS_THEMES) => infos.filter((i) => OBJETS.has(i.id)).map((i) => OBJETS.get(i.id)!);
  THEMES.splice(0, THEMES.length, ...liste(INFOS_THEMES));
  AUTOMATISMES.splice(0, AUTOMATISMES.length, ...liste(INFOS_AUTOMATISMES));
  TOUS_LES_THEMES.splice(0, TOUS_LES_THEMES.length, ...THEMES, ...AUTOMATISMES);
}

export function theme(id: string): Theme | undefined {
  return TOUS_LES_THEMES.find((t) => t.id === id);
}

/** Thème qui travaille une notion (chaque notion appartient à un seul thème). */
export function themeDeNotion(notion: string): Theme | undefined {
  return TOUS_LES_THEMES.find((t) => t.notions.includes(notion));
}
