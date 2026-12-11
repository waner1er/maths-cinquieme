# Historique du projet : ce qui a été fait

État au 2 décembre 2026 (lot 2, phase 0, cinq paliers, fractions et « démontrer / réfuter », fiches méthode et indices, bilan de cours ; depuis le 2 décembre, aucune progression enregistrée, voir « Plus aucune progression enregistrée » ; phase 4, automatismes et défi du jour ; phase 3, données, proportionnalité, probabilités et fonctions ; phase 5, espace et géométrie, et découpage en trois pages ; phase 6, pensée informatique, quatrième page). Le 11 décembre 2026 : un renard animé accompagne l'élève sur les quatre pages ; nouvel habillage, décors, cours et version locale avec comptes ; trois univers au choix. Toutes les phases prévues sont faites ; les pistes pour une évolution future sont dans docs/PLAN-EVOLUTION.md, section 8. Site en ligne : <https://waner1er.github.io/maths-cinquieme/>
Dépôt : <https://github.com/waner1er/maths-cinquieme>

## Objectif de départ

Une petite application 100 % statique pour qu'une élève de 5e s'entraîne seule sur
deux chapitres du nouveau programme (rentrée 2026) : **les puissances** et **le calcul
littéral**. Exercices générés au hasard, trois niveaux de difficulté, correction
détaillée, sans compte ni serveur.

## Pile technique

| Élément | Choix |
|---|---|
| Générateur de site | Astro 7.4.13, sortie statique |
| Langage | TypeScript, sans framework UI (DOM natif) |
| Tests | Vitest 5.1.2 |
| Typage | TypeScript 7.0.2 (`npm run typecheck`) |
| Hébergement | GitHub Pages (déploiement automatique), compatible FTP (o2switch) |
| Dépendances externes à l'exécution | aucune |

## Architecture

```
src/
  pages/index.astro          accueil, Nombres et calculs, automatismes (index.html)
  pages/donnees.astro        Données, probabilités, proportionnalité (donnees.html)
  pages/geometrie.astro      Espace et géométrie (geometrie.html)
  pages/informatique.astro   Pensée informatique (informatique.html)
  layouts/Page.astro         mise en page commune aux quatre pages
  scripts/app.ts             interface : thèmes, niveaux, exercices, score, figures interactives
  scripts/avatar.ts          le renard à l'écran : dessin animé, bulle, bouton pour le masquer
  scripts/page-*.ts          point d'entrée de chaque page : enregistre son domaine, puis demarrer()
  styles/global.css          styles (mobile d'abord, couleur du niveau en accent)
  lib/
    parser.ts                parseur d'expressions maison
    forme.ts                 vérification de forme (réduite, développée, factorisée…)
    format.ts                écriture française des nombres et des expressions
    outils.ts                hasard + vérificateurs réutilisables
    types.ts                 Niveau, Question, Verdict, Generateur, Theme
    serie.ts                 série de 10 questions sans doublon, triée par difficulté ; aperçus
    paliers.ts               cinq paliers à partir des niveaux d'un thème (Découverte, Défi)
    progression.ts           suggestion de palier d'après la série qui vient d'être jouée
    fractions.ts             outils des fractions : vérification exacte d'une réponse, simplification
    catalogue.ts             les 38 thèmes et 9 automatismes sans générateurs (titres, chapitres, notions) ; page de chaque thème
    registre.ts              thèmes jouables sur la page (remplis par domaines/) ; Défi avec les thèmes voisins
    domaines/                générateurs et fiches de chaque page (nombres, donnees, geometrie, informatique ; tous : pour les tests)
    themes.ts                registre complet (tous les domaines), pour les tests
    figures.ts               figures SVG (barres, disque, urne, roue, courbe) et tableaux, avec leur description
    figures-geo.ts           figures de géométrie : repère, quadrillage, aires, solides, patrons, angles, triangle
    clic.ts                  réponses au clic : nœud ou case sous le clic, codage, coordonnées
    blocs.ts                 programmes par blocs : exécution (et pièges), texte lu par les lecteurs d'écran, blocs HTML, grille du lutin
    mesures.ts               réponses avec π (exacte ou arrondi annoncé), unités
    automatismes.ts          série mélangée des automatismes, défi du jour (graine = date)
    chrono.ts                chronomètre des automatismes (réglage de la visite, désactivé par défaut)
    renard.ts                dessin du renard (23 émotions, pantin SVG animé)
    compagnon.ts             réactions du renard : quelle émotion, quelle phrase, pendant combien de temps
    score.ts                 points d'une série : 1 point, ou un demi-point après un indice
    cours/                   fiches méthode, une par notion, rangées par chapitre (donnees.ts : phase 3, geometrie.ts : phase 5) ; base.ts : registre des fiches
    generators/              un fichier par thème (auto-*.ts : automatismes)
tests/
  parser.test.ts             parseur et formes
  generators.test.ts         générateurs (tirages massifs)
  fractions-demontrer.test.ts  fractions et démontrer / réfuter, palier par palier
  cours-indices.test.ts    notions, fiches, indices, demi-point, typographie
  pieges-bilan.test.ts     pièges, série ciblée, bilan de fin de série
  progression.test.ts      suggestion de palier
  automatismes.test.ts     automatismes, série mélangée, défi du jour, chronomètre, aucun stockage
  donnees.test.ts          phase 3 : registre, calcul exact, réponses recalculées, figures
  geometrie.test.ts        phase 5 : registre, clic, π, réponses recalculées, patrons, symétries
  informatique.test.ts     phase 6 : registre, réponses recalculées par un interpréteur écrit dans le test, accessibilité, pièges
  pages.test.ts            une page ne connaît que les thèmes et fiches de son domaine (pages-informatique.test.ts : informatique.html)
  renard.test.ts, compagnon.test.ts  dessin du renard ; ses réactions, dans l'ordre et à l'heure
scripts/relatif.mjs          post-build : liens relatifs, pour marcher dans un sous-dossier
.github/workflows/deploy.yml tests + build + publication GitHub Pages
```

**Une seule page HTML** (au début ; depuis le 11 décembre 2026, une page par écran : voir
« Adresses classiques »). L'accueil, le choix du niveau et l'exercice sont trois vues
de la même page, pilotées par l'ancre de l'URL :

- `#` : grille des thèmes
- `#reduire` : choix du niveau pour un thème
- `#reduire/rouge` : série de 10 questions (niveaux : `decouverte`, `vert`, `orange`,
  `rouge`, `defi`)
- `#priorites/vert/priorites-produit` : série ciblée de 5 questions sur une notion
- `#automatismes` : mode Automatismes ; `#automatismes/vert` : série mélangée au palier
  donné ; `#automatismes/jour` : défi du jour ; `#auto-tables` (et les six autres
  automatismes) : se jouent comme des thèmes (`#auto-tables/rouge`)
- toute autre adresse (dont les anciennes `#mes-erreurs`, `#tableau-de-bord`,
  `#profils`) : l'accueil

Après `astro build`, `scripts/inline.mjs` met le JavaScript directement dans
`dist/index.html` (le CSS l'est déjà par Astro). Le résultat est **un fichier unique
d'environ 44 Ko** qui fonctionne :

- dans n'importe quel sous-dossier d'un hébergement FTP, sans configuration ;
- sur GitHub Pages (sous-chemin `/maths-cinquieme/`) ;
- ouvert directement depuis le disque (`file://`), d'où la copie à la racine du projet.

## Fonctionnalités

### Les 8 thèmes

| # | Thème | Vert (facile) | Orange (moyen) | Rouge (difficile) |
|---|---|---|---|---|
| 1 | Carrés et cubes | a² (0 à 12), 10³, écrire un carré sous forme a² | priorités avec puissances, (a + b)², écrire un cube | pièges k × a², a² + b², décimaux 0,5³, (−a)² |
| 2 | Substitution | ax + b, x² + b | ax² + b, k(x + b), x négatif | ax² + bx + c, x décimal, piège 2x² |
| 3 | Somme ou produit ? | 3(x + 2), 3x + 2, x + 5 | x² + 1, (x + a)(x + b), x(x + a) | a(x + b) + c, ax², parenthèses avec additions |
| 4 | Vrai ou faux | 2(x + 3) = 2x + 3, x + x = x² | k(x − b), 3x × 2x, x² = 2x | (x + 1)² = x² + 1, (3x)² = 3x², décimaux, signe − devant parenthèse |
| 5 | Développer / factoriser | k(x ± b) dans les deux sens | k(ax + b), k négatif, facteur commun non évident | décimaux, x(x + b), kx(ax + b), double développement |
| 6 | Réduire | ax + bx, ax − bx | termes en x et nombres mélangés, résultat négatif | décimaux, termes en x², termes qui s'annulent |
| 7 | Équations | x + b = c, ax = c | solutions négatives, a négatif | décimaux, b + x = c, c = ax |
| 8 | Motifs évolutifs | nombre de carrés à l'étape 4 à 6 | étape 10, 20, 50 ou formule en n | motifs en n² et n² + n, étape 100 ou 200 |

Les motifs sont dessinés en SVG à partir de 8 modèles (double rangée, équerre, croix,
T, ligne et tour, carré, rectangle, cadre). Les étapes 1 à 3 sont affichées.

### Correction des réponses

**Parseur maison** (`src/lib/parser.ts`), sans bibliothèque :

- nombres entiers et décimaux, avec virgule ou point ;
- `+`, `−` (et `-`, `–`), `×`, `*`, `·`, `/`, `÷` ;
- multiplication implicite : `3x`, `2(x+1)`, `x(x+3)`, `(x+1)(x+2)` ;
- puissances : `x²`, `x³`, `x^2`, `2^(3)` ;
- variable `x` ou `n` ; en mode numérique, `x` est lu comme un signe ×
  (« 2x3 » = 6) ;
- `−3²` vaut −9 et `(−3)²` vaut 9, comme le veut la convention.

L'expression est ramenée à ses coefficients (a·x² + b·x + c), ce qui permet de
reconnaître toute écriture équivalente (`6 + 3x` = `3x + 6`). Les saisies illisibles
donnent un message précis (« Il manque une parenthèse fermante », etc.).

**Vérification de forme** (`src/lib/forme.ts`) :

| Exercice | Accepté | Message si la valeur est juste mais pas la forme |
|---|---|---|
| Substitution, motifs (formule) | toute expression équivalente | aucun |
| Réduire | une somme de termes simples, un seul par degré | « Juste, mais pas encore réduite » |
| Développer | sans parenthèses et réduite | « pas encore développée » / « pas encore réduite » |
| Factoriser | un produit k(…) | « pas encore factorisée » |
| Factoriser, cas incomplet | — | « on peut encore factoriser » (3(2x + 4), 3(x² + 2x)) |
| Écrire sous forme de puissance | a² ou a³ | « écris-le comme une puissance » |

Une réponse « presque juste » ou illisible **ne fait pas perdre de point** : l'élève
peut corriger. Seule une réponse fausse compte comme une erreur et affiche la
correction étape par étape.

### Interface

- Accueil : grille des thèmes par chapitre (le meilleur score par niveau a été
  retiré le 2 décembre 2026).
- Choix du niveau : cinq gros boutons (gris, vert, orange, rouge, violet), chacun avec un
  exemple de question du thème (voir « Cinq paliers » plus bas).
- Exercice : une question à la fois, barre de progression, score en cours.
- Saisie : validation avec Entrée, mini-clavier à l'écran (x ou n, ², ³ pour les
  puissances, parenthèses, ×, −, virgule, effacer).
- Réponses par boutons pour « Somme ou produit ? » et « Vrai ou faux ».
- Retour immédiat : vert si juste, sinon la bonne réponse et la correction détaillée.
- Fin de série : score sur 10, message, boutons Rejouer, Changer de niveau, Autre
  thème (plus de meilleur score ni de « Nouveau record ! » depuis le 2 décembre 2026).
- Mobile d'abord, gros caractères, mode sombre automatique, sans emojis.
- Plus rien n'est enregistré dans le navigateur depuis le 2 décembre 2026 (avant :
  meilleurs scores, puis historique, dans `localStorage`).

### Qualité des questions

- Pas de question en double dans une série (clé = consigne + expression + figure).
- Coefficients 0, 1 et −1 évités, sauf quand c'est voulu (termes qui s'annulent).
- Solutions d'équation jamais nulles.

## Tests et vérifications

- **85 tests Vitest**, tous au vert :
  - parseur : nombres, priorités, signes, multiplication implicite, puissances,
    14 saisies invalides refusées ;
  - formes réduite, développée, factorisée, puissance ;
  - pour chaque thème et chaque niveau, 400 tirages : la réponse attendue est
    acceptée, une réponse fausse refusée, aucun « NaN » ni « undefined » dans les textes ;
  - séries de 10 questions toujours distinctes ;
  - le type « somme / produit » annoncé correspond à l'analyse du parseur ;
  - le nombre de carrés de chaque motif correspond à sa formule.
- Typage TypeScript sans erreur.
- Test réel dans Chrome (headless), en `file://` et sur le site en ligne, à 390 px de
  large : navigation, réponse fausse avec correction, réponse « presque », série
  complète, enregistrement du record, aucune erreur JavaScript.

## Déploiement

- Chaque push sur `main` lance `.github/workflows/deploy.yml` : `npm ci`, tests,
  build, publication sur GitHub Pages (actions checkout v7, setup-node v7,
  upload-pages-artifact v5, deploy-pages v5, Node 24).
- GitHub Pages est activé en mode « GitHub Actions ».
- Pour le FTP : déposer `dist/index.html` seul (depuis la phase 5 : les trois pages
  `index.html`, `donnees.html`, `geometrie.html`, ensemble ; depuis la phase 6,
  avec `informatique.html` : quatre fichiers).

## Historique Git

| Commit | Contenu |
|---|---|
| `be873bd` | Première version complète |
| `1ac3751` | Retrait d'un fichier de cache d'outil commité par erreur (`.impeccable/`) |
| `f7c11f1` | Mise à jour des actions GitHub (fin de Node 20) |
| `61bb0e5` | Bloc de retour : bordure complète au lieu d'une barre latérale |

Tous les commits sont au nom de waner1er.

## Lot 2 (1er décembre 2026) : vers tout « Nombres et calculs »

Six thèmes ajoutés d'après le programme 2026-2027 (14 thèmes au total) :

| Thème | Vert | Orange | Rouge |
|---|---|---|---|
| Priorités opératoires | a + b × c, (a + b) × c | divisions, parenthèses, division par 0,5 ou 1,5 | pièges de gauche à droite (a − b + c, a ÷ b × c), crochets, division par 0,04 |
| Multiples et diviseurs | divisibilité par 3, un diviseur, premier multiple, nombre premier ≤ 30 | divisibilité par 9, nombre de diviseurs, décomposition simple | décomposition jusqu'à 300, chiffre manquant, grands multiples |
| Nombres relatifs | opposé, distance à zéro, comparer, additionner | soustraire, enchaîner, le plus petit de 4 nombres | décimaux, piège −2,2 et −2,25, parenthèses |
| Produire une formule | double, triple, carré, successeur, périmètre du carré | « double augmenté de », triple d'une somme, aire et périmètre de rectangles | trois entiers consécutifs, carré du successeur, rectangle de côté x + b, problème de prix |
| Programmes de calcul | appliquer à un entier | écrire en fonction de x, nombre négatif, remonter le programme | carré dans le programme, remonter vers un négatif ou un décimal |
| Problèmes et équations | résoudre un petit problème | choisir l'équation qui traduit le problème, ou la résoudre | décimaux, températures négatives |

Autres changements :

- L'accueil est **regroupé par chapitre** (Opérations, Nombres relatifs, Puissances,
  Calcul littéral). Les adresses et les records existants sont inchangés.
- Questions à choix : après une erreur, la bonne réponse est aussi surlignée en vert.
- Les figures de rectangles et de carrés sont générées en SVG.
- La décomposition en facteurs premiers accepte 2 × 2 × 3, 2² × 3 ou 2x2x3 ; un
  facteur non premier donne « Juste, mais 4 n'est pas premier ».
- Le clavier à l'écran propose ³ aussi pour les multiples et diviseurs.
- 126 tests (41 de plus), testés dans Chrome à 390 px ; fichier final : 69 Ko.

## Phase 0 (1er décembre 2026) : consolidation du socle

Rien ne change à l'écran ; ces fondations servent aux étapes suivantes.

- **Hasard avec graine** (`src/lib/hasard.ts`) : tous les tirages passent par `alea()`.
  `avecGraine("2026-12-01", …)` rend une série reproductible (défi du jour, tests).
- **Calcul exact en fractions** (`src/lib/rationnel.ts`, `versPolyExact`,
  `valeurExacte` dans le parseur) : 1/3 + 1/6 = 1/2 exactement, 0,1 + 0,2 = 3/10.
  `forme.ts` reconnaît une écriture fractionnaire a/b et vérifie qu'elle est
  irréductible. Le calcul décimal existant est inchangé.
- **Stockage v2** (`src/lib/stockage.ts`, clé `maths5e:v2`) : records et historique
  des séries (score, date, notions ratées), limité à 300 séries. Organisé par profil
  (un seul, « défaut », pour l'instant) pour accueillir les prénoms plus tard sans
  migration. Les anciens records sont repris automatiquement ; un JSON corrompu ou un
  stockage bloqué ne casse rien.
- **Lien avec le programme** : chaque thème liste ses attendus du programme
  2026-2027 ; les chapitres sont rattachés au domaine « Nombres et calculs ».
- **Notion des erreurs** : chaque réponse fausse est enregistrée avec sa notion
  (pour l'instant l'identifiant du thème ; les notions fines viendront avec les fiches
  de cours de la phase 1).
- 143 tests (17 de plus). Migration vérifiée dans Chrome : un ancien record 7/10 est
  bien repris, une série jouée est enregistrée au nouveau format.

## Cinq paliers de niveau (1er décembre 2026)

Décision 7 du plan d'évolution. Les identifiants `vert`, `orange`, `rouge` et les
records existants ne changent pas ; deux paliers s'ajoutent aux extrémités.

| Palier | Identifiant | Couleur | Contenu |
|---|---|---|---|
| Découverte | `decouverte` | gris | nombres très simples (jamais plus de 100, pas de décimal) ; un exemple résolu du même type, avec d'autres nombres, est affiché au-dessus de chaque question |
| Facile | `vert` | vert | inchangé |
| Moyen | `orange` | orange | inchangé |
| Difficile | `rouge` | rouge | inchangé |
| Défi | `defi` | violet | 60 % de questions du thème (20 % Facile, 40 % Moyen, 40 % Difficile), 40 % des thèmes voisins du même chapitre ; sans exemple |

Fonctionnement :

- **Générateurs** : l'interface `generate(niveau)` est conservée. Chaque thème fournit
  à `paliers()` (`src/lib/paliers.ts`) ses trois niveaux et des *familles* Découverte
  (une fonction par type de question) : la question et son exemple sont tirés dans la
  même famille, pour que l'exemple soit bien du même type.
- **Défi** : `themes.ts` ajoute les questions des thèmes voisins ; elles portent une
  étiquette « Question de : <thème> » et une erreur est comptée dans la notion de leur
  thème d'origine. Pour les chapitres d'un seul thème (Nombres relatifs, Puissances),
  le Défi mélange seulement les trois niveaux du thème.
- **Ordre des séries** : les 10 questions vont de la plus simple à la plus difficile.
  En Défi, on range d'abord par niveau d'origine ; ensuite par une difficulté estimée
  (`difficulte()` dans `serie.ts` : étapes de correction, décimaux, nombres négatifs,
  taille des nombres, opérations, puissances).
- **Écran de choix** : chaque palier montre un exemple de question du thème (consigne
  abrégée et expression). Il est tiré avec une graine fixe : toujours le même pour un
  thème, et en Défi toujours pris dans le thème lui-même.
- **Suggestion en fin de série** (`src/lib/progression.ts`, d'après l'historique du
  stockage v2) :
  - deux dernières séries du palier à 8/10 ou plus : bouton vers le palier suivant ;
    en Défi, message « ce thème est maîtrisé » ;
  - série sous 5/10 : boutons vers le palier inférieur et vers Découverte (exemples
    résolus, en attendant les fiches méthode) ; en Découverte, conseil de relire
    l'exemple.
- Accueil : cinq pastilles de record par thème.
- 319 tests (176 de plus) : pour chaque thème et chacun des cinq paliers, tirages
  massifs, séries distinctes et ordonnées, aperçu stable ; exemple résolu différent et
  du même type ; nombres simples en Découverte ; Défi mélangé et voisins du bon
  chapitre ; règles de suggestion.
- Vérifié dans Chrome headless à 390 px (`file://`) : écran de choix, Découverte avec
  réponse fausse, Défi avec question d'un thème voisin, série Facile 10/10 après une
  9/10 (suggestion Moyen), série Difficile 0/10 (suggestions Moyen et Découverte),
  records et historique enregistrés, pas de défilement horizontal, aucune erreur JS.
  Fichier final : 82 Ko.

## Phase 2, second lot (1er décembre 2026) : fractions, démontrer / réfuter

Cinq thèmes de plus (19 au total), chacun avec ses cinq paliers via `paliers()` et ses
attendus du programme dans `themes.ts`.

**Nouveau chapitre « Fractions »** (entre Nombres relatifs et Puissances, dans l'ordre du
programme), corrigé en **calcul exact** (`src/lib/fractions.ts`, sur `rationnel.ts`) :

| Thème | Découverte | Facile | Moyen | Difficile |
|---|---|---|---|---|
| Fractions égales (`fractions-egales`) | compléter 3/4 = ?/20, simplifier par 2, 5 ou 10, égales ou non | multiplier par 2 à 9, simplifier par 2, 3, 5, 10 | compléter en divisant, simplifier par 4 à 12, piège « ajouter le même nombre », plus petit dénominateur commun | grandes fractions (189/147), dénominateur commun (6 et 8), irréductible ou non |
| Comparer des fractions (`fractions-comparer`) | même dénominateur, comparer à 1 | idem, dénominateur double | dénominateur multiple, même numérateur, dénominateurs simples | dénominateurs quelconques, égalité cachée (4/6 et 6/9), la plus grande de trois |
| Additionner et soustraire (`fractions-addition`) | même dénominateur, résultat irréductible | même dénominateur, dénominateur multiple | entier ± fraction, résultat à simplifier | dénominateurs quelconques, trois fractions |
| Fraction d'une quantité (`fractions-quantite`) | 1/4 de 20, 3/5 de 35 | calcul et petit problème | ce qui reste, « quelle fraction des billes ? » | fraction restante d'une pizza, retrouver le tout |

- Réponse fractionnaire : `3/4`, `3 / 4` ou `3:4`. Valeur juste mais fraction
  simplifiable (« on peut encore simplifier »), écriture décimale ou calcul recopié
  (« une seule fraction ») : **presque**, sans perte de point. Division par 0 :
  message clair.
- Les fractions sont **affichées empilées** partout (énoncé, correction, exemples,
  boutons, écran de choix), et restent lues « 3 sur 4 » par un lecteur d'écran.
- Clavier à l'écran : touche « / » à la place de « ² » dans le chapitre Fractions.
- Boutons de choix : < = > et fractions sur une ligne, raisonnements longs en colonne
  avec un texte plus petit.

**Démontrer ou réfuter** (`demontrer`, chapitre Calcul littéral). « Vrai ou faux » teste
des égalités d'expressions en x ; ce thème porte sur des **affirmations en mots**
(parité, multiples, nombres premiers) :

- *Que peut-on conclure ?* (vraie / fausse / on ne peut pas encore conclure) après des
  essais réussis, un contre-exemple ou un calcul littéral. La correction dit si
  l'affirmation est en fait vraie (avec sa preuve) ou fausse (avec un contre-exemple).
- *Trouve un contre-exemple* : toute valeur qui réfute est acceptée ; hors de
  l'intervalle demandé ou non entière : message, sans perte de point. Contre-exemples
  « loin » (6n − 1 premier : seul n = 6 ; n² − n + 11 : n = 11) et, en Difficile,
  décimaux ou négatifs (x² > x, 2x > x).
- *Quel raisonnement démontre ?* : le calcul littéral, un seul exemple ou trois essais.
- *Réduis l'expression de la démonstration* : n + (n + 1) + (n + 2) → 3n + 3 ou
  3(n + 1) ; l'expression recopiée est « presque ».

Tests : 466 (147 de plus). Pour chaque palier de chaque nouveau thème : réponses
recalculées en exact (égalités, signe de comparaison, sommes, quantités), formes
« presque », énoncés sans fraction de type 8/4, contre-exemples acceptés et refusés
sur tout l'intervalle, démonstrations justes, variété des conclusions. Vérifié dans
Chrome headless à 390 px (`file://`) : accueil avec le chapitre Fractions, écran de
choix, réponse recopiée (presque), juste puis fausse avec correction, série complète
(9/10), boutons < = > et fractions, Découverte avec exemple résolu, contre-exemple hors
intervalle ; pas de défilement horizontal, aucune erreur JS. Fichier final : 111 Ko.

## Phase 1, premier lot (1er décembre 2026) : fiches méthode et indices

**Notions fines.** Chaque question porte l'identifiant de la notion qu'elle travaille
(champ `notion`), à la place de l'identifiant du thème : 50 notions, de 1 à 5 par
thème (liste `notions` de chaque thème dans `themes.ts`). Exemples :
`priorites-gauche-droite`, `division-decimal`, `relatifs-soustraction`,
`fractions-comparer-meme-num`, `priorites-puissance`, `substitution-carre`,
`equation-produit`, `mise-en-equation`. Les erreurs de l'historique (stockage v2)
sont désormais enregistrées par notion fine.

**Fiches méthode** (`src/lib/cours/`, un fichier par chapitre) : pour chaque notion, un
titre, la règle en une ou deux phrases et un exemple résolu. L'exemple est tiré au
hasard à chaque ouverture en réutilisant les fonctions des générateurs (correction
juste par construction), différent de la question en cours ; un bouton « Un autre
exemple » en tire un nouveau. Elles s'ouvrent dans une fenêtre (`<dialog>`) :

- **avant la série** : bouton « Revoir la méthode » sur l'écran des niveaux, avec
  toutes les fiches du thème (repliables, la première ouverte) ;
- **pendant la série** : bouton « Revoir la méthode » sous la question, avec la fiche
  de sa notion (sauf en Défi, qui se joue sans aide) ;
- **en fin de série** : la suggestion « revoir » (série sous 5/10) propose d'abord
  « Revoir la méthode », avec les fiches des notions ratées, de la plus ratée à la
  moins ratée (trois au plus), puis le palier inférieur. Après une série réussie
  mais avec des erreurs, le même bouton figure parmi les actions.

**Indices progressifs.** Chaque question a un ou deux indices : le premier rappelle
la méthode, le second donne la première étape avec les nombres de la question
(jamais la réponse). Bouton « Un indice », puis « Un autre indice ».

- Une réponse juste après un indice demandé rapporte **un demi-point** (décision 3),
  quel que soit le nombre d'indices demandés. Message : « C’est juste ! Avec un
  indice, tu gagnes un demi-point. »
- **Découverte** : le premier indice est visible d'emblée et ne coûte rien ; seul le
  second, s'il est demandé, fait passer à un demi-point.
- **Défi** : ni indice ni fiche pendant la série (« sans aide », décision 7).

**Score, records, historique.** Le score peut finir par ,5 (« 8,5 / 10 » sur l'écran
de fin, dans le compteur et sur les pastilles de l'accueil). Les records restent des
nombres sur 10 : un ancien record entier (7) est toujours lu et comparé normalement
(7,5 le bat, 7 non). Chaque série enregistre en plus `aides`, la liste des notions
réussies après un indice (champ facultatif : les séries déjà enregistrées se relisent
sans changement). Les seuils de suggestion (8/10, 5/10) fonctionnent avec les
demi-points. Le comptage est dans `src/lib/score.ts`.

**Typographie.** Espace fine insécable devant « ? », « ! », « : », « ; » et à
l'intérieur des guillemets « », appliquée au rendu à tous les textes affichés
(questions, corrections, indices, fiches, messages, boutons), au fur et à mesure de
leur ajout à la page (`typo()` dans `format.ts`, appelée par un `MutationObserver`).
Les écritures mathématiques (expressions, fractions empilées, figures) ne sont pas
touchées, ni « ?/20 » ou « 3:4 ».

Tests : 641 (175 de plus). Pour chaque thème et chacun des cinq paliers, 400 tirages :
notion présente, annoncée par le thème (ou par le thème voisin en Défi) et pourvue de
sa fiche, un ou deux indices propres qui ne recopient pas la réponse ; chaque notion
annoncée est réellement tirée. Pour chaque fiche : règle d'une ou deux phrases,
100 exemples justes, de la bonne notion et variés. Demi-point (points, série,
records, historique relu, anciens records). Typographie sur tous les textes générés.

Vérifié dans Chrome headless à 390 px (`file://`) : ancien record 7 repris, fiches du
thème avant la série, indice 1 puis 2 puis réponse juste (« Score 0,5 »), fiche
pendant la série, réponse fausse, série terminée à 8,5/10 (« Nouveau record ! » et
détail du demi-point), Découverte avec le premier indice affiché, Défi sans aide,
série ratée avec « Revoir la méthode » vers les trois notions ratées, pastille
« 8,5 » sur l'accueil ; aucun débordement horizontal, aucune espace ordinaire devant
? ! : ;, aucune erreur JS. Fichier final : 145 Ko.

## Phase 1, second lot (1er décembre 2026) : bilan de cours adapté aux erreurs

**Pièges reconnus.** Une question peut déclarer des erreurs typiques (champ
`pieges`) : une réponse fausse attendue, l'identifiant d'un piège et un message
propre aux nombres de la question. Le catalogue (`src/lib/pieges.ts`, 54 pièges)
donne à chaque identifiant un nom court ; les identifiants sont enregistrés dans
l'historique, il ne faut jamais les renommer. Exemples :

- `puissance-produit` : 2 × 3² → 36 (« Tu as calculé (2 × 3)² au lieu de 2 × 3² ») ;
- `distribuer-premier-terme` : 2(x + 3) → 2x + 3 ;
- `droite-a-gauche` : a − b + c calculé a − (b + c) ;
- `soustraction-signe` : −3 − 5 → 2 ;
- `terme-a-terme` : a/b + c/d → (a + c)/(b + d) ;
- et aussi `juxtaposition` (3x pour x = 4 lu 34), `negatifs-distance`,
  `ajout-meme-nombre`, `reduire-en-carre` (3x + 5x = 8x²), `aire-perimetre`,
  `operation-non-inversee` (x + 5 = 10 → 15), `exemples-preuve`, etc.

46 notions sur 50 ont au moins un piège (sans piège : décomposition en facteurs
premiers, comparer des fractions de même dénominateur, contre-exemple,
démonstration par le calcul).

**Reconnaissance.** Une réponse fausse est comparée aux réponses des pièges avec le
parseur : même valeur pour un nombre (36, 6² ou 30 + 6), même expression pour une
réponse en x, même bouton pour un choix. Chaque question tirée passe par
`nettoyerPieges()` (dans `paliers()`) : un piège dont la réponse serait juste pour
ces nombres-là (2 × 2 = 2² pour a = 2), illisible ou en double est retiré.

**À la correction**, si un piège est reconnu, son message s'affiche en tête, dans
un encadré « Le piège », avant la bonne réponse et la correction.

**Écran de fin de série.** Le bilan « Ce que tu dois revoir » remplace le bouton
« Revoir la méthode » : au plus trois notions ratées, de la plus ratée à la moins
ratée (`bilanSerie()`, qui s'appuie sur `notionsARevoir()`). Pour chacune : le
nombre d'erreurs, le piège le plus souvent reconnu sur cette notion (le premier
rencontré en cas d'égalité), la règle, un exemple résolu différent des questions
ratées, et le bouton « M'entraîner sur ce point ». Si tout est juste : « Pour aller
plus loin » vers le palier supérieur (en Défi : le Défi d'un thème voisin). Les
messages « série ratée » renvoient désormais au bilan.

**Série ciblée.** Adresse `#theme/niveau/notion` (par exemple
`#priorites/vert/priorites-produit`) : 5 questions distinctes de cette notion, au
palier joué (si ce palier ne la produit pas, adresse tapée à la main, on complète
avec les paliers voisins). Le thème est celui qui travaille la notion. Une notion
inconnue dans l'adresse donne la série complète ; les adresses `#theme` et
`#theme/niveau` ne changent pas. Fin de série ciblée : « Encore 5 questions »,
« Série complète ». Elle est enregistrée dans l'historique avec `cible: <notion>`,
mais ne compte ni pour les records ni pour les suggestions de palier.

**Historique (stockage v2).** Chaque série enregistre `pieges`, le piège reconnu
pour chaque erreur, dans le même ordre que `erreurs` (null si aucun). Champs
facultatifs : les séries plus anciennes se relisent sans changement.

Tests : 677 (36 de plus). Sur 400 tirages par thème et par palier (38 000
questions) : chaque piège est du catalogue, sa réponse est fausse, il est reconnu
quand on tape sa réponse et jamais sur la bonne réponse (ni sur la bonne réponse
écrite autrement) ; chacun des 54 pièges est tiré ; les cinq exemples de la demande
sont reconnus. Série ciblée : pour chaque thème, palier et notion, 5 questions
distinctes, toutes de la notion. Bilan : ordre, limite à trois, piège le plus
fréquent, exemple différent des questions ratées. Historique : pièges relus,
anciennes séries, série ciblée sans record ni suggestion.

Vérifié dans Chrome headless à 390 px (`file://`) : trois pièges reconnus en
Priorités / Facile (« Tu as calculé (5 + 9) × 3 au lieu de 5 + 9 × 3 »), aucune
mention de piège pour une réponse quelconque, bilan à 6/10, « M'entraîner sur ce
point » vers `#priorites/vert/priorites-produit` (5 questions de la notion, 5/5,
« Encore 5 questions » relance la même adresse), historique avec `pieges` et
`cible`, record inchangé par la série ciblée, Découverte 10/10 avec « Pour aller
plus loin », piège sur un choix (Somme ou produit ?) et en relatifs ; aucun
débordement horizontal, aucune espace ordinaire devant ? ! : ;, aucune erreur JS.
Fichier final : 171 Ko.

## Phase 1, troisième lot (1er décembre 2026) : « Mes erreurs » (répétition espacée)

**La liste.** Chaque profil a une liste de notions à retravailler (`revisions` dans
le profil, stockage v2), une entrée par notion : palier où l'erreur a eu lieu (le
plus récent), étape (0, 1 ou 2 révisions réussies), échéance (jour local
`AAAA-MM-JJ`), jour de la dernière erreur, piège reconnu lors de cette erreur. Le
calendrier est dans `src/lib/revisions.ts` (module pur, dates passées en paramètre) :

- une notion ratée, dans n'importe quelle série, entre dans la liste (ou revient à
  l'étape 0) : à revoir **le lendemain** ;
- revue à son échéance ou plus tard, toutes ses questions justes sans indice :
  reproposée **3 jours** plus tard, puis **7 jours** plus tard ; la troisième
  révision réussie la fait **sortir** de la liste ;
- réussie avec un indice : même étape, reproposée le lendemain ;
- une réussite avant l'échéance (série ciblée le jour même) ne change rien ;
- une révision en retard compte normalement (l'écart repart du jour de la révision).

**Qui met la liste à jour.** Toutes les séries : complètes (leurs erreurs, et leurs
réussites sur une notion due), ciblées et de révision. `ScoreSerie` garde désormais
chaque réponse (`resultats` : notion, palier, juste, aide, piège) ; `enregistrerSerie`
les applique et expose `derniersChangements` pour l'écran de fin. Les séries ciblées
et de révision ne comptent ni pour les records ni pour les suggestions de palier.

**Série de révision** (`#mes-erreurs`, `src/lib/mes-erreurs.ts`). Elle mêle les
notions dues aujourd'hui, de la plus en retard à la moins en retard : 3 questions par
notion pour 1 à 3 notions, 2 pour 4 ou 5, puis 1 ; au plus 10 questions (au-delà de
10 notions, les autres attendent la série suivante). Les questions sont régénérées
avec `creerSerieCiblee` (même notion, palier de l'erreur, d'autres nombres) et
alternées (une de chaque notion, puis la deuxième…). La couleur, le badge du palier
et « Question de : thème » suivent chaque question ; aides comme au palier d'origine
(pas d'indice pour une erreur faite en Défi). Une notion inconnue (identifiant d'une
ancienne version) reste dans les données mais n'est jamais proposée.

**Accueil.** Une carte « Mes erreurs » au-dessus des chapitres (cachée tant que la
liste est vide) : « 3 notions à revoir aujourd'hui », en orange avec le nombre ; sinon
« Rien à revoir aujourd'hui. Prochaine révision : demain. » Sans notion due,
`#mes-erreurs` montre la liste et l'échéance de chaque notion (« Facile · dans 3
jours »).

**Écran de fin de la révision.** Score, puis « Ta liste « Mes erreurs » » : notions
sorties de la liste, notions qui restent avec la raison et l'échéance (« réussie · à
revoir dans 3 jours », « ratée aujourd'hui · à revoir demain »), nombre de notions
encore dues ce jour (bouton « Continuer la révision »), puis le bilan de cours
existant pour les notions ratées (« M'entraîner sur ce point » au palier révisé). En
fin de série normale, le bilan signale « Cette notion va dans « Mes erreurs » : tu la
reverras demain ».

**Stockage.** Champs facultatifs, rien n'est renommé : `revisions` dans le profil ;
dans une série, `revision: true` et `niveaux` (palier de chaque erreur) pour les
séries de révision, enregistrées avec le thème `mes-erreurs` et le niveau `revision`.
Au premier chargement, une liste absente ou abîmée est **reconstruite depuis
l'historique** (chaque notion ratée, à revoir le lendemain de sa dernière erreur ;
l'historique ne gardant pas les réussites, toutes repartent de l'étape 0) puis
enregistrée. Les anciennes séries (sans `pieges` ni `aides`) se relisent sans
changement ; les records ne sont pas touchés.

Tests : 694 (17 de plus). Calendrier avec dates simulées (1, 3, 7 jours puis sortie,
remise au lendemain après une erreur, réussite avant l'échéance sans effet, révision
en retard, indice, passages de mois et d'année) ; enregistrement (série complète,
ciblée, de révision ; aucun record ni suggestion pour ces deux dernières ; relecture) ;
migration (liste reconstruite depuis un historique v2 existant avec d'anciennes
séries, records et historique intacts, liste abîmée reconstruite, liste présente
gardée, ancien format) ; série de révision limitée aux notions dues, au palier de
l'erreur, mêlée, distincte d'une série à l'autre, plafonnée à 10, et pour chaque
notion à chaque palier 3 questions de cette notion.

Vérifié dans Chrome headless à 390 px (`file://`) : historique v2 sans liste →
liste reconstruite (4 notions, dont une ratée le jour même, pas encore due), carte
« 3 notions à revoir aujourd'hui » ; révision de 9 questions mêlées (Équations et
Priorités, Facile) ; écran de fin avec une notion sortie (« Résoudre x + b = c »),
une avancée à 3 jours, une ratée remise au lendemain, bilan et « M'entraîner sur ce
point » vers `#priorites/vert/priorites-produit` ; records inchangés ; carte « Rien à
revoir aujourd'hui » ; liste à venir ; série Équations avec une erreur → note « Mes
erreurs » ; aucun débordement horizontal, aucune espace ordinaire devant ? ! : ;,
aucune erreur JS. Fichier final : 180 Ko.

## Phase 1, quatrième lot (2 décembre 2026) : « Que faire maintenant ? »

**La suggestion.** Une seule suggestion principale, avec une phrase qui dit pourquoi,
choisie par `prochainExercice()` (`src/lib/prochain.ts`, module pur : historique,
liste « Mes erreurs » et date passés en paramètre). Par ordre de priorité :

1. **Révision** : des notions de « Mes erreurs » sont dues aujourd'hui → `#mes-erreurs`
   (« 2 notions de ta liste « Mes erreurs » sont à revoir aujourd'hui : c'est le bon
   moment pour les retravailler, avant de les oublier. »).
2. **Un thème à reprendre**, au palier adapté :
   - *oublié* : aucune activité depuis 7 jours ou plus (le plus ancien d'abord), au
     dernier palier joué (« Tu n'as pas travaillé « Réduire » depuis 10 jours : une
     série au palier Moyen pour ne pas oublier. ») ;
   - *peu travaillé* : moins de 2 séries complètes (la montée de palier en demande
     deux), au dernier palier joué ;
   - *jamais joué* en série complète, dans l'ordre du programme : palier Facile si
     une série Facile ou plus difficile a déjà été réussie (8/10) ailleurs, sinon
     Découverte (« Pour commencer, essaie « Priorités opératoires » : le palier
     Découverte montre un exemple résolu avant chaque question. »).
3. **Erreurs fréquentes** : le thème qui a le plus d'erreurs (au moins 2) ces 30
   derniers jours sur des notions encore dans « Mes erreurs », au dernier palier joué.

Un thème travaillé aujourd'hui n'est jamais proposé en 2 ni en 3 (en fin de série,
la suggestion de palier s'en charge). S'il n'y a rien à proposer, rien n'est affiché.
Avec 19 thèmes, la règle 3 ne sert qu'une fois tous les thèmes travaillés au moins
deux fois et récemment : c'est l'ordre demandé.

**Ce qui compte (choix).** « Thème travaillé » (nombre de séries, dernier palier) :
séries complètes seulement, comme pour les records. « Activité récente » : toutes les
séries ; une série ciblée compte pour son thème, une série de révision pour le thème
de chacune de ses notions. La montée de palier (deux séries à 8/10) et la descente
(sous 5/10) de `progression.ts` sont inchangées.

**Affichage.** Encadré « Que faire maintenant ? » avec la phrase et un bouton (couleur
du palier proposé) : sur l'accueil, au-dessus de la carte « Mes erreurs » ; en fin de
série complète ou ciblée, après le bilan, sans remplacer le bilan ni la suggestion de
palier ; en fin de révision, seulement s'il ne reste rien à revoir aujourd'hui
(sinon « Continuer la révision » suffit).

**Stockage.** Champ facultatif `notions` dans les séries de révision (notions
travaillées, réussies comprises) pour savoir quels thèmes elles ont touchés ; les
anciennes révisions se rabattent sur leurs `erreurs`. Rien d'autre ne change.

Tests : 710 (16 de plus), avec dates et historiques simulés : révision prioritaire
(notions dues seulement, notions inconnues ignorées), profil vide, thème oublié (seuil
de 7 jours, le plus ancien d'abord, dernier palier joué), peu travaillé, jamais joué
(Découverte ou Facile), ordre des règles, séries ciblées et de révision exclues du
« thème travaillé » mais comptées comme activité (y compris une ancienne révision sans
`notions`), thème joué aujourd'hui exclu, erreurs fréquentes (fenêtre de 30 jours,
notions de la liste seulement, seuil), champ `notions` relu, records inchangés.

Vérifié dans Chrome headless à 390 px (`file://`) : profil vide (Priorités ·
Découverte), révision due (liste reconstruite, bouton « Réviser mes erreurs » au-dessus
de la carte), Réduire oublié depuis 10 jours (Réduire · Moyen), fin d'une série
Priorités Facile ratée (bilan, note « Mes erreurs » puis la suggestion), fin de
révision sans notion encore due (suggestion affichée, `notions` enregistré) ; aucun
débordement horizontal, aucune espace ordinaire devant ? ! : ;, aucune erreur JS.
Fichier final : 184 Ko.

## Phase 1, cinquième lot (2 décembre 2026) : tableau de bord

**La vue.** Adresse `#tableau-de-bord`, lien « Mon tableau de bord » sur l'accueil
(sous la carte « Mes erreurs »). De haut en bas : l'encadré « Que faire maintenant ? »
(le même que sur l'accueil), « Mes notions », « Ma progression », « Mes dernières
séries ». Les calculs sont dans `src/lib/tableau-de-bord.ts` (module pur :
historique, liste « Mes erreurs », records et date en paramètre), l'affichage dans
`app.ts`. Aucun tableau : des listes et des cartes, lisibles à 390 px.

**État des notions (règle choisie).** Pour chacune des 50 notions, dans l'ordre :

1. dans « Mes erreurs » : **à revoir** (rouge) si sa révision est due aujourd'hui ou
   si elle a été ratée et pas encore réussie en révision (étape 0) ; **en cours**
   (orange) si elle a déjà été réussie en révision et attend la suivante ;
2. hors de la liste : **maîtrisée** (vert) si ses **2 dernières séries** où elle a été
   posée sont réussies sans erreur ni indice ; **en cours** si elle a été travaillée
   sans remplir cette condition ; sinon **pas encore travaillée**.

La liste l'emporte toujours : une notion de « Mes erreurs » n'est jamais maîtrisée.
Une notion sortie de la liste après trois révisions réussies est donc maîtrisée.
Affichage : trois compteurs (à revoir, en cours, maîtrisées), la règle en une phrase,
puis une liste dépliable par état (à revoir et en cours ouvertes). Chaque notion
mène à « M'entraîner sur ce point » (au palier de l'erreur, sinon Facile) et dit
pourquoi elle est dans cet état (« Mes erreurs · Facile · à revoir aujourd'hui »,
« 1 série réussie sur 2 · il y a 6 jours »…).

**Notions posées dans une série.** Pour savoir qu'une notion a été *réussie*, il faut
savoir qu'elle a été posée : le champ facultatif `notions` (jusqu'ici réservé aux
révisions) est maintenant enregistré pour **toutes** les séries (complètes et
ciblées). Pour les séries plus anciennes : une série ciblée compte pour sa notion,
une ancienne révision pour ses erreurs ; une ancienne série complète ne dit pas
quelles notions ont été posées, donc ses erreurs et indices comptent, et les autres
notions du thème sont seulement « abordées » (en cours), jamais réussies. Deux
nouvelles séries suffisent ensuite à les faire passer en vert.

**Progression.** Par chapitre, puis par thème : dernière activité (toutes séries,
révisions comprises, comme dans « Que faire maintenant ? »), nombre d'entraînements
ciblés, puis une ligne par palier joué : pastille du palier, meilleur score
(« 8,5 / 10 », le plus haut des records et de l'historique), nombre de séries
complètes et dernier jour joué. Un record sans série dans l'historique (anciennes
données) est affiché « record d'avant l'historique ». Thèmes jamais joués :
« Pas encore joué », en gris.

**Dernières séries.** Les 10 plus récentes : thème, palier, score (vert à 8/10 ou
plus, rouge sous 5/10), date relative (« hier », « il y a 3 jours », « le 14 nov. »).
Séries ciblées (« Ciblée : Résoudre ax = c ») et de révision (« Mes erreurs ·
Révision · 2 notions ») encadrées en pointillés.

**Stockage.** Seul changement : `notions` dans les séries complètes et ciblées (champ
facultatif existant). Records, « Mes erreurs », suggestions inchangés.

Tests : 732 (22 de plus), avec dates et historiques simulés : profil vide, maîtrise
après deux séries, indice, états dans « Mes erreurs » (ratée aujourd'hui, réussie en
révision, échéance), liste prioritaire sur les réussites, sortie après trois
révisions, révisions et séries ciblées, anciennes séries sans `pieges`, `aides` ni
`notions`, notions inconnues et dates illisibles, voisins du Défi ; agrégats (ordre
des chapitres, meilleur score, séries, dernier jour, records sans historique, séries
ciblées et de révision exclues des séries mais comptées en activité, thèmes et
paliers inconnus) ; dernières séries (ordre, plafond, types signalés) ; dates
relatives ; `notions` enregistré, relu, records et suggestion inchangés.

Vérifié dans Chrome headless à 390 px (`file://`) : historique simulé mêlant
anciennes séries, séries avec `notions`, série ciblée, révision et record sans
historique (liste reconstruite) ; accueil avec le lien ; tableau de bord (4 à revoir,
6 en cours, 2 maîtrisées, 38 pas encore travaillées) ; série Réduire jouée jusqu'au
bout, `notions` enregistré ; aucun débordement horizontal, aucune espace ordinaire
devant ? ! : ;, aucune erreur JS. Fichier final : 194 Ko.

## Couleurs plus vives (2 décembre 2026)

Même sobriété, couleurs plus franches, sur l'idée du cahier d'écolier : papier
chaud (`#f7f4ec`), texte bleu marine, et un **bleu « stylo »** (`--encre`,
`#2747c8`) qui remplace le gris anthracite en dehors des séries (bandeau, boutons,
titres de chapitres, numéros des thèmes, liens, `theme-color`). Les paliers gardent
leurs teintes, plus saturées ; **Découverte** passe du gris à un **bleu-vert**
(`--decouverte`), le gris restant la couleur neutre. Mode sombre recomposé (fonds
bleutés, teintes claires, texte sombre sur les aplats). Sélection de texte, curseur
et cases natives prennent la couleur du palier. Tableau de bord : les notions ont une
bordure complète et un fond teintés selon leur état (plus de barre latérale).
Contrastes vérifiés par calcul (texte blanc sur chaque palier ≥ 5:1, texte secondaire
≥ 6:1) et dans Chrome headless à 390 px, clair et sombre.

## Mise en page sur grand écran (2 décembre 2026)

Une seule largeur de colonne (`--largeur`, 68rem) partagée par l'en-tête et la page :
le contenu de l'en-tête s'aligne sur la colonne au lieu de toucher les bords de
l'écran. Accueil : « Que faire maintenant ? » à gauche, « Mes erreurs » et le lien du
tableau de bord à droite, puis 3 thèmes par ligne (dès 960 px). Tableau de bord sur
deux colonnes (notions et dernières séries à gauche, progression à droite). Choix du
palier : Découverte en pleine largeur, puis deux colonnes. Les séries et la liste
« Mes erreurs » gardent une colonne étroite (`--largeur-serie`, 46rem), en-tête
compris, pour la lecture et la saisie. Téléphone (390 px) inchangé. Favicon au bleu
stylo.

## Phase 1, sixième lot (2 décembre 2026) : profils (prénoms)

*Retiré le jour même, avec toute la progression : voir « Plus aucune progression
enregistrée ».*

**Le principe.** Plusieurs prénoms sur le même appareil, sans mot de passe (frères et
sœurs sur la même tablette). Chaque profil a ses records, son historique, sa liste
« Mes erreurs », sa suggestion « Que faire maintenant ? » et son tableau de bord :
tout est lu dans le profil actif, rien ne se mélange. Les règles sont dans
`src/lib/profils.ts` (module pur, qui modifie les données passées en paramètre),
l'affichage dans `app.ts`.

**À l'ouverture.** L'écran « Qui s'entraîne ? » (adresse `#profils`) s'affiche
d'abord s'il y a **plusieurs profils**, ou si le seul profil **n'a pas encore de
prénom** ; une adresse profonde (`#reduire/vert`, `#tableau-de-bord`) est ouverte
une fois le prénom touché. Avec **un seul profil nommé**, on entre directement (choix :
pas d'écran inutile pour un enfant seul). Le prénom est rappelé dans l'en-tête, avec
un bouton « Changer » qui ramène à `#profils`. Sur téléphone, il remplace le
sous-titre.

**Le profil « defaut ».** Les données existantes restent le premier profil
(identifiant `defaut`). Tant qu'il s'appelle « défaut », il n'a pas de prénom (ce nom
est donc réservé ; aucun nouveau champ). Sans aucun résultat : « Bienvenue ! Écris
ton prénom ». Avec des résultats : « Des résultats sont déjà enregistrés sur cet
appareil (2 séries, la dernière hier). À qui sont-ils ? Donne-leur un prénom : ils
seront gardés tels quels. », puis la liste des profils, où chacun peut ajouter le
sien. « Continuer sans prénom » reste possible (la question revient à l'ouverture
suivante).

**Gérer les profils.** Sur `#profils` : une carte par prénom (nombre de séries, date
de la dernière, « Profil actuel »), « Nouveau prénom » (le profil créé devient
actif), et « Renommer ou supprimer un profil ». La suppression demande une
confirmation sur place (« Ses 12 séries, ses records et sa liste « Mes erreurs »
seront effacés de cet appareil. C'est définitif. ») ; le dernier profil n'a pas de
bouton Supprimer. Supprimer le profil actif ramène au choix. Pas de fenêtre
`confirm()`.

**Prénoms.** 20 caractères au plus ; lettres (accents compris), chiffres, espaces,
tirets, apostrophes, points ; espaces en trop et caractères invisibles retirés ;
doublons refusés, majuscules confondues (« léa » = « Léa », mais « Lea » ≠ « Léa ») ;
au plus 8 profils. Message d'erreur sous le champ. Affichage sûr à deux niveaux : les
caractères `< > & " /` sont refusés, et les prénoms ne passent jamais par
`innerHTML` (toujours insérés comme texte).

**Stockage.** Format v2 inchangé, aucun nouveau champ : `profils` et `profilActif`
servent tels qu'ils avaient été prévus. Nouveaux profils `p1`, `p2`… Deux
robustesses ajoutées : un profil abîmé est écarté sans faire perdre les autres (avant,
toutes les données repartaient des anciens records) ; avant chaque écriture, le
stockage est relu, pour que deux onglets ouverts sur deux profils ne s'écrasent pas
(si le profil de l'onglet a été supprimé ailleurs, la série n'est pas enregistrée,
plutôt que d'aller dans le profil de quelqu'un d'autre).

Tests : 751 (25 de plus, `tests/profils.test.ts`) : nettoyage et validation des
prénoms (HTML, caractères, longueur, « défaut », doublons), création, plafond,
renommage, suppression (jamais le dernier, profil actif), changement (identifiants
inexistants comme `__proto__`), première création, choix à l'ouverture, résumé ;
dans le stockage : isolement des records, de l'historique, de « Mes erreurs », de la
suggestion et du tableau de bord, relecture ; données v2 à un seul profil relues
sans perte puis nommées ; anciennes séries sans `pieges`, `aides` ni `notions` ;
profil abîmé ; deux onglets ; historique limité par profil. Aucune régression.

Vérifié dans Chrome headless à 390 px (`file://`), clair et sombre : première visite
(prénom HTML refusé, « Léa » accepté, accueil), données d'avant les profils (2 séries
gardées, records intacts), doublon refusé, création de Tom depuis `#reduire/vert`
(série ouverte, records vides, pas de « Mes erreurs », suggestion « Pour
commencer »), réouverture avec deux profils sur `#tableau-de-bord` (choix d'abord),
renommage en « Tom-Lucas », suppression annulée puis confirmée ; aucun débordement
horizontal, aucune espace ordinaire devant ? ! : ;, aucune erreur JS. Fichier final :
207 Ko.

**Incident.** Ce travail a été mené en même temps qu'une autre session (mise en page
grand écran) : le commit « Grand écran » a embarqué par erreur une partie des profils,
et le site en ligne a planté (`majEntete` non défini) jusqu'au commit suivant, qui l'a
retirée. Ce lot remet l'ensemble, complet. À retenir : une seule session à la fois
sur le dépôt.

## Plus aucune progression enregistrée (2 décembre 2026)

**La décision.** GitHub Pages ne sert que des fichiers statiques : un visiteur ne peut
pas y écrire de fichier, et il n'y a donc pas de vrais comptes sans un service
externe (décision 5, toujours écartée). Le stockage du navigateur (`localStorage`)
garde les données d'une visite à l'autre, mais il dépend de l'appareil et peut être
effacé (navigation privée, nettoyage, Safari qui vide un site non visité depuis 7
jours). Trois options ont été proposées : fichier de sauvegarde et application
installable, vrais comptes en ligne, ou plus aucune progression. **Choix retenu :
plus aucune progression.** L'application devient « à la carte » : on choisit un
thème et un palier, on fait la série, rien n'est gardé.

**Ce qui est retiré.** Les profils (prénoms, `#profils`, lot précédent), les
meilleurs scores (pastilles de l'accueil, « Meilleur score » sur l'écran des paliers,
« Nouveau record ! »), l'historique, « Mes erreurs » (carte de l'accueil, série de
révision `#mes-erreurs`), « Que faire maintenant ? » et le tableau de bord
(`#tableau-de-bord`). Modules supprimés : `stockage.ts`, `profils.ts`,
`revisions.ts`, `mes-erreurs.ts`, `prochain.ts`, `tableau-de-bord.ts`, et leurs
tests. Les anciennes adresses mènent à l'accueil. L'application ne lit ni n'écrit
plus rien dans le navigateur ; les données déjà enregistrées sur un appareil
(`maths5e:v2`, `maths5e:record:…`) ne sont plus lues, mais ne sont pas effacées.

**Ce qui reste.** Tout ce qui vit le temps d'une série : les 19 thèmes et leurs
cinq paliers, les exemples résolus, les indices et le demi-point, les fiches méthode,
les pièges reconnus, le score de la série, le bilan de cours adapté aux erreurs,
« M'entraîner sur ce point » (5 questions ciblées) et « Pour aller plus loin ». La
**suggestion de palier** ne regarde plus que la série qui vient d'être jouée :
8/10 ou plus propose le palier suivant (Défi : thème maîtrisé), sous 5/10 le bilan
et le palier inférieur (avant : deux séries de suite à 8/10 dans l'historique).
L'accueil dit en une phrase que chaque série est indépendante.

Tests : 663 (suggestion de palier réécrite ; tests du stockage, des profils, de
« Mes erreurs », de la suggestion du prochain exercice et du tableau de bord
retirés avec leurs modules). Vérifié dans Chrome headless à 390 px, clair et sombre :
accueil sans records, écran des paliers, série jouée jusqu'au bout (bilan,
suggestion, aucune écriture dans `localStorage`), anciennes adresses ; aucun
débordement horizontal, aucune espace ordinaire devant ? ! : ;, aucune erreur JS.
Fichier final : 169 Ko.

## Phase 4 (2 décembre 2026) : automatismes, chronomètre, défi du jour

**Ce que voit l'élève.** Sur l'accueil, au-dessus des chapitres, deux cartes :
« 10 questions rapides » (page `#automatismes`) et « Défi du jour ». La page
Automatismes propose :

- un **chronomètre** à cocher (décision 2 : désactivé par défaut) ; le réglage ne vaut
  que pour la visite (décision 8) : il survit aux changements d'adresse, pas à un
  rechargement ;
- le **défi du jour** (avec la date) : 10 questions, 3 faciles, 4 moyennes, 3
  difficiles, sans indice ni fiche pendant la série ;
- **Tout mélanger** : 10 questions au palier choisi (Découverte à Défi), chaque
  automatisme au moins une fois, aucun plus de deux fois ;
- **Un automatisme à la fois** : les 7 automatismes, chacun avec ses cinq paliers,
  l'écran de choix avec exemples, les fiches, indices, pièges et le bilan, comme les
  thèmes.

| Automatisme | Identifiant | Notions | Exemples |
|---|---|---|---|
| Tables de multiplication | `auto-tables` | `tables-produit`, `tables-facteur-manquant` | 7 × 8, 7 × ? = 56, 63 ÷ 9, 7 × 80, 12 × 4 |
| Carrés | `auto-carres` | `carres-par-coeur`, `carre-inverse` | 8², 10³, ?² = 81, 30², 0,3² |
| Calcul sur les décimaux | `auto-decimaux` | `decimaux-10-100-1000`, `decimaux-addition`, `decimaux-produit` | 3,5 × 100, 2,7 + 1,5, 1 − 0,35, 0,5 × 18, 0,2 × 0,3 |
| Calcul sur les fractions | `auto-fractions` | `fraction-de-nombre-mental`, `fraction-decimale`, `fraction-somme-mentale` | 3/4 de 20, 3/4 = 0,75, 1/2 + 1/4 |
| Pourcentages | `auto-pourcentages` | `pourcentage-simple`, `pourcentage-compose` | 50 %, 10 %, 1 % ; puis 20 %, 25 %, 5 %, 75 % |
| Divisibilité | `auto-divisibilite` | `criteres-divisibilite`, `chiffre-manquant` | 438 est-il divisible par 3 ? (Oui / Non), 4■2 divisible par 9 |
| Droites graduées | `auto-droites` | `droite-graduee-lire`, `droite-graduee-fraction` | droite en SVG, pas à trouver, relatifs, unité partagée en 3 à 6 |

En Découverte, les nombres restent sous 100 et sans virgule dans l'énoncé (les
décimaux s'y écrivent en dixièmes : « 3 dixièmes + 4 dixièmes »). Les corrections ont
une ou deux étapes. Les droites graduées sont des figures SVG avec une description
pour les lecteurs d'écran ; l'abscisse de A n'y est jamais écrite.

**Comment c'est fait.**

- **Générateurs** : `src/lib/generators/auto-*.ts`, avec `paliers()` et
  `generate(niveau)`, comme les thèmes. Registre `AUTOMATISMES` dans `themes.ts`
  (chapitre « Automatismes », hors de la grille de l'accueil) ; `TOUS_LES_THEMES`
  sert aux recherches par identifiant et par notion. Le Défi d'un automatisme prend
  40 % de ses questions dans les autres automatismes, comme les thèmes.
- **16 notions** avec leur fiche (`src/lib/cours/automatismes.ts`) et **8 pièges**
  nouveaux : `somme-au-lieu-produit`, `carre-decimal`, `virgule-sens`,
  `retenue-decimale`, `virgule-produit`, `fraction-virgule`, `pourcentage-diviseur`,
  `pas-unite` (plus des pièges existants réutilisés : `puissance-fois-exposant`,
  `une-seule-part`, `terme-a-terme`, `critere-3-pour-9`, `dernier-chiffre`,
  `soustraire-au-lieu-diviser`).
- **Série mélangée et défi du jour** : `src/lib/automatismes.ts`. Le défi du jour est
  tiré avec la graine `defi-du-jour:AAAA-MM-JJ` (date locale de l'appareil) : chaque
  appareil recalcule la même série, rien n'est enregistré. Il peut changer si
  l'application est mise à jour (générateurs modifiés), jamais au cours d'une journée
  sans mise à jour.
- **Chronomètre** : `src/lib/chrono.ts`. Il ne compte que le temps de réponse (il
  s'arrête pendant la correction) ; affiché en haut de la série (⏱ 0:42) et en fin de
  série (« Temps de réponse : 1 min 05 s (6,5 s par question) »). Il vaut pour les
  séries mélangées, le défi du jour et les séries d'un automatisme.
- Clavier : la barre de fraction pour les fractions et les droites à fractions.

Tests : 23 nouveaux (`tests/automatismes.test.ts`) et les tests génériques étendus aux
7 automatismes (400 tirages par palier, séries, aperçus, Découverte, Défi, notions et
fiches, pièges, séries ciblées, typographie) : réponses recalculées autrement (tables,
carrés, pourcentages, divisibilité par la vraie division, droites par les étiquettes
de la figure), série mélangée, défi du jour identique pour une date et différent sur
60 jours de suite, chronomètre (horloge simulée), et aucun accès au stockage du
navigateur dans le code. Le test de typographie a reçu un délai de 60 s (il dépassait
déjà les 5 s par défaut). Vérifié dans Chrome headless à 390 px et 1280 px, clair et
sombre : accueil, page Automatismes, série mélangée jouée jusqu'au bout avec le
chronomètre, défi du jour (identique en le rouvrant, sans indice), droites graduées
(Découverte, Moyen, Difficile), aucune écriture dans le stockage, chronomètre
désactivé après rechargement, aucun débordement, aucune erreur JS. Fichier final :
203 Ko.

## Phase 3 (2 décembre 2026) : données, proportionnalité, probabilités, fonctions

**Ce que voit l'élève.** L'accueil est rangé par domaine : « Nombres et calculs »
(inchangé, thèmes 1 à 19) puis « Données, probabilités, proportionnalité », avec
quatre chapitres et dix thèmes (20 à 29). Chaque thème a ses cinq paliers, l'écran
de choix avec exemples, les fiches, indices, pièges, le bilan et les séries ciblées.
Un huitième automatisme, « Échelle de probabilités », rejoint le mode Automatismes
(série mélangée et défi du jour compris).

| Chapitre | Thème | Identifiant | Notions | Exemples |
|---|---|---|---|---|
| Proportionnalité | Tableaux de proportionnalité | `proportionnalite` | `proportionnalite-reconnaitre`, `proportionnalite-coefficient`, `proportionnalite-completer` | tableau proportionnel ou non (Oui / Non), situations, graphique (points alignés avec l'origine ?), coefficient, case « ? », 3 cahiers coûtent 4,50 € |
| | Pourcentages | `pourcentages` | `pourcentage-appliquer`, `pourcentage-evolution`, `pourcentage-calculer` | 15 % de 240, prix après une hausse ou une baisse, 12 filles sur 25 → 48 % |
| | Partage selon un ratio | `ratio` | `ratio-partager`, `ratio-completer` | 35 billes selon 2 : 3, ratio à trois nombres, ratio filles : garçons |
| Statistiques | Effectifs et fréquences | `effectifs` | `effectif`, `frequence` | compter dans une liste, effectif total, effectif manquant, « strictement plus de », fréquence |
| | Moyenne | `moyenne` | `moyenne`, `moyenne-ponderee` | moyenne d'une liste, d'un tableau d'effectifs, note manquante |
| | Lire un diagramme | `diagrammes` | `diagramme-barres`, `diagramme-circulaire` | barres (grille de 1, 2 ou 5), disque partagé en parts égales : fraction, effectif, pourcentage, angle |
| Probabilités | Vocabulaire des probabilités | `probabilites-vocabulaire` | `experience-aleatoire`, `issues-evenement` | expérience aléatoire ?, nombre d'issues, issues favorables, certain / impossible |
| | Calculer une probabilité | `probabilites` | `probabilite-de`, `probabilite-urne`, `probabilite-roue` | dés de 6 à 20 faces, urne et roue en SVG, événement contraire, « rouge ou verte » |
| Fonctions | Formules et tableaux de valeurs | `tableaux-valeurs` | `fonction-calculer`, `fonction-formule` | P = 3n + 5 pour n = 7, compléter un tableau (dans les deux sens), retrouver la formule |
| | Lire une courbe | `courbes` | `courbe-image`, `courbe-antecedent` | « en fonction de », valeur à un instant, instant où une valeur est atteinte, maximum |
| Automatismes | Échelle de probabilités | `auto-probabilites` | `echelle-probabilites`, `echelle-lire` | impossible … certain, lire une probabilité sur une échelle graduée de 0 à 1 |

**Comment c'est fait.**

- **Registre** : `CHAPITRES_DONNEES` et un second domaine dans `DOMAINES`
  (`types.ts`) ; les dix thèmes sont ajoutés à la fin de `THEMES` (identifiants
  existants inchangés) ; l'accueil parcourt `DOMAINES` (titre de domaine, puis
  chapitres).
- **Figures** (`src/lib/figures.ts`) : diagramme en barres, diagramme circulaire
  (disque partagé en parts égales par des traits fins, légende), urne (boules
  marquées de l'initiale de leur couleur : R, B, V, J, lisible sans les couleurs),
  roue, courbe sur grille, et tableaux HTML (placés dans le champ `figure`). Chaque
  SVG a `role="img"` et une description qui donne les mêmes informations que le
  dessin (hauteur des barres, angle des secteurs en degrés, nombre de boules,
  points de la courbe). L'échelle des probabilités réutilise la droite graduée
  des automatismes. Couleurs par classes CSS, en clair et en sombre.
- **Calcul exact** : `verifExacte()` (`fractions.ts`) pour toute probabilité ou
  fréquence : 3/6, 1/2, 0,5 et 50 % sont acceptés ; 0,33 est refusé pour 1/3 ; un
  pourcentage tapé sans le signe % est signalé (« presque »). Réponse attendue
  affichée en fraction irréductible.
- **Clavier** : barre de fraction et touche % en Statistiques, Probabilités et pour
  l'échelle ; touche % en Pourcentages.
- **24 notions** avec leur fiche (`src/lib/cours/donnees.ts`) et **15 pièges**
  nouveaux (77 au catalogue) : `augmente-ensemble`, `proportion-additive`,
  `coefficient-inverse`, `variation-seule`, `pourcentage-ajoute`, `ratio-inverse`,
  `effectif-au-lieu-frequence`, `moyenne-somme`, `moyenne-non-ponderee`,
  `favorables-au-lieu-proba`, `proba-defavorables`, `bornes-incluses`,
  `probable-certain`, `une-seule-colonne`, `image-antecedent` (plus des pièges
  existants réutilisés : `pas-unite`, `fraction-inversee`, `une-seule-part`,
  `pourcentage-diviseur`, `juxtaposition`, `ordre-etapes`, `carre-double`,
  `constante-oubliee`).

Tests : 1196 (19 nouveaux dans `tests/donnees.test.ts`, et les tests génériques
étendus aux 11 nouveaux générateurs : 400 tirages par palier, séries, aperçus,
Découverte, Défi, notions et fiches, pièges, typographie). Les réponses sont
recalculées autrement : produits en croix sur les cases du tableau, pourcentages et
ratios relus dans l'énoncé, effectifs recomptés, moyennes recalculées, diagrammes,
urnes, roues, courbes et échelles relus dans la description des figures, issues
d'un dé énumérées. Les tests des automatismes comptent désormais 8 automatismes
(ils en attendaient 7). Une boucle sans fin (moyenne entière impossible pour
certaines paires de notes en Découverte) a été trouvée et corrigée. Vérifié dans
Chrome headless à 390 px et 1280 px, clair et sombre : accueil par domaine,
diagrammes en barres et circulaire, roue, urne, courbe, tableau, échelle,
corrections ; un conflit de classe CSS (`.barre` de la barre de progression, qui
écrasait la hauteur des barres du diagramme) a été corrigé. Aucun débordement,
aucune écriture dans le stockage, aucune erreur JS. Fichier final : 275 Ko (limite
fixée : ~300 Ko).

## Phase 5 (2 décembre 2026) : espace et géométrie, trois pages

**Le découpage en trois pages.** Le fichier unique faisait 275 Ko pour ~300 Ko de
limite ; la géométrie l'aurait porté vers 340-360 Ko. Trois solutions ont été
proposées avant de coder : une page par domaine, garder un seul fichier en
relevant la limite, ou réduire la phase 5. **Choix retenu : une page par
domaine**, chacune autonome (HTML, CSS et JS dans un seul fichier, sans autre
chemin) :

| Page | Contenu | Taille |
|---|---|---|
| `index.html` | accueil (tous les domaines), Nombres et calculs, automatismes, défi du jour | 234 Ko |
| `donnees.html` | Données, probabilités, proportionnalité | 140 Ko |
| `geometrie.html` | Espace et géométrie | 134 Ko |

- **Liens** : relatifs (`geometrie.html#aires`), donc valables en `file://`, en FTP
  dans un sous-dossier et sur GitHub Pages. L'accueil liste les thèmes des trois
  pages grâce au catalogue (`catalogue.ts`, sans générateurs). « ‹ Thèmes » et le
  titre ramènent depuis une page de domaine à `index.html#donnees` ou
  `#geometrie`, qui affiche l'accueil à la section du domaine.
- **Adresses inchangées** : une adresse d'avant le découpage
  (`index.html#moyenne/vert`) ou un thème tapé sur la mauvaise page renvoie vers la
  bonne page, en gardant le palier et la notion. Les identifiants de thèmes, de
  paliers, de notions et de pièges ne changent pas.
- **Code** : chaque page n'enregistre que ses générateurs et ses fiches
  (`src/lib/domaines/`, `registre.ts`, `cours/base.ts`) ; le code commun est
  recopié dans chaque page. Les fiches de l'échelle des probabilités sont passées
  dans `cours/automatismes.ts` (les automatismes sont sur `index.html`).
- **Build** : Vite partage le code commun entre les pages dans des fichiers à part ;
  `scripts/inline.mjs` les regroupe avec rolldown (déjà utilisé par Vite, ajouté en
  dépendance de développement à la même version, 1.3.4) en un seul script par page.
  L'ordre d'exécution des modules partagés n'étant pas garanti, l'application
  démarre explicitement (`demarrer()`) après l'enregistrement du domaine.
- **FTP** : déposer les trois fichiers ensemble (au lieu d'un seul).

**Ce que voit l'élève.** Un troisième domaine sur l'accueil, « Espace et
géométrie », avec cinq chapitres et neuf thèmes (30 à 38), et un neuvième
automatisme. Chaque thème a ses cinq paliers, l'écran de choix avec exemples, les
fiches, indices, pièges, le bilan et les séries ciblées.

| Chapitre | Thème | Identifiant | Notions | Exemples |
|---|---|---|---|---|
| Repérage | Abscisses sur une droite | `abscisses` | `abscisse-lire`, `abscisse-placer` | lire l'abscisse de A ; placer B d'abscisse −1,75 au clic (pas de 1, 2, 5, 10, 0,5, 0,25, 0,1…) |
| | Coordonnées dans un repère | `coordonnees` | `coordonnees-lire`, `coordonnees-placer` | lire A(−3 ; 2) (réponse tapée « (−3 ; 2) ») ; placer B(4 ; −1) au clic ; points sur les axes, plusieurs points |
| Aires et conversions | Aires | `aires` | `aire-triangle`, `aire-parallelogramme`, `aire-disque` | base et hauteur (côté oblique dessiné pour distraire), disque : rayon ou diamètre, valeur exacte « 25π » ou arrondi au dixième annoncé |
| | Conversions | `conversions` | `conversion-longueur`, `conversion-aire`, `conversion-volume` | 3,5 m = ? cm, 4 m² = ? dm², 2 m³ = ? dm³, 1 dm³ = 1 L, 1 cm³ = 1 mL |
| Solides | Volumes | `volumes` | `volume-pave`, `volume-prisme`, `volume-cylindre` | pavé et cube, prisme droit à base triangulaire, cylindre (π exact ou arrondi) |
| | Perspectives et patrons | `solides` | `perspective`, `patron` | nom du solide en perspective cavalière, faces / arêtes / sommets, patron de cube ou non, quel solide pour ce patron |
| Triangles et angles | Angles et côtés d'un triangle | `triangles` | `somme-angles`, `inegalite-triangulaire` | troisième angle, isocèle, rectangle ; le triangle existe-t-il ? ; plus grand troisième côté entier |
| | Angles et parallèles | `angles` | `angles-reconnaitre`, `angles-paralleles` | alternes-internes, correspondants ou ni l'un ni l'autre ; mesure avec des parallèles ; les droites sont-elles parallèles ? |
| Symétrie centrale | Symétrie centrale | `symetrie-centrale` | `symetrique-point`, `symetrique-figure`, `centre-symetrie` | placer A′ symétrique de A par rapport à I ; cocher les cases de l'image d'une figure ; la figure a-t-elle un centre de symétrie ? |
| Automatismes | Symétries sur quadrillage | `auto-symetries` | `symetrie-axiale-cases`, `symetrie-centrale-cases` | cocher l'image par une symétrie d'axe vertical ou horizontal, ou de centre O |

**La réponse au clic.** Champ facultatif `clic` de `Question` (les autres
questions ne changent pas, `generate(niveau)` est gardé) : la figure SVG porte son
repère (origine, taille d'une unité, bornes) et la solution. Deux modes :

- **point** : le clic (souris ou doigt) va au nœud le plus proche de la grille,
  donc vérifié « à la case près » ; un second clic déplace le point ;
- **cases** : chaque clic coche ou décoche une case ; les cases de la figure de
  départ ne se cochent pas ; « Tout effacer ».

La réponse est transmise à `verifier` sous forme de texte (`(2 ; −1)`, `2,5` ou
`3:1 4:1`), ce qui garde la correction, les pièges et le bilan communs à toutes les
questions. **Clavier** : la figure prend le focus ; les flèches déplacent un
curseur (pointillés), Espace ou Entrée place le point ou coche la case, et le
lecteur d'écran annonce la position (« (2 ; −1) », « colonne 3, ligne 2,
cochée »). Après la réponse, la solution est dessinée en vert, les erreurs en
rouge pointillé, le choix de l'élève en bleu ; l'exemple résolu de Découverte et
le bilan montrent aussi la solution sur la figure.

**Comment c'est fait.**

- **Figures** (`figures-geo.ts`) : chaque SVG a `role="img"` et une description qui
  donne ce qu'il faut pour répondre (positions des points par rapport aux axes,
  cases numérotées depuis le coin en bas à gauche, mesures, arêtes cachées) ; la
  figure d'un point à placer ne montre jamais ce point. Classes préfixées `g-`
  pour ne pas croiser les classes existantes (`.grille`, `.barre`, `.point`…).
  Figures « pas en vraie grandeur » quand c'est le cas.
- **π** (`mesures.ts`) : valeur exacte attendue avec π (« 25π », « 25 × π »,
  « 5²π » acceptés ; une valeur approchée est signalée « presque ») ; quand un
  arrondi est demandé, l'énoncé l'annonce (« arrondie au dixième, touche π ou
  π ≈ 3,14 ») et les deux arrondis sont acceptés. Touche π sur le mini-clavier.
- **Coordonnées** : « (abscisse ; ordonnée) », parenthèses facultatives ;
  « (2, 5) » est signalé (point-virgule attendu). Touche « ; » sur le mini-clavier.
- **Patrons de cube** : on fait rouler un cube sur les six carrés ; c'est un patron
  si chaque carré reçoit une face différente.
- **Pièges** : nouveau champ facultatif `canonique` de `Question` pour reconnaître
  les pièges quand le parseur ne sait pas lire la réponse (coordonnées, cases dans
  n'importe quel ordre, multiples de π).
- **21 notions** avec leur fiche (`src/lib/cours/geometrie.ts`), plus 2 pour
  l'automatisme (`cours/automatismes.ts`) ; **14 pièges** nouveaux (91 au
  catalogue) : `coordonnees-inversees`, `signe-oppose`, `triangle-sans-moitie`,
  `cote-au-lieu-hauteur`, `diametre-rayon`, `conversion-facteur-10`,
  `aretes-cachees`, `somme-angles-360`, `plus-grand-cote`,
  `alternes-correspondants`, `retournement`, `glissement`, `patron-superposition`,
  `angle-supplementaire` (plus des pièges réutilisés : `pas-unite`,
  `aire-perimetre`, `virgule-sens`, `somme-au-lieu-produit`).
- Espace insécable entre nombre et unité ; grands nombres groupés par milliers
  dans les corrections des conversions.

Tests : 1496 (300 de plus) : les tests génériques couvrent les 10 nouveaux
générateurs (400 tirages par palier, séries, aperçus, Découverte, Défi, notions et
fiches, pièges, typographie) ; `tests/geometrie.test.ts` recalcule les réponses
autrement : abscisses et coordonnées relues dans la description des figures, aires
et volumes à partir des mesures décrites, conversions avec une table de puissances
de 10 écrite dans le test, relation d'Euler pour les faces, arêtes et sommets,
**11 patrons de cube** retrouvés par énumération, somme 180° et inégalité
triangulaire depuis l'énoncé, nature des angles depuis la description, images par
symétrie en faisant tourner le centre des cases autour de O ; `tests/pages.test.ts`
vérifie qu'une page ne connaît que ses thèmes et ses fiches. Vérifié dans Chrome
headless (`file://`) à 390 px et 1280 px, clair et sombre : accueil par domaine,
retour d'une page de domaine à sa section, anciennes adresses redirigées, point
placé au clic (à côté du nœud : arrondi), réponse fausse avec la solution dessinée,
cases cochées et décochées, curseur au clavier avec annonce, série mélangée des
automatismes avec une question au clic, figures de chaque thème ; deux retouches
après relecture des captures (couleur du choix de l'élève, qui se confondait avec
la solution au palier Facile ; patron trop grand sur téléphone). Aucun
débordement, aucune écriture dans le stockage, aucune erreur JS.

## Phase 6 (2 décembre 2026) : pensée informatique, quatrième page

**Ce que voit l'élève.** Un quatrième domaine sur l'accueil, « Pensée
informatique », avec quatre chapitres et sept thèmes (39 à 45), sur sa propre page
`informatique.html` (117 Ko). Les programmes sont **affichés** en blocs colorés
emboîtés, style Scratch (pas d'éditeur) : chapeau « quand ⚑ est cliqué », blocs de
variables, « dire », « demander … et attendre », boucles « répéter n fois » et
« si … alors … sinon » en forme de C, déplacements du lutin. Chaque thème a ses
cinq paliers, l'écran de choix avec exemples, les fiches, indices, pièges, le
bilan et les séries ciblées.

| Chapitre | Thème | Identifiant | Notions | Exemples |
|---|---|---|---|---|
| Variables et séquences | Variables | `variables` | `variable-affecter`, `variable-suivre` | mettre / ajouter ; plusieurs variables, échange avec une troisième variable ; « Que vaut a à la fin ? » |
| | Entrées et sorties | `entrees-sorties` | `entree-sortie`, `entree-retrouver` | on répond 6 : que dit le lutin ? ; le lutin a dit 26 : qu'avait-on répondu ? |
| Boucles | Répéter n fois | `boucles` | `boucle-tours`, `boucle-valeur` | combien de fois « Hop » (boucles à la suite, imbriquées) ; valeur après la boucle (ajouts, doublements, compteur) |
| Conditions | Si … alors … sinon | `conditions` | `condition-branche`, `condition-valeur` | que dit le lutin (choix, deux « si » emboîtés à trois messages, égalité au seuil) ; valeur après le « si » |
| | Boucles et conditions | `boucles-conditions` | `boucle-condition-compter`, `boucle-condition-valeur` | condition testée à chaque tour : combien de « Hop », valeur d'une variable |
| Lutin sur une grille | Déplacer un lutin | `lutin` | `lutin-position`, `lutin-orientation` | avancer, tourner : toucher la case d'arrivée ; vers où est-il tourné (choix) |
| | Lutin et boucles | `lutin-boucles` | `lutin-boucle-position`, `lutin-distance` | escalier, carré (retour au départ) ; de combien de cases avance-t-il en tout |

**Comment c'est fait.**

- **Moteur** (`src/lib/blocs.ts`) : un programme est une liste d'instructions
  (mettre, ajouter, dire, demander, répéter, si, avancer, tourner). `executer()`
  donne les réponses, et sait aussi exécuter *de travers* pour calculer la réponse
  des pièges (boucle avec un tour de plus ou un seul tour, conditions à l'envers,
  ignorées, comparaison large ou deux branches, variable figée à sa première
  valeur, « ajouter » et « mettre » confondus, rotations inversées ou oubliées).
  `journal()` écrit la correction pas à pas (une phrase par bloc, une par tour de
  boucle). Les générateurs (`src/lib/generators/variables.ts`, …,
  `lutin-boucles.ts`) gardent l'interface `generate(niveau)` via `paliers()`.
- **Affichage** : blocs en HTML et CSS (classes préfixées `pi-`), couleurs par
  famille (variables, apparence, capteurs, mouvement, contrôle, opérateurs),
  assez sombres pour un texte blanc lisible, en clair et en sombre. Le dessin est
  caché aux lecteurs d'écran (`aria-hidden`), qui lisent à la place le texte du
  programme ligne par ligne (liste invisible : « répéter 4 fois », « fin de
  répéter », « si a > 5 alors », « sinon », « fin de si »). Pas de SVG dans les
  blocs ; sur téléphone, le programme passe au-dessus de la grille.
- **Grille du lutin** : SVG décrit (taille, départ, direction, et texte du
  programme, lu dans la figure interactive). La réponse au clic réutilise le mode
  « point » de la phase 5 avec les nœuds placés au centre des cases : un clic va à
  la case touchée ; réponse « colonne 3, ligne 2 » (numérotées depuis le coin en
  bas à gauche, comme les quadrillages). Nouveau champ facultatif `consigne` de
  `Clic` (« Touche la case d'arrivée du lutin ») ; au clavier, le lecteur d'écran
  annonce « colonne 5, ligne 4, case choisie ». Le départ est tiré pour que le
  lutin ne sorte jamais de la grille ; un piège n'est proposé que si sa case est
  dans la grille.
- **Clavier** : pas de touche ² sur cette page.
- **14 notions** avec leur fiche (`src/lib/cours/informatique.ts`) et **10 pièges**
  nouveaux (101 au catalogue) : `ajouter-mettre`, `variable-non-mise-a-jour`,
  `boucle-un-tour-de-trop`, `boucle-une-seule-fois`,
  `boucles-imbriquees-additionnees`, `condition-inversee`, `deux-branches`,
  `condition-ignoree`, `droite-gauche-inversees`, `rotation-oubliee` (plus des
  pièges réutilisés : `ordre-etapes`, `operation-non-inversee`,
  `ordre-non-inverse`, `bornes-incluses`).

Tests : 1703 (207 de plus) : les tests génériques couvrent les 7 nouveaux
générateurs (400 tirages par palier, séries, aperçus, Découverte, Défi, notions
et fiches, pièges, typographie) ; `tests/informatique.test.ts` recalcule les
réponses avec **un petit interpréteur écrit dans le test**, qui relit le
programme dans son texte pour lecteur d'écran, le départ du lutin dans la
description de la grille et le nombre répondu dans l'énoncé (l'entrée à
retrouver est cherchée en essayant tous les nombres de −50 à 200 : un seul
convient) ; il relit aussi les pièges « un tour de trop » et « condition à
l'envers » ; vérifie que le lutin, son chemin et les pièges restent dans la
grille, que les blocs sont cachés aux lecteurs d'écran et que le texte du
programme est complet. `tests/pages-informatique.test.ts` : la page ne connaît
que ses thèmes et ses fiches. Avec 7 thèmes de plus testés en parallèle,
deux tests existants (longs) dépassaient la limite de 5 s par test : elle passe
à 30 s (`vitest.config.ts`). Vérifié dans Chrome headless (`file://`) à 390 px et
1280 px, clair et sombre : accueil (thèmes 39 à 45, liens vers
`informatique.html`), page sans ancre renvoyée à la section du domaine, anciennes
adresses et thèmes d'autres pages redirigés, case d'arrivée juste au clic, case
fausse avec la solution dessinée et la correction pas à pas, curseur au clavier
avec annonce, choix d'une branche avec piège reconnu, fiches. Deux retouches
après relecture des captures (annonce « point placé ici » remplacée par « case
choisie » ; « 90 » et « ° » séparés par une espace). Aucun débordement, aucune
écriture dans le stockage, aucune erreur JS.

## Le renard accompagne l'élève (11 décembre 2026)

**Ce que voit l'élève.** Un renard animé, présent en continu sur les quatre pages,
réagit à ce qui se passe et dit un mot d'encouragement dans une petite bulle (six
secondes). Au repos il respire, cligne des yeux, regarde autour de lui.

| Moment | Émotion | Durée |
|---|---|---|
| Ouverture d'une page | salut | 4 s |
| Question affichée | réfléchit, puis repos (bulle à la 1re question, puis une fois sur trois) | 6 s |
| Début d'un Défi, défi du jour | déterminé, puis réfléchit | 5 s + 6 s |
| Chronomètre activé, question chronométrée | stressé | 4 s |
| Réponse juste | content | 4 s |
| Réponse presque juste ou illisible | encourage | 5 s |
| Réponse fausse | oups, puis explique | 2 s + 8 s |
| Indice demandé | idée | 4 s |
| Fiche méthode ouverte | lecture (il passe dans la fenêtre) | jusqu'à la fermeture |
| Fin de série, 10/10 | champion | 10 s |
| Fin de série, 5/10 ou plus | victoire | 7 s |
| Fin de série, moins de 5/10 | encourage : pas de confettis après une série ratée | 6 s |
| Deux minutes sans un geste | bâille, puis dort ; se réveille au premier geste | |

Jamais de colère, de bouderie ni de tristesse (vérifié par un test).

**Sa place.** Réservée, jamais par-dessus la page : jusqu'à 1099 px, dans l'en-tête,
qui reste en haut de l'écran (sauf téléphone à l'horizontale) ; à partir de
1100 px, dans une colonne de 14rem à droite, en bas. `scroll-padding-top` évite
qu'un élément qui prend le focus se glisse sous l'en-tête. Sous 640 px, le
sous-titre du site disparaît pour laisser la place à la bulle.

**Le masquer.** Bouton « × » (téléphone) ou « Masquer le renard », qui devient
« Afficher le renard ». Rien n'est enregistré : le choix vit dans la mémoire de la
page et passe d'une page à l'autre dans l'adresse (`?renard=masque`). Il se perd
si l'on ferme l'onglet ou si l'on recharge la page où l'on a cliqué.

**Comment c'est fait.**

- `compagnon.ts` : module pur, sans minuterie. L'heure est donnée à chaque appel,
  l'émotion et la bulle s'en déduisent ; tout se teste sans navigateur. Pour
  changer une phrase, une émotion ou une durée : le tableau `REACTIONS`.
- `avatar.ts` : 20 dessins par seconde (environ 0,5 ms chacun sur ordinateur). Animation arrêtée
  quand l'onglet est caché ou le renard masqué. Avec `prefers-reduced-motion` :
  image fixe (t = 0), redessinée seulement quand l'émotion change.
- `app.ts` appelle `reagir('juste')`, `reagir('indice')`… aux moments du tableau.
- Accessibilité : renard et bulle cachés aux lecteurs d'écran (la bulle ne dit rien
  qui ne soit déjà à l'écran), bouton accessible au clavier.

Tests : 1782, dont 32 pour les réactions (`tests/compagnon.test.ts`). Vérifié dans
Chrome headless (`file://`), clair et sombre : chaque réaction du tableau
reconnue à l'écran, inactivité, onglet caché, mouvement réduit, masquage d'une page
à l'autre. De 320 à 1920 px (11 tailles, 8 vues) : aucun débordement, aucun bouton,
champ ou lien caché par l'en-tête. Aucune écriture dans le stockage, aucune erreur
JS. Pages : 271, 178, 171 et 150 Ko.

## Nouvel habillage : kawaii pastel (11 décembre 2026)

**L'accueil.** Un bandeau de pilules, une par domaine, chacune dans son pastel (rose,
menthe, lavande, vanille ; miel pour les automatismes). Le domaine choisi affiche ses
chapitres, pendus à un fil comme des breloques. Un chapitre choisi affiche ses fiches.
La page prend la teinte du domaine. Le défi du jour est un post-it.

**Le fil, d'un écran à l'autre.** Pendant une série, les questions sont des perles sur ce
fil : cœur vert si c'est juste, demi-cœur avec un indice, rose si c'est faux. Les
paliers se lisent aussi en empreintes de renard, d'une à cinq. Tous les dessins ont le
trait brun du renard.

**Le renard**, en bas à droite. Un clic ouvre son menu : un indice (le demi-point est
annoncé), la méthode, un encouragement. Sur grand écran, sa bulle dit l'indice et, après
une erreur, le piège reconnu ou la règle à retenir. Il encourage tout seul après 45
secondes de silence. Sur téléphone et tablette, il est dans une bande en bas de l'écran
(avant : dans l'en-tête). Il ne passe toujours pas par-dessus la question.

**Choix.**

- La demande citait des matières d'exemple (français, histoire…) : le site reste un site
  de maths, les fiches sont les 45 thèmes.
- Polices Fredoka et Nunito incluses dans la feuille de style, et non chargées chez
  Google : l'élève n'est pas suivie.
- La nuit, le fond est prune avec les mêmes pastels.
- Tailwind sert dans les composants Astro ; les écrans construits par `app.ts` gardent
  leurs classes, dans `site.css`.

## Adresses classiques (11 décembre 2026)

**Avant** : quatre fichiers HTML, et la fin de l'adresse après un `#`
(`informatique.html#boucles`). En développement, ces fichiers répondaient 404 : Astro
refuse de servir un fichier posé à la racine du projet, où le build les copiait.

**Maintenant** : `/domaine/chapitre/theme/niveau`, par exemple
`/informatique/boucles/repeter-n-fois/facile`. Chaque morceau est le nom affiché à
l'écran ; en enlever un, c'est remonter d'un écran. Une page HTML par écran (354), la
même règle partout (`src/lib/navigation.ts`, seul endroit où une adresse est écrite).

| Écran | Adresse |
|---|---|
| Accueil, accueil d'un domaine | `/`, `/geometrie` |
| Fiches d'un chapitre | `/geometrie/solides` |
| Niveaux d'un thème | `/nombres/operations/priorites-operatoires` |
| Série, série ciblée | `…/facile`, `…/facile?notion=priorites-produit` |
| Automatismes | `/automatismes`, `/automatismes/carres/facile` |
| Série mélangée, défi du jour | `/automatismes/serie-melangee/facile`, `/automatismes/defi-du-jour` |

- **D'un écran à l'autre dans un domaine**, la page ne se recharge pas (History API) :
  réglages de la visite et renard restent en place. Le bouton retour du navigateur marche.
- **Les adresses d'avant marchent toutes** (`#reduire/rouge`, `geometrie.html#aires`…) et
  sont remplacées par les nouvelles. Elles passent par les identifiants de thèmes : ne
  jamais les renommer. Changer le titre d'un thème change son adresse.
- **Ce que l'on perd** : ouvrir une page directement depuis le disque (`file://`). Les
  copies à la racine du projet et `scripts/inline.mjs` sont supprimées.
- **Sous-dossier** : toujours sans configuration, `scripts/relatif.mjs` rend les liens
  relatifs.

## Décors, cours et version locale (11 décembre 2026)

**Les décors.** Étoiles, fleurs de cerisier, cerf-volant, carpe, grue, nuages dans les
marges, un paysage en bas de page, des porte-bonheur sur les fiches et les paliers. Le
hanamaru (la fleur des copies réussies au Japon) récompense une bonne réponse.

**Les cours.** Un par thème (45), à l'adresse du thème suivie de `/cours` ; `/cours` les
liste. Le titre, la règle et l'exemple viennent de la fiche méthode, la leçon
(`src/lib/lecons/`) ajoute le pourquoi, la méthode et le piège. On y accède depuis
l'écran du thème, une fiche méthode ou le bilan, et on en repart vers les exercices.

**La version locale** (décision 9). `npm run local`, ou `npm run dev` pendant le
développement. Aucune dépendance de plus : Node sait lire SQLite (`node:sqlite`).

| Fichier | Rôle |
|---|---|
| `serveur/bdd.mjs` | la base et son schéma (`donnees/maths5e.sqlite`) |
| `serveur/comptes-eleves.mjs` | mots de passe (scrypt) et sessions |
| `serveur/api.mjs` | `/api/…`, branchée sur le serveur ou sur `astro dev` |
| `serveur/serveur.mjs`, `index.mjs` | le site construit, sur `localhost:4322` |
| `serveur/gerer.mjs` | `npm run comptes` |
| `src/lib/suivi.ts` | ce que les réponses disent de l'élève (module pur) |
| `src/pages/compte.astro`, `progres.astro` | pages « Mon compte » et « Mon jardin de maths » |

- **L'état d'une notion** vient des 20 dernières réponses, les plus récentes comptant
  davantage. Il faut trois réponses pour juger, et une réussite au palier Moyen pour
  qu'elle soit acquise.
- **La note de difficulté**, de 1 à 5, vient de la réussite ; elle monte d'un cran si
  l'élève a trouvé sa série difficile (question posée en fin de série).
- **Les conseils**, quatre au plus, un par thème : d'abord ce qui résiste (avec le cours
  s'il n'a pas été relu depuis la dernière erreur), puis le palier suivant, ce qui n'a
  pas été vu depuis deux semaines, et un thème nouveau.
- **Sécurité** : mots de passe et jetons jamais en clair, cookie illisible par les
  scripts, écritures acceptées du site seulement, pause après cinq mots de passe faux.
- **Le site en ligne** ne contient rien du serveur : `LOCAL` (`src/lib/local.ts`) y vaut faux
  et le code est retiré au build.

## Version d'essai en ligne, nouveau renard (11 décembre 2026)

**La version d'essai** (décision 10) : GitHub Pages sert à faire tester le site par des
proches. Il n'y a pas de serveur ; « Mon jardin » garde donc la progression dans le
navigateur (clé `maths5e.carnet`, 2000 dernières réponses). Un pseudo, pas de mot de passe :
rien ne quitte l'appareil. `src/lib/essai.ts` répond aux mêmes demandes que le serveur
local, le reste du site ne fait pas la différence. L'élève peut télécharger ou effacer ses
données.

**Le renard.** L'ancien était redessiné d'après une image trouvée en ligne, sans licence
connue : il a été remplacé par un personnage original, et l'image retirée. Ses émotions et
ses réactions ne changent pas. Origine de chaque dessin et police : `CREDITS.md`, page
`/credits`.

## Trois univers au choix (11 décembre 2026)

Un menu, dans le bandeau de toutes les pages, change l'univers du site. Les exercices, les
cours, les adresses et la progression sont les mêmes ; le décor, les couleurs, les dessins, le
compagnon et quelques mots changent.

| | Kawaii | Rétro gaming | Scientifique |
|---|---|---|---|
| Compagnon | le renard | un héros aux cheveux verts | un vieux professeur à lunettes |
| Décor | collines, mont Fuji, cerisiers | ville en ruine au coucher du soleil, poutres | laboratoire, tuyaux, lampes |
| Série | un fil de perles | une barre de vie, face à un adversaire | des éprouvettes |
| Progression | le jardin | la partie | le carnet de labo |

- **Séparation** : `<html data-univers>` est toujours posé, avant le premier affichage. Un dossier
  par univers (`src/univers/`). Le style de kawaii fait partie de la feuille du site ; les deux
  autres sont servis à part (`/univers/retro.css`, `/univers/science.css`). Les images d'un
  univers ne sont téléchargées que s'il est choisi.
- **Compagnons** : les 23 émotions du renard existent dans les trois univers. Le renard est un
  dessin ; les deux autres, une planche dont on déplace le cadrage.
- **Comptes (version locale)** : l'univers est dans le compte (colonne `eleves.univers`, seconde
  étape du schéma de la base). La première connexion garde celui affiché, les suivantes y ramènent,
  un changement dans le menu met le compte à jour (`POST /api/compte/univers`). La progression et
  l'emblème sont les mêmes dans les trois : changer d'univers ne fait rien perdre (décision 12).
- **Images** : découpées par `scripts/univers.py`. Origine et droits : `CREDITS.md`.
- **Tests** : `tests/univers.test.ts` (mots, portraits, une image par émotion, un dessin par
  dessin kawaii, styles qui ne débordent pas et sans adresse absolue).

## Course aux nombres (11 décembre 2026)

Une catégorie à part, `/course-aux-nombres` (décision 14) : 16 épreuves de 5e, de 2016 à 2026,
et une épreuve surprise qui pioche dans toutes. 30 questions, sans calculatrice.

- **Deux façons de courir** : prendre le départ (9 minutes le plus souvent, contre un lièvre qui
  avance avec le temps, correction à la fin), ou s'entraîner (sans chronomètre, corrigé à chaque
  question).
- **Le coureur avance d'un pas par bonne réponse** : il n'atteint l'arrivée qu'avec 30 sur 30.
- **Une erreur se voit tout de suite**, dans les deux cas : le coureur reste sur place, tremble et fait la grimace,
  le compagnon le dit dans sa bulle (évènement `fauxEnCourse`), et un lecteur d'écran l'annonce.
  « Je ne sais pas » n'est pas une erreur. Pour un élève qui préfère moins d'animations, la
  grimace reste, le tremblement non.
- **Grimaces** : `public/univers/*/grimace.*`, produites par `scripts/univers.py`.
- **Progression** : le record de chaque épreuve vient des vraies courses, pas de l'entraînement.
  Une course s'affiche sur 30, même si le temps s'est écoulé avant la fin.
- **Code** : `src/lib/course/` (sujets, correction, déroulé), `src/scripts/course.ts`,
  `src/styles/course.css` ; tests dans `tests/course.test.ts`.

## Affichage : le bandeau, les champs, les automatismes (11 décembre 2026)

- **Tous les exercices visibles** : chaque domaine montre tous ses chapitres, et les automatismes
  qui s'y rattachent (`tests/accueil.test.ts`).
- **Bandeau** : une seule ligne à partir de 1024 px. Sous 1480 px, l'univers n'y est
  que par son portrait, et « Course aux nombres » s'y abrège en « Course ».
- **Champ de réponse** : son contour dépasse 3 pour 1 dans les trois univers, de jour et de nuit
  (`--contour-champ`).
- **Automatismes** : les cinq paliers de la série mélangée pendent au fil (`src/lib/fil.ts`, le
  même que celui de l'accueil) ; chaque automatisme a sa fiche de cahier ; le défi du jour est sur
  son post-it.
- **Petit téléphone** (moins de 740 px de haut) : pendant une série ou une course, la bande du
  compagnon passe sous l'exercice, au lieu de cacher le clavier.

## Écarts assumés par rapport à la demande initiale

- **Une page par écran** : l'idée de départ (un fichier unique, à ouvrir d'un double-clic) a été
  abandonnée le 11 décembre 2026 pour de vraies adresses. Il faut donc un serveur.
- **Développer** : l'expression de départ recopiée n'est pas acceptée ; la réponse
  doit être sans parenthèses et réduite.

## Limites connues

- Sans jardin (en ligne) ni compte (en local), rien n'est gardé : la suggestion de palier ne
  connaît alors que la dernière série jouée.
- Version en ligne : la progression reste dans un seul navigateur. Changer d'appareil ou effacer
  les données du navigateur la fait perdre.
- Les exercices existants comparent les réponses en décimaux avec une tolérance ; le
  calcul exact (phase 0) est réservé aux fractions, probabilités et fréquences.
- Un piège n'est reconnu que si la réponse fausse est exactement celle prévue : une
  erreur de calcul en plus du piège (ou une erreur non répertoriée) donne la
  correction normale, sans message de piège.
- Quatre notions n'ont pas encore de piège (voir « Phase 1, second lot »).
- Les indices sont écrits par type de question, pas par erreur commise : ils ne
  s'adaptent pas à la réponse fausse que l'élève a tapée (seule la correction le fait).
- La difficulté qui ordonne une série est une estimation automatique, pas un
  classement fait à la main question par question.
- Version locale : pas de chiffrement (http), donc à réserver à la maison ; pas de compte
  parent ; mot de passe oublié, il faut passer par le terminal (`npm run comptes`).
- Défi du jour : la date est celle de l'appareil ; deux élèves dans des fuseaux
  horaires différents peuvent avoir des séries différentes au même instant. Une mise à
  jour des générateurs change la série du jour.
- Le chronomètre des automatismes ne montre aucun record de temps d'un jour à l'autre.
- Course aux nombres : les droits des questions ne sont pas vérifiés (`CREDITS.md`) ; l'élève qui
  quitte une course avant la fin n'en garde rien.
- Fractions : nombres positifs seulement (les fractions négatives ne sont pas au
  programme de 5e). Les énoncés « Démontrer » utilisent une seule lettre n pour les
  réponses à saisir ; les preuves à deux lettres (2a + 2b) sont proposées en choix.
- Phase 3 : pas de construction de diagramme (lecture seulement), pas d'histogramme
  ni de répétition d'expériences (fréquence qui se stabilise) ; les courbes ne
  passent que par des points entiers de la grille.
- Passer d'un domaine à l'autre recharge la page : un réglage de la visite, comme le chronomètre,
  revient alors à sa valeur par défaut.
- Phase 5 : pas de construction libre (compas, équerre) ni de propriétés des
  parallélogrammes, hauteurs et médianes ; les perspectives et patrons se
  travaillent par des choix. Les figures d'aires et d'angles ne sont pas en vraie
  grandeur. Sur la droite graduée, le lecteur d'écran annonce le numéro de la
  graduation, pas sa valeur.
- Phase 6 : programmes lus seulement (pas d'éditeur : l'élève n'écrit ni ne
  complète de programme) ; boucles « répéter n fois » seulement (pas de « répéter
  jusqu'à » ni de « pour toujours »), conditions simples (>, <, =, sans et / ou /
  non) ; le lutin ne dessine pas (pas de stylo) et se déplace case par case.
