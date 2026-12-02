/**
 * Pièges reconnus : les erreurs typiques que les générateurs déclarent sur leurs
 * questions (champ `pieges`). Une réponse fausse égale à la réponse d'un piège
 * (même valeur, ou même expression en x) est associée à ce piège : son message
 * s'affiche en tête de la correction, et le bilan de fin de série le rappelle.
 *
 * Les identifiants servent aux tests et ont été enregistrés sur des appareils :
 * ne jamais les renommer.
 */
import type { Piege, Question } from './types';
import { analyser, versPoly, egaux, type Poly } from './parser';
import { nb } from './format';

/** Catalogue : identifiant → nom court du piège (pour le bilan et le futur tableau de bord). */
export const PIEGES: Record<string, string> = {
  // Priorités, puissances
  'addition-avant-produit': 'Addition faite avant la multiplication',
  'parentheses-oubliees': 'Parenthèses oubliées',
  'moins-devant-parentheses': 'Signe − devant une parenthèse',
  'droite-a-gauche': 'Calcul fait de droite à gauche',
  'dividende-oublie': 'Diviseur rendu entier sans changer le dividende',
  'puissance-fois-exposant': 'Base multipliée par l’exposant',
  'puissance-produit': 'Puissance appliquée au produit',
  'carre-somme': 'Carré d’une somme calculé terme à terme',
  'carre-negatif': 'Carré d’un nombre négatif écrit négatif',
  'base-seule': 'Exposant oublié',
  // Arithmétique
  'dernier-chiffre': 'Divisibilité lue sur le dernier chiffre',
  'critere-3-pour-9': 'Critère de 3 utilisé pour 9',
  'diviseurs-oublies': '1 et le nombre lui-même oubliés',
  'carre-compte-deux-fois': 'Diviseur compté deux fois',
  'multiple-trop-petit': 'Multiple pas strictement supérieur',
  'impair-premier': 'Impair confondu avec premier',
  'deux-premier': '2 oublié parmi les nombres premiers',
  // Relatifs
  'distance-negative': 'Distance à zéro négative',
  'negatifs-distance': 'Négatifs comparés par leur distance à zéro',
  'distances-additionnees': 'Distances additionnées malgré des signes contraires',
  'signe-resultat': 'Mauvais signe du résultat',
  'soustraction-signe': 'Soustraction sans prendre l’opposé',
  // Fractions
  'ajout-meme-nombre': 'Même nombre ajouté en haut et en bas',
  'diviseur-commun-cache': 'Diviseur commun non vu',
  'produit-denominateurs': 'Produit des dénominateurs au lieu du plus petit multiple commun',
  'terme-a-terme': 'Numérateurs et dénominateurs additionnés entre eux',
  'numerateurs-non-convertis': 'Dénominateur changé sans changer le numérateur',
  'entier-au-numerateur': 'Entier ajouté au numérateur seulement',
  'plus-grand-denominateur': 'Plus grand dénominateur pris pour la plus grande fraction',
  'comparer-numerateurs': 'Numérateurs comparés sans même dénominateur',
  'une-seule-part': 'Une seule part calculée',
  'reste-oublie': 'Part prise au lieu du reste',
  'fraction-inversee': 'Fraction écrite à l’envers',
  'fraction-du-resultat': 'Fraction appliquée au résultat au lieu du tout',
  // Calcul littéral
  'carre-double': 'Carré et double confondus',
  'distribuer-premier-terme': 'Distribué seulement au premier terme',
  'signe-distribution': 'Erreur de signe en distribuant',
  'facteur-non-divise': 'Facteur commun non retiré',
  'aire-perimetre': 'Aire et périmètre confondus',
  'demi-perimetre': 'Seulement deux côtés comptés',
  'ordre-etapes': 'Étapes appliquées dans le désordre',
  'operation-non-inversee': 'Opération non inversée',
  'ordre-non-inverse': 'Étapes remontées dans le mauvais ordre',
  'juxtaposition': '3x lu comme un nombre à deux chiffres',
  'reduire-en-carre': 'x + x écrit x²',
  'tout-regrouper': 'Nombres et termes en x regroupés',
  'soustraire-au-lieu-diviser': 'Soustraction au lieu de la division',
  'derniere-operation': 'Première opération vue au lieu de la dernière',
  'contre-exemple-oublie': 'Égalité fausse acceptée sans essai',
  'exemples-preuve': 'Exemples pris pour une preuve',
  'contre-exemple-suffit': 'Un contre-exemple suffit',
  'sens-operation': 'Opération inverse écrite dans l’équation',
  'proportionnalite': 'Motif traité comme proportionnel',
  'constante-oubliee': 'Nombre de départ oublié',
  // Automatismes
  'somme-au-lieu-produit': 'Addition au lieu de la multiplication',
  'carre-decimal': 'Carré d’un décimal ou d’une dizaine mal écrit',
  'virgule-sens': 'Virgule déplacée dans le mauvais sens',
  'retenue-decimale': 'Dixièmes additionnés sans retenue',
  'virgule-produit': 'Virgule oubliée dans un produit',
  'fraction-virgule': 'Fraction lue comme un nombre à virgule',
  'pourcentage-diviseur': 'Mauvais diviseur pour un pourcentage',
  'pas-unite': 'Une graduation comptée pour une unité',
  // Données, probabilités, proportionnalité, fonctions (phase 3)
  'augmente-ensemble': '« Les deux grandeurs augmentent » pris pour de la proportionnalité',
  'proportion-additive': 'Écart ajouté au lieu de multiplier',
  'coefficient-inverse': 'Coefficient pris à l’envers',
  'variation-seule': 'Hausse ou baisse donnée au lieu du nouveau prix',
  'pourcentage-ajoute': 'Pourcentage ajouté ou retiré comme un nombre',
  'ratio-inverse': 'Parts du ratio échangées',
  'effectif-au-lieu-frequence': 'Effectif donné au lieu de la fréquence',
  'moyenne-somme': 'Somme donnée sans diviser',
  'moyenne-non-ponderee': 'Effectifs oubliés dans la moyenne',
  'favorables-au-lieu-proba': 'Nombre d’issues favorables donné au lieu de la probabilité',
  'proba-defavorables': 'Issues défavorables au dénominateur',
  'bornes-incluses': 'Borne comptée alors qu’elle est exclue',
  'probable-certain': 'Probable confondu avec certain',
  'une-seule-colonne': 'Formule vérifiée sur une seule colonne',
  'image-antecedent': 'Abscisse et ordonnée confondues',
  // Espace et géométrie (phase 5)
  'coordonnees-inversees': 'Abscisse et ordonnée échangées',
  'signe-oppose': 'Point placé du mauvais côté de zéro',
  'triangle-sans-moitie': 'Base × hauteur sans diviser par 2',
  'cote-au-lieu-hauteur': 'Côté oblique pris pour la hauteur',
  'diametre-rayon': 'Diamètre pris pour le rayon',
  'conversion-facteur-10': 'Facteur 10 utilisé pour des aires ou des volumes',
  'aretes-cachees': 'Arêtes ou faces cachées oubliées',
  'somme-angles-360': 'Somme des angles prise égale à 360°',
  'plus-grand-cote': 'Plus grand côté non comparé aux deux autres',
  'alternes-correspondants': 'Alternes-internes et correspondants confondus',
  'retournement': 'Retournement (symétrie axiale) au lieu d’un demi-tour',
  'glissement': 'Figure déplacée sans être retournée ni tournée',
  'patron-superposition': 'Faces qui se superposent au pliage',
  'angle-supplementaire': 'Angle supplémentaire au lieu de l’angle égal',
  // Pensée informatique (phase 6)
  'ajouter-mettre': '« Ajouter » et « mettre » confondus',
  'variable-non-mise-a-jour': 'Variable non mise à jour',
  'boucle-un-tour-de-trop': 'Boucle comptée une fois de trop',
  'boucle-une-seule-fois': 'Corps de la boucle exécuté une seule fois',
  'boucles-imbriquees-additionnees': 'Tours de boucles imbriquées additionnés au lieu d’être multipliés',
  'condition-inversee': 'Condition lue à l’envers',
  'deux-branches': 'Les deux branches exécutées',
  'condition-ignoree': 'Condition oubliée : bloc exécuté à chaque tour',
  'droite-gauche-inversees': 'Droite et gauche inversées',
  'rotation-oubliee': 'Rotation oubliée',
};

/** Déclare un piège : réponse fausse attendue (nombre ou texte) et message. */
export function piege(id: string, reponse: number | string, message: string): Piege {
  if (!(id in PIEGES)) throw new Error(`Piège inconnu : ${id}`);
  return { id, reponse: typeof reponse === 'number' ? nb(reponse) : reponse, message };
}

/** Valeur (polynôme) d'une saisie, ou null si elle est illisible. */
function lirePoly(saisie: string, variable: 'x' | 'n' | null): Poly | null {
  if (saisie.includes('=')) saisie = saisie.replace(/^\s*[a-zA-Z]{1,2}\s*=\s*/, '');
  if (saisie.includes('=')) return null;
  try {
    const p = versPoly(analyser(saisie, { variable }));
    return p.every((c) => Number.isFinite(c)) ? p : null;
  } catch {
    return null;
  }
}

/** Même réponse ? Boutons : même texte ; saisie : même valeur ou même expression. */
function memeReponse(q: Question, a: string, b: string): boolean {
  if (q.choix) return a === b;
  if (q.canonique) {
    const ca = q.canonique(a);
    return ca !== null && ca === q.canonique(b);
  }
  const pa = lirePoly(a, q.variable ?? null), pb = lirePoly(b, q.variable ?? null);
  return pa !== null && pb !== null && egaux(pa, pb);
}

/**
 * Garde les pièges utilisables : réponse lisible, vraiment fausse (jamais égale à
 * la bonne réponse pour ces nombres-là), une seule fois par réponse.
 */
export function nettoyerPieges(q: Question): Question {
  if (!q.pieges?.length) return q;
  const gardes: Piege[] = [];
  for (const p of q.pieges) {
    const lisible = q.choix ? q.choix.includes(p.reponse) : q.canonique ? q.canonique(p.reponse) !== null : lirePoly(p.reponse, q.variable ?? null) !== null;
    if (!lisible) continue;
    if (q.verifier(p.reponse).statut !== 'faux') continue;
    if (gardes.some((g) => memeReponse(q, g.reponse, p.reponse))) continue;
    gardes.push(p);
  }
  const { pieges: _, ...reste } = q;
  return gardes.length ? { ...reste, pieges: gardes } : reste;
}

/** Piège reconnu dans une réponse fausse, s'il y en a un. */
export function reconnaitrePiege(q: Question, saisie: string): Piege | undefined {
  if (!q.pieges?.length || q.verifier(saisie).statut === 'juste') return undefined;
  return q.pieges.find((p) => memeReponse(q, saisie, p.reponse));
}
