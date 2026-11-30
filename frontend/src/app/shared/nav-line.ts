import { Directive, ElementRef, afterNextRender, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

/** Tells CSS where the current page's link is, so one underline can slide between menu items. */
@Directive({ selector: 'nav[appNavLine]' })
export class NavLine {
  constructor() {
    const nav = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroy = inject(DestroyRef);

    const place = () => {
      const link = nav.querySelector<HTMLElement>('[aria-current="page"]');
      nav.style.setProperty('--line-x', `${link?.offsetLeft ?? 0}px`);
      nav.style.setProperty('--line-w', `${link?.offsetWidth ?? 0}px`);
      return link;
    };

    inject(Router)
      .events.pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      // Next frame: routerLinkActive has marked the new link by then.
      .subscribe(() =>
        requestAnimationFrame(() => {
          const link = place();
          if (!link) return;
          // On phones the menu scrolls sideways; keep the current item visible.
          nav.scrollTo?.({ left: link.offsetLeft - (nav.clientWidth - link.offsetWidth) / 2, behavior: 'smooth' });
          // Animate only from the second placement, not on first load.
          requestAnimationFrame(() => nav.classList.add('line-ready'));
        }),
      );

    // Window resizes and the web font arriving both move the links.
    afterNextRender(() => {
      if (typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(place);
      observer.observe(nav);
      destroy.onDestroy(() => observer.disconnect());
    });
  }
}
