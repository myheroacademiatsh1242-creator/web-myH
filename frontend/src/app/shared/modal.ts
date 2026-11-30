import { Directive, ElementRef, afterNextRender, inject } from '@angular/core';

/**
 * Opens its <dialog> as a modal as soon as it is rendered. Render it with @if and clear the state on (close):
 * Esc, a click on the backdrop and the close button all end in that one event.
 */
@Directive({
  selector: 'dialog[appModal]',
  exportAs: 'modal',
  host: { class: 'modal', '(click)': 'backdrop($event)' },
})
export class Modal {
  private readonly el = inject<ElementRef<HTMLDialogElement>>(ElementRef).nativeElement;

  constructor() {
    afterNextRender(() => (this.el.showModal ? this.el.showModal() : this.el.setAttribute('open', '')));
  }

  close() {
    // Browsers without <dialog> support (and the test DOM) get the event by hand.
    if (this.el.open && this.el.close) this.el.close();
    else this.el.dispatchEvent(new Event('close'));
  }

  protected backdrop(event: MouseEvent) {
    // The dialog box itself is the target only when the click lands on the backdrop around it.
    if (event.target === this.el) this.close();
  }
}
