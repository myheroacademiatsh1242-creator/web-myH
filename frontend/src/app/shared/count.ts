import { DestroyRef, Directive, ElementRef, afterNextRender, inject } from '@angular/core';

/**
 * The text of a figure such as "1.200+", "98.4%" or "45 tỷ+" when its number is a share t (0..1) of the way up.
 * A dot (Vietnamese) or comma (English) followed by exactly three digits groups thousands; any other dot or comma is a decimal mark.
 */
export function countAt(text: string, t: number) {
  const match = /\d[\d.,]*/.exec(text);
  if (!match) return text;
  const raw = match[0].replace(/[.,]$/, '');
  const sep = /^\d{1,3}([.,])\d{3}(?:\1\d{3})*$/.exec(raw)?.[1];
  const mark = sep ? '' : (/[.,]/.exec(raw)?.[0] ?? '');
  const decimals = mark ? raw.length - raw.indexOf(mark) - 1 : 0;
  const target = Number(sep ? raw.replaceAll(sep, '') : raw.replace(',', '.'));
  let shown = (target * t).toFixed(decimals);
  if (mark) shown = shown.replace('.', mark);
  if (sep) shown = shown.replace(/\B(?=(\d{3})+$)/g, sep);
  return text.slice(0, match.index) + shown + text.slice(match.index + raw.length);
}

/** Counts a figure up from zero the first time it scrolls into view. Screen readers get the final text. */
@Directive({ selector: '[appCount]' })
export class Count {
  constructor() {
    const el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroy = inject(DestroyRef);

    afterNextRender(() => {
      if (typeof IntersectionObserver === 'undefined' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
      const text = el.textContent!.trim();
      const shown = document.createElement('span');
      shown.setAttribute('aria-hidden', 'true');
      shown.textContent = countAt(text, 0);
      const spoken = document.createElement('span');
      spoken.className = 'sr-only';
      spoken.textContent = text;
      el.replaceChildren(spoken, shown);

      let frame = 0;
      const view = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        view.disconnect();
        const start = performance.now();
        const step = (now: number) => {
          const t = Math.min(1, (now - start) / 1400);
          shown.textContent = countAt(text, 1 - (1 - t) ** 3);
          if (t < 1) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
      });
      view.observe(el);
      destroy.onDestroy(() => {
        view.disconnect();
        cancelAnimationFrame(frame);
      });
    });
  }
}
