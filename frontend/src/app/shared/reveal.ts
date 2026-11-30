import { DestroyRef, Directive, ElementRef, afterNextRender, inject } from '@angular/core';

const BLOCKS = '.wrap > *, article, .pg-grid > *, .h-highlights > li, .a-numbers li, .a-values li, .a-photos > img';

/** Blocks below the first screen stay hidden until the visitor scrolls to them. */
@Directive({ selector: '[appReveal]' })
export class Reveal {
  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroy = inject(DestroyRef);

    afterNextRender(() => {
      // Without these, or with reduced motion, everything is simply visible.
      if (typeof IntersectionObserver === 'undefined') return;
      if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

      const seen = new WeakSet<Element>();
      const view = new IntersectionObserver(
        (entries) => {
          entries
            .filter((e) => e.isIntersecting)
            .forEach((e, i) => {
              const el = e.target as HTMLElement;
              view.unobserve(el);
              // Cards that arrive together follow each other.
              el.style.animationDelay = `${Math.min(i, 5) * 90}ms`;
              el.classList.add('reveal-in');
              el.addEventListener('animationend', () => {
                el.classList.remove('reveal', 'reveal-in');
                el.style.animationDelay = '';
              }, { once: true });
            });
        },
        { rootMargin: '0px 0px -8% 0px' },
      );

      const scan = () => {
        const all = [...host.querySelectorAll<HTMLElement>(BLOCKS)];
        // Only the innermost blocks, so a grid and its cards don't both fade.
        for (const el of all.filter((a) => !all.some((b) => a !== b && a.contains(b)))) {
          if (seen.has(el)) continue;
          seen.add(el);
          if (el.closest('[data-no-reveal]')) continue;
          // Blocks marked data-3d are animated by CSS scroll timelines where the browser has them.
          if (el.matches('[data-3d]') && window.CSS?.supports?.('animation-timeline: view()')) continue;
          // Position in the page, not on screen: a new page may still be scrolled where the old one was.
          if (el.getBoundingClientRect().top + window.scrollY < window.innerHeight) continue;
          el.classList.add('reveal');
          view.observe(el);
        }
      };

      // Pages are swapped in after this directive starts.
      const changes = new MutationObserver(scan);
      changes.observe(host, { childList: true, subtree: true });
      scan();
      destroy.onDestroy(() => {
        changes.disconnect();
        view.disconnect();
      });
    });
  }
}
