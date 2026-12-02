# Maths 5e : s'entraîner en autonomie

Exercices générés au hasard pour s'entraîner en autonomie (programme de 5e
2026-2027). 38 thèmes en trois domaines : Nombres et calculs (opérations,
relatifs, fractions, puissances, calcul littéral), Données, probabilités,
proportionnalité (proportionnalité, statistiques, probabilités, fonctions) et
Espace et géométrie (repérage, aires et conversions, solides, triangles et
angles, symétrie centrale). Cinq paliers (Découverte, Facile, Moyen, Difficile,
Défi), séries de 10 questions, fiches méthode, indices, correction détaillée,
bilan de cours en fin de série. Certaines questions se répondent au clic sur une
figure (placer un point, cocher des cases), au doigt ou au clavier. Mode
« Automatismes » : questions courtes (tables, carrés, décimaux, fractions,
pourcentages, divisibilité, droites graduées, probabilités, symétries),
chronomètre facultatif et défi du jour. Rien n'est enregistré : pas de compte,
pas de score gardé, chaque série est indépendante. Site 100 % statique : Astro +
TypeScript, sans backend.

## Installation

```sh
npm install
```

Node 22.12 ou plus récent est nécessaire.

## Développement

```sh
npm run dev        # http://localhost:4321
npm test           # tests Vitest (parseur, formes, générateurs)
npm run typecheck  # vérification TypeScript
```

## Build

```sh
npm run build
```

Le build produit **trois pages autonomes**, une par domaine, chacune contenant son
HTML, son CSS et son JavaScript (sans autre fichier) :

- `dist/index.html` : accueil, Nombres et calculs, automatismes ;
- `dist/donnees.html` : Données, probabilités, proportionnalité ;
- `dist/geometrie.html` : Espace et géométrie.

Les pages se lient entre elles par des liens relatifs (`geometrie.html#aires`).
Elles sont aussi copiées à la racine du projet : on peut ouvrir `index.html`
directement dans le navigateur, sans serveur.

## Déploiement

- **FTP (o2switch ou autre hébergement)** : déposer les trois fichiers
  `dist/index.html`, `dist/donnees.html` et `dist/geometrie.html` ensemble, à la
  racine ou dans n'importe quel sous-dossier (par ex. `/maths/`). Aucun chemin à
  configurer.
- **GitHub Pages** : chaque push sur `main` lance le workflow
  `.github/workflows/deploy.yml` (tests, build, publication).
  Le site est à l'adresse <https://waner1er.github.io/maths-cinquieme/>.

## Organisation

- `src/lib/parser.ts` : parseur maison (x ou n, degré ≤ 2, décimaux, multiplication implicite, puissances)
- `src/lib/forme.ts` : vérification de forme (réduite, développée, factorisée)
- `src/lib/generators/` : un générateur par thème, `generate(niveau)` → `{ enonce, reponseAttendue, verifier, correction }`
- `docs/` : historique du projet et plan d'évolution
- `src/scripts/app.ts` : interface (thème, niveau, exercices)
- `src/lib/catalogue.ts` : tous les thèmes (titres, chapitres, notions) ; `src/lib/domaines/` : générateurs et fiches de chaque page
- `scripts/inline.mjs` : regroupe et intègre le JS dans chaque page après le build
