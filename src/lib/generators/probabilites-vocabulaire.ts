/** Probabilités : vocabulaire (expérience aléatoire, issues, événements). */
import type { Question } from '../types';
import { paliers, familles } from '../paliers';
import { entier, parmi, pile, questionNombre, questionChoix } from '../outils';
import { piege } from '../pieges';
import { evenements, issues, type Evenement } from './probabilites';

const OUI_NON = ['Oui', 'Non'];

const ALEATOIRES = [
  'lancer un dé et noter le nombre obtenu',
  'tirer une carte au hasard dans un jeu bien mélangé',
  'lancer une pièce et regarder la face visible',
  'tirer au hasard un nom dans un chapeau',
  'faire tourner une roue de loterie et noter la couleur obtenue',
  'choisir un élève de la classe au hasard',
];
const PAS_ALEATOIRES = [
  'calculer 7 × 8',
  'compter les jours de la semaine',
  'regarder quel jour vient après lundi',
  'chercher le premier nombre pair après 10',
  'calculer le périmètre d’un carré de 3 cm de côté',
];

/** Expérience aléatoire ou non. */
export function aleatoire(texte: string, oui: boolean): Question {
  return questionChoix(`Est-ce une expérience aléatoire : ${texte} ?`, undefined, OUI_NON, oui ? 'Oui' : 'Non', [oui ? 'On connaît tous les résultats possibles, mais on ne peut pas savoir à l’avance lequel on obtiendra.' : 'Le résultat est connu à l’avance : il est toujours le même.', oui ? 'C’est une expérience aléatoire.' : 'Ce n’est pas une expérience aléatoire.'], {
    notion: 'experience-aleatoire',
    indices: ['Une expérience est aléatoire si on ne peut pas prévoir son résultat.', 'Si on recommence, obtient-on toujours le même résultat ?'],
  });
}

/** Une expérience et la liste de ses issues. */
export function nombreIssues(experience: string, liste: string[]): Question {
  return questionNombre(`Combien d’issues a cette expérience : ${experience} ?`, undefined, liste.length, [`Les issues sont les résultats possibles : ${liste.join(', ')}.`, `Il y en a ${liste.length}.`], {
    notion: 'experience-aleatoire',
    indices: ['Une issue est un résultat possible de l’expérience.', 'Écris la liste de tous les résultats possibles, puis compte-les.'],
  });
}

const MOTS = ['BALLON', 'CLASSE', 'ÉCOLE', 'PROBABLE', 'CARRÉ', 'TABLEAU', 'ANANAS'];

/** Issues d'une expérience au hasard, selon le palier. */
function experience(niveau: 1 | 2 | 3): Question {
  switch (niveau === 1 ? entier(1, 2) : niveau === 2 ? entier(2, 4) : entier(3, 5)) {
    case 1:
      return pile() ? nombreIssues('lancer une pièce et regarder la face visible', ['Pile', 'Face']) : nombreIssues('lancer un dé à 6 faces et noter le nombre obtenu', ['1', '2', '3', '4', '5', '6']);
    case 2: {
      const n = parmi([4, 8, 10, 12]);
      return nombreIssues(`faire tourner une roue partagée en ${n} secteurs numérotés de 1 à ${n} et noter le numéro obtenu`, Array.from({ length: n }, (_, i) => String(i + 1)));
    }
    case 3: {
      const mot = parmi(MOTS);
      return nombreIssues(`tirer au hasard une lettre du mot ${mot} et noter la lettre obtenue`, [...new Set(mot)]);
    }
    case 4: {
      const n = parmi([3, 4]);
      const coul = ['rouge', 'bleue', 'verte', 'jaune'].slice(0, n);
      return nombreIssues(`tirer une boule dans une urne qui contient des boules ${coul.slice(0, -1).join(', ')} et ${coul[n - 1]}, et noter sa couleur`, coul);
    }
    default:
      return nombreIssues('lancer deux pièces l’une après l’autre et noter les deux faces', ['Pile-Pile', 'Pile-Face', 'Face-Pile', 'Face-Face']);
  }
}

/** Nombre d'issues qui réalisent un événement (dé à n faces). */
export function issuesFavorables(n: number, e: Evenement): Question {
  const l = issues(n, e);
  return questionNombre(`On lance un dé à ${n} faces, numérotées de 1 à ${n}. Combien d’issues réalisent l’événement « obtenir ${e.texte} » ?`, undefined, l.length, [`Issues qui réalisent l’événement : ${l.join(', ')}.`, `Il y en a ${l.length}.`], {
    notion: 'issues-evenement',
    indices: [`Écris les issues de 1 à ${n}, puis entoure celles qui conviennent.`, 'Une issue réalise l’événement si le nombre obtenu vérifie la condition.'],
    pieges: e.borne !== undefined ? [piege('bornes-incluses', l.length + 1, `Tu as compté le ${e.borne} : « strictement » veut dire qu’on ne le compte pas.`)] : [],
  });
}

const STATUTS = ['Certain', 'Impossible', 'Ni certain ni impossible'];

/** Événement certain, impossible, ou ni l'un ni l'autre (dé à n faces). */
export function statutEvenement(n: number, type: 0 | 1 | 2 | 3): Question {
  const k = entier(2, n - 1);
  const [presque, sauf] = pile() ? [`un nombre strictement inférieur à ${n}`, n] : [`un nombre différent de ${k}`, k];
  const [texte, statut, pourquoi] = [
    [parmi([`un nombre inférieur ou égal à ${n}`, `un nombre entre 1 et ${n}`]), 'Certain', `Toutes les issues (1 à ${n}) réalisent cet événement.`],
    [parmi([`le ${n + entier(1, 3)}`, `un nombre strictement supérieur à ${n}`, 'le 0']), 'Impossible', 'Aucune issue ne réalise cet événement.'],
    [parmi(['un nombre pair', 'un nombre impair', `le ${k}`]), 'Ni certain ni impossible', 'Certaines issues réalisent cet événement, d’autres non.'],
    [presque, 'Ni certain ni impossible', `Presque toutes les issues le réalisent, mais pas toutes : le ${sauf} ne le réalise pas.`],
  ][type];
  return questionChoix(`On lance un dé à ${n} faces, numérotées de 1 à ${n}. L’événement « obtenir ${texte} » est-il certain, impossible, ou ni l’un ni l’autre ?`, undefined, STATUTS, statut, [pourquoi, `L’événement est ${statut === STATUTS[2] ? 'ni certain ni impossible' : statut.toLowerCase()}.`], {
    notion: 'issues-evenement',
    indices: ['Un événement certain est réalisé par toutes les issues ; un événement impossible, par aucune.', `Teste les issues de 1 à ${n} une par une.`],
    pieges: type === 3 ? [piege('probable-certain', 'Certain', 'Cet événement est très probable, mais pas certain : une issue ne le réalise pas.')] : [],
  });
}

const decouverte = familles(
  () => (pile() ? aleatoire(parmi(ALEATOIRES), true) : aleatoire(parmi(PAS_ALEATOIRES), false)),
  () => issuesFavorables(6, parmi(evenements(6, false))),
  () => statutEvenement(6, parmi([0, 1, 2] as const)),
);

function vert(): Question {
  switch (entier(1, 4)) {
    case 1:
      return pile() ? aleatoire(parmi(ALEATOIRES), true) : aleatoire(parmi(PAS_ALEATOIRES), false);
    case 2:
      return experience(1);
    case 3:
      return issuesFavorables(6, parmi(evenements(6, false)));
    default:
      return statutEvenement(6, parmi([0, 1, 2] as const));
  }
}

function orange(): Question {
  switch (entier(1, 3)) {
    case 1:
      return experience(2);
    case 2: {
      const n = parmi([8, 10, 12]);
      return issuesFavorables(n, parmi(evenements(n, false)));
    }
    default:
      return statutEvenement(parmi([6, 8]), parmi([0, 1, 2, 3] as const));
  }
}

function rouge(): Question {
  switch (entier(1, 3)) {
    case 1:
      return experience(3);
    case 2: {
      const n = parmi([10, 12, 20]);
      return issuesFavorables(n, parmi(evenements(n, true)));
    }
    default:
      return statutEvenement(parmi([8, 10, 12]), 3);
  }
}

export const probabilitesVocabulaire = paliers({ decouverte, vert, orange, rouge });
