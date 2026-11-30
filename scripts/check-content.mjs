// Vérifie public/data/content.json avant chaque mise en ligne.
import { existsSync, readFileSync } from 'node:fs';

const publicDir = new URL('../public/', import.meta.url);
const errors = [];
let content;

try {
  content = JSON.parse(readFileSync(new URL('data/content.json', publicDir), 'utf8'));
} catch (error) {
  console.error(`content.json est illisible : ${error.message}`);
  process.exit(1);
}

const categories = new Set(content.categories.map((c) => c.slug));
const routes = new Set(['./', 'recettes', 'articles', 'a-propos', 'mentions-legales']);
categories.forEach((slug) => routes.add(`recettes/categorie/${slug}`));

const slugs = new Set();
for (const post of content.posts) {
  const check = (ok, message) => ok || errors.push(`${post.slug ?? post.title ?? '?'} : ${message}`);

  for (const field of ['slug', 'title', 'excerpt', 'description', 'html']) {
    check(typeof post[field] === 'string', `« ${field} » manquant`);
  }
  check(/^[a-z0-9-]+$/.test(post.slug), 'le slug doit contenir seulement a-z, 0-9 et -');
  check(!slugs.has(post.slug), 'slug déjà utilisé');
  check(/^\d{4}-\d{2}-\d{2}$/.test(post.date), 'la date doit être au format AAAA-MM-JJ');
  check(['recipe', 'article'].includes(post.type), 'le type doit être « recipe » ou « article »');
  check((post.type === 'recipe') === Boolean(post.recipe), 'le type et la fiche recette ne correspondent pas');
  check(Array.isArray(post.tags), '« tags » doit être une liste');
  check(post.categories?.length > 0, 'aucune catégorie');
  post.categories?.forEach((c) => check(categories.has(c), `catégorie inconnue « ${c} »`));
  check(post.image?.src && existsSync(new URL(post.image.src, publicDir)), `image introuvable « ${post.image?.src} »`);
  check(post.image?.alt, 'texte alternatif de l’image manquant');

  if (post.recipe) {
    for (const list of ['ingredients', 'steps']) {
      check(post.recipe[list]?.some((group) => group.items?.length), `« ${list} » est vide`);
    }
  }

  slugs.add(post.slug);
  routes.add(`${post.type === 'recipe' ? 'recettes' : 'articles'}/${post.slug}`);
}

// Les liens internes sont relatifs, par exemple « recettes/samossa ».
for (const post of content.posts) {
  const html = JSON.stringify([post.html, post.recipe]).replaceAll('\\"', '"');
  for (const [, href] of html.matchAll(/href="([^"]+)"/g)) {
    if (!/^(https?:|mailto:)/.test(href) && !routes.has(href)) {
      errors.push(`${post.slug} : lien interne introuvable « ${href} »`);
    }
  }
}

if (errors.length) {
  console.error(`${errors.length} erreur(s) dans content.json :\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log(`content.json est valide : ${content.posts.length} publications, ${categories.size} catégories.`);
