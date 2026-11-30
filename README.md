# Pomme Banane

Site de recettes végétales créé avec Angular et SCSS.

## Lancer le site

Il faut Node.js 26.

```sh
npm ci --ignore-scripts
npm start
```

Le site s'ouvre sur <http://localhost:4200>.

## Modifier les contenus

- Les recettes, les articles et les catégories sont dans `public/data/content.json`.
- Les photos sont dans `public/images/`.
- Les publications sont classées de la plus récente à la plus ancienne : une nouvelle recette s'ajoute au début de `posts`.
- Les liens internes s'écrivent sans `/` au début, par exemple `recettes/samossa`.

Avant de publier, lancez `npm run check` pour vérifier le fichier et `npm test` pour lancer les tests.

## Mise en ligne

Chaque modification envoyée sur la branche `main` met à jour le site sur GitHub Pages. Si `content.json` contient une erreur, le site en ligne ne change pas.

## Droits

Les textes, les photos et le logo ne sont pas libres de droits.
