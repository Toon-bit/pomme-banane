import { Injectable, computed, inject, signal } from '@angular/core';
import { ContentService } from './content.service';
import { parseState, stepProgress, type CookingState } from './cooking-state';
import { TimerService } from './timer.service';

const STORAGE_KEY = 'pomme-banane-en-cours';

/**
 * Recettes en cours et cases cochées.
 * Tout reste sur l'appareil, dans le stockage du navigateur.
 */
@Injectable({ providedIn: 'root' })
export class CookingService {
  private readonly content = inject(ContentService);
  private readonly timers = inject(TimerService);
  private readonly state = signal<CookingState>(this.read());

  /** Recettes en cours, de la plus récente à la plus ancienne. */
  readonly recipes = computed(() => {
    const state = this.state();
    return this.content
      .recipes()
      .filter((post) => state[post.slug])
      .sort((a, b) => state[b.slug].started - state[a.slug].started)
      .map((post) => ({ post, progress: stepProgress(post.recipe!, state[post.slug].checked) }));
  });

  isCooking(slug: string): boolean {
    return slug in this.state();
  }

  isChecked(slug: string, key: string): boolean {
    return this.state()[slug]?.checked.includes(key) ?? false;
  }

  start(slug: string): void {
    if (!this.isCooking(slug)) this.save({ ...this.state(), [slug]: { started: Date.now(), checked: [] } });
  }

  /** Cocher une case lance aussi la recette. */
  toggle(slug: string, key: string, checked: boolean): void {
    const current = this.state()[slug] ?? { started: Date.now(), checked: [] };
    const keys = current.checked.filter((k) => k !== key);
    this.save({ ...this.state(), [slug]: { ...current, checked: checked ? [...keys, key] : keys } });
  }

  /** Terminer une recette arrête aussi ses minuteurs. */
  finish(slug: string): void {
    this.timers.stopRecipe(slug);
    const { [slug]: _, ...rest } = this.state();
    this.save(rest);
  }

  private read(): CookingState {
    try {
      return parseState(localStorage.getItem(STORAGE_KEY));
    } catch {
      return {};
    }
  }

  private save(state: CookingState): void {
    this.state.set(state);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Stockage indisponible (navigation privée, par exemple) : l'état reste valable jusqu'à la fermeture.
    }
  }
}
