import type { Post } from './content.model';

export interface Filters {
  /** Slug d'une catégorie, ou texte vide pour toutes les afficher. */
  category: string;
  glutenFree: boolean;
  /** Temps total maximum en minutes, ou 0 pour ne pas filtrer. */
  maxMinutes: number;
}

/** Préparation + cuisson. Sans temps de préparation, le total est inconnu. */
export function totalMinutes(post: Post): number | null {
  const prep = post.recipe?.prepMinutes;
  return prep ? prep + (post.recipe?.cookMinutes ?? 0) : null;
}

export function filterPosts(posts: Post[], filters: Filters): Post[] {
  return posts.filter((post) => {
    const total = totalMinutes(post);
    return (
      (!filters.category || post.categories.includes(filters.category)) &&
      (!filters.glutenFree || post.categories.includes('sans-gluten')) &&
      (!filters.maxMinutes || (total !== null && total <= filters.maxMinutes))
    );
  });
}
