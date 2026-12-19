import { Component, DestroyRef, ElementRef, afterNextRender, inject, input, signal } from '@angular/core';

const clamp = (n: number) => Math.min(1, Math.max(0, n));

/** How far (0..1) the i-th number has appeared when the pinned scroll is at p. All are in by 0.84. */
export const statProgress = (p: number, i: number) => clamp((p - (0.06 + i * 0.2)) / 0.18);

/** The screen stays pinned while the numbers arrive one after another; the gold ring turns on its own. */
@Component({
  selector: 'app-orbit',
  templateUrl: './orbit.html',
})
export class Orbit {
  readonly en = input(false);
  // 1 = finished state: what visitors without the pinned scroll see.
  protected readonly progress = signal(1);
  protected readonly pinned = signal(false);

  protected readonly stats = [
    { to: 10, digits: 0, suffix: '+', label: 'Năm kinh nghiệm trong ngành công nghệ & hạ tầng', en: 'Years in technology & infrastructure' },
    { to: 200, digits: 0, suffix: '+', label: 'Dự án và đối tác doanh nghiệp tin tưởng', en: 'Projects and partners who trust us' },
    { to: 99.9, digits: 1, suffix: '%', label: 'Cam kết uptime hệ thống hạ tầng số', en: 'Uptime commitment for digital infrastructure' },
    { to: 24, digits: 0, suffix: '/7', label: 'Đội ngũ kỹ sư hỗ trợ chuyên trách', en: 'Dedicated support engineers' },
  ];

  // Left, top, width, height on the 804px canvas of the original picture; photo-0 is the centre.
  protected readonly photos = [
    [378, 47, 104, 101], [568, 104, 133, 131], [662, 337, 111, 110], [551, 569, 110, 111],
    [372, 658, 120, 119], [156, 560, 133, 132], [35, 350, 106, 105], [142, 109, 124, 122],
  ].map(([x, y, w, h], i) => ({
    src: `img/orbit/photo-${i + 1}.jpg`,
    left: x / 8.04, top: y / 8.04, width: w / 8.04, height: h / 8.04,
  }));

  protected readonly digits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

  /** The shown value split into characters; each digit becomes a reel that rolls to it. */
  protected chars(i: number) {
    return [...this.value(i)].map((c) => ({ c, d: /\d/.test(c) ? +c : null }));
  }

  protected shown(i: number) {
    return statProgress(this.progress(), i);
  }

  protected value(i: number) {
    const s = this.stats[i];
    return this.format((s.to * this.shown(i)).toFixed(s.digits)) + s.suffix;
  }

  // Vietnamese writes decimals with a comma.
  protected format(n: string | number) {
    return this.en() ? String(n) : String(n).replace('.', ',');
  }


  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroy = inject(DestroyRef);

    afterNextRender(() => {
      if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || !window.matchMedia) return;
      this.pinned.set(true);

      let frame = 0;
      const measure = () => {
        frame = 0;
        const stage = host.querySelector<HTMLElement>('.stage')!;
        const travel = host.offsetHeight - stage.offsetHeight;
        if (travel <= 0) return;
        const stickAt = parseFloat(getComputedStyle(stage).top) || 0;
        this.progress.set(clamp((stickAt - host.getBoundingClientRect().top) / travel));
      };
      const queue = () => (frame ||= requestAnimationFrame(measure));
      window.addEventListener('scroll', queue, { passive: true });
      window.addEventListener('resize', queue);
      queue();

      // The 3D ring (orbit-scene.ts) exists only while the section is near the screen; the flat ring is the fallback.
      const ring = host.querySelector<HTMLElement>('.ring')!;
      let stopScene: (() => void) | null = null, starting = false, wanted = false, gone = false;
      const near = new IntersectionObserver(async ([e]) => {
        wanted = e.isIntersecting;
        if (!wanted) {
          stopScene?.();
          stopScene = null;
          return;
        }
        if (stopScene || starting) return;
        starting = true;
        try {
          const stop = await (await import('./orbit-scene')).orbitScene(host, ring, () => gone || !wanted);
          if (gone || !wanted) stop();
          else stopScene = stop;
        } catch {
          // Any failure leaves the flat ring in place.
        }
        starting = false;
      }, { rootMargin: '100% 0px' });
      near.observe(host);

      destroy.onDestroy(() => {
        gone = true;
        near.disconnect();
        stopScene?.();
        window.removeEventListener('scroll', queue);
        window.removeEventListener('resize', queue);
        cancelAnimationFrame(frame);
      });
    });
  }
}
