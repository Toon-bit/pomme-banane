import type { Post } from './content.model';

/** Met en minuscules et retire les accents : « Pâtes » devient « pates ». */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replaceAll('œ', 'oe')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '');
}

/**
 * Cherche dans les titres, les tags et les ingrédients.
 * Tous les mots doivent être trouvés ; les titres correspondants passent en premier.
 */
export function searchPosts(posts: Post[], query: string): Post[] {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [];

  const inTitle: Post[] = [];
  const elsewhere: Post[] = [];

  for (const post of posts) {
    const title = normalize(post.title);
    const ingredients = post.recipe?.ingredients.flatMap((group) => group.items) ?? [];
    const all = normalize([post.title, ...post.tags, ...ingredients].join(' '));

    if (words.every((word) => title.includes(word))) inTitle.push(post);
    else if (words.every((word) => all.includes(word))) elsewhere.push(post);
  }
  return [...inTitle, ...elsewhere];
}
