import { DestroyRef, afterNextRender, inject } from '@angular/core';
import { aurora } from './aurora';
import { pixelWipe, pointerEffects, textEffects } from './effects';

// Cards that lean toward the mouse. They already lift with `translate` on hover; this adds `rotate`, so the two don't clash.
const CARDS = '.pg-card, .pg-step, .pg-project, .pg-article, .pg-event-grid article, .t-cards li, .a-numbers li, .a-values li, .dt-card, .h-grid > *, .h-highlights > li, .pg-hero figure, .t-hero > img, .pd-hero > img';
const REACH = 1100; // perspective distance in px: smaller is a stronger 3D look

/** Smooth scrolling (Lenis, driven by GSAP's clock) and 3D lean on cards. Call once from the root component's constructor. */
export function motion() {
  const destroy = inject(DestroyRef);

  afterNextRender(async () => {
    // No matchMedia means the test DOM; reduced motion means the visitor asked for stillness.
    if (!window.matchMedia || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const [{ default: Lenis }, { gsap }] = await Promise.all([import('lenis'), import('gsap')]);

    const lenis = new Lenis({
      lerp: 0.1,
      // An open <dialog> scrolls by itself; without this the page behind it would move instead.
      prevent: (node) => !!node.closest('dialog, [data-lenis-prevent]'),
    });
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const stops: Array<() => void> = [];
    textEffects(gsap, lenis).then((stop) => stops.push(stop));
    aurora().then((stop) => stops.push(stop)).catch(() => {});
    stops.push(pixelWipe(gsap));
    // Touch screens have no hover, so only a mouse tilts cards.
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) stops.push(tilt(gsap), pointerEffects(gsap));

    destroy.onDestroy(() => {
      stops.forEach((stop) => stop());
      gsap.ticker.remove(tick);
      lenis.destroy();
    });
  });
}

function tilt(gsap: typeof import('gsap').gsap) {
  const lean = new WeakMap<HTMLElement, { x: number; y: number }>();
  let current: HTMLElement | null = null;

  const to = (card: HTMLElement, x: number, y: number, duration: number, max: number) => {
    const p = lean.get(card) ?? { x: 0, y: 0 };
    lean.set(card, p);
    gsap.to(p, {
      x, y, duration, ease: 'power3.out', overwrite: true,
      onUpdate: () => {
        const tilt = Math.hypot(p.x, p.y) * max;
        // Axis in the card's plane, perpendicular to the pointer's offset: the pointed-at edge presses in.
        card.style.rotate = tilt < 0.01 ? '' : `${-p.y} ${p.x} 0 ${tilt}deg`;
      },
    });
  };
  const max = (card: HTMLElement) => (card.offsetWidth > 600 ? 2.5 : 7); // wide cards tilt less so their edges stay put

  const move = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const card = (e.target as Element | null)?.closest?.<HTMLElement>(CARDS) ?? null;
    if (card !== current) {
      if (current) to(current, 0, 0, 0.6, max(current));
      current = card;
      if (card) card.parentElement!.style.perspective ||= `${REACH}px`;
    }
    if (!card) return;
    const r = card.getBoundingClientRect();
    to(card, ((e.clientX - r.left) / r.width - 0.5) * 2, ((e.clientY - r.top) / r.height - 0.5) * 2, 0.4, max(card));
  };
  const leave = () => {
    if (current) to(current, 0, 0, 0.6, max(current));
    current = null;
  };

  document.addEventListener('pointermove', move, { passive: true });
  document.documentElement.addEventListener('pointerleave', leave);
  return () => {
    document.removeEventListener('pointermove', move);
    document.documentElement.removeEventListener('pointerleave', leave);
  };
}
