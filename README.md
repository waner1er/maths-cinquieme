# Maths 5e : puissances et calcul littéral

Exercices générés au hasard pour s'entraîner (programme de 5e) : carrés et
cubes, substitution, somme ou produit, vrai ou faux, développer et factoriser,
réduire, équations, motifs évolutifs. Trois niveaux (vert, orange, rouge),
séries de 10 questions, correction détaillée, meilleur score gardé dans le
navigateur. Site 100 % statique : Astro + TypeScript, sans backend.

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

Le build produit **un seul fichier**, `dist/index.html`, qui contient le HTML, le CSS
et le JavaScript. Il est aussi copié à la racine du projet (`./index.html`) :
on peut l'ouvrir directement dans le navigateur, sans serveur.

## Déploiement

- **FTP (o2switch ou autre hébergement)** : déposer `dist/index.html` tel quel,
  à la racine ou dans n'importe quel sous-dossier (par ex. `/maths/`).
  Aucun chemin à configurer.
- **GitHub Pages** : chaque push sur `main` lance le workflow
  `.github/workflows/deploy.yml` (tests, build, publication).
  Le site est à l'adresse <https://waner1er.github.io/maths-cinquieme/>.

## Organisation

- `src/lib/parser.ts` : parseur maison (x ou n, degré ≤ 2, décimaux, multiplication implicite, puissances)
- `src/lib/forme.ts` : vérification de forme (réduite, développée, factorisée)
- `src/lib/generators/` : un générateur par thème, `generate(niveau)` → `{ enonce, reponseAttendue, verifier, correction }`
- `src/scripts/app.ts` : interface (thème, niveau, exercices)
- `scripts/inline.mjs` : intègre le JS dans `index.html` après le build
