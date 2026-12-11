/** Cours du domaine « Nombres et calculs ». */
import type { Lecon } from './base';

export const LECONS_NOMBRES: Record<string, Lecon> = {
  // ---------- Opérations ----------
  priorites: {
    intro: 'Dans 2 + 3 × 4, faut-il commencer par l’addition ou par la multiplication ? Selon l’ordre choisi, on trouve 20 ou 14. Pour que tout le monde trouve le même résultat, il y a des règles : les priorités opératoires.',
    mots: [
      ['Terme', 'un nombre qu’on ajoute ou qu’on soustrait'],
      ['Facteur', 'un nombre qu’on multiplie'],
      ['Quotient', 'le résultat d’une division'],
    ],
    parties: {
      'priorites-produit': {
        texte: 'Une multiplication est une addition cachée : 3 × 4, c’est 4 + 4 + 4. Dans 2 + 3 × 4, on a donc 2 + 4 + 4 + 4 = 14. Voilà pourquoi la multiplication passe avant l’addition.',
        methode: ['Souligne les multiplications et les divisions.', 'Calcule-les en premier, et recopie le reste sans rien changer.', 'Termine par les additions et les soustractions.'],
        piege: '2 + 3 × 4 ne fait pas 5 × 4 = 20 : on ne commence pas par l’addition, même si elle est écrite en premier.',
      },
      'priorites-parentheses': {
        texte: 'Les parenthèses changent l’ordre : elles disent « calcule-moi d’abord ». Ainsi (2 + 3) × 4 = 5 × 4 = 20, alors que 2 + 3 × 4 = 14. Les crochets [ ] sont de grandes parenthèses, qui en contiennent d’autres.',
        methode: ['Repère les parenthèses les plus à l’intérieur.', 'Calcule ce qu’elles contiennent, avec les priorités habituelles.', 'Recopie l’expression avec ce résultat, et recommence jusqu’à ce qu’il n’y ait plus de parenthèses.'],
        piege: 'N’enlève pas des parenthèses sans les avoir calculées : 10 − (4 + 3) = 10 − 7 = 3, mais 10 − 4 + 3 = 9.',
      },
      'priorites-gauche-droite': {
        texte: 'Quand les opérations ont la même priorité, on calcule dans le sens de la lecture. Dans 20 − 8 + 5, on fait d’abord 20 − 8 = 12, puis 12 + 5 = 17.',
        methode: ['Vérifie qu’il n’y a que des + et des −, ou que des × et des ÷.', 'Fais le premier calcul à gauche.', 'Remplace-le par son résultat, et continue vers la droite.'],
        piege: '20 − 8 + 5 ne fait pas 20 − 13 = 7 : le 5 n’est pas enlevé, il est ajouté.',
      },
      'division-decimal': {
        texte: 'Diviser 6 par 0,5, c’est chercher combien de fois 0,5 entre dans 6 : il y entre 12 fois. Pour calculer sans se tromper, on se débarrasse de la virgule du diviseur : 6 ÷ 0,5 = 60 ÷ 5 = 12.',
        methode: ['Compte les chiffres après la virgule du diviseur.', 'Multiplie les deux nombres par 10 (un chiffre) ou par 100 (deux chiffres).', 'Fais la division par le nombre entier obtenu.'],
        piege: 'Il faut multiplier les deux nombres : 6 ÷ 0,5 n’est pas 6 ÷ 5. Et le résultat peut être plus grand que le nombre de départ.',
      },
    },
  },
  arithmetique: {
    intro: 'Peut-on ranger 84 œufs dans des boîtes de 6 sans qu’il en reste ? Répondre sans poser la division, c’est le travail de l’arithmétique : l’étude des nombres entiers.',
    mots: [
      ['Multiple', '28 est un multiple de 7, car 28 = 7 × 4'],
      ['Diviseur', '7 est un diviseur de 28, car 28 ÷ 7 tombe juste'],
      ['Nombre premier', 'un nombre qui a exactement deux diviseurs : 1 et lui-même'],
    ],
    parties: {
      divisibilite: {
        texte: 'Un critère de divisibilité permet de savoir si une division tombe juste sans la poser. Pour 2, 5 et 10, on regarde le dernier chiffre. Pour 3 et 9, on additionne tous les chiffres.',
        methode: ['Additionne tous les chiffres. Pour 471 : 4 + 7 + 1 = 12.', 'Est-ce dans la table de 3 ? 12 oui, donc 471 est divisible par 3.', 'Est-ce dans la table de 9 ? 12 non, donc 471 n’est pas divisible par 9.'],
        piege: 'Pour 3 et 9, le dernier chiffre ne dit rien : 13 finit par 3, mais n’est pas divisible par 3.',
      },
      diviseurs: {
        texte: 'Les diviseurs vont par deux : si 3 divise 12, alors 12 ÷ 3 = 4 le divise aussi. On les cherche dans l’ordre, en écrivant les paires.',
        methode: ['Commence par 1 × le nombre.', 'Essaie 2, 3, 4, 5… et note chaque paire qui marche.', 'Arrête-toi quand tu retombes sur un nombre déjà écrit.'],
        piege: 'N’oublie ni 1 ni le nombre lui-même. Et dans 36 = 6 × 6, le 6 ne compte qu’une fois.',
      },
      multiples: {
        texte: 'Multiple et diviseur sont deux façons de dire la même chose : 35 est un multiple de 7, et 7 est un diviseur de 35. Un nombre a une infinité de multiples.',
        methode: ['Pour trouver le premier multiple de 7 après 50, cherche combien de fois 7 entre dans 50 : 7 fois, car 7 × 7 = 49.', 'Passe au multiple suivant : 7 × 8 = 56.'],
        piege: 'Les multiples de 6 sont dans la table de 6 : 6, 12, 18… Les diviseurs de 6 sont plus petits : 1, 2, 3 et 6. Ne les confonds pas.',
      },
      'nombres-premiers': {
        texte: 'Les nombres premiers sont les briques des nombres entiers : on ne peut pas les couper en un produit de nombres plus petits. 7 n’est que 1 × 7, alors que 15 = 3 × 5.',
        methode: ['Essaie de diviser par 2, puis 3, puis 5…', 'Si une division tombe juste, le nombre n’est pas premier.', 'Si aucune ne tombe juste, il est premier. Jusqu’à 30, essayer 2, 3 et 5 suffit.'],
        piege: 'Impair ne veut pas dire premier : 9 = 3 × 3 et 21 = 3 × 7. Et 2 est premier : c’est le seul nombre pair qui l’est. 1 ne l’est pas.',
      },
      decomposition: {
        texte: 'Tout nombre entier plus grand que 1 s’écrit comme un produit de nombres premiers, d’une seule façon. C’est sa carte d’identité : 60 = 2 × 2 × 3 × 5 = 2² × 3 × 5.',
        methode: ['Divise par 2 tant que ça tombe juste.', 'Continue avec 3, puis 5, puis 7…', 'Quand il reste 1, écris le produit de tous les nombres qui ont servi à diviser.'],
        piege: 'Tous les facteurs doivent être premiers : 60 = 4 × 15 est juste, mais pas terminé.',
      },
    },
  },
  // ---------- Nombres relatifs ----------
  relatifs: {
    intro: 'Il fait −5 °C, le parking est au niveau −2, il manque 10 € sur le compte : les nombres négatifs servent à descendre sous zéro.',
    mots: [
      ['Nombre relatif', 'un nombre positif ou négatif'],
      ['Distance à zéro', 'le nombre sans son signe : celle de −7 est 7'],
      ['Opposés', 'deux nombres à la même distance de zéro, chacun de son côté : 4 et −4'],
    ],
    parties: {
      'relatifs-oppose': {
        texte: 'Sur une droite graduée, 3 et −3 se font face, à 3 pas de zéro chacun. La distance à zéro est une longueur : elle n’est jamais négative.',
        methode: ['Opposé : change le signe.', 'Distance à zéro : enlève le signe.'],
        piege: 'L’opposé n’est pas toujours négatif : l’opposé de −7 est 7.',
      },
      'relatifs-comparer': {
        texte: 'Pense à un thermomètre : plus on monte, plus le nombre est grand. Il fait plus froid à −8 °C qu’à −3 °C, donc −8 < −3.',
        methode: ['Un négatif et un positif : le négatif est le plus petit.', 'Deux positifs : compare comme d’habitude.', 'Deux négatifs : le plus petit est le plus éloigné de zéro.'],
        piege: '8 > 3, mais −8 < −3 : avec deux nombres négatifs, l’ordre s’inverse.',
      },
      'relatifs-addition': {
        texte: 'Imagine des gains et des dettes. Deux dettes s’ajoutent : (−4) + (−3) = −7. Un gain rembourse une dette : pour (−8) + 5, tu devais 8, tu en rends 5, tu dois encore 3. Donc (−8) + 5 = −3.',
        methode: ['Regarde les deux signes.', 'Mêmes signes : additionne les distances à zéro et garde ce signe.', 'Signes contraires : soustrais les distances à zéro et garde le signe du nombre le plus éloigné de zéro.'],
        piege: '(−8) + 5 ne fait pas −13 : les signes sont contraires, donc on soustrait 8 − 5.',
      },
      'relatifs-soustraction': {
        texte: 'Enlever une dette, c’est comme gagner de l’argent : 3 − (−5) = 3 + 5 = 8. Toute soustraction peut devenir une addition.',
        methode: ['Recopie le premier nombre.', 'Change le signe − de l’opération en +, et le deuxième nombre en son opposé.', 'Fais l’addition.'],
        piege: 'On ne change que le deuxième nombre : −4 − 6 devient −4 + (−6) = −10. Le −4 ne bouge pas.',
      },
    },
  },
  // ---------- Fractions ----------
  'fractions-egales': {
    intro: 'Une demi-pizza ou deux quarts de pizza : c’est la même quantité. Une même part peut s’écrire avec plusieurs fractions, et choisir la bonne écriture simplifie tous les calculs.',
    mots: [
      ['Dénominateur', 'le nombre du bas : en combien de parts égales on coupe'],
      ['Numérateur', 'le nombre du haut : combien de parts on prend'],
      ['Fraction irréductible', 'une fraction qu’on ne peut plus simplifier'],
    ],
    parties: {
      'fractions-egales': {
        texte: 'Si on coupe chaque part en 3, il y a 3 fois plus de parts, mais elles sont 3 fois plus petites : la quantité ne change pas. Ainsi 2/5 = 6/15.',
        methode: ['Cherche le passage : de 5 à 15, on multiplie par 3.', 'Fais pareil sur l’autre ligne : 2 × 3 = 6.', 'Écris l’égalité : 2/5 = 6/15.'],
        piege: 'Ajouter ne marche pas : 2/5 n’est pas égal à 3/6. (3/6, c’est la moitié ; 2/5, c’est un peu moins.)',
      },
      'fractions-simplifier': {
        texte: 'Simplifier, c’est écrire la même quantité avec des nombres plus petits. Dans 18/24, les deux nombres sont dans la table de 6 : en divisant par 6, on obtient 3/4.',
        methode: ['Cherche un nombre qui divise le haut et le bas : essaie 2, 3, 5…', 'Divise les deux par ce nombre.', 'Recommence tant qu’il y a un diviseur commun.'],
        piege: 'Va jusqu’au bout : 18/24 = 9/12 est juste, mais 9 et 12 sont encore tous les deux dans la table de 3.',
      },
      'fractions-denominateur-commun': {
        texte: 'Pour comparer ou additionner des parts, il faut qu’elles aient la même taille, donc le même dénominateur. On cherche un nombre qui est dans les deux tables à la fois.',
        methode: ['Écris les multiples du plus grand dénominateur. Pour 4 et 6 : 6, 12, 18…', 'Garde le premier qui est aussi dans l’autre table : 12 est dans la table de 4.'],
        piege: 'Multiplier les deux dénominateurs marche toujours (4 × 6 = 24), mais ne donne pas toujours le plus petit.',
      },
    },
  },
  'fractions-comparer': {
    intro: 'Lina a mangé les 3/4 de sa pizza, Tom les 5/8 de la sienne. Qui en a mangé le plus ? Pour le savoir, il faut comparer des parts de même taille.',
    parties: {
      'fractions-comparer-meme-den': {
        texte: 'Avec le même dénominateur, les parts ont la même taille : il suffit de les compter. 5 parts, c’est plus que 3 parts, donc 5/8 > 3/8.',
        methode: ['Vérifie que les dénominateurs sont égaux.', 'Compare les numérateurs.', 'Pour comparer à 1 : si le haut est plus grand que le bas, la fraction dépasse 1.'],
        piege: 'Pour comparer 9/7 à 1, pense que 1 = 7/7 : on a donc 9/7 > 1.',
      },
      'fractions-comparer-meme-num': {
        texte: 'On prend le même nombre de parts, mais elles n’ont pas la même taille. Un gâteau coupé en 8 donne des parts plus petites qu’un gâteau coupé en 3 : 2/8 < 2/3.',
        methode: ['Vérifie que les numérateurs sont égaux.', 'Compare les dénominateurs.', 'La plus grande fraction est celle qui a le plus petit dénominateur.'],
        piege: 'Un grand dénominateur fait de petites parts : 1/10 est plus petit que 1/4.',
      },
      'fractions-comparer': {
        texte: 'Quand tout est différent, on fabrique des parts de même taille. Pour 3/4 et 5/8 : 3/4 = 6/8, et 6/8 > 5/8. C’est Lina qui a mangé le plus.',
        methode: ['Cherche un dénominateur commun.', 'Écris les deux fractions avec ce dénominateur.', 'Compare les numérateurs.'],
        piege: 'Ne compare pas les numérateurs trop vite : 5 > 3, et pourtant 5/8 < 3/4.',
      },
    },
  },
  'fractions-addition': {
    intro: 'Tu bois 1/4 de litre d’eau le matin et 1/2 litre à midi. Combien en tout ? On ne peut additionner que des parts de même taille.',
    parties: {
      'fractions-addition-meme-den': {
        texte: '2 parts et 3 parts de la même taille, cela fait 5 parts : 2/7 + 3/7 = 5/7. Le dénominateur est le nom des parts (des septièmes) : il ne change pas.',
        methode: ['Vérifie que les dénominateurs sont égaux.', 'Additionne (ou soustrais) les numérateurs.', 'Garde le dénominateur, puis simplifie si tu peux.'],
        piege: 'On n’additionne jamais les dénominateurs : 2/7 + 3/7 ne fait pas 5/14.',
      },
      'fractions-addition': {
        texte: 'Des demis et des quarts ne s’ajoutent pas directement : on recoupe les demis en quarts. 1/2 = 2/4, donc 1/2 + 1/4 = 2/4 + 1/4 = 3/4.',
        methode: ['Cherche un dénominateur commun.', 'Transforme chaque fraction.', 'Additionne ou soustrais les numérateurs, puis simplifie.'],
        piege: '1/2 + 1/4 ne fait pas 2/6 : ce serait un tiers, donc moins que la moitié du départ !',
      },
      'fractions-entier': {
        texte: 'Un nombre entier est une fraction déguisée : 2 pizzas coupées en quarts, cela fait 8 quarts. Donc 2 + 3/4 = 8/4 + 3/4 = 11/4.',
        methode: ['Regarde le dénominateur de la fraction.', 'Écris l’entier avec ce dénominateur : 2 = 8/4.', 'Additionne ou soustrais les numérateurs.'],
        piege: '2 + 3/4 ne fait pas 5/4 : le 2 compte pour deux unités entières, pas pour deux quarts.',
      },
    },
  },
  'fractions-quantite': {
    intro: 'Dans un paquet de 20 gâteaux, tu en prends les 3/4. Combien de gâteaux ? On calcule la fraction d’une quantité tous les jours : dans les recettes, les soldes, les durées…',
    parties: {
      'fraction-quantite': {
        texte: 'Le dénominateur dit en combien de parts on partage, le numérateur combien on en prend. Pour les 3/4 de 20 : une part vaut 20 ÷ 4 = 5, et 3 parts valent 15.',
        methode: ['Divise la quantité par le dénominateur : tu as une part.', 'Multiplie par le numérateur : tu as la réponse.'],
        piege: 'Ne t’arrête pas à une seule part : les 3/4 de 20 font 15, pas 5.',
      },
      'fraction-proportion': {
        texte: 'Dans une classe de 30 élèves, 12 font du sport. C’est 12 élèves sur 30, soit 12/30 de la classe. En simplifiant par 6 : 2/5.',
        methode: ['Trouve le total : il va en bas.', 'Écris la partie en haut.', 'Simplifie la fraction.'],
        piege: 'Avec 12 filles et 18 garçons, la part des filles est 12/30, et non 12/18 : en bas, on met le total.',
      },
      'fraction-restante': {
        texte: 'Le tout vaut 1. Si Léo mange 1/6 d’un gâteau et Nina 2/6, ils en ont mangé 3/6. Il reste 6/6 − 3/6 = 3/6, c’est-à-dire la moitié.',
        methode: ['Additionne toutes les parts déjà prises.', 'Écris 1 avec le même dénominateur.', 'Soustrais.'],
        piege: 'Ne t’arrête pas aux parts prises : relis la question, on demande ce qui reste.',
      },
      'fraction-retrouver-tout': {
        texte: 'Ici, on connaît une partie et on cherche le tout. Les 3/5 d’un trajet font 12 km : 3 parts font 12 km, donc une part fait 4 km, et les 5 parts font 20 km.',
        methode: ['Divise la quantité connue par le numérateur : tu as une part.', 'Multiplie par le dénominateur : tu as le tout.'],
        piege: 'Le tout est plus grand que la partie : si tu trouves moins de 12 km, tu as fait le calcul à l’envers.',
      },
    },
  },
  // ---------- Puissances ----------
  carres: {
    intro: 'Un carré de 5 cm de côté contient 5 rangées de 5 carreaux : 5 × 5 = 25. On écrit 5², « 5 au carré ». Un cube de 2 cm d’arête contient 2 × 2 × 2 = 8 petits cubes : on écrit 2³, « 2 au cube ».',
    mots: [
      ['Exposant', 'le petit nombre écrit en haut : combien de fois on écrit le facteur'],
      ['Carrés à connaître', '0, 1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144'],
    ],
    parties: {
      'carre-cube': {
        texte: 'L’exposant compte les facteurs : 6² = 6 × 6 = 36, et 4³ = 4 × 4 × 4 = 64. À savoir par cœur : les carrés de 0 à 12, et 10³ = 1 000.',
        methode: ['Écris la multiplication en entier : 4³ = 4 × 4 × 4.', 'Calcule de gauche à droite : 16 × 4 = 64.'],
        piege: '6² ne fait pas 6 × 2 = 12 : l’exposant n’est pas un nombre à multiplier.',
      },
      'ecrire-puissance': {
        texte: 'C’est la question à l’envers : quel nombre, multiplié par lui-même, donne 81 ? 9 × 9 = 81, donc 81 = 9².',
        methode: ['Pour un carré, cherche dans les carrés que tu connais.', 'Pour un cube, essaie 2³ = 8, 3³ = 27, 4³ = 64, 5³ = 125 et 10³ = 1 000.'],
        piege: 'Certains nombres ont deux écritures : 64 = 8² et 64 = 4³. Regarde bien quel exposant est demandé.',
      },
      'priorites-puissance': {
        texte: 'Une puissance se calcule avant tout le reste, sauf les parenthèses. Dans 3 × 4², on calcule d’abord 4² = 16, puis 3 × 16 = 48.',
        methode: ['Calcule ce qui est entre parenthèses.', 'Calcule les puissances.', 'Puis les multiplications et les divisions.', 'Puis les additions et les soustractions.'],
        piege: '3 × 4² n’est pas 12² = 144 : le petit 2 ne touche que le 4.',
      },
    },
  },
  // ---------- Calcul littéral ----------
  formules: {
    intro: '« Le double d’un nombre, plus 5 » : on peut l’écrire en quatre signes, 2x + 5. Une lettre remplace un nombre qu’on ne connaît pas, ou qui peut changer.',
    mots: [
      ['Expression littérale', 'un calcul qui contient une lettre'],
      ['Successeur', 'le nombre entier juste après : celui de n est n + 1'],
      ['Prédécesseur', 'le nombre entier juste avant : celui de n est n − 1'],
    ],
    parties: {
      'formule-traduire': {
        texte: 'On traduit les mots en opérations. Entre un nombre et une lettre, on n’écrit pas le signe × : 3 × x s’écrit 3x.',
        methode: ['Repère l’opération qu’on fait en dernier.', 'Traduis chaque morceau : double → 2x, triple → 3x, carré → x², augmenté de 5 → x + 5.', 'Si on multiplie une somme, mets-la entre parenthèses.'],
        piege: '« Le triple de x + 2 » s’écrit 3(x + 2), et pas 3x + 2 : on triple aussi le 2.',
      },
      'formule-geometrie': {
        texte: 'Une formule marche pour toutes les figures à la fois. Le périmètre d’un carré de côté c est c + c + c + c = 4c, et son aire est c × c = c².',
        methode: ['Périmètre : fais le tour de la figure et additionne tous les côtés.', 'Aire : utilise la formule de la figure.', 'Réduis : c + c s’écrit 2c.'],
        piege: 'Le tour n’est pas l’intérieur : 4c est une longueur (en cm), c² est une aire (en cm²).',
      },
    },
  },
  programmes: {
    intro: '« Choisis un nombre, multiplie-le par 3, ajoute 5… » Un programme de calcul est une recette : on suit les étapes dans l’ordre. Avec une lettre, on écrit toute la recette d’un seul coup.',
    parties: {
      'programme-appliquer': {
        texte: 'On écrit une ligne par étape. En partant de 4 : 4 × 3 = 12, puis 12 + 5 = 17.',
        methode: ['Écris le nombre choisi.', 'Fais la première étape et note le résultat.', 'Repars de ce résultat pour l’étape suivante.'],
        piege: 'Chaque étape part du résultat d’avant, pas du nombre de départ.',
      },
      'programme-expression': {
        texte: 'On fait la même chose, mais en partant de x. « Ajouter 3, puis multiplier par 2 » : on écrit x, puis x + 3, puis (x + 3) × 2, qui se note 2(x + 3).',
        methode: ['Écris x.', 'Applique chaque étape à tout ce qui est déjà écrit.', 'Avant de multiplier une somme, mets-la entre parenthèses.'],
        piege: 'x + 3 × 2 ne convient pas : à cause des priorités, seul le 3 serait multiplié.',
      },
      'programme-remonter': {
        texte: 'Pour retrouver le nombre de départ, on rembobine le film : on part de la fin et on défait chaque étape.',
        methode: ['Écris les étapes de la dernière à la première.', 'Remplace chaque opération par son inverse : + devient −, × devient ÷.', 'Vérifie en refaisant le programme à l’endroit.'],
        piege: 'C’est la dernière étape qu’on défait en premier, comme on enlève ses chaussures avant ses chaussettes.',
      },
    },
  },
  substitution: {
    intro: 'Un taxi coûte 3 €, plus 2 € par kilomètre : pour x kilomètres, 2x + 3. Et pour 5 km ? On remplace x par 5 : 2 × 5 + 3 = 13 €. Remplacer une lettre par un nombre s’appelle substituer.',
    parties: {
      substitution: {
        texte: 'Entre un nombre et une lettre, il y a un signe × caché : 4x veut dire 4 × x. Pour x = 5, 4x + 3 = 4 × 5 + 3 = 20 + 3 = 23.',
        methode: ['Recopie l’expression en écrivant les × cachés.', 'Remplace la lettre par sa valeur, entre parenthèses si elle est négative.', 'Calcule en respectant les priorités.'],
        piege: 'Pour x = 5, 4x n’est pas 45 : c’est 4 × 5 = 20.',
      },
      'substitution-carre': {
        texte: 'Le carré ne touche que la lettre : 2x² = 2 × x × x. Pour x = 3, on calcule 2 × 9 = 18. Et le carré d’un nombre négatif est positif : (−3)² = (−3) × (−3) = 9.',
        methode: ['Calcule d’abord x².', 'Multiplie ensuite par le nombre placé devant.', 'Termine par les additions et les soustractions.'],
        piege: '2x² n’est pas (2x)². Pour x = 3, le premier vaut 18 et le second vaut 36.',
      },
    },
  },
  'somme-produit': {
    intro: '3x + 5 et 3(x + 5) se ressemblent, mais l’une est une somme et l’autre un produit. Savoir les distinguer sert à développer, à factoriser et à résoudre des équations.',
    mots: [
      ['Termes', 'les nombres d’une somme : dans 3x + 5, les termes sont 3x et 5'],
      ['Facteurs', 'les nombres d’un produit : dans 3(x + 5), les facteurs sont 3 et x + 5'],
    ],
    parties: {
      'somme-produit': {
        texte: 'Demande-toi : « si je connaissais x, quel calcul ferais-je en dernier ? » Dans 3x + 5, on finit par ajouter 5 : c’est une somme. Dans 3(x + 5), on finit par multiplier par 3 : c’est un produit.',
        methode: ['Choisis un nombre simple pour x, par exemple 2.', 'Regarde dans quel ordre tu calcules.', 'La dernière opération donne la réponse : + ou −, c’est une somme ; ×, c’est un produit.'],
        piege: 'Ne te fie pas au premier signe que tu vois : 3(x + 5) contient un +, et c’est pourtant un produit.',
      },
    },
  },
  'vrai-faux': {
    intro: 'Est-ce que x + x = x² ? Pour x = 2, ça marche : 4 = 4. Mais pour x = 3, on trouve 6 d’un côté et 9 de l’autre. Un essai qui marche ne suffit pas pour dire « vrai ».',
    mots: [['Membre', 'chaque côté du signe = : le membre de gauche et le membre de droite']],
    parties: {
      'tester-egalite': {
        texte: 'On calcule chaque membre séparément, avec la même valeur de x. S’ils sont différents ne serait-ce qu’une fois, l’égalité est fausse. Pour être sûr qu’elle est vraie, il faut une règle, comme 2x + 3x = 5x.',
        methode: ['Choisis une valeur de x. Évite 0, 1 et 2 : ils marchent parfois par hasard.', 'Calcule le membre de gauche, puis celui de droite.', 'Différents : c’est faux. Égaux : cherche la règle de calcul qui l’explique.'],
        piege: '« Ça marche pour x = 2 » ne prouve pas que c’est toujours vrai.',
      },
    },
  },
  demontrer: {
    intro: '« La somme de deux nombres pairs est toujours paire. » On peut l’essayer cent fois, mais il y a une infinité de nombres. Pour en être sûr, il faut une démonstration.',
    mots: [
      ['Contre-exemple', 'un exemple qui montre qu’une affirmation est fausse'],
      ['Démonstration', 'un raisonnement qui marche pour tous les nombres à la fois'],
    ],
    parties: {
      demonstration: {
        texte: 'Il y a trois situations. Des essais qui marchent : on ne sait pas encore. Un essai qui échoue : c’est faux, définitivement. Un calcul avec une lettre : c’est vrai pour tous les nombres.',
        methode: ['Regarde ce qui a été fait : des essais, ou un calcul avec une lettre ?', 'Un seul essai qui échoue suffit pour dire « faux ».', 'Seul un calcul avec une lettre permet de dire « toujours vrai ».'],
        piege: 'Mille exemples ne font pas une preuve : le mille et unième pourrait échouer.',
      },
      'contre-exemple': {
        texte: '« Tous les nombres impairs sont premiers. » 9 est impair, et 9 = 3 × 3 : l’affirmation est fausse, 9 est un contre-exemple.',
        methode: ['Essaie des valeurs variées : 0, 1, 2, puis un nombre plus grand.', 'Vérifie que ta valeur respecte le début de la phrase.', 'Montre que la fin de la phrase est fausse pour elle.'],
        piege: 'Le contre-exemple doit parler du sujet : sur les nombres impairs, 4 ne compte pas.',
      },
      'demonstration-calcul': {
        texte: 'Une lettre représente n’importe quel nombre : si le calcul marche avec elle, il marche avec tous. Par exemple, deux nombres qui se suivent sont n et n + 1. Leur somme est n + n + 1 = 2n + 1 : elle est toujours impaire.',
        methode: ['Écris les nombres de l’énoncé avec la lettre n.', 'Fais le calcul demandé, puis réduis.', 'Reconnais la propriété dans le résultat : 2 × … est pair, 3 × … est un multiple de 3.'],
        piege: 'Le nombre qui suit n est n + 1, pas 2n (qui est son double).',
      },
    },
  },
  developper: {
    intro: 'Cinq amis prennent chacun un menu à 8 € et une boisson à 2 €. Tu peux calculer 5 × (8 + 2), ou 5 × 8 + 5 × 2 : c’est le même prix ! Cette égalité s’appelle la distributivité.',
    mots: [
      ['Développer', 'transformer un produit en somme : 5(x + 2) devient 5x + 10'],
      ['Factoriser', 'transformer une somme en produit : 5x + 10 devient 5(x + 2)'],
    ],
    parties: {
      developper: {
        texte: 'Dans 5(x + 2), le 5 multiplie toute la parenthèse. On le distribue à chaque terme : 5 × x + 5 × 2 = 5x + 10.',
        methode: ['Trace une flèche du nombre vers chaque terme de la parenthèse.', 'Fais chaque multiplication, en gardant le signe entre les termes.', 'Réduis si tu peux.'],
        piege: '5(x + 2) n’est pas 5x + 2 : le 2 aussi est multiplié par 5.',
      },
      factoriser: {
        texte: 'C’est le chemin inverse. Dans 5x + 10, les deux termes sont dans la table de 5 : 5 × x + 5 × 2. On met le 5 devant : 5(x + 2).',
        methode: ['Cherche le plus grand nombre qui divise tous les termes.', 'Écris chaque terme comme un produit avec ce nombre.', 'Mets ce nombre devant, et le reste entre parenthèses.', 'Vérifie en développant.'],
        piege: '7x + 7 = 7(x + 1) : il reste 1 dans la parenthèse, car 7 = 7 × 1.',
      },
    },
  },
  reduire: {
    intro: '3 pommes et 5 pommes font 8 pommes. De la même façon, 3x + 5x = 8x. Mais 3 pommes et 5 poires restent 3 pommes et 5 poires.',
    parties: {
      reduire: {
        texte: 'Réduire, c’est écrire une expression le plus court possible. On range par familles : les x² ensemble, les x ensemble, les nombres seuls ensemble. C’est la distributivité qui l’explique : 3x + 5x = (3 + 5)x.',
        methode: ['Souligne d’une couleur les termes en x, d’une autre les nombres seuls.', 'Dans chaque famille, additionne en tenant compte du signe placé devant.', 'Écris le résultat, une famille après l’autre.'],
        piege: '3x + 5 ne fait pas 8x : ce ne sont pas les mêmes familles. Et x tout seul, c’est 1x.',
      },
    },
  },
  equations: {
    intro: '« Je pense à un nombre, je lui ajoute 4 et je trouve 11. » L’équation x + 4 = 11 pose la même devinette. La résoudre, c’est trouver x.',
    mots: [
      ['Équation', 'une égalité qui contient un nombre inconnu'],
      ['Solution', 'la valeur de l’inconnue qui rend l’égalité vraie'],
    ],
    parties: {
      'equation-addition': {
        texte: 'Une équation est une balance en équilibre : si tu enlèves 4 d’un côté, tu dois enlever 4 de l’autre. x + 4 − 4 = 11 − 4, donc x = 7.',
        methode: ['Regarde ce qu’on a fait à x : ici, on lui a ajouté 4.', 'Fais l’inverse dans les deux membres : enlève 4.', 'Vérifie dans l’équation : 7 + 4 = 11.'],
        piege: 'Dans x − 4 = 11, on a enlevé 4 : il faut donc ajouter 4. La solution est 15, pas 7.',
      },
      'equation-produit': {
        texte: '3x = 12 veut dire « 3 fois x font 12 ». Pour trouver un seul x, on partage en 3 : x = 12 ÷ 3 = 4.',
        methode: ['Repère le nombre collé à x.', 'Divise les deux membres par ce nombre.', 'Vérifie dans l’équation : 3 × 4 = 12.'],
        piege: 'Ne soustrais pas : 3x = 12 ne donne pas x = 9, car 3x est une multiplication.',
      },
    },
  },
  problemes: {
    intro: 'Quatre cahiers identiques coûtent 10 €. Combien coûte un cahier ? En appelant x le prix d’un cahier, le problème devient une équation : 4x = 10.',
    mots: [['Inconnue', 'le nombre qu’on cherche, souvent noté x']],
    parties: {
      'probleme-resoudre': {
        texte: 'Un problème se résout en quatre temps : choisir l’inconnue, écrire l’équation, la résoudre, répondre par une phrase. Pour les cahiers : x = 10 ÷ 4 = 2,5, donc un cahier coûte 2,50 €.',
        methode: ['Écris ce que représente x.', 'Traduis l’énoncé par une égalité.', 'Résous l’équation.', 'Vérifie dans l’énoncé et réponds avec l’unité.'],
        piege: 'La réponse doit avoir du sens : si tu trouves un prix négatif ou une demi-personne, cherche l’erreur.',
      },
      'mise-en-equation': {
        texte: 'On suit l’histoire comme un film. « Tom a des billes, il en gagne 6, il en a maintenant 20 » : au début x, puis x + 6, et à la fin x + 6 = 20.',
        methode: ['Appelle x ce qu’on ne connaît pas.', 'Écris ce qui arrive à x, dans l’ordre de l’histoire.', 'Écris que c’est égal au résultat donné.'],
        piege: 'Traduis l’histoire, pas ton calcul : « il en gagne 6 » s’écrit x + 6, même si tu fais 20 − 6 pour trouver la réponse.',
      },
    },
  },
  motifs: {
    intro: 'Une frise grandit à chaque étape : 3 carrés, puis 5, puis 7… Combien à l’étape 100 ? On ne va pas la dessiner : on cherche une formule.',
    mots: [['En fonction de n', 'calculé à partir du numéro n de l’étape']],
    parties: {
      'motif-etape': {
        texte: 'On observe ce qui change d’une étape à la suivante. Pour 3, 5, 7…, on ajoute 2 carrés à chaque fois : la formule est 2n + 1. À l’étape 100, il y a donc 2 × 100 + 1 = 201 carrés.',
        methode: ['Compte les carrés des premières étapes.', 'Cherche combien on en ajoute d’une étape à l’autre.', 'Écris la formule, vérifie-la sur l’étape 1, puis remplace n.'],
        piege: 'L’étape 10 n’a pas forcément deux fois plus de carrés que l’étape 5 : souvent, une partie du motif ne grandit pas.',
      },
      'motif-formule': {
        texte: 'Découpe le dessin en deux : une partie qui ne bouge pas, et une partie qui grandit avec n. Pour 3, 5, 7… : 1 carré fixe et n fois 2 carrés, soit 2n + 1.',
        methode: ['Repère la partie qui ne change jamais.', 'Exprime la partie qui grandit avec la lettre n.', 'Teste ta formule avec n = 1, 2 et 3.'],
        piege: 'Une formule juste à l’étape 1 peut être fausse ensuite : teste plusieurs étapes.',
      },
    },
  },
};
