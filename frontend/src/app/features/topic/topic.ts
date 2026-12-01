import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { topics } from './topics';

@Component({
  selector: 'app-topic',
  host: { '[attr.data-topic]': 'topic.path' },
  imports: [RouterLink],
  templateUrl: './topic.html',
})
export class TopicPage {
  protected readonly topic = (() => {
    const path = inject(ActivatedRoute).snapshot.routeConfig?.path;
    return topics.find((t) => t.path === path)!;
  })();
}
