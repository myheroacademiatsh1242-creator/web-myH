// Effects in the spirit of React Bits (reactbits.dev): split-text headings, scroll-revealed paragraphs, a spotlight that follows the pointer across every card,
// magnetic buttons, click sparks. Written with GSAP for this site; nothing here adds content.
import type { gsap as Gsap } from 'gsap';

type G = typeof Gsap;

// Headings whose text Angular rewrites in place (page data) must stay whole, or the update would land on a detached node.
const SKIP = 'dialog, .h-sr, [data-nosplit], app-event-detail, app-case-detail, app-project-detail, app-topic, app-audience';
// Card-like surfaces that have no background image of their own (the CSS paints the light as one).
const SPOT = '.pg-card, .pg-step, .pg-project, .pg-article, .pg-event-grid article, .pg-banner, .pg-form, .pg-api, .pg-lab, .pg-review, .pg-wil, .t-cards li, .a-numbers li, .a-values li, .dt-card, .h-highlights > li, .h-grid > *, .h-assess-body > *, .contact > div, .contact form, .route';
const BUTTONS = '.cta, .pg-btn, .h-button, .h-actions a, .send, .h-connect button, .pg-lab > a';
const GOLD = '#f5a524';

/** Headings rise out of a blur word by word when they scroll into view; the long About paragraphs sharpen word by word as you scroll. */
export async function textEffects(gsap: G, lenis: { on(event: 'scroll', cb: () => void): void }) {
  const [{ SplitText }, { ScrollTrigger }] = await Promise.all([import('gsap/SplitText'), import('gsap/ScrollTrigger')]);
  gsap.registerPlugin(SplitText, ScrollTrigger);
  lenis.on('scroll', () => ScrollTrigger.update());

  const seen = new WeakSet<Element>();
  const words = new Map<Element, Element[]>();
  const view = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        view.unobserve(e.target);
        gsap.to(words.get(e.target) ?? [], { opacity: 1, yPercent: 0, filter: 'blur(0px)', duration: 0.7, ease: 'power3.out', stagger: 0.06, clearProps: 'filter,transform,opacity' });
      }
    },
    { rootMargin: '0px 0px -8% 0px' },
  );

  let queued = false;
  const scan = () => {
    queued = false;
    let added = false;
    for (const el of document.querySelectorAll<HTMLElement>('app-root main h1, app-root main h2, app-root h1, app-root h2')) {
      if (seen.has(el) || el.closest(SKIP) || el.closest('header, footer')) continue;
      seen.add(el);
      const split = SplitText.create(el, { type: 'words' });
      gsap.set(split.words, { opacity: 0, yPercent: 40, filter: 'blur(8px)' });
      words.set(el, split.words);
      view.observe(el);
    }
    for (const p of document.querySelectorAll<HTMLElement>('.a-story p')) {
      if (seen.has(p)) continue;
      seen.add(p);
      const split = SplitText.create(p, { type: 'words' });
      gsap.fromTo(split.words, { opacity: 0.12, filter: 'blur(3px)' }, {
        opacity: 1, filter: 'blur(0px)', ease: 'none', stagger: 0.12,
        scrollTrigger: { trigger: p, start: 'top 88%', end: 'bottom 72%', scrub: true },
      });
      added = true;
    }
    if (added) ScrollTrigger.refresh();
  };
  // Pages are swapped in after this runs, so look again whenever the page changes.
  const changes = new MutationObserver(() => queued || ((queued = true), requestAnimationFrame(scan)));
  changes.observe(document.querySelector('app-root')!, { childList: true, subtree: true });
  scan();

  return () => {
    changes.disconnect();
    view.disconnect();
    ScrollTrigger.getAll().forEach((t) => t.kill());
  };
}

/**
 * Mouse-only effects: a spotlight that follows the pointer across every card (React Bits' SpotlightCard), buttons that lean toward it,
 * sparks on click. The light is kept faint and wide, warm brand gold, fading in and out with the pointer.
 */
export function pointerEffects(gsap: G) {
  let card: HTMLElement | null = null;
  const light = (el: HTMLElement | null, to: number) => el && gsap.to(el, { '--spot-a': to, duration: 0.4, ease: 'power2.out', overwrite: 'auto' });

  let button: HTMLElement | null = null;

  const move = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const target = e.target as Element | null;
    const c = target?.closest?.<HTMLElement>(SPOT) ?? null;
    if (c !== card) {
      light(card, 0);
      light(c, 1);
      if (c) c.dataset['spot'] = ''; // turns on the CSS in styles.css
      card = c;
    }
    if (c) {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', `${e.clientX - r.left}px`);
      c.style.setProperty('--my', `${e.clientY - r.top}px`);
    }

    const b = target?.closest?.<HTMLElement>(BUTTONS) ?? null;
    if (button && b !== button) gsap.to(button, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.4)' });
    button = b;
    if (b) {
      const r = b.getBoundingClientRect();
      // Capped, so a wide button only nudges.
      const pull = (d: number, max: number) => Math.max(-max, Math.min(max, d));
      gsap.to(b, { x: pull((e.clientX - r.left - r.width / 2) * 0.25, 14), y: pull((e.clientY - r.top - r.height / 2) * 0.35, 8), duration: 0.3, ease: 'power2.out' });
    }
  };

  const spark = (e: MouseEvent) => {
    if (!(e.target as Element | null)?.closest?.(BUTTONS)) return;
    for (let i = 0; i < 8; i++) {
      const dot = document.createElement('i');
      dot.style.cssText = `position:fixed;left:${e.clientX}px;top:${e.clientY}px;width:6px;height:6px;margin:-3px;border-radius:50%;background:${GOLD};pointer-events:none;z-index:2000`;
      document.body.append(dot);
      const angle = (i / 8) * 2 * Math.PI + Math.random() * 0.5;
      gsap.to(dot, { x: Math.cos(angle) * 44, y: Math.sin(angle) * 44, scale: 0.2, opacity: 0, duration: 0.55, ease: 'power2.out', onComplete: () => dot.remove() });
    }
  };

  const hide = () => (light(card, 0), (card = null));
  document.addEventListener('pointermove', move, { passive: true });
  document.documentElement.addEventListener('pointerleave', hide);
  document.addEventListener('click', spark);
  return () => {
    document.removeEventListener('pointermove', move);
    document.documentElement.removeEventListener('pointerleave', hide);
    document.removeEventListener('click', spark);
  };
}

/** Page change: a grid of dark squares covers the new page for an instant, then dissolves in random order (like React Bits' PixelTransition). */
export function pixelWipe(gsap: G) {
  document.documentElement.classList.add('fx'); // styles.css drops the browser's cross-fade so the two don't fight
  const wipe = () => {
    const cols = 14;
    const size = Math.ceil(innerWidth / cols);
    const rows = Math.ceil(innerHeight / size);
    const layer = document.createElement('div');
    layer.setAttribute('aria-hidden', 'true');
    layer.style.cssText = `position:fixed;inset:0;z-index:3000;display:grid;grid-template-columns:repeat(${cols},1fr);grid-template-rows:repeat(${rows},${size}px);pointer-events:none`;
    const colors = ['#10244b', '#16469b', '#10244b', '#0a1b4b', GOLD]; // brand navy and blue, with the odd gold square
    for (let i = 0; i < cols * rows; i++) {
      const px = document.createElement('i');
      px.style.background = i % 23 === 0 ? GOLD : colors[Math.floor(Math.random() * 4)];
      layer.append(px);
    }
    document.body.append(layer);
    gsap.to(layer.children, { opacity: 0, duration: 0.12, ease: 'none', stagger: { amount: 0.5, from: 'random' }, delay: 0.05, onComplete: () => layer.remove() });
  };
  addEventListener('pixel-wipe', wipe);
  return () => {
    removeEventListener('pixel-wipe', wipe);
    document.documentElement.classList.remove('fx');
  };
}
