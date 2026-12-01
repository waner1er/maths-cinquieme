/**
 * Construit un générateur à cinq paliers à partir des niveaux d'un thème.
 *
 * - Découverte : le thème fournit une *famille* de questions (une fonction qui
 *   tire des nombres très simples). On en tire deux : la question, et un exemple
 *   résolu du même type avec d'autres nombres.
 * - Facile, Moyen, Difficile : les niveaux existants, inchangés.
 * - Défi : mélange des trois niveaux du thème (les thèmes voisins sont ajoutés
 *   dans themes.ts).
 */
import type { Generateur, Niveau, NiveauBase, Question } from './types';
import { alea } from './hasard';
import { cle } from './serie';
import { parmi } from './outils';
import { nettoyerPieges } from './pieges';

export type Fabrique = () => Question;

export interface Paliers {
  /** Choisit un type de question simple et renvoie la fonction qui le tire. */
  decouverte(): Fabrique;
  vert(): Question;
  orange(): Question;
  rouge(): Question;
}

/** Tire une question et un exemple résolu différent, de la même famille. */
export function avecExemple(f: Fabrique): Question {
  const q = f();
  for (let essai = 0; essai < 40; essai++) {
    const ex = f();
    if (cle(ex) !== cle(q) && ex.reponseAttendue !== q.reponseAttendue) return { ...q, exemple: ex };
  }
  // famille très petite : on accepte une réponse identique, mais jamais la même question
  for (let essai = 0; essai < 40; essai++) {
    const ex = f();
    if (cle(ex) !== cle(q)) return { ...q, exemple: ex };
  }
  throw new Error(`Pas d’exemple différent pour « ${q.enonce} ${q.expression ?? ''} »`);
}

/** Répartition du Défi : surtout Moyen et Difficile. */
export function niveauDefi(): NiveauBase {
  const r = alea();
  return r < 0.2 ? 'vert' : r < 0.6 ? 'orange' : 'rouge';
}

export const RANG: Record<NiveauBase, number> = { vert: 1, orange: 2, rouge: 3 };

/** Une liste de familles : on en choisit une au hasard. */
export const familles = (...liste: Fabrique[]) => () => parmi(liste);

export function paliers(p: Paliers): Generateur {
  function tirer(niveau: Niveau): Question {
    switch (niveau) {
      case 'decouverte':
        return avecExemple(p.decouverte());
      case 'defi': {
        const n = niveauDefi();
        return { ...p[n](), rang: RANG[n] };
      }
      default:
        return p[niveau]();
    }
  }
  return {
    generate(niveau: Niveau): Question {
      // Pièges déclarés : on ne garde que ceux qui sont vraiment faux pour ces nombres.
      return nettoyerPieges(tirer(niveau));
    },
  };
}
