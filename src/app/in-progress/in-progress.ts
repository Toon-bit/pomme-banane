import { Component, ElementRef, computed, inject, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CookingService } from '../cooking.service';
import { formatCountdown, TimerService } from '../timer.service';

/** Bouton « En cours » visible sur toutes les pages, avec les recettes en cours et les minuteurs. */
@Component({
  selector: 'app-in-progress',
  imports: [RouterLink],
  templateUrl: './in-progress.html',
  styleUrl: './in-progress.scss',
})
export class InProgress {
  protected readonly cooking = inject(CookingService);
  protected readonly timers = inject(TimerService);
  protected readonly countdown = formatCountdown;
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  /** Le minuteur le plus proche, affiché sur le bouton. */
  protected readonly next = computed(() => this.timers.running()[0]);

  protected open(): void {
    this.dialog().nativeElement.showModal();
  }

  protected close(): void {
    this.dialog().nativeElement.close();
  }

  /** Un clic sur le fond assombri ferme la liste. */
  protected closeOnBackdrop(event: MouseEvent): void {
    if (event.target === this.dialog().nativeElement) this.close();
  }
}
