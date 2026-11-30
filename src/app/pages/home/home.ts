import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ContentService, postLink } from '../../content.service';
import { PostCard } from '../../post-card/post-card';

@Component({
  selector: 'app-home',
  imports: [RouterLink, PostCard],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class HomePage {
  private readonly content = inject(ContentService);

  protected readonly postLink = postLink;
  protected readonly latest = computed(() => this.content.posts().slice(0, 3));
  protected readonly articles = computed(() => this.content.articles().slice(0, 2));

  /** Quatre recettes qui ne sont pas déjà en haut de la page. */
  protected readonly gallery = computed(() =>
    this.content
      .recipes()
      .filter((recipe) => !this.latest().includes(recipe))
      .slice(0, 4),
  );

  protected readonly categories = computed(() => {
    const all = this.content.categories();
    return all
      .filter((category) => ['entrees', 'plats', 'desserts'].includes(category.slug))
      .map((category) => ({ ...category, children: all.filter((child) => child.parent === category.slug) }));
  });
}
