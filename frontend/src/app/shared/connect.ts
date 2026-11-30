import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { leadForm, toLead } from './lead-form';

/** "Kết nối hợp tác": a block on the Home page, and a page of its own at /hop-tac. */
@Component({
  selector: 'app-connect',
  imports: [RouterLink],
  templateUrl: './connect.html',
})
export class Connect {
  readonly embedded = input(false);
  readonly source = input('Kết nối hợp tác');
  protected readonly lead = leadForm();

  protected send(event: Event) {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    this.lead.submit(form, toLead(new FormData(form), this.source()));
  }
}
