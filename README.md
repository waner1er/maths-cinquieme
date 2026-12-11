# Maths 5e : s'entraîner en autonomie

Exercices générés au hasard pour s'entraîner en autonomie (programme de 5e
2026-2027). 45 thèmes en quatre domaines : Nombres et calculs (opérations,
relatifs, fractions, puissances, calcul littéral), Données, probabilités,
proportionnalité (proportionnalité, statistiques, probabilités, fonctions),
Espace et géométrie (repérage, aires et conversions, solides, triangles et
angles, symétrie centrale) et Pensée informatique (programmes par blocs affichés,
style Scratch : variables, entrées et sorties, boucles, conditions, lutin sur une
grille). Cinq paliers (Découverte, Facile, Moyen, Difficile,
Défi), séries de 10 questions, fiches méthode, indices, correction détaillée,
bilan de cours en fin de série. Certaines questions se répondent au clic sur une
figure (placer un point, cocher des cases, toucher la case d'arrivée d'un
lutin), au doigt ou au clavier. Mode
« Automatismes » : questions courtes (tables, carrés, décimaux, fractions,
pourcentages, divisibilité, droites graduées, probabilités, symétries),
chronomètre facultatif et défi du jour. Un renard animé, que l'on peut masquer,
accompagne et encourage l'élève. Rien n'est enregistré : pas de compte,
pas de score gardé, chaque série est indépendante. Site 100 % statique : Astro +
TypeScript + Tailwind CSS, sans backend.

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

Le build produit dans `dist/` **une page par écran** (354), chacune avec son adresse :
`/domaine/chapitre/theme/niveau`, par exemple
`/informatique/boucles/repeter-n-fois/facile`. Elles partagent une feuille de style et
quelques scripts (`dist/_astro/`). Il faut un serveur : ouvrir un fichier de `dist/`
directement depuis le disque ne marche pas (`npm run preview` pour essayer le site
construit).

## Déploiement

- **FTP (o2switch ou autre hébergement)** : déposer tout le contenu de `dist/`, à la
  racine ou dans n'importe quel sous-dossier (par ex. `/maths/`). Aucun chemin à
  configurer : tous les liens sont relatifs.
- **GitHub Pages** : chaque push sur `main` lance le workflow
  `.github/workflows/deploy.yml` (tests, build, publication).
  Le site est à l'adresse <https://waner1er.github.io/maths-cinquieme/>.

## Organisation

- `src/lib/parser.ts` : parseur maison (x ou n, degré ≤ 2, décimaux, multiplication implicite, puissances)
- `src/lib/forme.ts` : vérification de forme (réduite, développée, factorisée)
- `src/pages/[...chemin].astro`, `src/layouts/`, `src/components/` : l'accueil (bandeau des domaines, fil à breloques, fiches) et la place du renard, en Astro et Tailwind
- `src/styles/` : `global.css` (Tailwind, polices, couleurs), `site.css` (écrans construits par `app.ts`), `figures.css` (figures mathématiques)
- `src/lib/navigation.ts`, `icones.ts`, `vignettes.ts` : adresses du site, dessins des chapitres, bout de maths de chaque fiche
- `src/lib/generators/` : un générateur par thème, `generate(niveau)` → `{ enonce, reponseAttendue, verifier, correction }`
- `docs/` : historique du projet et plan d'évolution
- `src/scripts/app.ts` : interface (thème, niveau, exercices)
- `src/lib/blocs.ts` : programmes par blocs (exécution, texte pour les lecteurs d'écran, dessin des blocs et de la grille du lutin)
- `src/lib/catalogue.ts` : tous les thèmes (titres, chapitres, notions) ; `src/lib/domaines/` : générateurs et fiches de chaque domaine
- `scripts/relatif.mjs` : rend les liens relatifs après le build
