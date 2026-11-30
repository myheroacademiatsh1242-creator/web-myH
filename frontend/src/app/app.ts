import { ViewportScroller } from '@angular/common';
import { Component, afterNextRender, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { NavLine } from './shared/nav-line';
import { Reveal } from './shared/reveal';

// The first large picture of each page.
const PRELOAD = [
  'img/home/slide-1.jpg',
  'img/about/hero.jpg',
  'img/pages/field-hero.jpg',
  'img/pages/solution-hero.jpg',
  'img/pages/projects-hero.jpg',
  'img/pages/news-1.jpg',
  'img/pages/news-2.jpg',
  'img/pages/news-3.jpg',
  'img/contact-map.png',
];

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, NavLine, Reveal],
  templateUrl: './app.html',
})
export class App {
  /** The phone menu, opened by the three-bar button. */
  protected readonly menu = signal(false);
  private readonly router = inject(Router);
  private readonly url = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects.split(/[?#]/)[0]),
    ),
    { initialValue: this.router.url },
  );
  protected readonly en = computed(() => this.url().startsWith('/en/'));
  // The design has one English page so far; the switch only works where a twin exists.
  protected readonly twin = computed(
    () => ({ '/linh-vuc': '/en/linh-vuc', '/en/linh-vuc': '/linh-vuc' } as Record<string, string>)[this.url()],
  );

  constructor() {
    // Keep anchor targets below the sticky header.
    inject(ViewportScroller).setOffset([0, 110]);

    // Fetch them while the visitor reads, so a slow network doesn't show blank boxes after a page change.
    afterNextRender(() => {
      const load = () => PRELOAD.forEach((src) => (new Image().src = src));
      if ('requestIdleCallback' in window) requestIdleCallback(load);
      else setTimeout(load, 2000);
    });
  }
}
