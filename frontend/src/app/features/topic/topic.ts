import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { topics } from './topics';
import { topicsEn } from './topics-en';

@Component({
  selector: 'app-topic',
  host: { '[attr.data-topic]': 'topic.path', '[attr.lang]': "en ? 'en' : null" },
  imports: [RouterLink],
  templateUrl: './topic.html',
})
export class TopicPage {
  // The English pages live at /en/<path> and share this component.
  private readonly path = inject(ActivatedRoute).snapshot.routeConfig!.path!;
  protected readonly en = this.path.startsWith('en/');
  protected readonly topic = (this.en ? topicsEn : topics).find((t) => t.path === this.path.replace(/^en\//, ''))!;
}
