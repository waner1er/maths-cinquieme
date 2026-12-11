/** Cours du domaine « Espace et géométrie ». */
import type { Lecon } from './base';

export const LECONS_GEOMETRIE: Record<string, Lecon> = {
  // ---------- Repérage ----------
  abscisses: {
    intro: 'Une droite graduée est une rue dont chaque maison a un numéro. Le numéro d’un point s’appelle son abscisse.',
    mots: [
      ['Abscisse', 'le nombre qui repère un point sur la droite'],
      ['Graduation', 'l’écart entre deux petits traits qui se suivent'],
    ],
    parties: {
      'abscisse-lire': {
        texte: 'Tout dépend de ce que vaut une graduation. S’il y a 5 intervalles entre 0 et 1, chacun vaut 1 ÷ 5 = 0,2.',
        methode: ['Choisis deux nombres écrits sur la droite et calcule leur différence.', 'Divise-la par le nombre d’intervalles : c’est une graduation.', 'Compte les graduations jusqu’au point.'],
        piege: 'Compte les espaces, pas les traits : s’il y a 4 petits traits entre 0 et 1, il y a 5 intervalles.',
      },
      'abscisse-placer': {
        texte: 'C’est le chemin inverse : on connaît le nombre, on cherche sa place. On part d’un nombre écrit et on avance (ou on recule) du bon nombre de graduations.',
        methode: ['Cherche ce que vaut une graduation.', 'Pars du nombre écrit le plus proche.', 'Avance vers la droite si le nombre est plus grand, vers la gauche s’il est plus petit.'],
        piege: '−3,5 est à gauche de −3, pas entre −3 et −2 : avec les négatifs, plus on va à gauche, plus on s’éloigne de zéro.',
      },
    },
  },
  coordonnees: {
    intro: 'À la bataille navale, il faut deux informations pour trouver une case. Dans un repère aussi : deux nombres, toujours dans le même ordre.',
    mots: [
      ['Origine', 'le point où les deux axes se croisent, de coordonnées (0 ; 0)'],
      ['Abscisse', 'la première coordonnée, sur l’axe horizontal'],
      ['Ordonnée', 'la deuxième coordonnée, sur l’axe vertical'],
    ],
    parties: {
      'coordonnees-lire': {
        texte: 'Le point A(3 ; −2) a pour abscisse 3 et pour ordonnée −2. Une astuce pour l’ordre : dans l’alphabet, a comme abscisse vient avant o comme ordonnée.',
        methode: ['Depuis le point, rejoins l’axe horizontal tout droit : lis l’abscisse.', 'Depuis le point, rejoins l’axe vertical tout droit : lis l’ordonnée.', 'Écris (abscisse ; ordonnée).'],
        piege: '(3 ; −2) et (−2 ; 3) ne désignent pas le même point : l’ordre compte.',
      },
      'coordonnees-placer': {
        texte: 'On part toujours de l’origine. Le premier nombre fait aller à droite ou à gauche, le deuxième fait monter ou descendre.',
        methode: ['Pars de l’origine.', 'Abscisse : va à droite si elle est positive, à gauche si elle est négative.', 'Ordonnée : monte si elle est positive, descends si elle est négative.'],
        piege: 'Commence par l’horizontale. On marche dans le couloir avant de prendre l’ascenseur.',
      },
    },
  },
  // ---------- Aires et conversions ----------
  aires: {
    intro: 'Combien de peinture pour un mur, combien de gazon pour un jardin ? L’aire mesure la surface à l’intérieur d’une figure, en cm² ou en m².',
    mots: [
      ['Hauteur', 'le segment perpendiculaire à la base, qui part du sommet ou du côté d’en face'],
      ['Rayon', 'la distance du centre d’un disque à son bord'],
      ['Diamètre', 'deux fois le rayon : il traverse le disque en passant par le centre'],
    ],
    parties: {
      'aire-triangle': {
        texte: 'Coupe un rectangle en deux le long de sa diagonale : tu obtiens deux triangles identiques. L’aire du triangle est donc la moitié de celle du rectangle. Cela marche pour tous les triangles.',
        methode: ['Choisis une base.', 'Trouve la hauteur qui va avec : elle est perpendiculaire à cette base.', 'Multiplie la base par la hauteur, puis divise par 2.'],
        piege: 'N’oublie pas de diviser par 2. Et ne prends pas un côté penché à la place de la hauteur.',
      },
      'aire-parallelogramme': {
        texte: 'Découpe le triangle qui dépasse d’un côté et recolle-le de l’autre : tu obtiens un rectangle de même base et de même hauteur. Son aire est base × hauteur.',
        methode: ['Choisis une base.', 'Trouve la hauteur : l’écart entre cette base et le côté d’en face.', 'Multiplie les deux.'],
        piege: 'Le côté penché est plus long que la hauteur : ce n’est pas lui qu’on multiplie. Et ici, on ne divise pas par 2.',
      },
      'aire-disque': {
        texte: 'Le nombre π (pi) vaut environ 3,14. L’aire d’un disque de rayon 5 cm est π × 5 × 5 = 25π cm², soit environ 78,5 cm².',
        methode: ['Trouve le rayon : c’est la moitié du diamètre.', 'Multiplie-le par lui-même.', 'Multiplie par π. Pour la valeur exacte, laisse π dans la réponse.'],
        piege: 'Si on te donne le diamètre, divise-le d’abord par 2. Et ne confonds pas avec le périmètre, 2 × π × rayon.',
      },
    },
  },
  conversions: {
    intro: '1,55 m ou 155 cm, c’est la même taille : seule l’unité change. Plus l’unité est petite, plus il en faut, donc plus le nombre est grand.',
    parties: {
      'conversion-longueur': {
        texte: 'Dans la liste km, hm, dam, m, dm, cm, mm, chaque unité vaut 10 fois la suivante.',
        methode: ['Repère les deux unités dans la liste et compte les pas.', 'Vers une unité plus petite : × 10 à chaque pas.', 'Vers une unité plus grande : ÷ 10 à chaque pas.'],
        piege: 'Vérifie le sens : 3 m = 300 cm. Le centimètre est plus petit, donc le nombre est plus grand.',
      },
      'conversion-aire': {
        texte: 'Un carré de 1 m de côté est aussi un carré de 10 dm de côté : il contient 10 × 10 = 100 carrés de 1 dm². Voilà pourquoi on compte par 100.',
        methode: ['Compte les pas entre les deux unités.', 'Vers une unité plus petite : × 100 à chaque pas.', 'Vers une unité plus grande : ÷ 100 à chaque pas.'],
        piege: '1 m² ne fait pas 100 cm², mais 10 000 cm² : il y a deux pas, donc × 100 × 100.',
      },
      'conversion-volume': {
        texte: 'Un cube de 1 m d’arête contient 10 × 10 × 10 = 1 000 cubes de 1 dm d’arête : on compte par 1 000. Et 1 dm³, c’est 1 litre, comme une brique de lait.',
        methode: ['Compte les pas : × 1 000 ou ÷ 1 000 à chaque pas.', 'Pour passer aux litres, va jusqu’au dm³ : 1 dm³ = 1 L.', 'Pour les petites quantités : 1 cm³ = 1 mL.'],
        piege: '1 m³ ne fait pas 100 L, mais 1 000 L.',
      },
    },
  },
  // ---------- Solides ----------
  volumes: {
    intro: 'Combien d’eau dans un aquarium, combien de sable dans un bac ? Le volume mesure la place occupée dans l’espace, en cm³, en m³ ou en litres.',
    mots: [
      ['Pavé droit', 'une boîte : 6 faces rectangulaires'],
      ['Prisme droit', 'un solide qui garde la même forme du bas jusqu’en haut'],
      ['Cylindre', 'comme un prisme, mais avec des disques en bas et en haut'],
    ],
    parties: {
      'volume-pave': {
        texte: 'On remplit la boîte de petits cubes de 1 cm. La couche du fond en contient longueur × largeur, et il y a autant de couches que la hauteur.',
        methode: ['Mets les trois longueurs dans la même unité.', 'Multiplie longueur × largeur × hauteur.', 'Écris l’unité au cube : cm³, m³…'],
        piege: 'On multiplie les trois longueurs, on ne les additionne pas.',
      },
      'volume-prisme': {
        texte: 'Un prisme droit est un empilement de la même forme. On calcule l’aire de cette forme (la base), puis on multiplie par la hauteur du prisme.',
        methode: ['Repère la base : la forme qu’on retrouve à l’identique en face.', 'Calcule son aire.', 'Multiplie par la hauteur du prisme.'],
        piege: 'Si la base est un triangle, pense à diviser par 2. Et ne confonds pas la hauteur du triangle avec celle du prisme.',
      },
      'volume-cylindre': {
        texte: 'Un cylindre est un empilement de disques. Son volume est l’aire du disque multipliée par la hauteur : π × rayon × rayon × hauteur.',
        methode: ['Trouve le rayon de la base.', 'Calcule rayon × rayon × hauteur.', 'Multiplie par π, ou garde π pour la valeur exacte.'],
        piege: 'C’est le rayon qu’on multiplie par lui-même, pas la hauteur. Et le diamètre n’est pas le rayon.',
      },
    },
  },
  solides: {
    intro: 'Comment dessiner une boîte sur une feuille plate ? Il y a deux façons : la perspective cavalière la montre en volume, le patron la montre dépliée.',
    mots: [
      ['Face', 'un des côtés plats du solide'],
      ['Arête', 'un segment où deux faces se touchent'],
      ['Sommet', 'un coin, où des arêtes se rejoignent'],
    ],
    parties: {
      perspective: {
        texte: 'On dessine la face avant telle qu’elle est, puis les arêtes qui partent vers l’arrière, en biais et toutes parallèles. Ce qu’on ne verrait pas est en pointillés.',
        methode: ['Compte les faces : devant, derrière, dessus, dessous, sur les côtés.', 'Compte les arêtes, celles en pointillés aussi.', 'Compte les sommets : ce sont les coins.'],
        piege: 'N’oublie pas ce qui est caché. Et sur le dessin, des angles droits peuvent paraître penchés.',
      },
      patron: {
        texte: 'Imagine une boîte en carton qu’on déplie à plat. En la repliant, chaque face doit retrouver sa place, sans trou et sans que deux faces se recouvrent.',
        methode: ['Compte les faces et regarde leur forme.', 'Choisis une face comme fond, et replie les autres dans ta tête.', 'Vérifie que deux faces ne tombent pas au même endroit.'],
        piege: 'Avoir 6 carrés ne suffit pas pour faire un cube : avec certains assemblages, des faces se recouvrent.',
      },
    },
  },
  // ---------- Triangles et angles ----------
  triangles: {
    intro: 'Découpe un triangle en papier, déchire ses trois coins et pose-les côte à côte, pointes réunies : ils forment toujours un angle plat, c’est-à-dire 180°.',
    mots: [
      ['Isocèle', 'qui a deux côtés égaux, et deux angles égaux'],
      ['Équilatéral', 'qui a trois côtés égaux, et trois angles de 60°'],
      ['Rectangle', 'qui a un angle de 90°'],
    ],
    parties: {
      'somme-angles': {
        texte: 'Grand ou petit, plat ou pointu : dans tous les triangles, la somme des trois angles fait 180°. Si deux angles mesurent 50° et 60°, le troisième mesure 180 − 110 = 70°.',
        methode: ['Additionne les deux angles connus.', 'Soustrais cette somme de 180°.', 'Triangle isocèle ou rectangle : sers-toi aussi de ce que tu sais de ses angles.'],
        piege: 'La somme est 180°, pas 360° (360°, c’est pour les figures à quatre côtés).',
      },
      'inegalite-triangulaire': {
        texte: 'Avec des baguettes de 2 cm, 3 cm et 10 cm, impossible de fermer un triangle : les deux petites mises bout à bout (5 cm) n’atteignent pas l’autre extrémité de la grande.',
        methode: ['Repère le plus grand côté.', 'Additionne les deux autres.', 'Si cette somme est plus grande que lui, le triangle existe.'],
        piege: 'Compare bien le plus grand côté : 10 + 2 > 3 est vrai, mais cela ne prouve rien.',
      },
    },
  },
  angles: {
    intro: 'Deux rails parallèles, un chemin qui les traverse : les angles formés à chaque croisement se ressemblent. On s’en sert pour calculer des angles, et pour prouver que des droites sont parallèles.',
    mots: [
      ['Sécante', 'une droite qui en coupe une autre'],
      ['Alternes-internes', 'deux angles entre les droites, de chaque côté de la sécante'],
      ['Correspondants', 'deux angles à la même place à chaque croisement'],
    ],
    parties: {
      'angles-reconnaitre': {
        texte: '« Interne » veut dire entre les deux droites, « alterne » de chaque côté de la sécante : les angles alternes-internes dessinent un Z. Les angles correspondants sont à la même place à chaque croisement : ils dessinent un F.',
        methode: ['Repère la sécante : c’est la droite qui coupe les deux autres.', 'Entre les deux droites et de chaque côté de la sécante ? Ils sont alternes-internes.', 'À la même place à chaque croisement ? Ils sont correspondants.'],
        piege: 'Ces noms décrivent la position des angles, même quand les droites ne sont pas parallèles. Mais alors, les angles ne sont pas égaux.',
      },
      'angles-paralleles': {
        texte: 'Si les droites sont parallèles, les deux croisements sont identiques : les angles alternes-internes sont égaux, les correspondants aussi. Et dans l’autre sens : si ces angles sont égaux, les droites sont parallèles.',
        methode: ['Reconnais la paire d’angles : Z ou F.', 'Droites parallèles : recopie la même mesure.', 'Mesures égales : conclus que les droites sont parallèles.'],
        piege: 'Deux angles côte à côte sur une droite ne sont pas égaux : leur somme fait 180°.',
      },
    },
  },
  // ---------- Symétrie centrale ----------
  'symetrie-centrale': {
    intro: 'Fais faire un demi-tour à une carte à jouer : on ne voit pas la différence. La symétrie centrale, c’est ce demi-tour autour d’un point.',
    mots: [
      ['Centre de symétrie', 'le point autour duquel on fait le demi-tour'],
      ['Image', 'ce que devient un point ou une figure ; l’image de A se note A′'],
    ],
    parties: {
      'symetrique-point': {
        texte: 'Le centre est exactement au milieu du point et de son image. C’est comme marcher de A jusqu’au centre, puis continuer tout droit sur la même distance.',
        methode: ['Compte les carreaux de A jusqu’au centre, par exemple 2 à droite et 1 en bas.', 'Refais le même déplacement en partant du centre.', 'Place A′.'],
        piege: 'Repars du centre, pas de A, et garde le même sens.',
      },
      'symetrique-figure': {
        texte: 'On cherche l’image de chaque sommet, puis on relie. Les longueurs, les angles et l’aire ne changent pas.',
        methode: ['Place l’image de chaque sommet, un par un.', 'Relie les images dans le même ordre.', 'Vérifie en tournant ta feuille à l’envers : l’image doit ressembler à la figure de départ.'],
        piege: 'Ce n’est pas un miroir : avec une symétrie axiale, la figure est retournée comme en pliant. Ici, elle tourne.',
      },
      'centre-symetrie': {
        texte: 'Les lettres S, N, Z, H, I, O et X ont un centre de symétrie : un demi-tour ne les change pas. Un parallélogramme aussi. Un triangle n’en a jamais.',
        methode: ['Choisis le point au milieu de la figure.', 'Imagine un demi-tour autour de lui.', 'La figure est-elle exactement la même ? Alors ce point est son centre de symétrie.'],
        piege: 'Avoir un axe de symétrie ne suffit pas : la lettre A en a un, mais elle n’a pas de centre.',
      },
    },
  },
};
