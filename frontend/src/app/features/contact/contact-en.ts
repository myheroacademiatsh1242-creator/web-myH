import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Contact } from './contact';

@Component({
  selector: 'app-contact',
  host: { lang: 'en' },
  imports: [RouterLink],
  templateUrl: './contact-en.html',
})
export class ContactEn extends Contact {}
