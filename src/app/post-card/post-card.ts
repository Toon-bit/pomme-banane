import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { Post } from '../content.model';
import { postLink } from '../content.service';

@Component({
  selector: 'app-post-card',
  imports: [RouterLink],
  template: `
    <a [routerLink]="postLink(post())">
      <img
        [src]="post().image.src"
        [alt]="post().image.alt"
        [width]="post().image.width"
        [height]="post().image.height"
        [loading]="eager() ? 'eager' : 'lazy'"
      />
      @if (post().tags[0]; as tag) {
        <span class="tag">{{ tag }}</span>
      }
      <h3>{{ post().title }}</h3>
    </a>
  `,
  styleUrl: './post-card.scss',
})
export class PostCard {
  readonly post = input.required<Post>();
  readonly eager = input(false);
  protected readonly postLink = postLink;
}
