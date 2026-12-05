import { Component, computed, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { stories, storiesEn } from '../../shared/stories';
import { cases, casesEn } from './cases';
import { projects, projectsEn } from './projects';

/** The item named by the address, among a list that depends on the language; an unknown name goes back to `list`. */
function picked<T extends { slug: string }>(vi: T[], en: T[], list: string) {
  const route = inject(ActivatedRoute);
  const router = inject(Router);
  const isEn = route.snapshot.routeConfig!.path!.startsWith('en/');
  const items = isEn ? en : vi;
  // A link to a related item reuses the page, so follow the address instead of reading it once.
  const params = toSignal(route.paramMap, { requireSync: true });
  const item = computed(() => items.find((i) => i.slug === params().get('slug')));
  effect(() => {
    if (!item()) router.navigateByUrl((isEn ? '/en' : '') + list, { replaceUrl: true });
  });
  return { en: isEn, base: isEn ? '/en' : '', items, item, others: computed(() => items.filter((i) => i !== item())) };
}

@Component({
  selector: 'app-event-detail',
  host: { class: 'app-detail', '[attr.lang]': "page.en ? 'en' : null" },
  imports: [RouterLink],
  templateUrl: './event-detail.html',
})
export class EventDetail {
  protected readonly page = picked(stories, storiesEn, '/su-kien');
}

@Component({
  selector: 'app-case-detail',
  host: { class: 'app-detail', '[attr.lang]': "page.en ? 'en' : null" },
  imports: [RouterLink],
  templateUrl: './case-detail.html',
})
export class CaseDetail {
  protected readonly page = picked(cases, casesEn, '/linh-vuc');
}

@Component({
  selector: 'app-project-detail',
  host: { class: 'app-detail', '[attr.lang]': "page.en ? 'en' : null" },
  imports: [RouterLink],
  templateUrl: './project-detail.html',
})
export class ProjectDetail {
  protected readonly page = picked(projects, projectsEn, '/');
}
