// La base de données de la version locale : un seul fichier SQLite, donnees/maths5e.sqlite,
// que Node sait lire sans rien installer (node:sqlite). Il reste sur cet ordinateur.
import { chmodSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

export const CHEMIN_BDD = process.env.MATHS_BDD ?? resolve(dirname(fileURLToPath(import.meta.url)), '../donnees/maths5e.sqlite');

// Une étape par version du schéma : ne jamais modifier une étape déjà publiée, en ajouter une.
const ETAPES = [
  `CREATE TABLE eleves (
     id INTEGER PRIMARY KEY,
     pseudo TEXT NOT NULL,
     cle TEXT NOT NULL UNIQUE,            -- pseudo en minuscules : Léa et léa sont le même compte
     empreinte TEXT NOT NULL,             -- mot de passe haché (scrypt), jamais en clair
     avatar TEXT NOT NULL,
     cree_le INTEGER NOT NULL
   ) STRICT;
   CREATE TABLE sessions (
     jeton TEXT PRIMARY KEY,              -- empreinte du jeton gardé dans le cookie
     eleve INTEGER NOT NULL REFERENCES eleves ON DELETE CASCADE,
     expire_le INTEGER NOT NULL
   ) STRICT;
   CREATE TABLE series (
     eleve INTEGER NOT NULL REFERENCES eleves ON DELETE CASCADE,
     id TEXT NOT NULL,
     theme TEXT,                          -- NULL : automatismes mélangés, défi du jour
     niveau TEXT,                         -- NULL : défi du jour
     mode TEXT NOT NULL,
     taille INTEGER NOT NULL,
     le INTEGER NOT NULL,
     ressenti INTEGER,                    -- 1 facile, 2 juste bien, 3 difficile
     PRIMARY KEY (eleve, id)
   ) STRICT;
   CREATE TABLE reponses (
     eleve INTEGER NOT NULL,
     serie TEXT NOT NULL,
     rang INTEGER NOT NULL,
     notion TEXT NOT NULL,
     niveau TEXT NOT NULL,
     points REAL NOT NULL,                -- 0, 0.5 (avec un indice) ou 1
     indices INTEGER NOT NULL,
     piege TEXT,
     duree INTEGER NOT NULL,              -- millisecondes
     le INTEGER NOT NULL,
     PRIMARY KEY (eleve, serie, rang),
     FOREIGN KEY (eleve, serie) REFERENCES series (eleve, id) ON DELETE CASCADE
   ) STRICT;
   CREATE INDEX reponses_recentes ON reponses (eleve, le);
   CREATE TABLE cours_lus (
     eleve INTEGER NOT NULL REFERENCES eleves ON DELETE CASCADE,
     theme TEXT NOT NULL,
     le INTEGER NOT NULL,
     PRIMARY KEY (eleve, theme)
   ) STRICT;`,
  // L'univers de l'élève (src/lib/univers.ts). NULL : compte d'avant les univers, pas encore choisi.
  'ALTER TABLE eleves ADD COLUMN univers TEXT;',
];

/** Ouvre la base (la crée au besoin) et met son schéma à jour. */
export function ouvrirBdd(chemin = CHEMIN_BDD) {
  const enMemoire = chemin === ':memory:';
  if (!enMemoire) mkdirSync(dirname(chemin), { recursive: true, mode: 0o700 });
  const neuve = !enMemoire && !existsSync(chemin);
  const bdd = new DatabaseSync(chemin);
  if (neuve) chmodSync(chemin, 0o600);
  bdd.exec('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 3000;');
  for (let v = Number(bdd.prepare('PRAGMA user_version').get().user_version); v < ETAPES.length; v++) {
    bdd.exec(`BEGIN; ${ETAPES[v]} PRAGMA user_version = ${v + 1}; COMMIT;`);
  }
  return bdd;
}
