import { Component, computed, effect, inject, input } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { Router, RouterLink } from '@angular/router';
import type { Post } from '../../content.model';
import { ContentService, postLink } from '../../content.service';
import { checkboxKey } from '../../cooking-state';
import { CookingService } from '../../cooking.service';
import { findDurations, type Duration } from '../../durations';
import { canKeepScreenAwake, keepScreenAwake } from '../../keep-screen-awake';
import { PostCard } from '../../post-card/post-card';
import { formatCountdown, TimerService } from '../../timer.service';
import { NotFoundPage } from '../not-found/not-found';

/** Affiche une recette ou un article. */
@Component({
  selector: 'app-post',
  imports: [RouterLink, PostCard, NotFoundPage],
  templateUrl: './post.html',
  styleUrl: './post.scss',
})
export class PostPage {
  private readonly content = inject(ContentService);
  private readonly router = inject(Router);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);

  // Remplis par la route : /recettes/:slug ou /articles/:slug.
  readonly slug = input.required<string>();
  readonly type = input.required<Post['type']>();

  protected readonly postLink = postLink;
  protected readonly cooking = inject(CookingService);
  protected readonly key = checkboxKey;
  protected readonly canKeepScreenAwake = canKeepScreenAwake;
  protected readonly timers = inject(TimerService);
  protected readonly durations = findDurations;
  protected readonly countdown = formatCountdown;

  private readonly siblings = computed(() =>
    this.type() === 'recipe' ? this.content.recipes() : this.content.articles(),
  );

  protected readonly post = computed(() => this.siblings().find((post) => post.slug === this.slug()));

  /** Les publications sont triées de la plus récente à la plus ancienne. */
  protected readonly previous = computed(() => {
    const post = this.post();
    return post && this.siblings()[this.siblings().indexOf(post) + 1];
  });

  /** Les trois publications qui ont le plus de catégories en commun. */
  protected readonly suggestions = computed(() => {
    const current = this.post();
    if (!current) return [];
    const common = (post: Post) => post.categories.filter((c) => current.categories.includes(c)).length;
    return this.siblings()
      .filter((post) => post !== current && post !== this.previous())
      .sort((a, b) => common(b) - common(a))
      .slice(0, 3);
  });

  protected readonly categories = computed(() =>
    this.content.categories().filter((category) => this.post()?.categories.includes(category.slug)),
  );

  constructor() {
    // Pendant une recette en cours, l'écran ne se met pas en veille.
    keepScreenAwake(() => !!this.post()?.recipe && this.cooking.isCooking(this.slug()));

    effect(() => {
      const post = this.post();
      this.title.setTitle(`${post?.title ?? 'Page introuvable'} - Pomme Banane`);
      if (post) this.meta.updateTag({ name: 'description', content: post.description });
    });
  }

  protected formatDate(date: string): string {
    return new Date(date).toLocaleDateString('fr-FR', { dateStyle: 'long', timeZone: 'UTC' });
  }

  protected formatTime(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    if (!hours) return `${rest} min`;
    return rest ? `${hours} h ${rest} min` : `${hours} h`;
  }

  protected timerId(slug: string, group: number, step: number, seconds: number): string {
    return `${slug}|${checkboxKey('step', group, step)}|${seconds}`;
  }

  /** Lancer un minuteur lance aussi la recette. */
  protected startTimer(post: Post, group: number, step: number, duration: Duration): void {
    this.cooking.start(post.slug);
    const id = this.timerId(post.slug, group, step, duration.seconds);
    this.timers.start({ id, slug: post.slug, title: post.title, label: duration.label }, duration.seconds);
  }

  protected print(): void {
    window.print();
  }

  /** Ouvre les liens internes des textes sans recharger le site. */
  protected openInternalLink(event: MouseEvent): void {
    const link = (event.target as Element).closest('a');
    const href = link?.getAttribute('href');
    const newTab = event.ctrlKey || event.metaKey || event.shiftKey || link?.target === '_blank';
    if (!href || newTab || /^(https?:|mailto:)/.test(href)) return;

    event.preventDefault();
    this.router.navigateByUrl('/' + href.replace(/^\.\//, ''));
  }
}
