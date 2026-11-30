import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import type { Content, Post } from './content.model';

/** Charge content.json une seule fois et le partage avec tout le site. */
@Injectable({ providedIn: 'root' })
export class ContentService {
  private readonly http = inject(HttpClient);
  private readonly content = signal<Content | null>(null);

  readonly failed = signal(false);
  readonly loaded = computed(() => this.content() !== null);
  readonly posts = computed(() => this.content()?.posts ?? []);
  readonly categories = computed(() => this.content()?.categories ?? []);
  readonly recipes = computed(() => this.posts().filter((post) => post.type === 'recipe'));
  readonly articles = computed(() => this.posts().filter((post) => post.type === 'article'));

  load(): void {
    this.failed.set(false);
    this.http.get<Content>('data/content.json').subscribe({
      next: (content) => this.content.set(content),
      error: () => this.failed.set(true),
    });
  }
}

export function postLink(post: Post): string[] {
  return ['/', post.type === 'recipe' ? 'recettes' : 'articles', post.slug];
}
