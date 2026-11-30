import { Component, computed, effect, inject, input, linkedSignal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import type { Post } from '../../content.model';
import { ContentService } from '../../content.service';
import { filterPosts } from '../../filters';
import { PostCard } from '../../post-card/post-card';
import { NotFoundPage } from '../not-found/not-found';

const MAIN_CATEGORIES = ['entrees', 'plats', 'desserts'];

/** Affiche toutes les recettes, une catégorie ou tous les articles. */
@Component({
  selector: 'app-list',
  imports: [PostCard, NotFoundPage],
  templateUrl: './list.html',
  styleUrl: './list.scss',
})
export class ListPage {
  private readonly content = inject(ContentService);
  private readonly pageTitle = inject(Title);

  // Remplis par la route.
  readonly slug = input<string>();
  readonly type = input<Post['type']>('recipe');

  // Les filtres reviennent à zéro quand on change de catégorie.
  protected readonly category = linkedSignal({ source: this.slug, computation: () => '' });
  protected readonly glutenFree = linkedSignal({ source: this.slug, computation: () => false });
  protected readonly maxMinutes = linkedSignal({ source: this.slug, computation: () => 0 });

  protected readonly times = [15, 30, 45, 60];

  protected readonly current = computed(() => {
    const slug = this.type() === 'article' ? 'articles' : this.slug();
    return this.content.categories().find((category) => category.slug === slug);
  });

  protected readonly title = computed(() => {
    if (this.type() === 'article') return 'Cuisine et nutrition';
    return this.current()?.name ?? 'Toutes les recettes';
  });

  /** Sous-catégories de la page, ou entrées, plats et desserts. */
  protected readonly choices = computed(() => {
    const all = this.content.categories();
    const current = this.current();
    if (!current || current.slug === 'sans-gluten') {
      return all.filter((category) => MAIN_CATEGORIES.includes(category.slug));
    }
    return all.filter((category) => category.parent === current.slug);
  });

  private readonly allPosts = computed(() => {
    const slug = this.slug();
    if (this.type() === 'article') return this.content.articles();
    if (!slug) return this.content.recipes();
    return this.content.posts().filter((post) => post.categories.includes(slug));
  });

  protected readonly posts = computed(() =>
    filterPosts(this.allPosts(), {
      category: this.category(),
      glutenFree: this.glutenFree(),
      maxMinutes: this.maxMinutes(),
    }),
  );

  protected readonly count = computed(() => {
    const count = this.posts().length;
    const word = this.type() === 'article' ? 'article' : 'recette';
    return `${count} ${word}${count > 1 ? 's' : ''}`;
  });

  constructor() {
    effect(() => {
      const found = !this.slug() || this.current();
      this.pageTitle.setTitle(`${found ? this.title() : 'Page introuvable'} - Pomme Banane`);
    });
  }

  protected reset(): void {
    this.category.set('');
    this.glutenFree.set(false);
    this.maxMinutes.set(0);
  }
}
