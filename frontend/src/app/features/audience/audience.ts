import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { audiences, audiencesEn } from './audiences';

@Component({
  selector: 'app-audience',
  host: { '[attr.lang]': "en ? 'en' : null" },
  imports: [RouterLink],
  templateUrl: './audience.html',
})
export class AudiencePage {
  private readonly path = inject(ActivatedRoute).snapshot.routeConfig!.path!;
  protected readonly en = this.path.startsWith('en/');
  protected readonly audience = (this.en ? audiencesEn : audiences).find(
    (a) => a.path === this.path.replace(/^en\//, ''),
  )!;
}
