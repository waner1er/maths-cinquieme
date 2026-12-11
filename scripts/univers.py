"""Découpe les planches de images/ en fichiers légers pour les univers rétro et science
(public/univers/). À relancer si une planche change : python3 scripts/univers.py

Il faut Pillow, Node et Google Chrome (le professeur est dessiné en SVG, puis mis en pixels).
Laissés de côté, exprès : le panneau au nom d'un jeu existant, le bidon à croix rouge, la
bannière à étoile, l'hélicoptère et les sacs de sable. Pour cette raison, les planches
elles-mêmes ne sont pas dans le dépôt (.gitignore) : en garder une copie.
"""
import glob
import json
import math
import subprocess
import sys
import tempfile
from collections import deque
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageEnhance

RACINE = Path(__file__).resolve().parent.parent
SORTIE = RACINE / 'public' / 'univers'
HEROS = glob.glob(str(RACINE / 'images/retrogaming/*chibi.png'))[0]
RETRO = glob.glob(str(RACINE / 'images/retrogaming/*rétro*.png'))[0]
LABO = glob.glob(str(RACINE / 'images/labo_sciences/*.png'))[0]


def ecrire(im, chemin, qualite=None):
    """En WebP : sans perte (les sprites), ou avec (les grands décors)."""
    f = SORTIE / chemin
    f.parent.mkdir(parents=True, exist_ok=True)
    im.save(f, 'WEBP', **({'quality': qualite, 'method': 6} if qualite else {'lossless': True, 'quality': 100, 'method': 6}))
    print(f'{chemin} : {im.width} × {im.height}, {f.stat().st_size // 1024} Ko')


def detourer(im, fond, tolerance, trous=None):
    """Rend transparent le fond uni : ce qui touche le bord, et les trous d'au moins `trous` pixels."""
    im = im.convert('RGB')
    r, v, b = ImageChops.difference(im, Image.new('RGB', im.size, fond)).split()
    ecart = ImageChops.lighter(ImageChops.lighter(r, v), b).point(lambda x: 255 if x <= tolerance else 0)
    l, h = im.size
    p = ecart.load()
    vu = [[False] * l for _ in range(h)]
    alpha = Image.new('L', im.size, 255)
    a = alpha.load()
    for y0 in range(h):
        for x0 in range(l):
            if vu[y0][x0] or not p[x0, y0]:
                continue
            zone, bord, file = [], False, deque([(x0, y0)])
            vu[y0][x0] = True
            while file:
                x, y = file.popleft()
                zone.append((x, y))
                bord |= x in (0, l - 1) or y in (0, h - 1)
                for u, w in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                    if 0 <= u < l and 0 <= w < h and not vu[w][u] and p[u, w]:
                        vu[w][u] = True
                        file.append((u, w))
            if bord or (trous and len(zone) >= trous):
                for x, y in zone:
                    a[x, y] = 0
    im.putalpha(alpha)
    return im


def rogner(im):
    return im.crop(im.getchannel('A').getbbox())


def nettoyer(s, mini=24, seul=False):
    """Enlève les miettes, tombées des images voisines."""
    l, h = s.size
    a = s.getchannel('A').load()
    vu, zones = set(), []
    for y0 in range(h):
        for x0 in range(l):
            if not a[x0, y0] or (x0, y0) in vu:
                continue
            zone, file = [], deque([(x0, y0)])
            vu.add((x0, y0))
            while file:
                x, y = file.popleft()
                zone.append((x, y))
                for u in (x - 1, x, x + 1):
                    for w in (y - 1, y, y + 1):
                        if 0 <= u < l and 0 <= w < h and a[u, w] and (u, w) not in vu:
                            vu.add((u, w))
                            file.append((u, w))
            zones.append(zone)
    plus_grande = max(zones, key=len)
    for zone in zones:
        if len(zone) < mini or seul and zone is not plus_grande:
            for q in zone:
                s.putpixel(q, (0, 0, 0, 0))
    return s


def motif(lignes, couleurs, k):
    """Un petit dessin, une lettre par pixel."""
    im = Image.new('RGBA', (max(map(len, lignes)), len(lignes)))
    for y, ligne in enumerate(lignes):
        for x, c in enumerate(ligne):
            if c in couleurs:
                im.putpixel((x, y), couleurs[c])
    return im.resize((im.width * k, im.height * k), Image.NEAREST)


# ---------------------------------------------------------------- le héros (rétro)

L, H = 196, 196
NOIR, BLANC, OR, OR2, ROUGE, CIEL, BLEU, PAPIER = (11, 9, 24, 255), (255, 255, 255, 255), (255, 206, 58, 255), (214, 134, 20, 255), (240, 52, 74, 255), (120, 214, 255, 255), (40, 84, 190, 255), (250, 240, 214, 255)
C = {'k': NOIR, 'w': BLANC, 'y': OR, 'o': OR2, 'r': ROUGE, 'c': CIEL, 'b': BLEU, 'p': PAPIER}
COEUR = ['.kk.kk.', 'krrkrrk', 'krwrrrk', 'krrrrrk', '.krrrk.', '..krk..', '...k...']
COUPE = ['.kkkkkkkkk.', 'kkyyyyyyokk', 'kykyywyyokk', 'kykyywyyoky', 'kykyyyyyoky', '.kkyyyyokk.', '...kyyok...', '....kyk....', '....kok....', '...kyyok...', '..kkkkkkk..']
LIVRE = ['kkkkkkkkkkkkkkk', 'kbbbbbbkbbbbbbk', 'kbppppppppppbbk', 'kbpkkpppkkkppbk', 'kbpppppkppppppk', 'kbpkkkpkpkkkpbk', 'kbpppppkppppppk', 'kbbbbbbkbbbbbbk', '.kkkkkkkkkkkkk.']
ZED = ['kkkkkk', 'kwwwwk', 'kkkwwk', 'kkwwkk', 'kwwkkk', 'kwwwwk', 'kkkkkk']
POINT = ['kkkk', 'kyyk', 'kyyk', 'kyyk', 'koyk', 'kkkk', 'kyyk', 'kkkk']
GOUTTE = ['..kk..', '.kcck.', '.kcck.', 'kccwck', 'kccwck', 'kcccck', '.kkkk.']
ETINCELLE = ['..k..', '.kyk.', 'kywyk', '.kyk.', '..k..']

# Chaque rangée de la planche : haut, bas, puis la gauche et la droite de chaque pose.
RANGEES = {
    1: (12, 183, [(31, 131), (166, 267), (300, 407), (432, 540), (566, 669), (688, 778), (804, 897), (909, 1010)]),
    2: (199, 357, [(37, 145), (181, 282), (319, 430), (448, 555), (575, 680), (698, 794), (810, 906), (919, 1010)]),
    3: (379, 552, [(30, 175), (130, 308), (318, 450)]),
    4: (567, 746, [(14, 151), (161, 326), (344, 484), (508, 649), (667, 794)]),
    5: (763, 914, [(20, 122), (139, 248), (257, 360), (378, 477), (495, 593), (610, 714), (727, 826), (827, 938)]),
    6: (926, 1073, [(17, 129), (140, 248), (263, 366), (372, 483), (494, 602), (617, 733), (737, 830), (845, 950)]),
    7: (1083, 1234, [(14, 108), (129, 238), (261, 350), (382, 499), (521, 614), (628, 743), (754, 867), (876, 996)]),
    8: (1252, 1390, [(15, 126), (144, 252), (266, 372), (390, 495), (514, 625), (637, 743), (763, 869), (896, 1002)]),
    9: (1392, 1520, [(28, 130), (156, 252), (284, 380), (412, 512), (540, 625), (649, 743), (779, 874), (898, 998)]),
}


def heros():
    planche = Image.open(HEROS)
    alpha = planche.getchannel('A').point(lambda v: 255 if v > 200 else 0)
    planche = planche.convert('RGB')
    planche.putalpha(alpha)

    def pose(r, c, *ajouts, sans=None, seul=False, retouche=None):
        """Une pose dans sa case : les cheveux au milieu, les pieds en bas."""
        y0, y1, colonnes = RANGEES[r]
        x0, x1 = colonnes[c - 1]
        s = planche.crop((x0, y0, x1 + 1, y1 + 1))
        p = s.load()
        cheveux = []
        for y in range(s.height):
            for x in range(s.width):
                q = p[x, y]
                if q[3] and sans and sans(x, y, *q[:3]):
                    p[x, y] = (0, 0, 0, 0)
                elif q[3] and q[1] > q[0] + 45 and q[1] > 70 and q[2] < q[1]:
                    cheveux.append(x)
        s = nettoyer(s, seul=seul)
        if retouche:
            retouche(s, x0, y0)
        case = Image.new('RGBA', (L, H))
        milieu = sum(cheveux) / len(cheveux)
        bas = s.getchannel('A').getbbox()[3]
        case.alpha_composite(s, (max(0, min(L - s.width, round(L / 2 - milieu))), H - 4 - bas))
        for im, x, y in ajouts:
            case.alpha_composite(im, (x, y))
        return case

    def rouge_en_haut(x, y, r, v, b):
        return x > 80 and y < 50 and r > v + 50 or x > 90 and y < 46

    PEAU = (252, 190, 150, 255)

    def sourire(ferme=False):
        """Le visage au repos : sans pli entre les yeux, et avec un sourire."""
        def faire(s, x0, y0):
            def pave(x1, y1, x2, y2, couleur):
                for y in range(y1, y2 + 1):
                    for x in range(x1, x2 + 1):
                        s.putpixel((x - x0, y - y0), couleur)
            pave(68, 84, 70, 90, PEAU)
            pave(77, 84, 82, 88, PEAU)
            pave(80, 82, 83, 84, (214, 150, 118, 255))
            pave(66, 82, 79, 83, (214, 150, 118, 255))
            rouge, sombre = (214, 52, 44, 255), (126, 42, 38, 255)
            pave(69, 99, 81, 103, PEAU)
            pave(69, 99, 70, 100, sombre)
            pave(80, 99, 81, 100, sombre)
            pave(71, 101, 79, 102, sombre)
            pave(73, 101, 77, 101, rouge)
            if ferme:
                for g, d in ((57, 67), (83, 94)):
                    pave(g, 83, d, 95, PEAU)
                    pave(g + 1, 91, d - 1, 92, NOIR)
                    pave(g, 89, g + 1, 90, NOIR)
                    pave(d - 1, 89, d, 90, NOIR)
        return faire

    m = lambda lignes, k=3: motif(lignes, C, k)
    coeur, grand = m(COEUR, 3), m(COEUR, 4)
    z1, z2 = m(ZED, 3), m(ZED, 4)
    etoile = m(ETINCELLE, 3)
    petite = m(ETINCELLE, 2)
    cases = {
        'neutre': [pose(1, 1, retouche=sourire()), pose(1, 1, retouche=sourire(True))],
        'salut': [pose(4, 4, seul=True)],
        'content': [pose(7, 8)],
        'victoire': [pose(3, 1, (etoile, 150, 14), (petite, 168, 44), seul=True), pose(3, 1, (petite, 152, 18), (etoile, 160, 38), seul=True)],
        'champion': [pose(7, 8, (m(COUPE, 4), 138, 6)), pose(7, 8, (m(COUPE, 4), 138, 2), (etoile, 12, 16), (petite, 30, 44))],
        'fier': [pose(6, 4), pose(6, 4, (etoile, 150, 40))],
        'adore': [pose(6, 1, (grand, 140, 34), (coeur, 22, 60), sans=rouge_en_haut, seul=True), pose(6, 1, (grand, 146, 22), (coeur, 16, 46), sans=rouge_en_haut, seul=True)],
        'encourage': [pose(1, 4), pose(1, 3)],
        'reflechit': [pose(6, 6)],
        'idee': [pose(4, 2)],
        'explique': [pose(5, 5), pose(5, 1)],
        'lecture': [pose(9, 4, (m(LIVRE, 4), 66, 146))],
        'determine': [pose(3, 3)],
        'surpris': [pose(7, 2, (m(POINT, 4), 12, 14))],
        'oups': [pose(7, 5)],
        'triste': [pose(7, 1)],
        'colere': [pose(5, 6)],
        'boude': [pose(8, 8)],
        'confus': [pose(5, 8)],
        'stresse': [pose(5, 4, (m(GOUTTE, 4), 152, 52)), pose(5, 4, (m(GOUTTE, 4), 156, 66))],
        'baille': [pose(5, 2)],
        'dort': [pose(8, 4, (z1, 150, 46)), pose(8, 5, (z1, 148, 50), (z2, 168, 20))],
        'marche': [pose(1, 5), pose(2, 1), pose(1, 6), pose(2, 4)],
    }
    grimace = pose(5, 4)
    toutes = [(nom, im) for nom, l in cases.items() for im in l]
    n = 6
    planche = Image.new('RGBA', (n * L, math.ceil(len(toutes) / n) * H))
    ou = {}
    for i, (nom, im) in enumerate(toutes):
        planche.paste(im, (i % n * L, i // n * H))
        ou.setdefault(nom, []).append(i)
    ecrire(planche.quantize(220, method=Image.FASTOCTREE).convert('RGBA'), 'retro/heros.webp')
    (RACINE / 'src/univers/retro/poses.json').write_text(json.dumps({'cote': L, 'colonnes': n, 'taille': list(planche.size), 'poses': ou}) + '\n')
    # Le portrait, dans le menu du bandeau.
    ecrire(cases['neutre'][0].crop((32, 16, 164, 148)).resize((88, 88), Image.LANCZOS), 'retro/portrait.webp')
    # La grimace du coureur, quand il se trompe (Course aux nombres).
    ecrire(grimace.crop((32, 48, 164, 180)).resize((88, 88), Image.LANCZOS), 'retro/grimace.webp')


# ------------------------------------------------------------------ le décor rétro

NUIT = (7, 11, 48)


def retro():
    planche = Image.open(RETRO).convert('RGB')

    def piece(x0, y0, x1, y1, k=1.0):
        s = rogner(detourer(planche.crop((x0, y0, x1, y1)), NUIT, 16, 40))
        return s if k == 1 else s.resize((round(s.width * k), round(s.height * k)), Image.LANCZOS)

    largeur, hauteur, sol = 1920, 330, 262
    scene = Image.new('RGBA', (largeur, hauteur))

    def poser(s, x, y=sol):
        """Pose une pièce, les pieds en y ; ce qui dépasse à droite revient à gauche."""
        for dx in (0, -largeur, largeur):
            if -s.width < x + dx < largeur:
                g = max(0, -(x + dx))
                h = max(0, s.height - y)
                scene.alpha_composite(s.crop((g, h, min(s.width, largeur - x - dx), s.height)), (max(0, x + dx), max(0, y - s.height)))

    # Le soleil couchant, au milieu ; à droite, la même image retournée.
    soir = detourer(planche.crop((609, 950, 1338, 1077)), NUIT, 12, 400)
    soir = soir.resize((round(soir.width * 1.32), round(soir.height * 1.32)), Image.LANCZOS)
    monts = piece(14, 1024, 597, 1078, 1.25)
    poser(monts, 1920 - 300, sol + 6)
    poser(soir, 960 - soir.width + 1, sol + 6)
    poser(soir.transpose(Image.FLIP_LEFT_RIGHT), 960, sol + 6)
    for x, boite in [(30, (14, 475, 307, 647)), (326, (288, 485, 406, 647)), (1216, (409, 483, 683, 647)), (1500, (1268, 42, 1422, 299)), (1668, (535, 785, 716, 930))]:
        poser(piece(*boite), x, sol + 3)
    for x, boite in [(452, (148, 702, 239, 779)), (580, (730, 812, 775, 930)), (1010, (260, 667, 343, 780)), (1092, (806, 170, 874, 289)), (1150, (558, 688, 625, 776)), (1430, (476, 688, 543, 776)), (1856, (976, 823, 1022, 930))]:
        poser(piece(*boite), x, sol + 5)
    # Le sol : des pavés, de l'herbe, et de loin en loin une barrière.
    simple = detourer(planche.crop((17, 12, 278, 131)), NUIT, 14)
    barriere = detourer(planche.crop((278, 12, 477, 131)), NUIT, 14)
    x = 0
    for s in (simple, simple, barriere, simple, simple, barriere, simple, simple):
        if x < largeur:
            scene.alpha_composite(s.crop((0, 0, min(s.width, largeur - x), min(s.height, hauteur - sol + 33))), (x, sol - 33))
            x += s.width
    if x < largeur:
        raise SystemExit(f'sol trop court : {x}')
    ecrire(scene, 'retro/decor.webp', 90)
    for i, b in enumerate([(14, 950, 187, 1024), (188, 950, 477, 1024), (496, 944, 718, 1008), (793, 960, 902, 998)], 1):
        ecrire(piece(*b), f'retro/nuage{i}.webp')
    ecrire(detourer(planche.crop((941, 16, 1142, 66)), NUIT, 20, 20), 'retro/poutre.webp')
    ecrire(piece(260, 667, 343, 780), 'retro/panneau.webp')
    # Le cadre des fiches : celui d'un panneau de bois, vidé.
    cadre = rogner(detourer(planche.crop((1186, 665, 1340, 750)), NUIT, 18))
    print('cadre', cadre.size)
    vide = Image.new('RGBA', (cadre.width - 22, cadre.height - 22))
    cadre.paste(vide, (11, 11))
    ecrire(cadre, 'retro/cadre.webp')
    ecrire(piece(643, 688, 717, 776), 'retro/caisse.webp')


# -------------------------------------------------------------------- le laboratoire

PAPIER_LABO = (253, 251, 248)


def science():
    planche = Image.open(LABO).convert('RGB')

    def piece(x0, y0, x1, y1, haut=None):
        s = rogner(detourer(planche.crop((x0, y0, x1, y1)), PAPIER_LABO, 14))
        s = rogner(nettoyer(s))
        return s if not haut or s.height <= haut else s.resize((round(s.width * haut / s.height), haut), Image.LANCZOS)

    # Le bas de la page : la salle, puis la même retournée ; des appareils rendent la seconde différente.
    salle = planche.crop((29, 18, 980, 278)).convert('RGBA')
    scene = Image.new('RGBA', (salle.width * 2, salle.height))
    scene.paste(salle, (0, 0))
    scene.paste(salle.transpose(Image.FLIP_LEFT_RIGHT), (salle.width, 0))
    for x, b in [(1012, (281, 293, 404, 495)), (1160, (745, 303, 941, 490)), (1690, (950, 303, 1045, 490))]:
        s = piece(*b)
        scene.alpha_composite(s, (x, 253 - s.height))
    ecrire(scene, 'science/decor.webp', 90)
    ecrire(planche.crop((247, 16, 461, 54)), 'science/plafond.webp')
    pieces = {
        'fiole': (606, 526, 652, 573), 'microscope': (700, 508, 776, 641), 'ordinateur': (24, 310, 256, 472), 'cuve': (283, 293, 403, 494), 'bras': (745, 303, 941, 490),
        'robot': (950, 303, 1045, 490), 'plante': (1326, 876, 1390, 994), 'lampe': (1448, 293, 1515, 408), 'tableau': (1300, 316, 1435, 487), 'biblio': (1168, 305, 1290, 490),
        'chariot': (375, 534, 470, 646), 'arbre': (864, 508, 936, 641), 'bouteille': (1126, 508, 1188, 643), 'fleche': (1404, 660, 1476, 706),
    }
    for nom, b in pieces.items():
        ecrire(piece(*b, 150), f'science/{nom}.webp')


# --------------------------------------------------------------------- le professeur

def pixels_professeur(cote, *quoi):
    """Le professeur en pixels : toute sa planche, ou seulement sa grimace."""
    with tempfile.TemporaryDirectory() as t:
        page, image = f'{t}/p.html', f'{t}/p.png'
        infos = json.loads(subprocess.run(['node', str(RACINE / 'scripts/professeur.mjs'), page, str(cote), *quoi], check=True, capture_output=True, text=True).stdout)
        subprocess.run(['google-chrome', '--headless=new', '--disable-gpu', '--hide-scrollbars', f'--user-data-dir={t}/chrome', '--default-background-color=00000000', f'--window-size={infos["taille"][0]},{infos["taille"][1]}', f'--screenshot={image}', f'file://{page}'], check=True, capture_output=True)
        im = Image.open(image).convert('RGBA').crop((0, 0, *infos['taille']))
    alpha = im.getchannel('A').point(lambda v: 255 if v > 110 else 0)
    im = ImageEnhance.Contrast(im.convert('RGB')).enhance(1.06).quantize(48, method=Image.MEDIANCUT, dither=Image.NONE).convert('RGB')
    im.putalpha(alpha)
    # Le contour sombre, comme celui des objets du laboratoire.
    corps = nettoyer(im.copy(), 60).getchannel('A')
    large = alpha
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        large = ImageChops.lighter(large, ImageChops.offset(corps, dx, dy))
    # Pas de contour au bord d'une case : il déborderait sur l'image voisine.
    bord = Image.new('L', im.size, 255)
    d = ImageDraw.Draw(bord)
    for n in range(0, max(im.size), cote):
        for m in (n, n + cote - 1):
            d.line((m, 0, m, im.height), 0)
            d.line((0, m, im.width, m), 0)
    large = ImageChops.lighter(alpha, ImageChops.multiply(large, bord))
    contour = Image.new('RGBA', im.size, (44, 38, 56, 0))
    contour.putalpha(large)
    contour.alpha_composite(im)
    return contour, infos


def portrait_professeur(case, nom):
    tete = rogner(case)
    tete = tete.crop((0, 0, tete.width, round(tete.height * 0.72)))
    ecrire(tete.resize((tete.width * 2, tete.height * 2), Image.NEAREST), f'science/{nom}.webp')


def professeur():
    cote = 96
    im, infos = pixels_professeur(cote)
    ecrire(im, 'science/professeur.webp')
    (RACINE / 'src/univers/science/poses.json').write_text(json.dumps(infos) + '\n')
    i = infos['poses']['neutre'][0]
    x, y = i % infos['colonnes'] * cote, i // infos['colonnes'] * cote
    portrait_professeur(im.crop((x, y, x + cote, y + cote)), 'portrait')


def grimaces():
    """La grimace du coureur (Course aux nombres) : celles du professeur et du renard ; celle du héros est dans heros()."""
    portrait_professeur(pixels_professeur(96, 'grimace')[0], 'grimace')


if __name__ == '__main__':
    for nom in sys.argv[1:] or ('heros', 'retro', 'science', 'professeur', 'grimaces'):
        {'heros': heros, 'retro': retro, 'science': science, 'professeur': professeur, 'grimaces': grimaces}[nom]()
