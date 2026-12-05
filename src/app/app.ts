import { ViewportScroller } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ContentService } from './content.service';
import { Footer } from './footer/footer';
import { Header } from './header/header';
import { InProgress } from './in-progress/in-progress';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, Footer, InProgress],
  template: `
    <app-header />
    <main>
      @if (content.loaded()) {
        <router-outlet />
      } @else if (content.failed()) {
        <div class="message" role="alert">
          <p>Les recettes n'ont pas pu être chargées. Vérifiez votre connexion, puis réessayez.</p>
          <button class="button" type="button" (click)="content.load()">Réessayer</button>
        </div>
      } @else {
        <p class="message" role="status">Chargement des recettes…</p>
      }
    </main>
    <app-footer />
    @if (content.loaded()) {
      <app-in-progress />
    }
  `,
  styles: `
    main {
      min-height: 70vh;
    }

    .message {
      padding: 5rem 1rem;
      text-align: center;
    }
  `,
})
export class App {
  protected readonly content = inject(ContentService);

  constructor() {
    // Les liens vers « #fiche » s'arrêtent sous l'en-tête fixe (5rem + marge).
    inject(ViewportScroller).setOffset([0, 96]);
    this.content.load();
  }
}
