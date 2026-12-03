import { DOCUMENT, ViewportScroller } from '@angular/common';
import { Component, afterNextRender, computed, effect, inject, signal } from '@angular/core';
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
  protected readonly dark = signal(localStorage.getItem('theme') === 'dark');
  /** Switches theme; where the browser can, the new one spreads out in a circle from the button. */
  protected toggleDark(event: Event) {
    const html = this.html;
    const apply = () => {
      this.dark.update((d) => !d);
      localStorage.setItem('theme', this.dark() ? 'dark' : 'light');
      html.classList.toggle('dark', this.dark()); // now, so the transition snapshots the new colours
    };
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return apply();
    const box = (event.currentTarget as Element).getBoundingClientRect();
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    html.classList.add('theming'); // keeps the page-change animations out of this one
    const transition = document.startViewTransition(apply);
    transition.finished.finally(() => html.classList.remove('theming'));
    transition.ready.then(() =>
      html.animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 650, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' },
      ),
    ).catch(() => {});
  }
  private readonly html = inject(DOCUMENT).documentElement;
  private readonly router = inject(Router);
  private readonly url = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects.split(/[?#]/)[0]),
    ),
    { initialValue: this.router.url },
  );
  protected readonly en = computed(() => this.url() === '/en' || this.url().startsWith('/en/'));
  /** The same page in the other language. */
  protected readonly twin = computed(() => (this.en() ? this.url().slice(3) || '/' : '/en' + (this.url() === '/' ? '' : this.url())));
  /** A link to a Vietnamese page path, in the language being read. */
  protected link(path: string) {
    return this.en() ? '/en' + (path === '/' ? '' : path) : path;
  }

  constructor() {
    const html = this.html;

    effect(() => (html.lang = this.en() ? 'en' : 'vi'));

    effect(() => html.classList.toggle('dark', this.dark()));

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
