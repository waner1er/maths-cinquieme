# Plan d'évolution : vers une application d'entraînement autonome

Objectif : qu'une élève de 5e puisse **s'entraîner seule** sur tout le programme 2026-2027
(fichier « Programme de mathématiques de 5e (2026-2027).md »), en gardant tout ce qui
existe : les 8 thèmes actuels, leurs générateurs, le parseur et les tests.

## Où en est-on ? (à cocher au fil des étapes)

Dans l'ordre retenu (section 7). Le détail de chaque étape faite est dans
docs/HISTORIQUE.md.

- [x] **Phase 2, premier lot** : priorités, relatifs, arithmétique, formules,
  programmes de calcul, problèmes et équations ; accueil par chapitre.
- [x] **Phase 0** : registre par domaine, stockage v2, calcul exact en fractions,
  hasard avec graine.
- [x] **Décision 7** : cinq paliers (Découverte → Défi).
- [x] **Phase 2, second lot** : fractions (4 thèmes), démontrer / réfuter.
  « Nombres et calculs » est entièrement couvert.
- **Phase 1 : l'autonomie**
  - [x] Fiches méthode, indices avec demi-point (premier lot)
  - [x] Bilan de cours adapté aux erreurs, pièges reconnus, « M'entraîner sur ce
    point » (second lot)
  - [~] **Mes erreurs**, suggestion du prochain exercice, tableau de bord, profils :
    faits puis **retirés le 2 décembre 2026** (décision 8 : plus aucune progression
    enregistrée). Records et historique retirés avec eux.
  - [–] Export / import, PWA : **abandonnés** (plus rien à sauvegarder).
- [x] **Phase 4** : automatismes (7, avec leurs cinq paliers), série mélangée,
  chronomètre activable, défi du jour (fait le 2 décembre 2026).
- [x] **Phase 3** : proportionnalité, statistiques, probabilités, fonctions, échelle de
  probabilités (fait le 2 décembre 2026).
- [x] **Phase 5** : espace et géométrie (9 thèmes, réponse au clic, automatisme
  « symétries sur quadrillage »), site découpé en trois pages, une par domaine
  (fait le 2 décembre 2026).
- [x] **Phase 6** : pensée informatique (7 thèmes, programmes par blocs affichés,
  lutin sur une grille avec réponse au clic), quatrième page `informatique.html`
  (fait le 2 décembre 2026).
- [x] **Le renard** (hors plan) : avatar animé qui accompagne l'élève sur les quatre
  pages (fait le 11 décembre 2026).
- [x] **Nouvel habillage** (hors plan) : accueil par domaine et par chapitre, thème kawaii
  pastel, menu du renard (fait le 11 décembre 2026).
- [x] **Version d'essai en ligne et nouveau renard** (hors plan) : progression dans le
  navigateur sur GitHub Pages (décision 10), renard original (fait le 11 décembre 2026).
- [x] **Décors, cours, version locale** (hors plan) : décors japonisants, un cours par
  thème, comptes et progression en local (décision 9) (fait le 11 décembre 2026).
- [x] **Trois univers** (hors plan) : kawaii, rétro gaming et scientifique, au choix dans le
  bandeau, chacun avec son décor et son compagnon (décision 11) (fait le 11 décembre 2026).
- [x] **Course aux nombres** (hors plan) : les épreuves de 2016 à 2026 et une épreuve
  surprise, dans leur propre catégorie (décision 14) (fait le 11 décembre 2026).
- [x] **Tous les exercices visibles** (hors plan) : les sous-catégories, cachées par erreur,
  sont revenues ; chaque page de domaine montre tous ses chapitres, avec les automatismes
  qui s'y rattachent (fait le 11 décembre 2026).

Toutes les phases prévues sont faites. Ce qui reste est trié ci-dessous.

## Ce qu'il reste à faire (11 décembre 2026)

**1. À décider**

- [ ] **L'espace parent** (en local seulement) : le plan est prêt, il attend un accord.
- [ ] **Les droits de la Course aux nombres** : aucune licence n'a été trouvée, ni dans les
  sujets, ni en ligne. Écrire aux organisateurs (l'académie de Strasbourg signe les sujets de 2025
  et 2026), au plus tard avant un abonnement payant. Voir `CREDITS.md`.

**2. Plus tard**

- [ ] **Les sons** : rien pour l'instant, mais tout est prévu en section 9.
- [ ] Les pistes de la section 8, après le bilan du programme (section 7, point 10).

**Fait le 11 décembre 2026**

- [x] Course aux nombres vérifiée de bout en bout, avec un compte : fin du temps, record,
  arrivée, entraînement. L'erreur se voit : le coureur tremble et grimace, le compagnon le dit.
- [x] Affichage : bandeau sur une ligne, contour des champs, écran Automatismes, petits
  téléphones.
- [x] Documentation, et « Limites connues » de HISTORIQUE.md remises à jour.
- [x] Les 17 PDF retirés du dépôt (ils restent dans l'historique des commits et, sur
  l'ordinateur, dans `courses/`).
- [x] `astro.yml`, le déploiement en double, supprimé.

## 1. Le point de départ

### Ce qui est déjà couvert

Les chapitres **Puissances** et **Calcul littéral** étaient presque entièrement couverts au départ (tableau mis à jour depuis) :

| Attendu du programme | Couvert ? |
|---|---|
| Carrés de 0 à 12, cube de 10 | oui (thème 1) |
| Écrire un nombre comme puissance d'exposant 2 ou 3 | oui (thème 1) |
| Expressions avec puissances, sommes, différences, produits | oui (thème 1) |
| Expression littérale contenant une puissance | oui (thème 2) |
| Substitution | oui (thème 2) |
| Tester une égalité, réfuter par un contre-exemple | oui (thème 4) |
| Distinguer somme et produit | oui (thème 3) |
| k(a + b) et k(a − b), développer et factoriser | oui (thème 5) |
| Réduire ax + bx | oui (thème 6) |
| Équations ax = c et x + b = c par opérations inverses | oui (thème 7) |
| Formules « en fonction de n » | en partie (thème 8, motifs) |
| Produire des formules (double, triple, successeur, aire, périmètre…) | oui (phase 2, premier lot) |
| Modéliser un problème par une équation | oui (phase 2, premier lot) |
| Démontrer une propriété générale par le calcul littéral | oui (thème « Démontrer ou réfuter », phase 2) |

### Ce qui manque pour l'autonomie

L'app sait interroger et corriger, mais l'élève ne peut pas encore :

- revoir la leçon avant de commencer ;
- demander un indice quand elle bloque ;
- retravailler ses erreurs ;
- savoir quoi travailler ensuite ;
- suivre ses progrès dans le temps.

## 2. La question des scores sans serveur

> **Décision 8 (2 décembre 2026) : plus aucune progression enregistrée.** Le stockage
> local (A) a été jugé insuffisant (lié à l'appareil, effaçable) et les comptes en
> ligne (D) restent écartés : l'application ne garde plus rien d'une visite à
> l'autre. Le tableau ci-dessous est gardé pour mémoire.

GitHub Pages ne sert que des fichiers statiques : **pas de serveur, donc pas de
comptes gérés par l'app elle-même**. On peut quand même aller assez loin :

| Option | Ce que ça permet | Limites | Avis |
|---|---|---|---|
| **A. Stockage local** (actuel, à enrichir) | historique complet, profils par prénom sur un même appareil | lié à l'appareil et au navigateur | **à garder comme base** |
| **B. Export / import** d'un fichier ou d'un code de progression | changer d'appareil, faire une sauvegarde, montrer ses résultats à un parent ou un professeur | geste manuel | **recommandé** |
| **C. Application installable (PWA)** | icône sur l'écran d'accueil, fonctionne hors ligne, stockage moins souvent effacé | reste local | **recommandé**, peu coûteux |
| **D. Service externe** (Supabase, Firebase…) appelé depuis la page | vrais comptes, synchronisation | données d'une mineure chez un tiers (RGPD), dépendance, clés à gérer | **déconseillé** |

Une précision : une authentification n'est donc pas impossible techniquement (option D),
mais elle apporte surtout des contraintes pour un usage familial. **A + B + C** suffisent
pour une élève qui travaille en autonomie, et aucune donnée ne sort de l'appareil.

## 3. Principes à respecter

1. **Ne rien casser** : les adresses actuelles (`#reduire/rouge`) restent valides, les
   meilleurs scores déjà enregistrés sont repris automatiquement.
2. **Même interface pour tous les générateurs** : `generate(niveau)` → `{ enonce,
   reponseAttendue, verifier, correction }`, enrichie de champs facultatifs (indices,
   compétence visée).
3. **Chaque générateur est testé** comme aujourd'hui : 400 tirages par niveau.
4. **Tout reste statique**, sans dépendance à l'exécution.
5. **Correction automatique fiable d'abord** : on commence par les notions qu'on sait
   corriger sans ambiguïté.

## 4. Les phases

### Phase 0 : consolider le socle

But : préparer l'extension sans changer ce que voit l'élève.

- Organiser le registre en **domaine → chapitre → thème** (Nombres et calculs,
  Géométrie, Données…). Les 8 thèmes actuels vont dans « Nombres et calculs ».
- Relier chaque thème aux **attendus du programme** (identifiants de compétences).
- Nouveau format de stockage versionné (`maths5e:v2`) avec **reprise des anciens
  records**.
- Calcul **exact en fractions** dans le parseur (indispensable pour le chapitre
  Fractions ; aujourd'hui il calcule en décimaux avec une tolérance).
- Rendre la série reproductible à partir d'une graine (utile pour le « défi du jour »
  et pour les tests).

### Phase 1 : l'autonomie, sur les thèmes existants

- **Fiche méthode** par notion : un rappel de cours court avec un exemple résolu,
  accessible avant et pendant la série. *(Fait le 1er décembre 2026.)*
- **Indices progressifs** : un ou deux indices avant de montrer la correction. Une
  réponse juste après un indice rapporte un demi-point. *(Fait le 1er décembre 2026.)*
- **Bilan de cours en fin de série, adapté aux erreurs** (voir ci-dessous). *(Fait le
  1er décembre 2026.)*
- **Mes erreurs** : les questions ratées sont mises de côté et reproposées plus tard,
  avec d'autres nombres (répétition espacée). *(Fait le 1er décembre 2026 : une liste
  de notions par profil, reproposées après 1, 3 puis 7 jours, série de révision
  `#mes-erreurs` d'au plus 10 questions.)*
- **Suggestion du prochain exercice** : passer à l'orange après deux séries à 8/10 en
  vert, revenir sur un thème peu travaillé. *(Fait le 2 décembre 2026 : encadré « Que
  faire maintenant ? » sur l'accueil et en fin de série, `src/lib/prochain.ts`.)*
- **Tableau de bord** : progression par thème et par niveau, historique des séries,
  notions maîtrisées (vert), en cours (orange), à revoir (rouge). *(Fait le 2 décembre
  2026 : `#tableau-de-bord`, `src/lib/tableau-de-bord.ts`.)*
- **Profils** : choix d'un prénom à l'ouverture, sans mot de passe (frères et sœurs sur
  la même tablette). *(Fait le 2 décembre 2026 : `src/lib/profils.ts`, écran « Qui
  s'entraîne ? » `#profils`, prénom dans l'en-tête ; stockage v2 inchangé.)*
- **Export / import** de la progression et **PWA** (option B et C).

#### Le bilan de cours en fin de série

Aujourd'hui, une réponse fausse affiche la correction de cette question. En plus, à la
fin des 10 questions, l'élève reçoit **un petit cours ciblé sur ce qu'elle a raté**.

**Ce que voit l'élève** après le score :

1. Les notions à revoir, de la plus ratée à la moins ratée (au plus trois, pour ne pas
   noyer l'élève). Pour chacune :
   - la règle en une ou deux phrases ;
   - un exemple résolu, généré avec d'autres nombres que ceux de la série ;
   - le piège précis dans lequel elle est tombée, s'il a été reconnu (« Tu as calculé
     (2 × 3)² au lieu de 2 × 3² ») ;
   - un bouton « M'entraîner sur ce point » qui lance une courte série ciblée.
2. Si tout est juste : une fiche « Pour aller plus loin » qui propose le niveau supérieur.

**Comment l'adapter aux erreurs** :

- Chaque question porte l'identifiant de la **notion** qu'elle travaille (par exemple
  `priorites-puissance`, `priorites-gauche-droite`, `relatifs-soustraction`).
  *Fait : les 19 générateurs sont étiquetés (50 notions).*
- Chaque générateur peut déclarer des **erreurs typiques reconnaissables**, sous la forme
  d'une réponse fausse attendue associée à un piège. Par exemple, pour 2 × 3², la
  réponse 36 correspond au piège « puissance appliquée au produit ». Pour 2(x + 3), la
  réponse 2x + 3 correspond à « distribuer seulement au premier terme ». Le parseur
  compare déjà les expressions, il suffit de comparer aussi à ces réponses fausses.
  *Fait : 54 pièges (`src/lib/pieges.ts`), 46 notions sur 50 en ont au moins un ;
  message en tête de la correction.*
- Le bilan regroupe les erreurs de la série par notion et par piège, puis choisit les
  fiches à afficher. *Fait : `bilanSerie()`, bouton « M'entraîner sur ce point » vers
  `#theme/niveau/notion` (5 questions de la notion, hors records).*
- Les **fiches de cours** sont écrites une fois par notion, dans `src/lib/cours/`, à
  partir des attendus du programme. Elles contiennent un modèle d'exemple qui sera
  rempli avec des nombres tirés au hasard. *Fait : l'exemple réutilise les fonctions
  des générateurs ; `notionsARevoir()` classe déjà les notions ratées d'une série.*
- Les erreurs sont aussi mémorisées sur l'appareil pour alimenter « Mes erreurs » et le
  tableau de bord. *Fait : notion et piège de chaque erreur dans l'historique.*

**Tests** : chaque piège déclaré doit être reconnu sur des centaines de tirages, et
chaque notion utilisée par un générateur doit avoir sa fiche.

### Phase 2 : terminer « Nombres et calculs »

Par ordre de facilité de correction :

| Thème à créer | Contenu (d'après le programme) | Réponse attendue |
|---|---|---|
| Produire des formules | double, triple, successeur, prédécesseur, aire, périmètre | expression en x, n ou ℓ |
| Problèmes et équations | petit énoncé à mettre en équation ax = c ou x + b = c | équation puis solution |
| Programmes de calcul | traduire en expression, calculer pour une valeur | expression ou nombre |
| Priorités et enchaînements | enchaîner des opérations, division par un décimal | nombre |
| Nombres relatifs | opposé, comparer, ranger, additionner, soustraire, parenthèses | nombre ou choix |
| Arithmétique | multiples, diviseurs, divisibilité par 3 et 9, nombres premiers jusqu'à 30, décomposition | nombre, produit, choix |
| Fractions | simplifier, même dénominateur, comparer, additionner, soustraire | fraction (calcul exact requis) |
| Démontrer / réfuter | choisir l'étape juste d'une démonstration, trouver un contre-exemple | choix ou nombre |

### Phase 3 : données, proportionnalité, probabilités

- **Proportionnalité** : coefficient, compléter un tableau, pourcentages, partage selon
  un ratio.
- **Statistiques** : effectifs, fréquences, moyenne, lecture de diagrammes générés en
  SVG.
- **Probabilités** : vocabulaire, probabilité en situation d'équiprobabilité (dés,
  urnes, roues).
- **Fonctions** : tableaux de valeurs, lecture de courbes générées. Les motifs
  évolutifs actuels y préparent déjà.

*Fait le 2 décembre 2026* (détails dans HISTORIQUE.md, « Phase 3 ») : domaine
« Données, probabilités, proportionnalité » sur l'accueil, 4 chapitres, 10 thèmes
(`proportionnalite`, `pourcentages`, `ratio`, `effectifs`, `moyenne`, `diagrammes`,
`probabilites-vocabulaire`, `probabilites`, `tableaux-valeurs`, `courbes`) et
l'automatisme `auto-probabilites` ; 24 notions et fiches, 15 pièges ; figures SVG
décrites pour les lecteurs d'écran (`src/lib/figures.ts`) ; probabilités et
fréquences en calcul exact. Restent pour plus tard : construction de diagrammes,
histogramme, répétition d'expériences.

### Phase 4 : automatismes

Le programme recommande des exercices courts et répétés. Un **mode « Automatismes »** :
séries de 10 questions rapides, chronomètre facultatif, avec les tables, les carrés, le
calcul mental sur décimaux et fractions, les pourcentages simples (1 %, 10 %, 50 %), la
divisibilité et la lecture de droites graduées. Un **défi du jour**, identique pour tout
le monde grâce à la graine, peut s'y ajouter.

*Fait le 2 décembre 2026* (détails dans HISTORIQUE.md, « Phase 4 ») : page
`#automatismes` (lien sur l'accueil), 7 automatismes `auto-*` avec leurs cinq paliers,
16 notions et fiches, 8 pièges ; série mélangée `#automatismes/<palier>` ; défi du jour
`#automatismes/jour` (graine `defi-du-jour:AAAA-MM-JJ`, 3 faciles, 4 moyennes, 3
difficiles, sans indice) ; chronomètre du temps de réponse, désactivé par défaut,
réglage non enregistré. Restent pour plus tard, avec les phases concernées : symétries
sur quadrillage (phase 5) et échelle de probabilités (phase 3).

### Phase 5 : géométrie interactive

Plus coûteuse, car il faut cliquer ou placer des points plutôt que taper une réponse :

- **Repérage** : lire et placer une abscisse ou des coordonnées (clic dans un repère SVG).
- **Calculs géométriques** : aires (triangle, parallélogramme, disque), volumes (pavé,
  prisme, cylindre), conversions, somme des angles d'un triangle, inégalité
  triangulaire. Ces exercices ont des réponses numériques et se corrigent facilement.
- **Symétrie centrale** sur quadrillage : cliquer les cases de l'image d'une figure.
- **Angles** alternes-internes et correspondants : reconnaître sur une figure (choix).
- Constructions, perspectives et patrons : plutôt sous forme de choix sur des figures
  générées, la construction libre étant difficile à corriger automatiquement.

*Fait le 2 décembre 2026* (détails dans HISTORIQUE.md, « Phase 5 ») : domaine
« Espace et géométrie » sur l'accueil, 5 chapitres, 9 thèmes (`abscisses`,
`coordonnees`, `aires`, `conversions`, `volumes`, `solides`, `triangles`, `angles`,
`symetrie-centrale`) et l'automatisme `auto-symetries` ; 23 notions et fiches,
14 pièges ; réponse au clic par un champ facultatif `clic` de `Question` (point
placé au nœud le plus proche, ou cases cochées), au doigt ou au clavier (flèches,
Espace, annonce au lecteur d'écran) ; π laissé en symbole, ou arrondi au dixième
annoncé. Restent pour plus tard : constructions libres, propriétés des
parallélogrammes, hauteurs et médianes, frises et pavages.

### Phase 6 : pensée informatique

Programmes par blocs **affichés** (sans éditeur) : prévoir ce qu'affiche le programme,
le nombre de tours d'une boucle, la branche prise par une condition. Réponses en nombre
ou par choix.

*Fait le 2 décembre 2026* (détails dans HISTORIQUE.md, « Phase 6 ») : domaine
« Pensée informatique » sur sa propre page (`informatique.html`), 4 chapitres,
7 thèmes (`variables`, `entrees-sorties`, `boucles`, `conditions`,
`boucles-conditions`, `lutin`, `lutin-boucles`) ; 14 notions et fiches,
10 pièges nouveaux ; blocs dessinés en HTML (style Scratch), texte du programme
ligne par ligne pour les lecteurs d'écran ; réponses en nombre, par choix, ou au
clic (case d'arrivée du lutin). Restent pour plus tard : boucles « répéter
jusqu'à », conditions composées (et, ou, non), écrire ou compléter un programme
(il faudrait un éditeur), lutin qui dessine (stylo).

## 5. Points techniques à surveiller

- **Taille des fichiers** : 275 Ko au 2 décembre 2026 après la phase 3 (203 Ko après
  la phase 4, 44 Ko au départ). Pour la phase 5, le site est **découpé en une page
  autonome par domaine** (choix fait avant de coder), avec des liens relatifs :
  `index.html` 234 Ko (accueil, Nombres et calculs, automatismes), `donnees.html`
  140 Ko, `geometrie.html` 134 Ko. Chaque page doit rester sous ~300 Ko. La phase 6
  a sa propre page sur le même modèle (`src/lib/domaines/`, `src/pages/`,
  `src/scripts/page-*.ts`) : après elle, `index.html` 239 Ko, `donnees.html`
  146 Ko, `geometrie.html` 139 Ko, `informatique.html` 117 Ko.
- **Contenu juste** : chaque nouvelle notion arrive avec sa batterie de tests et une
  relecture d'un échantillon de corrections, comme pour les thèmes actuels.
- **Stockage** : prévoir dès la phase 0 un nettoyage de l'historique (garder les N
  dernières séries) pour rester loin des limites du navigateur.
- **Accessibilité** : navigation au clavier, contrastes, lecture d'écran pour les
  figures (description textuelle).

## 6. Décisions

| # | Question | Décision (1er décembre 2026) |
|---|---|---|
| 1 | Profils par prénom sur un même appareil | **Reporté** le 1er décembre, fait puis **retiré le 2 décembre 2026** (décision 8). |
| 2 | Chronomètre dans les automatismes | **Activable** : un réglage permet de l'activer ou non, désactivé par défaut (depuis la décision 8 : réglage valable pour la visite, non enregistré). |
| 3 | Demi-point après un indice | **Oui** : une réponse juste après un indice rapporte un demi-point. |
| 4 | Quelle partie du programme ajouter en premier | **A : terminer « Nombres et calculs »**, commencé tout de suite (phase 2 avancée avant les phases 0 et 1, sauf les fractions qui attendent le calcul exact de la phase 0). |
| 5 | Comptes en ligne (option D, service externe) | **Écartés** : pas d'authentification, tout reste sur l'appareil. |
| 6 | Cours en fin de série | **Oui** : bilan de cours adapté aux erreurs de la série (phase 1). |
| 8 | Garder une progression (scores, historique, « Mes erreurs », profils) ? | **Non** (2 décembre 2026) : GitHub Pages ne peut pas enregistrer de données pour les visiteurs, le stockage du navigateur est jugé insuffisant, les comptes en ligne restent écartés. Application « à la carte » : rien n'est enregistré ; la suggestion de palier ne regarde que la série jouée. |
| 9 | Comptes et progression en version locale | **Oui** (11 décembre 2026) : un serveur sur l'ordinateur (`npm run local`), une base SQLite, un compte par élève. Revient sur les décisions 1 et 5, en local seulement. |
| 10 | Version d'essai sur GitHub Pages, à faire tester par des proches | **Oui** (11 décembre 2026) : pas de serveur possible, la progression est gardée dans le navigateur (`src/lib/essai.ts`), si l'élève crée son jardin. Remplace la décision 8. |
| 11 | Garder l'univers choisi d'une visite à l'autre | **Oui** (11 décembre 2026) : c'est un réglage d'affichage, gardé dans le navigateur (`maths5e.univers`, `src/scripts/univers.ts`), pour tous, même sans jardin ni compte. |
| 12 | L'univers d'un élève inscrit (version locale) | **Il suit son compte** (11 décembre 2026) : l'univers affiché à l'inscription est enregistré, la connexion y ramène. L'élève en change quand il veut : le dernier choisi remplace l'ancien, et la progression, commune aux trois, ne bouge pas. |
| 13 | Qui crée les comptes (version locale) | **Un adulte** (11 décembre 2026) : l'élève ne s'inscrit pas seul, pour le moment. Le formulaire et l'adresse `inscription` de l'API sont retirés ; `npm run comptes -- creer <pseudo>` crée le compte. La version d'essai ne change pas : son « jardin » n'est pas un compte. |
| 14 | La Course aux nombres | **Une catégorie à part** (11 décembre 2026), avec les vraies épreuves. Une erreur se signale aussitôt, même pendant la course chronométrée ; la bonne réponse ne vient qu'à la fin. |
| 15 | Des sons sur le site | **Plus tard** (11 décembre 2026) : rien à coder maintenant, mais l'évolution est préparée en section 9. |
| 7 | Niveaux plus marqués et plus nombreux | **Oui** : exemple de question sur l'écran de choix, cinq paliers (Découverte, Facile, Moyen, Difficile, Défi), séries ordonnées du plus simple au plus difficile, suggestion de montée ou de descente. |

### Décision 7 : des niveaux plus progressifs (validée, faite le 1er décembre 2026)

Aujourd'hui, trois niveaux par thème : vert, orange, rouge. Proposition :

1. **Rendre les niveaux plus lisibles** : sur l'écran de choix, chaque niveau montre un
   exemple de question du thème (« Vert : x + 7 = 12 », « Rouge : 2,5x = 10 »). L'élève
   voit concrètement ce qui l'attend.
2. **Passer à cinq paliers** en gardant les trois actuels au milieu :
   - **Découverte** (gris) : un exemple résolu est affiché avant chaque question, avec
     des nombres très simples ; l'indice est visible d'emblée ;
   - **Facile**, **Moyen**, **Difficile** : les niveaux actuels, inchangés (les records
     sont conservés) ;
   - **Défi** (violet) : mélange de toutes les difficultés du thème et des thèmes
     voisins du même chapitre, sans indice.
3. **Progression à l'intérieur d'une série** : les 10 questions vont de la plus simple à
   la plus difficile du niveau, au lieu d'être tirées dans le désordre.
4. **Suggestion de montée** : après deux séries à 8/10 ou plus, l'app propose le palier
   suivant ; après une série sous 5/10, elle propose le palier inférieur ou la fiche
   méthode.

**Réalisé le 1er décembre 2026** (détails dans HISTORIQUE.md, « Cinq paliers ») :
identifiants `decouverte` et `defi` ajoutés, couleurs gris et violet. En attendant les
fiches méthode, « revoir » renvoie au palier Découverte ; l'indice visible d'emblée
viendra avec les indices de la phase 1. *Depuis le premier lot de la phase 1 :
« revoir » ouvre la fiche méthode des notions ratées, et le premier indice est
affiché d'emblée en Découverte.* Le Défi prend 40 % de ses questions dans les
thèmes voisins du chapitre.

## 7. Ordre recommandé

Ordre retenu après les décisions :

1. **Phase 2, premier lot** (fait le 1er décembre 2026) : priorités opératoires, nombres relatifs,
   arithmétique, produire des formules, programmes de calcul, problèmes et équations.
   L'accueil est regroupé par chapitre.
2. **Phase 0** : registre par domaine, stockage versionné, calcul exact en fractions.
   **Fait le 1er décembre 2026.** Les notions fines (une par type d'erreur) seront
   définies en phase 1, en même temps que les fiches de cours.
3. **Décision 7, cinq paliers** : fait le 1er décembre 2026.
4. **Phase 2, second lot** : fractions, démontrer / réfuter. **Fait le 1er décembre
   2026** : chapitre Fractions (4 thèmes) et thème « Démontrer ou réfuter ».
   « Nombres et calculs » est entièrement couvert.
5. **Phase 1** : fiches méthode, indices avec demi-point, bilan de cours adapté aux
   erreurs, Mes erreurs, tableau de bord, export / import, PWA.
   - **Premier lot, fait le 1er décembre 2026** : notions fines (50, une fiche
     chacune dans `src/lib/cours/`), fiches méthode avant et pendant la série,
     indices progressifs avec demi-point (premier indice d'emblée en Découverte,
     aucun en Défi), suggestion « revoir » vers la fiche méthode, espace fine
     insécable dans tous les textes. Détails dans HISTORIQUE.md.
   - **Second lot, fait le 1er décembre 2026** : bilan de cours en fin de série avec
     les pièges reconnus (54 erreurs typiques déclarées par les générateurs, message
     en tête de la correction, piège enregistré avec chaque erreur) et le bouton
     « M'entraîner sur ce point » (5 questions de la notion, adresse
     `#theme/niveau/notion`) ; « Pour aller plus loin » si tout est juste.
   - **Troisième lot, fait le 1er décembre 2026** : Mes erreurs. Liste de notions à
     retravailler par profil (`revisions`, champ facultatif du stockage v2,
     reconstruite depuis l'historique au premier chargement), reproposées après 1
     jour, puis 3, puis 7 si elles sont réussies, remises au lendemain si elles sont
     ratées ; carte d'accueil et série de révision `#mes-erreurs` (au plus 10
     questions régénérées, au palier de l'erreur, hors records).
   - **Quatrième lot, fait le 2 décembre 2026** : suggestion du prochain exercice.
     Une seule suggestion avec sa raison : révision si des notions sont dues, sinon
     un thème oublié (7 jours), peu travaillé (moins de 2 séries complètes) ou jamais
     joué, au palier adapté, sinon un thème dont les notions reviennent souvent dans
     « Mes erreurs ». Séries ciblées et de révision : activité récente, pas « thème
     travaillé ». Champ facultatif `notions` dans les séries de révision.
   - **Cinquième lot, fait le 2 décembre 2026** : tableau de bord (`#tableau-de-bord`,
     lien depuis l'accueil). « Que faire maintenant ? » en haut ; état des notions
     (à revoir : dans « Mes erreurs » et due ou pas encore révisée ; maîtrisée : hors
     de la liste, deux dernières séries réussies sans erreur ni indice ; en cours
     sinon) ; progression par chapitre, thème et palier ; 10 dernières séries.
     Champ facultatif `notions` enregistré pour toutes les séries.
   - **Sixième lot, fait le 2 décembre 2026** : profils (prénoms). Écran « Qui
     s'entraîne ? » (`#profils`) à l'ouverture s'il y a plusieurs profils ou un
     profil sans prénom ; prénom dans l'en-tête avec « Changer » ; le profil
     « defaut » reçoit un prénom (données gardées) ; renommer, supprimer (confirmé,
     jamais le dernier) ; prénoms de 20 caractères au plus, sans doublon, 8 profils
     au plus. Stockage v2 inchangé, relu avant chaque écriture (plusieurs onglets).
   - **Le même jour : décision 8**, plus aucune progression enregistrée. Profils,
     records, historique, « Mes erreurs », « Que faire maintenant ? » et tableau de
     bord retirés ; export / import et PWA abandonnés. Restent : fiches, indices,
     pièges, bilan de cours, séries ciblées, suggestion de palier sur la série jouée.
6. **Phase 4** (automatismes, chronomètre activable, défi du jour) : **fait le 2
   décembre 2026**.
7. **Phase 3** (données, proportionnalité, probabilités, fonctions, automatisme
   « échelle de probabilités ») : **fait le 2 décembre 2026**.
8. **Phase 5** (espace et géométrie, réponse au clic, automatisme « symétries sur
   quadrillage », découpage en trois pages) : **fait le 2 décembre 2026**.
9. **Phase 6** (pensée informatique, programmes par blocs affichés, lutin sur une
   grille, quatrième page `informatique.html`) : **fait le 2 décembre 2026**.
10. Bilan général du programme couvert : **non prévu pour l'instant** (décision du
    2 décembre 2026). À faire en premier si l'on reprend le projet : confronter
    chaque attendu du programme aux thèmes existants avant de choisir une piste de
    la section 8.

Chaque étape peut être publiée seule : le site reste utilisable entre deux étapes.

## 8. Pistes pour une évolution future

Rien n'est prévu : ces pistes sont gardées au cas où le projet reprendrait. Elles
viennent des « Restent pour plus tard » de chaque phase et des « Limites connues »
de HISTORIQUE.md. Avant de choisir, vérifier qu'elles figurent bien au programme
officiel (bilan, section 7, point 10).

| Domaine | Piste | Remarque |
|---|---|---|
| Espace et géométrie | Propriétés des parallélogrammes | réponses par choix ou en nombre (angles, longueurs) : facile à corriger |
| | Hauteurs et médianes d'un triangle | reconnaître sur une figure (choix) ; tracer au clic plus coûteux |
| | Constructions libres (compas, équerre) | difficile à corriger automatiquement |
| | Frises et pavages | reconnaître le motif ou la transformation (choix) |
| Données | Construire un diagramme | barres à régler au clic ; aujourd'hui lecture seulement |
| | Histogramme | lecture d'abord, comme les diagrammes en barres |
| | Répétition d'expériences | fréquence qui se stabilise : simulation affichée, questions par choix |
| Pensée informatique | « Répéter jusqu'à », conditions avec et / ou / non | s'ajoute au moteur `src/lib/blocs.ts` (exécution, texte, dessin) |
| | Lutin qui dessine (stylo) | figure tracée à reconnaître (choix) |
| | Écrire ou compléter un programme | demande un éditeur de blocs : le plus coûteux |
| Qualité | Pièges pour les quatre notions qui n'en ont pas | voir « Phase 1, second lot » |
| | Indices adaptés à l'erreur commise | aujourd'hui, seule la correction s'adapte |

Écartés par la décision 8, remplacée depuis par les décisions 9 et 10 : import d'une
progression, PWA.

Contraintes à garder : `generate(niveau)` et les champs de `Question`, identifiants
jamais renommés (la base des élèves s'en sert), rien d'enregistré dans le navigateur sans que l'élève ait créé son jardin, une adresse classique par
écran (`/domaine/chapitre/theme/niveau`, voir `src/lib/navigation.ts`), tests Vitest avec réponses
recalculées autrement.

## 9. Évolution prévue : les sons

Décision 15 : pas de son pour l'instant. Voici de quoi s'y mettre sans rien chercher.

**Où les brancher.** Tout ce qui arrive à l'élève passe déjà par une seule fonction, `reagir()`
(`src/scripts/avatar.ts`), avec un évènement de `src/lib/compagnon.ts`. Un module
`src/scripts/sons.ts`, appelé par elle, suffit : aucun écran à modifier. Le compagnon masqué réagit
encore : les sons marcheraient aussi.

| Moment | Évènement |
|---|---|
| Bonne réponse | `juste`, `justeIndice` |
| Erreur | `faux`, `fauxEnCourse` (en course, avec le tremblement) |
| Presque, illisible | `presque`, `illisible` |
| Indice | `indice` |
| Fin de série | `courage`, `victoire`, `champion` |
| Départ, dernière minute d'une course | `chrono` sert aux deux : à séparer en deux évènements |

Un son par moment et par univers : clochette (kawaii), bip de console (rétro), bulle d'éprouvette
(scientifique).

**Les règles à tenir.**

- **Coupés au départ.** Un bouton dans le bandeau les allume ; le choix se garde comme celui de
  l'univers (décision 11). Les navigateurs refusent de toute façon un son avant le premier geste.
- **Jamais seuls** : tout ce qu'un son dit se voit aussi.
- **Courts et doux** : moins d'une seconde, et pas de son humiliant sur une erreur.
- **Libres de droits** : fabriqués par le code (Web Audio : rien à télécharger, rien à créditer),
  ou sous licence CC0, inscrits dans `CREDITS.md`.
