import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { storiesEn } from '../../shared/stories';
import { Events } from './events';

@Component({
  selector: 'app-events',
  host: { lang: 'en' },
  imports: [RouterLink],
  templateUrl: './events-en.html',
})
export class EventsEn extends Events {
  protected override readonly stories = storiesEn;
  protected override readonly categories = ['All', 'News', 'Events', 'Admissions', 'Student activities'];

  constructor() {
    super();
    this.category.set('Events');
  }
}
