import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import type { Post } from '../content.model';
import { ContentService, postLink } from '../content.service';
import { searchPosts } from '../search';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {
  private readonly content = inject(ContentService);
  private readonly router = inject(Router);

  protected readonly postLink = postLink;
  protected readonly menuOpen = signal(false);
  protected readonly query = signal('');
  protected readonly results = computed(() => searchPosts(this.content.posts(), this.query()).slice(0, 6));

  protected readonly menu = [
    { label: 'Entrées', link: '/recettes/categorie/entrees' },
    { label: 'Plats', link: '/recettes/categorie/plats' },
    { label: 'Desserts', link: '/recettes/categorie/desserts' },
    { label: 'Sans gluten', link: '/recettes/categorie/sans-gluten' },
    { label: 'Nutrition', link: '/articles' },
    // Seulement dans le menu mobile : la barre du menu sur ordinateur n'a pas la place.
    { label: "Qu'est-ce que je cuisine avec… ?", link: '/cuisiner-avec', mobileOnly: true },
  ];

  protected openFirstResult(event: Event): void {
    event.preventDefault();
    const first: Post | undefined = this.results()[0];
    if (first) {
      this.router.navigate(postLink(first));
      this.close();
    }
  }

  protected close(): void {
    this.menuOpen.set(false);
    this.query.set('');
  }
}
