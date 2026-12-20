import { DOCUMENT } from '@angular/common';
import { Component, DestroyRef, ElementRef, afterNextRender, effect, inject, input, signal } from '@angular/core';
import { NavigationStart, Router } from '@angular/router';
import { fillBloom, warm } from './theme-layers';
import type { ThemeWatch } from './theme-watch'; // types only: the module stays in its own lazy chunk
import { EDGE, Stage, stage } from './theme-wave';

// The switch, in ms: the button charges, then the new theme spreads from it with its glow already rising;
// the glow outlasts the circle and fades. While it spreads, the page's own layers (header, cards, footer, text,
// photos) change a little after the wave passes them (shared/theme-wave.ts), behind a wavefront of several
// thin layers (theme-toggle.css). Once the pocket watch is loaded (shared/theme-watch.ts) it replaces the charge: it
// flies out of the button, and the new theme spreads from its dial before it flies back.
export const CHARGE = 350;
export const REVEAL = 850;
export const AFTERGLOW = 1600;
/** How long the watch stays after the page has turned. */
export const HOLD = 400;
/** The button's own movement never runs longer than this by itself (WCAG 2.2.2). */
export const IDLE = 5000;
/** After a switch the button rests this long; pressing it meanwhile only says how long is left (repeated switching made the page lag). */
export const COOLDOWN = 10000;
/** How long that note stays up. */
export const NOTICE = 2500;

const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));
/** The ripple that bends the page inside the glass band (theme-toggle.css, .tr-rim). The noise is baked once into an image (feImage), so a frame only displaces. */
const NOISE = encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='400' height='240'><filter id='n' color-interpolation-filters='sRGB' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='.012 .03' numOctaves='2' seed='7'/><feColorMatrix values='1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 0 1'/></filter><rect width='400' height='240' filter='url(#n)'/></svg>");
const REFRACT = `<svg width="0" height="0" aria-hidden="true" focusable="false"><filter id="theme-refract" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feImage href="data:image/svg+xml,${NOISE}" preserveAspectRatio="none" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="44" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`;
/** Set once a reveal has dropped frames: the glass band (the costliest layer) is then left out of this and later switches. */
let slow = false;
/** The wavefront runs on registered custom properties; without them the circle and the afterglow alone carry the switch. */
const fancy = () => typeof CSS === 'undefined' || 'registerProperty' in CSS;
/** The whole switch is a phone or a weak machine: fewer layers. */
const lite = () => innerWidth < 761 || (navigator.hardwareConcurrency ?? 8) <= 2;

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
  /** The rest after a switch: the button is marked disabled and presses only bring up the note. */
  protected readonly cooling = signal(false);
  /** The note shown when it is pressed too soon. On the body, above every layer of the header; made up front so screen readers hear its first message. */
  private readonly wait = this.makeNote();
  /** A note asked for while the switch was running: the reveal draws the page as snapshots, so it waits for the end. */
  private pending?: HTMLElement;
  private until = 0;
  private rest?: ReturnType<typeof setTimeout>;
  private noted?: ReturnType<typeof setTimeout>;
  private idle?: ReturnType<typeof setTimeout>;
  private destroyed = false;
  private readonly layers: HTMLElement[] = [];
  /** The switch in progress: bumped by each press, so an older one never cleans up a newer one. */
  private run = 0;
  /** Ends the switch in progress at once (tab hidden, page change, button gone): the theme is still applied. */
  private halt = () => {};
  private halted = false;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  /** The Three.js scene inside the button, once it is up. Without it the SVG art stays. */
  private scene?: { poke(): void; stop(): void };
  /** The pocket watch, once it is up, and how long it takes to come out. Without it the switch is the charge alone. */
  private clock?: { watch: ThemeWatch; ms: number; spin: number };

  constructor() {
    // The scene draws only when something changed (theme, charge, loops), so it is told here.
    effect(() => {
      if (this.busy() || !this.pending) return;
      const button = this.pending;
      this.pending = undefined;
      if (Date.now() < this.until) this.note(button);
    });
    effect(() => {
      this.dark();
      this.charging();
      this.live();
      this.scene?.poke();
    });
    afterNextRender(async () => {
      // jsdom (no matchMedia) and reduced motion keep the SVG, which is also what shows if WebGL is missing.
      if (!window.matchMedia || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const button = this.host.nativeElement.querySelector('button');
      if (!button) return;
      // Both directions' textures are drawn while the page is idle, so the first press doesn't pay for them.
      const idle = window.requestIdleCallback ?? ((fn: () => void) => setTimeout(fn, 1500));
      idle(async () => {
        try {
          warm(this.doc, true);
          warm(this.doc, false);
        } catch {
          // drawn on the first press instead
        }
        // The watch brings models with it: not for visitors who asked to save data.
        if (this.destroyed || (navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
        try {
          const { themeWatch, WATCH_IN, SPIN } = await import('./theme-watch');
          const watch = await themeWatch(this.doc);
          if (this.destroyed) watch.dispose();
          else this.clock = { watch, ms: WATCH_IN, spin: SPIN };
        } catch {
          // no WebGL, or it did not load: the switch stays as it was
        }
      });
      try {
        const { themeScene } = await import('./theme-scene');
        const scene = await themeScene(button, { dark: this.dark, charging: this.charging, live: this.live });
        if (this.destroyed) scene.stop();
        else this.scene = scene;
      } catch {
        // no WebGL: the SVG stays
      }
    });

    // index.html has already set the class; this covers a page without that script. Nothing is written here.
    this.html.classList.toggle('dark', this.dark());

    const start = () => this.wake();
    // Don't spend the five seconds behind the loading screen.
    if (this.doc.getElementById('splash')) this.doc.addEventListener('splash-gone', start, { once: true });
    else start();

    // A hidden tab or a page change ends the show early (the browser would skip it anyway, and the page under it is changing).
    const away = () => this.doc.hidden && this.halt();
    this.doc.addEventListener('visibilitychange', away);
    const nav = inject(Router).events.subscribe((e) => e instanceof NavigationStart && this.halt());

    inject(DestroyRef).onDestroy(() => {
      this.halt();
      nav.unsubscribe();
      this.doc.removeEventListener('visibilitychange', away);
      this.destroyed = true;
      this.scene?.stop();
      this.clock?.watch.dispose();
      clearTimeout(this.idle);
      clearTimeout(this.rest);
      clearTimeout(this.noted);
      this.wait.remove();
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
    const now = Date.now();
    if (now < this.until) return this.note(button);
    this.until = now + COOLDOWN;
    this.cooling.set(true);
    clearTimeout(this.rest);
    this.rest = setTimeout(() => {
      this.cooling.set(false);
      this.wait.classList.remove('show');
    }, COOLDOWN);
    if (this.busy()) return;
    const next = !this.dark(); // decided once, so nothing later can flip it back
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return this.setTheme(next);

    // A press during the afterglow is welcome: the glow is cut short and the next switch begins.
    this.clearLayers();
    const run = ++this.run;
    this.halted = false;
    let shown: ThemeWatch | undefined;
    const stop = new Promise<void>((done) => (this.halt = () => ((this.halted = true), done(), shown?.hide())));
    const pause = (ms: number) => Promise.race([wait(ms), stop]);
    this.busy.set(true);
    try {
      this.charging.set(true);
      this.wake();
      try {
        warm(this.doc, next); // the canvas textures are drawn while the button charges
      } catch {
        // they are drawn on the spot instead
      }
      const centre = () => {
        const box = button.getBoundingClientRect();
        return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
      };
      let dial: { x: number; y: number } | undefined;
      const clock = this.clock;
      if (clock) {
        try {
          const from = centre();
          dial = clock.watch.show(next, from.x, from.y) ?? undefined;
          if (dial) shown = clock.watch;
        } catch (error) {
          console.error(error);
          clock.watch.hide(); // whatever got on screen goes; this switch is the plain one
        }
      }
      await pause(dial ? clock!.ms : CHARGE);
      if (!this.halted) {
        const { x, y } = dial ?? centre();
        try {
          await this.reveal(next, x, y, stop, dial ? clock : undefined);
        } finally {
          // Back into the button, not awaited: nothing waits on the watch.
          if (!this.halted) shown?.leave().catch(() => clock?.watch.hide());
        }
        this.busy.set(false); // the afterglow is only decoration: a new press may cut it short
        await pause(dial ? AFTERGLOW - HOLD : AFTERGLOW - REVEAL); // the afterglow started inside the reveal or the turn
      }
    } catch (error) {
      console.error(error);
    } finally {
      // Whatever happened to the effects, the visitor gets the theme they asked for.
      if (this.dark() !== next) this.setTheme(next);
      if (run === this.run) {
        this.clearLayers();
        this.charging.set(false);
        this.busy.set(false);
        this.halt = () => {};
        this.wake();
      }
    }
  }

  /** Says, just under the button, how long until it can switch again. */
  private note(button: HTMLElement) {
    if (this.busy()) return void (this.pending = button);
    const ms = this.until - Date.now();
    const box = button.getBoundingClientRect();
    const left = Math.ceil(ms / 1000);
    this.wait.textContent = this.en() ? `Please wait ${left}s before switching again.` : `Vui lòng đợi ${left} giây nữa để đổi chế độ.`;
    this.wait.style.right = `${this.html.clientWidth - box.right}px`; // from the right edge, so it never squeezes
    this.wait.style.top = `${box.bottom}px`;
    this.wait.classList.add('show');
    clearTimeout(this.noted);
    this.noted = setTimeout(() => this.wait.classList.remove('show'), Math.min(NOTICE, ms));
  }

  private makeNote() {
    const el = this.doc.createElement('p');
    el.className = 'theme-wait';
    el.setAttribute('role', 'status');
    this.doc.body.append(el);
    return el;
  }

  private clearLayers() {
    for (const el of this.layers.splice(0)) el.remove();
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

  /**
   * The moment of the switch: the new theme, and its glow on top of it from the very first frame.
   * `across` is the circle's final width (0 without view transitions: just the soft afterglow).
   */
  private arrive(dark: boolean, x: number, y: number, across: number) {
    this.setTheme(dark);
    this.charging.set(false);
    const to = dark ? 'to-dark' : 'to-light';
    if (across && fancy()) {
      // The wavefront (own snapshot, rides above everything) and the glass band (in the page, so it bends the page).
      const front = this.layer(`theme-ring ${to}`, x, y);
      const glass = lite() || slow ? undefined : this.layer(`theme-glass ${to}`, x, y);
      for (const el of [front, glass]) el?.style.setProperty('--R', `${(EDGE * across) / 2}px`);
      for (const part of ['shadow', 'core', 'grain']) front.append(this.part(part));
      glass?.insertAdjacentHTML('beforeend', REFRACT);
      glass?.append(this.part('rim'));
    }
    const bloom = this.layer(`theme-bloom ${to}`, x, y);
    try {
      fillBloom(bloom, dark, x, y, innerWidth, innerHeight, slow || lite()); // the button's world, in layers (theme-layers.ts)
    } catch (error) {
      console.error(error); // the theme is already set; the sheet just stays plainer
    }
  }

  /** Spreads the new theme in a circle from (x, y), with the page's layers following the wave. */
  private async reveal(dark: boolean, x: number, y: number, stopped: Promise<void>, clock?: { watch: ThemeWatch; spin: number }) {
    if (!this.doc.startViewTransition) {
      // No view transitions: a veil covers the page, the theme changes behind it, the veil fades.
      const veil = this.layer(dark ? 'theme-veil to-dark' : 'theme-veil to-light', x, y);
      await Promise.race([wait(REVEAL / 2), stopped]);
      this.arrive(dark, x, y, 0);
      veil.classList.add('out');
      await Promise.race([wait(REVEAL / 2), stopped]);
      return;
    }
    if (clock) return this.turn(dark, x, y, clock, stopped);
    // The animation itself is in theme-toggle.css. The circle's edge is soft, hence wider than the far corner.
    const across = 2.45 * Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const vars = { '--x': `${x}px`, '--y': `${y}px`, '--d': `${across}px`, '--s': `${across / 200}` };
    for (const [name, value] of Object.entries(vars)) this.html.style.setProperty(name, value);
    this.html.classList.add('theming'); // keeps the page-change animations out of this one
    let plan: Stage | undefined;
    try {
      plan = stage(this.doc, x, y, across, REVEAL, lite());
      const layers = plan.layers;
      // Made inside the update, the glow is part of the new page and spreads with the circle.
      const transition = this.doc.startViewTransition(() => {
        this.arrive(dark, x, y, across);
        plan?.ripple();
      });
      // The first frame of the reveal: everything that moves is started in the same tick, so the layers stay in step.
      Promise.resolve(transition.ready).then(() => this.go(layers, across, x, y), () => {});
      // Skipped (by a page change, say): the callback still runs, so the theme is set all the same.
      await Promise.race([transition.finished, wait(REVEAL * 2), stopped]); // never leave the button locked
      transition.skipTransition?.();
    } finally {
      plan?.clear();
      this.html.classList.remove('theming');
      for (const name of Object.keys(vars)) this.html.style.removeProperty(name);
      if (!this.html.getAttribute('style')) this.html.removeAttribute('style');
      // The wavefront has a name and the glass band a backdrop filter: both go the moment the transition does.
      for (const el of this.layers) if (el.matches('.theme-ring, .theme-glass')) el.classList.add('done');
    }
  }

  /** With the watch up: the whole page turns once, clockwise, round the dial, and comes upright in the other theme. */
  private async turn(dark: boolean, x: number, y: number, { watch, spin: ms }: { watch: ThemeWatch; spin: number }, stopped: Promise<void>) {
    const vars = { '--x': `${x}px`, '--y': `${y}px`, '--spin': `${ms}ms` };
    for (const [name, value] of Object.entries(vars)) this.html.style.setProperty(name, value);
    this.html.classList.add('theming', 'spinning');
    let hit: ReturnType<typeof setTimeout> | undefined;
    try {
      const transition = this.doc.startViewTransition(() => {
        this.charging.set(false);
        this.setTheme(dark);
      });
      // The page starts turning a little after it is asked to (it is photographed first): the beat is taken from there.
      Promise.resolve(transition.ready).then(() => {
        watch.sync();
        // The afterglow comes up as the page hits its mark (74% in: theme-spin in theme-toggle.css).
        hit = setTimeout(() => this.arrive(dark, x, y, 0), ms * 0.74);
      }, () => {});
      await Promise.race([transition.finished, wait(ms * 2), stopped]);
      transition.skipTransition?.();
      await Promise.race([wait(HOLD), stopped]); // the watch stays for its sparks
    } finally {
      clearTimeout(hit);
      this.html.classList.remove('theming', 'spinning');
      for (const name of Object.keys(vars)) this.html.style.removeProperty(name);
      if (!this.html.getAttribute('style')) this.html.removeAttribute('style');
    }
  }

  /** Starts the wavefront and gives each named layer its own, later circle. */
  private go(layers: { name: string; box: DOMRect; lag: number; ease: string }[], across: number, x: number, y: number) {
    for (const el of this.layers) if (el.matches('.theme-ring, .theme-glass')) el.classList.add('go');
    this.watch();
    if (!this.doc.documentElement.animate) return;
    for (const l of layers) {
      const cx = x - l.box.x;
      const cy = y - l.box.y;
      try {
        this.html.animate(
          {
            maskSize: ['0px 0px', `${across}px ${across}px`],
            maskPosition: [`${cx}px ${cy}px`, `${cx - across / 2}px ${cy - across / 2}px`],
          },
          { duration: REVEAL, delay: l.lag, easing: l.ease, fill: 'both', pseudoElement: `::view-transition-new(${l.name})` },
        );
      } catch {
        // the layer then simply arrives with the page behind it
      }
    }
  }

  /** Frame governor: three late frames in the reveal take the glass band away at once, and later switches get the lean afterglow (theme-layers.ts). */
  private watch() {
    if (typeof requestAnimationFrame === 'undefined') return;
    let last = performance.now();
    let frames = 0;
    let late = 0;
    const tick = (now: number) => {
      if (!this.html.classList.contains('theming')) return;
      if (++frames > 3) late = now - last > 45 ? late + 1 : Math.max(0, late - 1); // the first frames pay for setting up
      last = now;
      if (late < 3) return void requestAnimationFrame(tick);
      slow = true;
      for (const el of this.layers) if (el.matches('.theme-glass')) el.classList.add('done');
    };
    requestAnimationFrame(tick);
  }

  private part(name: string) {
    const el = this.doc.createElement('i');
    el.className = `tr-${name}`;
    return el;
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
