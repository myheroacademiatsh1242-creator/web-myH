import { DOCUMENT } from '@angular/common';
import { Component, DestroyRef, inject, input, signal } from '@angular/core';

// The switch, in ms: the button charges, then the new theme spreads from it with its glow already rising;
// the glow outlasts the circle and fades.
export const CHARGE = 350;
export const REVEAL = 850;
export const AFTERGLOW = 1600;
/** The button's own movement never runs longer than this by itself (WCAG 2.2.2). */
export const IDLE = 5000;

const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

function savedDark() {
  try {
    return localStorage.getItem('theme') === 'dark';
  } catch {
    return false; // storage blocked
  }
}

/** The light / dark switch in the header. */
@Component({
  selector: 'app-theme-toggle',
  templateUrl: './theme-toggle.html',
})
export class ThemeToggle {
  readonly en = input(false);
  private readonly doc = inject(DOCUMENT);
  private readonly html = this.doc.documentElement;
  protected readonly dark = signal(savedDark());
  /** A switch is under way: further presses are ignored. */
  protected readonly busy = signal(false);
  protected readonly charging = signal(false);
  /** The button's loops are running; otherwise they are paused where they stand. */
  protected readonly live = signal(false);
  private idle?: ReturnType<typeof setTimeout>;
  private readonly layers: HTMLElement[] = [];

  constructor() {
    // index.html has already set the class; this covers a page without that script. Nothing is written here.
    this.html.classList.toggle('dark', this.dark());

    const start = () => this.wake();
    // Don't spend the five seconds behind the loading screen.
    if (this.doc.getElementById('splash')) this.doc.addEventListener('splash-gone', start, { once: true });
    else start();

    inject(DestroyRef).onDestroy(() => {
      clearTimeout(this.idle);
      this.doc.removeEventListener('splash-gone', start);
      for (const el of this.layers.splice(0)) el.remove();
    });
  }

  protected wake() {
    this.live.set(true);
    clearTimeout(this.idle);
    this.idle = setTimeout(() => this.live.set(false), IDLE);
  }

  protected async toggle(button: HTMLElement) {
    if (this.busy()) return;
    const next = !this.dark(); // decided once, so nothing later can flip it back
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return this.setTheme(next);

    this.busy.set(true);
    try {
      this.charging.set(true);
      this.wake();
      await wait(CHARGE);
      const box = button.getBoundingClientRect();
      const x = box.x + box.width / 2;
      const y = box.y + box.height / 2;
      await this.reveal(next, x, y);
      await wait(AFTERGLOW - REVEAL); // the afterglow started with the switch, inside the reveal
    } catch (error) {
      console.error(error);
    } finally {
      // Whatever happened to the effects, the visitor gets the theme they asked for.
      if (this.dark() !== next) this.setTheme(next);
      for (const el of this.layers.splice(0)) el.remove();
      this.charging.set(false);
      this.busy.set(false);
      this.wake();
    }
  }

  /** The only place the theme changes. Takes the wanted state, so calling it twice is harmless. */
  private setTheme(dark: boolean) {
    this.dark.set(dark);
    this.html.classList.toggle('dark', dark); // now, so a view transition snapshots the new colours
    try {
      localStorage.setItem('theme', dark ? 'dark' : 'light');
    } catch {
      // storage blocked: the page still switches, it just isn't remembered
    }
  }

  /** The moment of the switch: the new theme, and its afterglow on top of it from the very first frame. */
  private arrive(dark: boolean, x: number, y: number, ring: boolean) {
    this.setTheme(dark);
    this.charging.set(false);
    if (ring) this.layer(dark ? 'theme-ring to-dark' : 'theme-ring to-light', x, y);
    const bloom = this.layer(dark ? 'theme-bloom to-dark' : 'theme-bloom to-light', x, y);
    for (let i = 0; i < 12; i++) bloom.append(this.doc.createElement('i'));
  }

  /** Spreads the new theme in a circle from (x, y). */
  private async reveal(dark: boolean, x: number, y: number) {
    if (!this.doc.startViewTransition) {
      // No view transitions: a veil covers the page, the theme changes behind it, the veil fades.
      const veil = this.layer(dark ? 'theme-veil to-dark' : 'theme-veil to-light', x, y);
      await wait(REVEAL / 2);
      this.arrive(dark, x, y, false);
      veil.classList.add('out');
      await wait(REVEAL / 2);
      return;
    }
    // The animation itself is in theme-toggle.css. The circle's edge is soft, hence wider than the far corner.
    const across = 2.45 * Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const vars = { '--x': `${x}px`, '--y': `${y}px`, '--d': `${across}px`, '--s': `${across / 200}` };
    for (const [name, value] of Object.entries(vars)) this.html.style.setProperty(name, value);
    this.html.classList.add('theming'); // keeps the page-change animations out of this one
    try {
      // Made inside the update, the afterglow is part of the new page and spreads with the circle.
      const transition = this.doc.startViewTransition(() => this.arrive(dark, x, y, true));
      // Skipped (by a page change, say): the callback still runs, so the theme is set all the same.
      await Promise.race([transition.finished, wait(REVEAL * 2)]); // never leave the button locked
      transition.skipTransition?.();
    } finally {
      this.html.classList.remove('theming');
      for (const name of Object.keys(vars)) this.html.style.removeProperty(name);
    }
  }

  /** A decorative sheet over the page that never takes clicks. All are removed when the switch ends. */
  private layer(className: string, x: number, y: number) {
    const el = this.doc.createElement('div');
    el.className = className;
    el.setAttribute('aria-hidden', 'true');
    el.style.setProperty('--x', `${x}px`);
    el.style.setProperty('--y', `${y}px`);
    this.doc.body.append(el);
    this.layers.push(el);
    return el;
  }
}
