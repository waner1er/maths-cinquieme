# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Une élève de 13 ans, en classe de 5e, qui s'entraîne seule en maths, le plus souvent sur ordinateur (réponse du 11 décembre 2026). Le site doit aussi marcher sur tablette et téléphone.

## Product Purpose

Faire travailler tout le programme de maths de 5e 2026-2027 avec des exercices tirés au hasard, corrigés tout de suite et expliqués. C'est réussi si l'élève sait d'elle-même quoi travailler, comprend ses erreurs et a envie de revenir.

## Positioning

Le site couvre le programme de 5e 2026-2027 en 45 thèmes, sur cinq paliers, avec une correction pas à pas qui reconnaît les erreurs typiques. Un compagnon accompagne l'élève et réagit à ce qu'elle fait. Elle choisit l'univers du site : kawaii, rétro gaming ou scientifique.

## Operating Context

- Quatre domaines : Nombres et calculs (5 chapitres), Données, probabilités, proportionnalité (4), Espace et géométrie (5), Pensée informatique (4). À côté, un mode Automatismes et un défi du jour.
- Parcours : domaine, chapitre, thème, palier, série de 10 questions, bilan de fin de série.
- Chaque thème a son cours, à lire avant ou après les exercices ; `/cours` les liste tous.
- Le site garde les réponses de l'élève qui le veut, note la difficulté de chaque notion pour elle et lui conseille un cours ou une série. En local (décision 9) : un compte, avec un pseudo et un mot de passe, sans nom ni adresse mail. En ligne (décision 10) : un jardin, avec un pseudo, gardé dans son navigateur. Sans l'un ni l'autre, tout marche, mais rien n'est enregistré.
- La version en ligne, sur GitHub Pages, sert à faire tester le site par des proches.

## Capabilities and Constraints

- En ligne : site statique Astro et TypeScript, une page par écran. La version locale y ajoute un serveur Node sans dépendance (`serveur/`) et une base SQLite. Il marche en FTP, dans n'importe quel sous-dossier, et sur GitHub Pages, sans rien charger d'un autre site : polices comprises.
- Adresses classiques, sans `#` ni `.html` : `/domaine/chapitre/theme/niveau`, chaque morceau étant le nom affiché à l'écran. Changer un titre change donc son adresse. Les identifiants de thèmes font marcher les adresses d'avant (`#reduire/rouge`) : ne jamais les renommer.
- Demander un indice fait passer la question à un demi-point : l'élève doit toujours le savoir avant de cliquer.
- En cas de choix à faire, la logique du code présent fait foi.

## Brand Commitments

- Nom : « Maths 5e ».
- Trois univers, au choix dans le bandeau, bien séparés (décision 11) : kawaii (le renard), rétro gaming (un héros de vieux jeu vidéo), scientifique (un vieux professeur à lunettes). Chacun a son décor, ses couleurs et son compagnon ; rien de kawaii dans les deux autres. Kawaii est celui du départ : la suite de cette liste le décrit.
- Ambiance demandée : kawaii, pastel, minimaliste ; lisible pour un usage scolaire. Le site doit avoir ses propres attributs et ne pas avoir l'air généré.
- Fond blanc cassé `#FDFBF7` à petits pois, cartes blanches très arrondies à bordure pastel fine et ombre douce.
- Accents : rose poudré `#FFB7B2`, vert menthe `#B5EAD7`, lavande `#C7CEEA`, jaune vanille `#FFDAC1`. Texte gris anthracite doux (slate-700).
- Polices : Fredoka pour les titres, Nunito pour le texte.
- Navigation en pilules avec un léger rebond ; cartes façon fiche de révision ; puces en étoiles ou en cœurs.
- Le renard, en bas à droite, encourage régulièrement et donne aides, corrections et points de cours dans sa bulle. Au clic, il propose un petit menu. Il ne se fâche jamais et ne gêne jamais la réponse. Les deux autres compagnons suivent les mêmes règles et ont les mêmes 23 émotions.
- Une version de nuit, douce, dans le même thème.

## Evidence on Hand

- `src/lib/catalogue.ts` : les 45 thèmes, leurs résumés et les attendus du programme.
- `src/lib/renard.ts` : le renard animé et ses 23 émotions, dessin original (CREDITS.md).
- `public/univers/` : les images des univers rétro et scientifique ; origine et droits dans CREDITS.md. Ne pas nommer de jeu existant.
- Aucun témoignage, aucun chiffre d'usage : ne pas en inventer.

## Product Principles

1. L'élève choisit seule : à chaque écran, elle voit où elle est et ce qu'elle peut faire ensuite.
2. Une erreur est une occasion d'apprendre : jamais de reproche, toujours une explication.
3. Le décor ne passe jamais devant l'exercice.
4. Ce qui coûte des points est annoncé avant le clic.

## Accessibility & Inclusion

Tout doit rester utilisable au clavier et au lecteur d'écran, y compris les figures interactives. Respecter `prefers-reduced-motion`. La couleur n'est jamais la seule indication.
