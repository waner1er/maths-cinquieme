/**
 * Le compagnon de l'élève (le renard, ou celui de l'univers choisi, univers/avatars.ts) : ce qu'il ressent (une émotion de renard.ts) et
 * ce qu'il dit (une petite bulle) à chaque moment de l'exercice.
 *
 * Module pur : pas de DOM, pas de minuterie. L'heure est donnée à chaque appel,
 * l'état s'en déduit. L'affichage est dans scripts/avatar.ts.
 *
 * Le renard ne se fâche jamais et n'est jamais triste devant une erreur : il dit
 * « oups », puis il explique. De temps en temps, quand rien d'autre ne se passe, il
 * encourage (voir `encourager`).
 */
import type { NomEmotion } from './renard';

export type Evenement =
  | 'arrivee' // ouverture d'une page
  | 'retour' // l'élève le réaffiche après l'avoir masqué
  | 'reveil' // premier geste après s'être endormi
  | 'repos' // accueil, choix du niveau…
  | 'question'
  | 'defi'
  | 'chrono'
  | 'juste'
  | 'justeIndice'
  | 'presque'
  | 'illisible'
  | 'faux'
  | 'fauxEnCourse' // Course aux nombres : il le dit, sans faire perdre de temps
  | 'indice'
  | 'fiche'
  | 'ficheFermee'
  | 'encouragement' // de temps en temps, sans raison particulière
  | 'courage' // série terminée, moins de la moitié des points
  | 'victoire'
  | 'champion';

interface Reaction {
  /** Émotions à la suite (durée en secondes) ; ensuite, retour au repos. */
  etapes: readonly (readonly [NomEmotion, number])[];
  /** Phrases possibles : une seule est tirée, jamais deux fois la même de suite. */
  bulles?: readonly string[];
  /** N'interrompt pas un salut en cours : passe après lui. */
  apresSalut?: boolean;
}

const REFLECHIT = ['reflechit', 6.4] as const;

export const REACTIONS: Record<Evenement, Reaction> = {
  arrivee: { etapes: [['salut', 4.2]], bulles: ['Salut ! On s’entraîne ensemble ?', 'Te voilà ! On s’y met ?', 'Salut ! Je t’accompagne.'] },
  retour: { etapes: [['salut', 2.8]], bulles: ['Me revoilà !'] },
  reveil: { etapes: [['salut', 2.8]], bulles: ['Te revoilà !', 'Oh, je m’étais endormi…'] },
  repos: { etapes: [], apresSalut: true },
  question: { etapes: [REFLECHIT], bulles: ['Prends ton temps.', 'Lis bien la consigne.', 'Je cherche avec toi.', 'Un brouillon peut t’aider.'], apresSalut: true },
  defi: { etapes: [['determine', 4.8], REFLECHIT], bulles: ['Un défi ? On va tout donner !', 'Concentration… c’est parti !'], apresSalut: true },
  chrono: { etapes: [['stresse', 3.6]], bulles: ['Le chrono tourne… respire !', 'Vite, mais sans paniquer !'], apresSalut: true },
  juste: { etapes: [['content', 4]], bulles: ['Bien joué !', 'Oui, c’est ça !', 'Exactement !', 'Super, continue !', 'Tu assures !'] },
  justeIndice: { etapes: [['content', 4]], bulles: ['Bien vu, merci l’indice !', 'Tu as su t’en servir !'] },
  presque: { etapes: [['encourage', 4.8]], bulles: ['Tu y es presque !', 'Encore un petit effort !', 'Tout près ! Regarde le message.'] },
  illisible: { etapes: [['encourage', 4.8]], bulles: ['Je n’arrive pas à lire. Réessaie !', 'Vérifie ce que tu as écrit.'] },
  faux: { etapes: [['oups', 2], ['explique', 8]], bulles: ['Oups ! On regarde la correction ?', 'Pas grave, on apprend comme ça.', 'Ça arrive ! Lis l’explication.'] },
  fauxEnCourse: { etapes: [['oups', 2.4], REFLECHIT], bulles: ['Oups, c’est faux ! On continue.', 'Raté ! La suivante est pour toi.', 'Aïe, une erreur. On repart !'] },
  indice: { etapes: [['idee', 4.2]], bulles: ['Une idée ! Lis bien l’indice.', 'Ça devrait t’aider !'] },
  fiche: { etapes: [['lecture', Infinity]] },
  ficheFermee: { etapes: [], bulles: ['À toi de jouer !'] },
  encouragement: { etapes: [['encourage', 4.8]], bulles: ['Tu avances bien !', 'Je suis là si tu bloques.', 'Pas à pas, ça vient.', 'Une erreur, ça fait apprendre.', 'Respire, tu vas y arriver.'] },
  courage: { etapes: [['encourage', 6]], bulles: ['Jusqu’au bout, bravo !', 'On recommence ? Ça va rentrer !'] },
  victoire: { etapes: [['victoire', 7.2]], bulles: ['Série finie, bravo !', 'Et voilà, bien travaillé !'] },
  champion: { etapes: [['champion', 9.6]], bulles: ['Sans faute ! Chapeau !', '10 sur 10, quel exploit !'] },
};

/** Durée d'affichage d'une bulle. */
export const DUREE_BULLE = 6000;
/** Temps de silence avant un encouragement. */
export const PAUSE_ENCOURAGEMENT = 45_000;
/** Sans aucun geste : au bout de deux minutes il bâille, puis il s'endort. */
export const AVANT_BAILLE = 120_000;
export const DUREE_BAILLE = 6000;

export interface Humeur {
  emotion: NomEmotion;
  /** Heure à laquelle cette émotion a commencé (début de sa boucle). */
  debut: number;
  /** Texte de la bulle, vide s'il n'y en a pas. */
  bulle: string;
}

/** Réaction à la fin d'une série : sans faute sur 10, la coupe ; sous la moitié, un encouragement plutôt qu'une fête. */
export function evenementFin(score: number, taille: number): Evenement {
  if (score === taille && taille >= 10) return 'champion';
  return score / taille >= 0.5 ? 'victoire' : 'courage';
}

export class Compagnon {
  private plan: { emotion: NomEmotion; debut: number; fin: number }[] = [];
  private bulle = { texte: '', fin: 0 };
  private derniereBulle = '';
  /** Dernier geste de l'élève. */
  private geste: number;
  /** Fin de sa dernière phrase. */
  private parole: number;
  /** Début du repos en cours, s'il n'y a plus rien de prévu. */
  private depuis: number;

  constructor(
    maintenant = 0,
    private readonly hasard: () => number = Math.random,
    /** Phrases de l'univers en cours (univers/avatars.ts), à la place de celles du renard. */
    public phrases: Partial<Record<Evenement, readonly string[]>> = {},
  ) {
    this.geste = maintenant;
    this.parole = maintenant;
    this.depuis = maintenant;
  }

  /**
   * `parler` : false pour réagir sans bulle. `texte` : ce qu'il dit, à la place d'une
   * de ses phrases (indice, point du cours) ; il reste affiché jusqu'à la réaction suivante.
   */
  reagir(evenement: Evenement, maintenant: number, parler = true, texte?: string): void {
    const actuelle = this.humeur(maintenant).emotion;
    // La fenêtre se ferme aussi quand on change de vue : le renard est alors déjà passé à autre chose.
    if (evenement === 'ficheFermee' && actuelle !== 'lecture') return;
    const { etapes, apresSalut } = REACTIONS[evenement];
    const bulles = this.phrases[evenement] ?? REACTIONS[evenement].bulles;
    const salut = apresSalut && actuelle === 'salut' ? this.plan.filter((p) => p.emotion === 'salut') : [];
    let debut = salut.at(-1)?.fin ?? maintenant;
    this.geste = maintenant;
    this.depuis = debut;
    this.plan = [...salut];
    for (const [emotion, secondes] of etapes) {
      const fin = debut + secondes * 1000;
      this.plan.push({ emotion, debut, fin });
      debut = fin;
    }
    if (!salut.length) this.bulle = texte ? { texte, fin: Infinity } : { texte: parler && bulles ? this.tirer(bulles) : '', fin: maintenant + DUREE_BULLE };
    this.parole = this.bulle.texte ? Math.min(this.bulle.fin, maintenant + DUREE_BULLE) : maintenant;
  }

  /**
   * Encourage l'élève s'il se tait depuis un moment, qu'il est au repos et qu'elle est
   * encore là. Rend vrai s'il vient de parler.
   */
  encourager(maintenant: number): boolean {
    const { emotion, bulle } = this.humeur(maintenant);
    if (emotion !== 'neutre' || bulle || maintenant - this.parole < PAUSE_ENCOURAGEMENT) return false;
    // Parler tout seul n'est pas un geste de l'élève : il finira quand même par s'endormir.
    const geste = this.geste;
    this.reagir('encouragement', maintenant);
    this.geste = geste;
    return true;
  }

  /** L'élève a bougé, cliqué ou tapé. Rend vrai si le renard dormait ou bâillait. */
  activite(maintenant: number): boolean {
    const { emotion } = this.humeur(maintenant);
    if (emotion === 'dort') this.reagir('reveil', maintenant);
    else if (emotion === 'baille') this.depuis = maintenant;
    this.geste = maintenant;
    return emotion === 'dort' || emotion === 'baille';
  }

  humeur(maintenant: number): Humeur {
    const bulle = maintenant < this.bulle.fin ? this.bulle.texte : '';
    const prevue = this.plan.find((p) => maintenant < p.fin);
    if (prevue) return { emotion: prevue.emotion, debut: prevue.debut, bulle };
    const baille = this.geste + AVANT_BAILLE;
    const dort = baille + DUREE_BAILLE;
    if (maintenant >= dort) return { emotion: 'dort', debut: dort, bulle };
    if (maintenant >= baille) return { emotion: 'baille', debut: baille, bulle };
    return { emotion: 'neutre', debut: Math.max(this.depuis, this.plan.at(-1)?.fin ?? 0), bulle };
  }

  /**
   * Délai avant le prochain changement d'émotion ou de bulle (Infinity : aucun).
   * Sert quand le renard est en image fixe : inutile de le redessiner sans cesse.
   */
  prochain(maintenant: number): number {
    const heures = [this.geste + AVANT_BAILLE, this.geste + AVANT_BAILLE + DUREE_BAILLE, ...this.plan.map((p) => p.fin), ...(this.bulle.texte ? [this.bulle.fin] : [])];
    return Math.min(...heures.filter((h) => h > maintenant), Infinity) - maintenant;
  }

  private tirer(bulles: readonly string[]): string {
    const choix = bulles.length > 1 ? bulles.filter((b) => b !== this.derniereBulle) : bulles;
    return (this.derniereBulle = choix[Math.floor(this.hasard() * choix.length)]);
  }
}
