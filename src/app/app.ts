import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ContentService } from './content.service';
import { Footer } from './footer/footer';
import { Header } from './header/header';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, Footer],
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
    this.content.load();
  }
}
