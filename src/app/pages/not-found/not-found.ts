import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <section class="panel">
      <h1>Page introuvable</h1>
      <p>Cette page n'existe pas, ou son adresse a changé.</p>
      <a class="button" routerLink="/">Retour à l'accueil</a>
    </section>
  `,
  styles: `
    section {
      padding-block: 4rem;
      text-align: center;
    }

    h1 {
      margin-bottom: 1rem;
    }
  `,
})
export class NotFoundPage {}
