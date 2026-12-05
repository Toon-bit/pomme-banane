import type { Post } from './content.model';
import { normalize } from './search.ts';

export interface Match {
  post: Post;
  /** Ingrédients demandés présents dans la recette. */
  found: string[];
  /** Ingrédients demandés absents de la recette. */
  missing: string[];
}

/** Mots simplifiés : sans accents et sans « s » ou « x » final, pour que « carotte » trouve « carottes ». */
function words(text: string): string[] {
  return normalize(text)
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .map((word) => (word.length > 3 ? word.replace(/[sx]$/, '') : word));
}

/** Un ingrédient demandé est présent si tous ses mots sont dans une même ligne d'ingrédient. */
function contains(lines: string[][], term: string): boolean {
  const wanted = words(term);
  return wanted.length > 0 && lines.some((line) => wanted.every((word) => line.includes(word)));
}

/**
 * Recettes qui utilisent les ingrédients demandés : d'abord celles qui les ont tous,
 * puis celles qui en ont le plus. Les recettes sans aucun ne sont pas gardées.
 */
export function matchRecipes(recipes: Post[], terms: string[]): Match[] {
  if (!terms.length) return [];
  return recipes
    .map((post) => {
      const lines = (post.recipe?.ingredients ?? []).flatMap((group) => group.items).map(words);
      const found = terms.filter((term) => contains(lines, term));
      return { post, found, missing: terms.filter((term) => !found.includes(term)) };
    })
    .filter((match) => match.found.length > 0)
    .sort((a, b) => b.found.length - a.found.length);
}
