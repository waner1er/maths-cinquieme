---
name: Maths 5e
description: Trois univers au choix (kawaii, rétro gaming, scientifique) pour s'entraîner aux maths de 5e. Ici, d'abord kawaii : un cahier pastel, un fil et un renard.
colors:
  rose: "#ffb7b2"
  menthe: "#b5ead7"
  lavande: "#c7ceea"
  vanille: "#ffdac1"
  miel: "#ffe6a7"
  lilas: "#dccdf5"
  lagon: "#b3e3e8"
  rose-encre: "#a13347"
  menthe-encre: "#1d6b51"
  lavande-encre: "#444e98"
  vanille-encre: "#8a4a14"
  miel-encre: "#765200"
  lilas-encre: "#6440a8"
  lagon-encre: "#17666c"
  encre-renard: "#5f3520"
  fond: "#fdfbf7"
  surface: "#ffffff"
  papier: "#fffdfa"
  texte: "#334155"
  doux: "#566377"
  bord: "#e9e1d6"
  sur-pastel: "#334155"
  nuit-fond: "#2a2330"
  nuit-surface: "#362d3e"
  nuit-papier: "#453950"
  nuit-blanc: "#5b4d66"
  nuit-texte: "#f3ecf0"
  nuit-doux: "#c9bccb"
  nuit-bord: "#51465a"
  nuit-trait: "#f0d5c3"
typography:
  display:
    fontFamily: "Fredoka, Nunito, system-ui, sans-serif"
    fontSize: "clamp(1.75rem, 1.3rem + 2vw, 2.5rem)"
    fontWeight: 560
    lineHeight: 1.15
  headline:
    fontFamily: "Fredoka, Nunito, system-ui, sans-serif"
    fontSize: "2rem"
    fontWeight: 560
    lineHeight: 1.15
  headline-chapitre:
    fontFamily: "Fredoka, Nunito, system-ui, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 560
    lineHeight: 1.2
  title:
    fontFamily: "Fredoka, Nunito, system-ui, sans-serif"
    fontSize: "1.35rem"
    lineHeight: 1.2
  body:
    fontFamily: "Nunito, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1.125rem"
    lineHeight: 1.5
  expression:
    fontFamily: "Nunito, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "clamp(1.6rem, 7vw, 2.3rem)"
    fontWeight: 700
    fontFeature: "tnum"
  saisie:
    fontFamily: "Nunito, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1.6rem"
  label:
    fontFamily: "Fredoka, Nunito, system-ui, sans-serif"
    fontSize: "1.15rem"
    lineHeight: 1.25
rounded:
  touche: "1rem"
  bloc: "1.25rem"
  choix: "1.4rem"
  rayon: "1.5rem"
  carte: "1.75rem"
  pilule: "999px"
spacing:
  xs: "0.35rem"
  sm: "0.6rem"
  md: "1rem"
  lg: "1.25rem"
  xl: "1.5rem"
components:
  button:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.texte}"
    typography: "{typography.label}"
    rounded: "{rounded.pilule}"
    padding: "0.7rem 1.4rem"
  button-primary:
    backgroundColor: "{colors.rose}"
    textColor: "{colors.sur-pastel}"
    typography: "{typography.label}"
    rounded: "{rounded.pilule}"
    padding: "0.7rem 1.4rem"
  nav-pill:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.texte}"
    rounded: "{rounded.pilule}"
    padding: "0 1rem"
    height: "2.75rem"
  nav-pill-current:
    backgroundColor: "{colors.rose}"
    textColor: "{colors.sur-pastel}"
    rounded: "{rounded.pilule}"
    padding: "0 1rem"
    height: "2.75rem"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.texte}"
    rounded: "{rounded.carte}"
    padding: "1.5rem"
  subject-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.texte}"
    rounded: "{rounded.rayon}"
    padding: "0 1.25rem 2rem"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.texte}"
    typography: "{typography.saisie}"
    rounded: "{rounded.bloc}"
    padding: "0.5rem 1.1rem"
  key:
    backgroundColor: "{colors.fond}"
    textColor: "{colors.texte}"
    rounded: "{rounded.touche}"
    height: "2.75rem"
  badge:
    backgroundColor: "{colors.menthe}"
    textColor: "{colors.sur-pastel}"
    rounded: "{rounded.pilule}"
    padding: "0.15rem 0.9rem"
  charm:
    backgroundColor: "{colors.papier}"
    textColor: "{colors.encre-renard}"
    rounded: "{rounded.pilule}"
    size: "6rem"
  charm-current:
    backgroundColor: "{colors.rose}"
    textColor: "{colors.encre-renard}"
    rounded: "{rounded.pilule}"
    size: "6rem"
  pearl:
    backgroundColor: "{colors.papier}"
    textColor: "{colors.encre-renard}"
    rounded: "{rounded.pilule}"
    size: "1.6rem"
  correction:
    backgroundColor: "{colors.fond}"
    textColor: "{colors.texte}"
    rounded: "{rounded.bloc}"
    padding: "1rem 1.25rem"
---

# Design System: Maths 5e

## Les trois univers

Le site a trois habillages, au choix dans le bandeau. **Ce document décrit d'abord le premier, kawaii** ; cette section dit ce qui change dans les deux autres. Les écrans, l'ordre des blocs, les tailles de texte et les règles d'usage (place du compagnon, correction calme, deux signes pour chaque couleur) sont communs.

| | Kawaii | Rétro gaming | Scientifique |
|---|---|---|---|
| **Fond** | blanc cassé à pois | nuit bleue `#070b30`, étoilée, de jour comme de nuit | carrelage clair ; la nuit, labo lumières baissées |
| **Matière** | papier | pierre, bois cloué, métal | tableau blanc, écran, verre |
| **Formes** | très rondes | carrées, en pixels, relief | arrondis de 0,6 rem, contour ardoise |
| **Titres** | Fredoka | Craie Pixel, faite pour le site | Nunito 800 |
| **Compagnon** | le renard | le héros | le professeur |
| **Chapitres** | breloques sur un fil | panneaux sur un pont | écrans sous un tuyau |
| **Série** | perles | barre de vie | éprouvettes |
| **Paliers** | porte-bonheur | cinq adversaires, du blob au dragon | cinq appareils, de la fiole au bras robot |
| **Progression** | graine, pousse, bouton, fleur | brique mystère, pièce, coffre, étoile | éprouvette de plus en plus pleine |

**La règle de l'étanchéité.** Rien d'un univers ne paraît dans un autre. Un style propre à un univers s'écrit dans `src/univers/<id>/style.css`, sous `[data-univers='<id>']` ; `src/styles/` ne garde que la structure. Un nouveau dessin kawaii doit avoir son équivalent dans les deux autres (`charmes.ts`) : un test le vérifie.

**La règle des mots.** Un mot qui change avec l'univers est dans `MOTS` (`src/lib/univers.ts`), dans ses trois versions.

**La règle du compagnon calme.** Héros et professeur ont les 23 émotions du renard, et jamais l'air fâché. Le jeu vidéo se montre par le mouvement et les objets, pas par la guerre : ni arme à feu, ni emblème.

## Overview

**Creative North Star: "Le fil et le cahier"**

Un fil tendu relie ce qu'il y a à choisir et ce qu'il reste à faire. Sur l'accueil, les chapitres d'un domaine y pendent comme des breloques. Pendant une série, les questions y deviennent des perles. Autour du fil, tout est en papier : fiches de cahier à grands carreaux au coin corné, post-it tenu par un ruban adhésif, disques de papier qui portent les dessins.

L'ambiance est kawaii et pastel, mais la page reste un outil de travail. Le fond blanc cassé à petits pois est discret, les bordures sont fines, les textes sont grands. Un renard dessiné pour le site se tient en bas à droite, dans une place qui lui est réservée ; le brun de son contour sert d'encre à tous les petits dessins.

Deux teintes se partagent l'écran. Celle du domaine habille la page ; celle du palier de difficulté habille l'exercice. La nuit garde les mêmes pastels sur des surfaces prune et suit le réglage du système.

**Key Characteristics:**
- Un fil brun, porté par les breloques de l'accueil et les perles d'une série.
- Un pastel par domaine, un pastel par palier, une seule encre brune pour les dessins.
- Du papier : carreaux, marge, coin coupé, post-it, disques.
- Des formes très rondes : pilules pour agir, cartes à bordure pastel de 2 px.
- Un renard qui accompagne sans passer devant l'exercice.
- Une page HTML par écran, polices comprises.

## Colors

Des pastels clairs en aplat et en bordure, une encre foncée de la même famille pour écrire, et un brun de renard pour dessiner.

### Primary
- **Rose poudré** (`rose`) : domaine « Nombres et calculs », palier Difficile, perle d'une question ratée, ruban du post-it. C'est la teinte par défaut.

### Secondary
- **Vert menthe** (`menthe`) : domaine « Données et probabilités », palier Facile, tout ce qui est juste.
- **Lavande** (`lavande`) : domaine « Espace et géométrie ».
- **Vanille** (`vanille`) : domaine « Pensée informatique », palier Moyen, encadré « Le piège » et réponse presque juste.

### Tertiary
- **Pistache** (`pistache`) : Course aux nombres.
- **Miel** (`miel`) : automatismes et défi du jour (post-it compris).
- **Lagon** (`lagon`) : palier Découverte.
- **Lilas** (`lilas`) : palier Défi.
- **Les encres** (`rose-encre`, `menthe-encre`, `lavande-encre`, `vanille-encre`, `miel-encre`, `lilas-encre`, `lagon-encre`) : le même pastel, assez foncé pour se lire. Elles servent aux liens, au contour de focus, au score, aux numéros d'étapes et aux figures. Toutes dépassent 6:1 sur blanc.

### Neutral
- **Encre du renard** (`encre-renard`) : fil, cordes, contour des perles et des pendentifs, dessins, pattes, vignettes des fiches, logo, bordure du bouton principal.
- **Blanc cassé** (`fond`) : fond de page, touches du clavier, encadré de correction.
- **Blanc** (`surface`) : cartes, pilules, champs, bulle. **Papier** (`papier`) : disques, perles, carreaux.
- **Ardoise** (`texte`) : le texte. **Ardoise douce** (`doux`) : résumés, compteurs, liens de retour. **Ardoise fixe** (`sur-pastel`) : le texte posé sur un pastel ; elle ne change pas la nuit.
- **Lin** (`bord`) : bordures neutres (touches, réglages, correction, quadrillages).

### La nuit
Les surfaces passent au prune (`nuit-*`), le trait des dessins devient pêche (`nuit-trait`) et chaque encre devient le pastel lui-même. Quatre doses baissent : aplats des dessins (100 % puis 42 %), pois (34 % puis 13 %), réglure des carreaux (45 % puis 20 %), fonds teintés (24 % puis 15 %). Un dessin posé sur un pastel plein garde son encre brune, de jour comme de nuit. Il n'y a pas de bouton : la nuit suit `prefers-color-scheme`.

### Named Rules
**La règle des deux teintes.** Le domaine teinte la page (petits pois, bandeau, bordure de la bulle et de la bande du renard) avec `--teinte`. Le palier ne change que `--pastel` et `--accent` : carte, boutons, champ, badge, perle courante, fonds clairs, liens, contour de focus.

**La règle de l'élément seul.** Un élément qui porte sa propre couleur la reçoit par `--p`, posée par `data-teinte` ou par la classe du palier. Il ne modifie jamais la teinte de la page.

**La règle de l'encre.** Un pastel remplit ou borde ; il n'écrit jamais. Pour écrire en couleur, on prend l'encre de la même famille ; pour écrire sur un pastel, l'ardoise fixe.

**La règle de la correction calme.** L'encadré de correction est en papier neutre (`fond` et `bord`), ni rose ni rouge. Il se lit tranquillement. Le rose ne marque que la réponse choisie ou la perle, avec un signe en plus : barré, tirets ou trait.

**La règle du sens.** Les couleurs franches (parts de diagramme, boules d'urne, angles, blocs de programme) restent à l'intérieur des figures, où elles portent du sens. L'habillage ne les emprunte pas.

## Typography

**Display Font:** Fredoka (secours : Nunito, system-ui)
**Body Font:** Nunito (secours : system-ui, Segoe UI)

**Character:** Fredoka, ronde, dit ce qu'on peut choisir : titres, boutons, noms. Nunito, plus calme, dit ce qu'on doit lire : consignes, calculs, corrections. Les deux polices sont réduites aux caractères du français et des maths, puis incluses dans chaque page.

### Hierarchy
- **Display** (560, 1,75 à 2,5 rem selon l'écran, 1.15) : la question de l'accueil.
- **Headline** (560, 2 rem, 1.15) : titre d'un écran ; 1,5 rem pendant une série, 1,75 rem pour le chapitre choisi.
- **Title** (Fredoka, 1,35 rem, 1.2) : nom d'une fiche ; 1,6 rem pour un palier, 1,2 rem pour un automatisme.
- **Body** (Nunito, 1,125 rem, 1.5) : le texte ; 1,2 rem pour la consigne d'un exercice. Les introductions s'arrêtent à 40 rem.
- **Expression** (Nunito 700, 1,6 à 2,3 rem) : le calcul à faire, centré, en chiffres de largeur fixe.
- **Label** (Fredoka, 1,15 rem, 1.25) : les boutons ; 1 rem pour les petits.

### Named Rules
**La règle du calcul d'abord.** Pendant une série, l'expression est le plus grand texte de la carte. Aucun titre ne la dépasse.

**La règle des chiffres alignés.** Expressions, aperçus, tableaux et chronomètre utilisent les chiffres de largeur fixe. Les fractions s'empilent, avec une lecture « 1 sur 2 » pour les lecteurs d'écran.

## Layout

Une colonne centrée : 66 rem pour les écrans où l'on choisit, 46 rem pendant une série. La page respire avec des espaces de 1 à 1,5 rem et des cartes à 1,25 ou 1,5 rem de marge intérieure.

- **Grand écran (1100 px et plus) :** 18 rem restent libres à droite. Le post-it du défi s'y accroche en haut, le renard s'y tient en bas avec sa bulle au-dessus. Si l'écran fait moins de 720 px de haut, le post-it revient dans la page et le renard rapetisse.
- **En dessous de 1100 px :** le renard passe dans une bande en bas de l'écran, bulle à sa gauche. La page garde 5,5 rem de vide en bas et le focus ne se glisse pas dessous. À l'horizontale, sur un écran peu haut, la bande redevient un simple pied de page.
- **Téléphone (moins de 640 px) :** le menu tient sur trois colonnes, avec des noms courts. Pendant une série, il disparaît.
- **Fiches :** grille qui se remplit seule (18 rem au moins par fiche, 22 rem quand il y en a deux ou quatre, une seule fiche limitée à 30 rem).
- **Paliers (900 px et plus) :** deux cartes larges, puis trois.

### Named Rules
**La règle de la place réservée.** Le renard a son espace à lui et ne couvre ni la question ni les boutons. Toute nouvelle mise en page lui garde sa colonne ou sa bande.

**La règle du site complet.** Rien n'est chargé d'un autre site : polices, dessins, styles et scripts viennent avec les pages. Un dessin est un SVG écrit dans la page.

## Elevation & Depth

La profondeur vient du papier et des bordures. La carte d'exercice, les boutons et les encadrés n'ont aucune ombre. Les objets qu'on peut prendre (fiche, palier, automatisme, post-it) ont une petite ombre douce, qui grandit un peu au survol pendant que l'objet monte de 2 px.

### Shadow Vocabulary
- **Posé** (`box-shadow: 0 1px 3px rgb(95 53 32 / 0.1)`) : une fiche d'automatisme au repos.
- **Soulevé** (`box-shadow: 0 6px 12px -4px rgb(95 53 32 / 0.18)`) : la même au survol.
- **Palier soulevé** (`box-shadow: 0 8px 14px -6px rgb(95 53 32 / 0.22)`) : une carte de palier au survol.
- **Post-it** (`box-shadow: 0 6px 12px -4px rgb(95 53 32 / 0.28)`) : le défi du jour sur l'accueil.

### Named Rules
**La règle de l'ombre brune.** Une ombre est teintée par l'encre du renard et toujours floue. Seules les fiches de l'accueil gardent encore l'ombre grise par défaut de Tailwind.

## Shapes

Tout est rond. Les actions sont des pilules (999px), les cartes ont de grands arrondis (1,75 rem, ou 1,5 rem pour les fiches et sur téléphone), les encadrés à l'intérieur d'une carte un peu moins (1,25 rem), les touches 1 rem. Les bordures font 2 px ; les traits dessinés, 2,5 à 3 px.

Trois formes échappent à l'arrondi, parce qu'elles sont en papier : le coin bas droit d'une fiche est coupé en biais et replié ; le post-it a trois coins vifs et un coin roulé ; l'étiquette du chapitre est collée de travers (2 degrés).

Les dessins tiennent dans un carré de 64, trait rond de 3, aplats pastel et blancs, parfois deux yeux et un sourire. Les séparations à l'intérieur d'une carte sont en pointillés (2 px) ; les tirets entourent un exemple résolu ou une réponse fausse.

## Components

### Le fil à breloques
La pièce maîtresse de l'accueil : elle remplace un menu de chapitres. Sur l'écran Automatismes, elle porte les cinq paliers de la série mélangée, chacun dans son pastel avec son porte-bonheur.
- **Forme :** une courbe brune de 3 px sur toute la colonne. Chaque breloque pend d'un point calculé sur la courbe : une corde, un disque de papier de 6 rem, un nom en Fredoka.
- **Choisie :** la corde s'allonge (1,6 puis 3 rem), le disque et le nom prennent le pastel du domaine, les aplats du dessin passent au blanc.
- **Survol et focus :** le disque se teinte à 30 % et la breloque se balance (0,9 s). Au clavier, le contour de focus entoure le disque.
- **Arrivée :** quand on change de domaine, les breloques descendent l'une après l'autre (0,55 s, 45 ms d'écart). Sur téléphone, tout rapetisse (disque de 3,9 rem) sans passer à la ligne.

### Les perles
- **Forme :** une perle par question, sur un fil brun. 1,6 rem, contour brun ; la perle en cours grandit (2,3 rem), prend le pastel du palier et montre son numéro.
- **Réponses :** juste, menthe et cœur ; demi-point, moitié menthe et demi-cœur ; ratée, rose et petit trait.

### La fiche de cahier
- **Haut :** 8 rem de papier à carreaux, avec la marge, et un bout de maths en grand (ou le dessin du chapitre). L'étiquette du chapitre est collée en haut à droite.
- **Bas :** le titre, puis une phrase ou une liste à puces en cœurs.
- **Coin :** coupé et replié dans le pastel du domaine ; le pli s'agrandit au survol.

### La carte d'exercice
Une seule carte blanche à bordure pastel (2 px, 1,75 rem d'arrondi) contient consigne, calcul sur fond clair, aides, réponse et correction, dans cet ordre.

### La carte de palier
Fond à peine teinté par le pastel du palier, bordure pleine. Le nom est accompagné d'empreintes de renard, de une (Découverte) à cinq (Défi) ; en bas, un exemple de question.

### Buttons
- **Forme :** pilule, bordure de 2 px, Fredoka.
- **Ordinaire :** blanc, bordure du pastel en cours. **Principal :** pastel plein, bordure brune ; un seul par étape. **Palier :** pastel du palier, plein.
- **Survol, appui :** monte de 2 px, redescend quand on appuie (0,15 s). **Désactivé :** opacité 0,55.
- **Choix d'un QCM :** Nunito 700, arrondi de 1,4 rem. Bonne réponse en menthe à bordure brune, mauvaise en rose et barrée.

### Chips
- **Badge de palier :** pilule pleine, Fredoka. **Étiquette de chapitre :** pilule pleine, inclinée, avec un petit dessin.

### Inputs / Fields
- **Style :** grand (1,6 rem), contour d'encre adoucie (`--contour-champ`, au moins 3:1 sur la page), arrondi de 1,25 rem. **Focus :** la bordure prend l'encre, entourée d'un halo pastel de 3 px.
- **Juste :** bordure menthe foncée, gras. **Faux :** bordure en tirets et un tiret à droite, sous l'étiquette « Ta réponse ». Les chiffres restent intacts : barrer, en maths, veut dire simplifier.
- **Clavier :** touches de 2,75 rem de haut au moins, fond blanc cassé, bordure lin.

### Navigation
- **Bandeau :** blanc, bordé de festons à la teinte du domaine, comme un petit rideau (noren). Une pilule de 2,75 rem de haut par domaine, chacune dans son pastel ; celle du domaine ouvert est pleine. Cours (lagon), Automatismes (miel) et Course aux nombres (pistache) sont à part, à droite ; le jardin de l'élève (lilas) vient après, avec le porte-bonheur de l'élève.
- **Retour :** un chevron et le nom de l'écran précédent, en ardoise douce.

### Le renard
- **Personnage :** un kitsune original. Feuille sur la tête, foulard indigo à pois, tête en châtaigne, masque crème en cœur, yeux en ovale, oreilles roses, queue en flamme. Ne jamais le redessiner d'après une image trouvée (CREDITS.md).
- **Place :** en bas à droite, 12 rem sur grand écran, 4,75 rem dans la bande du bas. On peut le masquer.
- **Bulle :** blanche, bordure à la teinte du domaine, pointe vers lui. Les indices et points de cours y vont seulement sur grand écran.
- **Menu :** au clic, quelques choix en blocs clairs. Échap, un choix ou un clic ailleurs le referme.
- **Fiche méthode :** quand elle s'ouvre, il quitte sa place et lit dans la fenêtre.

### La Course aux nombres
- **Épreuves :** un dossard de coureur par épreuve ; le record s'y inscrit.
- **Piste :** deux couloirs et un damier d'arrivée. En haut, le lièvre (chauve-souris en rétro, robot au laboratoire), qui avance avec le temps ; en bas, la tête du compagnon, qui avance d'un pas par bonne réponse.
- **Erreur :** le coureur reste sur place, tremble (0,55 s) et fait la grimace, yeux plissés (1,8 s) ; le compagnon le dit. Jamais de moquerie. Sans animations, la grimace seule.

### Le décor
De petits objets japonais (étoiles, fleurs de cerisier, carpe et cerf-volant, grue, nuages, porte-bonheur), dessinés comme les icônes dans `src/lib/decors.ts`.
- **Place :** dans les marges (`Decor.astro`), jamais sous un texte : la marge gauche n'apparaît qu'à partir de 1440 px. En bas de page, un paysage (collines, montagne, torii, cerisiers) que la page entière surplombe.
- **Sur les écrans :** un autocollant par fiche, un porte-bonheur par palier, des grigris entre les breloques.
- **Récompense :** le hanamaru, la fleur des copies réussies au Japon, se dessine sur une bonne réponse et à partir de 8 sur 10.
- **Symboles :** pas de soleil à rayons ni d'emblème chargé.

### Le cours
Une colonne de 46 rem, une carte par notion. Toujours dans le même ordre : l'explication, « À retenir » sur fond teinté, la méthode numérotée, un exemple résolu que l'on peut retirer, le piège, puis le bouton pour s'entraîner.

### Le jardin
La progression est un jardin, pas un tableau de chiffres.
- **Plantes :** un thème, une plante posée sur la plate-bande de son domaine. Graine, pousse, bouton, fleur ; l'état est aussi écrit.
- **Note de difficulté :** de une à cinq perles roses, avec les mots pour le dire. Jamais de rouge, jamais de classement.
- **Conseils :** une liste ; seul le premier est sur fond teinté, avec un bouton principal.

### Listes
Cœurs pour ce qu'on travaille, étoiles pour les indices, dessinés en SVG. Les étapes d'une correction gardent des numéros, à l'encre de la teinte.

## Do's and Don'ts

### Do:
- **Do** poser la teinte d'une page par `data-domaine`, celle d'une série par `data-niveau`, celle d'un élément seul par `data-teinte`.
- **Do** passer par les variables du papier et des doses (`--papier`, `--blanc`, `--force`, `--pois`, `--reglure`, `--dose`) : la nuit suit toute seule.
- **Do** doubler chaque couleur d'un signe : numéro, cœur, trait, barré, empreintes, texte.
- **Do** dessiner les icônes en SVG dans le carré de 64, au trait rond, à l'encre du renard.
- **Do** écrire sur le bouton ce que coûte une aide avant le clic, comme « Un indice (½ point) ».
- **Do** laisser `prefers-reduced-motion` couper toute animation ; l'écran reste complet sans elle.

### Don't:
- **Don't** colorer une correction en rose ou en rouge.
- **Don't** écrire avec un pastel, ni éclaircir l'ardoise posée dessus.
- **Don't** poser le renard, sa bulle ou sa bande sur une question ou un bouton.
- **Don't** charger une police, une image ou un script venus d’un autre site.
- **Don't** laisser les pois ou le papier à carreaux passer derrière un énoncé : l'exercice est toujours sur une carte pleine.
- **Don't** étendre les couleurs franches des figures à l'habillage du site.
