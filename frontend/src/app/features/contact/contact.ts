import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { leadForm } from '../../shared/lead-form';

@Component({
  selector: 'app-contact',
  imports: [RouterLink],
  templateUrl: './contact.html',
})
export class Contact {
  private readonly lead = leadForm();
  protected readonly status = this.lead.status;
  protected readonly sent = this.lead.sent;
  protected readonly sending = this.lead.sending;

  send(event: Event) {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    this.lead.submit(form, Object.fromEntries(new FormData(form)));
  }
}
