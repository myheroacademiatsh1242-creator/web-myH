import { DOCUMENT, ViewportScroller } from '@angular/common';
import { Component, afterNextRender, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { motion } from './shared/motion';
import { NavLine } from './shared/nav-line';
import { Reveal } from './shared/reveal';
import { ThemeToggle } from './shared/theme-toggle';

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
  imports: [RouterOutlet, RouterLink, RouterLinkActive, NavLine, Reveal, ThemeToggle],
  templateUrl: './app.html',
  host: { '(window:scroll)': 'onScroll()' },
})
export class App {
  /** The phone menu, opened by the three-bar button. */
  protected readonly menu = signal(false);
  /** Far enough down the page to offer the way back up. */
  protected readonly scrolled = signal(false);
  /** Phones show the contact buttons only after tapping the chat button, so they cover less of the page. */
  protected readonly contactOpen = signal(false);
  protected onScroll() {
    this.scrolled.set(window.scrollY > 600);
  }
  protected toTop() {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' });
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

    motion();

    // Keep anchor targets below the sticky header.
    inject(ViewportScroller).setOffset([0, 110]);

    // Fetch them while the visitor reads, so a slow network doesn't show blank boxes after a page change.
    afterNextRender(() => {
      this.onScroll(); // a reload can restore the scroll position before the listener exists
      const load = () => PRELOAD.forEach((src) => (new Image().src = src));
      if ('requestIdleCallback' in window) requestIdleCallback(load);
      else setTimeout(load, 2000);
    });
  }
}
