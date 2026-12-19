import { TestBed } from '@angular/core/testing';
import { Orbit, statProgress } from './orbit';

describe('Orbit', () => {
  it('brings the numbers in one after another and has them all before the end', () => {
    const visible = (p: number) => [0, 1, 2, 3].filter((i) => statProgress(p, i) === 1).length;
    expect([0, 0.25, 0.45, 0.65, 0.85, 1].map(visible)).toEqual([0, 1, 2, 3, 4, 4]);
  });

  it('counts up with the scroll', async () => {
    const fixture = TestBed.createComponent(Orbit);
    const el: HTMLElement = fixture.nativeElement;
    const at = async (p: number) => {
      (fixture.componentInstance as unknown as { progress: { set(v: number): void } }).progress.set(p);
      await fixture.whenStable();
      // Each digit is a reel scrolled to its number (--d); the other characters are plain text.
      return [...el.querySelectorAll('dt .odo')].map((odo) =>
        [...odo.childNodes]
          .filter((n) => n.nodeType !== Node.COMMENT_NODE) // Angular's block markers
          .map((n) => (n instanceof Element ? (n.firstElementChild as HTMLElement).style.getPropertyValue('--d') : n.textContent?.trim()))
          .join(''),
      );
    };

    expect(await at(0)).toEqual(['0+', '0+', '0,0%', '0/7']);
    expect(await at(1)).toEqual(['10+', '200+', '99,9%', '24/7']);

    fixture.componentRef.setInput('en', true);
    expect((await at(1))[2]).toBe('99.9%');
  });
});
