import { Component, ElementRef, inject, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CookingService } from '../cooking.service';

/** Bouton « En cours » visible sur toutes les pages, avec la liste des recettes en cours. */
@Component({
  selector: 'app-in-progress',
  imports: [RouterLink],
  templateUrl: './in-progress.html',
  styleUrl: './in-progress.scss',
})
export class InProgress {
  protected readonly cooking = inject(CookingService);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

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
