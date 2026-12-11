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
chronomètre facultatif et défi du jour. « Course aux nombres » : les épreuves du concours,
de 2016 à 2026, contre la montre ou à l'entraînement. Un renard animé, que l'on peut masquer,
accompagne et encourage l'élève. Trois univers, au choix dans le bandeau : kawaii (le
renard), rétro gaming (un héros) et scientifique (un vieux professeur). Chaque thème a aussi son cours (explication, règle,
méthode, exemple, piège), et `/cours` les rassemble tous.

Le site existe en deux versions :

- **d'essai, en ligne** sur GitHub Pages, pour la faire tester : 100 % statique (Astro +
  TypeScript + Tailwind CSS). L'élève crée son « jardin » (un pseudo, sans mot de passe) ;
  sa progression reste dans son navigateur, sur son appareil ;
- **complète, en local** : la même plus un petit serveur, avec de vrais comptes et une base
  de données.

Dans les deux, l'élève voit l'état de chaque notion, une note de difficulté et des conseils
de cours et d'exercices.

## Installation

```sh
npm install
```

Node 22.13 ou plus récent est nécessaire (la version locale utilise `node:sqlite`,
qui affiche un avertissement « experimental » sans conséquence).

## Développement

```sh
npm run dev        # http://localhost:4321, avec les comptes et la progression
npm test           # tests Vitest (parseur, formes, générateurs)
npm run typecheck  # vérification TypeScript
```

## Version locale : comptes et progression

```sh
npm run local               # construit le site et l'ouvre sur http://localhost:4322
npm run local -- --reseau   # aussi pour les autres appareils de la maison (tablette…)
```

Un élève ne peut pas s'inscrire seul : un adulte crée son compte depuis le terminal (voir plus
bas), puis l'élève se connecte avec son pseudo et son mot de passe. Le compte retient aussi son univers : il le retrouve en se connectant, et peut
en changer quand il veut sans rien perdre. Sans compte, le site marche, mais rien n'est enregistré. Tout est dans un seul fichier,
`donnees/maths5e.sqlite` : pour le sauvegarder, arrêter le site et copier le dossier
`donnees/`. Il n'est jamais envoyé sur GitHub.

Gérer les comptes (nouvel élève, mot de passe oublié…) :

```sh
npm run comptes                                  # liste
npm run comptes -- creer <pseudo>                # nouveau compte, donne son mot de passe
npm run comptes -- mot-de-passe <pseudo>         # en donne un nouveau
npm run comptes -- supprimer <pseudo> --oui      # efface le compte et sa progression
```

Avec `--reseau`, les mots de passe circulent sans chiffrement (http) : à réserver au
réseau de la maison. Ne pas exposer ce serveur sur Internet.

## Build

```sh
npm run build
```

Le build produit dans `dist/` **une page par écran** (plus de 400), chacune avec son adresse :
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
- `src/lib/course/`, `src/scripts/course.ts`, `src/pages/course-aux-nombres/` : la Course aux nombres (sujets, correction, déroulé)
- `src/lib/lecons/` : les cours, une leçon par thème ; `src/pages/cours.astro` : leur sommaire
- `src/lib/decors.ts`, `src/components/Decor.astro`, `src/styles/decor.css` : décors (étoiles, cerf-volant, paysage…)
- `src/univers/` : les trois univers, un dossier chacun (style, dessins, compagnon) ; `src/lib/univers.ts` : leur liste et leurs mots ; `public/univers/` : leurs images, découpées par `scripts/univers.py`
- `serveur/` : version locale, base SQLite, comptes et API ; `src/lib/essai.ts` : la même chose dans le navigateur, pour la version d'essai ; `src/lib/suivi.ts` : état des notions, difficultés, conseils
- `CREDITS.md` : origine et droits des dessins et des polices
- `scripts/relatif.mjs` : rend les liens relatifs après le build
