import { Component, computed, effect, inject, signal } from '@angular/core';
import { ContentService } from '../../content.service';
import { matchRecipes } from '../../fridge';
import { PostCard } from '../../post-card/post-card';

const STORAGE_KEY = 'pomme-banane-ingredients';

/** « Qu'est-ce que je cuisine avec… » : les recettes qui utilisent les ingrédients donnés. */
@Component({
  selector: 'app-fridge',
  imports: [PostCard],
  templateUrl: './fridge.html',
  styleUrl: './fridge.scss',
})
export class FridgePage {
  private readonly content = inject(ContentService);

  /** Gardés pendant la visite, pour les retrouver en revenant d'une recette. */
  protected readonly terms = signal<string[]>(this.read());

  private readonly matches = computed(() => matchRecipes(this.content.recipes(), this.terms()));
  protected readonly complete = computed(() => this.matches().filter((match) => !match.missing.length));
  protected readonly partial = computed(() => this.matches().filter((match) => match.missing.length));

  protected readonly ideas = ['pois chiches', 'carottes', 'tofu', 'patate douce', 'chocolat', 'lentilles'];

  constructor() {
    effect(() => {
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(this.terms()));
      } catch {
        // Stockage indisponible : la liste reste valable sur la page.
      }
    });
  }

  /** Accepte plusieurs ingrédients séparés par des virgules. */
  protected add(input: HTMLInputElement): void {
    const added = input.value
      .split(',')
      .map((term) => term.trim().toLowerCase())
      .filter((term) => term && !this.terms().includes(term));
    if (added.length) this.terms.set([...this.terms(), ...added]);
    input.value = '';
    input.focus();
  }

  protected remove(term: string): void {
    this.terms.set(this.terms().filter((t) => t !== term));
  }

  private read(): string[] {
    try {
      const data: unknown = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? '[]');
      return Array.isArray(data) ? data.filter((term) => typeof term === 'string') : [];
    } catch {
      return [];
    }
  }
}
