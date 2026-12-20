// The choreography of the theme switch: where the wave is when, and which page elements ride behind it.
// Pure geometry plus a few attribute writes, so it can be tested without a browser.

/** The reveal's easing (same curve as theme-reveal in theme-toggle.css). */
export const WAVE_EASE = [0.55, 0, 0.35, 1] as const;
/** Where the visible edge of the soft circle sits, as a share of the circle's radius. */
export const EDGE = 0.91;

const bez = (u: number, a: number, b: number) => 3 * (1 - u) ** 2 * u * a + 3 * (1 - u) * u * u * b + u ** 3;

/** Share of the reveal's time (0..1) at which the eased progress reaches p. */
export function timeAt(p: number, [x1, y1, x2, y2] = WAVE_EASE) {
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 24; i++) {
    const u = (lo + hi) / 2;
    if (bez(u, y1, y2) < p) lo = u;
    else hi = u;
  }
  return bez((lo + hi) / 2, x1, x2);
}

/** Share of the reveal's time at which the wave's edge reaches `distance`, for a circle `across` wide at its end. */
export const arrival = (distance: number, across: number) => timeAt(Math.min(1, distance / ((EDGE * across) / 2)));

/** A page element that gets its own snapshot, so its change can arrive later than the page behind it. */
export interface Layer {
  name: string;
  box: DOMRect;
  /** ms the element's circle lags behind the page's. */
  lag: number;
  ease: string;
}

export interface Stage {
  layers: Layer[];
  /** Called in the same frame as the theme change: starts the colour / exposure ripples on the text and photos. */
  ripple(): void;
  /** Puts every element back as it was. */
  clear(): void;
}

const TEXT = /^(H[1-6]|P|A|LI|SPAN|STRONG|B|SMALL|LABEL|BUTTON|ADDRESS|FIGCAPTION|TD|TH|DT|DD|EM|CITE)$/;
const PHOTO = /^(IMG|VIDEO)$/;
/** A computed colour that is at least mostly opaque. */
const opaque = (c: string) => /^rgb/.test(c) && +(c.match(/[\d.]+/g)?.[3] ?? 1) > 0.6;
const inView = (r: DOMRect, vw: number, vh: number) => r.width > 0 && r.height > 0 && r.right > 0 && r.bottom > 0 && r.left < vw && r.top < vh;

/**
 * Names the header, the footer (when on screen) and a few cards as separate layers (`view-transition-name`),
 * and plans the per-element ripple: text recolours and photos catch the light as the wave reaches them.
 * Reads layout once, writes once. `lite` keeps it small for phones and weak machines.
 */
export function stage(doc: Document, x: number, y: number, across: number, reveal: number, lite: boolean): Stage {
  const view = doc.defaultView!;
  const vw = view.innerWidth;
  const vh = view.innerHeight;
  const named: HTMLElement[] = [];
  const rippled: [HTMLElement, string][] = [];
  const layers: Layer[] = [];
  const mainEase = 'cubic-bezier(.45, 0, .3, 1)';

  const name = (el: HTMLElement, label: string, lag: number, ease: string, box: DOMRect) => {
    named.push(el);
    layers.push({ name: label, box, lag, ease });
    return label;
  };
  const writes: (() => void)[] = [];

  const head = doc.querySelector<HTMLElement>('app-root > header');
  const headBox = head?.getBoundingClientRect();
  if (head && headBox && inView(headBox, vw, vh) && headBox.height < vh / 2) {
    const label = name(head, 'theme-head', 70, 'cubic-bezier(.5, 0, .25, 1)', headBox);
    writes.push(() => head.style.setProperty('view-transition-name', label));
  }
  const foot = doc.querySelector<HTMLElement>('app-root > footer');
  const footBox = foot?.getBoundingClientRect();
  if (foot && footBox && inView(footBox, vw, vh) && footBox.height < vh * 1.1) {
    const label = name(foot, 'theme-foot', 170, 'cubic-bezier(.6, 0, .4, 1)', footBox);
    writes.push(() => foot.style.setProperty('view-transition-name', label));
  }

  // One pass over what is on screen: cards (a few), text and photos (many, but cheap: attributes only).
  const maxCards = lite ? 2 : 5;
  const maxText = lite ? 70 : 200;
  const maxPhotos = lite ? 6 : 16;
  let cards = 0;
  let texts = 0;
  let photos = 0;
  const cardEls: HTMLElement[] = [];
  const area = vw * vh;
  const scan = [...doc.querySelectorAll<HTMLElement>('main *, footer *')].slice(0, 1600);
  for (const el of scan) {
    if (cards >= maxCards && texts >= maxText && photos >= maxPhotos) break;
    const box = el.getBoundingClientRect();
    if (!inView(box, vw, vh)) continue;
    const cx = box.x + box.width / 2 - x;
    const cy = box.y + box.height / 2 - y;
    const delay = Math.max(0, arrival(Math.hypot(cx, cy), across) * reveal);
    if (PHOTO.test(el.tagName) && photos < maxPhotos && box.width > 40) {
      photos++;
      rippled.push([el, `${Math.max(0, delay - 60).toFixed(0)}ms`]);
    } else if (TEXT.test(el.tagName) && texts < maxText && !PHOTO.test(el.tagName)) {
      texts++;
      rippled.push([el, `${Math.max(0, delay - 140).toFixed(0)}ms`]);
    }
    if (cards < maxCards && !cardEls.some((c) => c.contains(el)) && !foot?.contains(el) && box.width >= 110 && box.height >= 56 && box.width <= vw * 0.8 && box.height <= vh * 0.6 && box.left >= 0 && box.right <= vw && box.top >= 0 && box.bottom <= vh) {
      const s = view.getComputedStyle(el);
      if (opaque(s.backgroundColor) && +s.opacity > 0.9 && s.position !== 'fixed' && s.visibility === 'visible' && !el.closest('header, [aria-hidden="true"]') && s.overflow === 'visible') {
        cards++;
        cardEls.push(el);
        const label = name(el, `theme-card-${cards}`, 90 + cards * 18, mainEase, box);
        writes.push(() => el.style.setProperty('view-transition-name', label));
      }
    }
  }
  writes.forEach((write) => write());

  return {
    layers,
    ripple() {
      for (const [el, delay] of rippled) {
        el.style.setProperty('--wd', delay);
        el.setAttribute('data-wave', PHOTO.test(el.tagName) ? 'photo' : 'text');
      }
    },
    clear() {
      const tidy = (el: HTMLElement) => el.getAttribute('style') === '' && el.removeAttribute('style');
      for (const el of named) {
        el.style.removeProperty('view-transition-name');
        tidy(el);
      }
      for (const [el] of rippled) {
        el.style.removeProperty('--wd');
        el.removeAttribute('data-wave');
        tidy(el);
      }
    },
  };
}
