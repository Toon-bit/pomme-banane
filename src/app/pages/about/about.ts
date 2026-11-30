import { Component, computed, inject } from '@angular/core';
import { ContentService } from '../../content.service';
import { PostCard } from '../../post-card/post-card';

const FAVORITES = [
  'enchiladas-vegan',
  'olivade-sans-anchois-lalternative-vegetalienne-ideale-pour-vos-aperos-mediterraneens',
  'tarte-tatin-vegetalienne',
];

@Component({
  selector: 'app-about',
  imports: [PostCard],
  templateUrl: './about.html',
  styleUrl: './about.scss',
})
export class AboutPage {
  private readonly content = inject(ContentService);

  protected readonly favorites = computed(() =>
    this.content.recipes().filter((recipe) => FAVORITES.includes(recipe.slug)),
  );
}
