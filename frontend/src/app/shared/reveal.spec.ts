import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Reveal } from './reveal';

@Component({
  imports: [Reveal],
  template: `<main appReveal><div class="wrap"><h2 id="top">A</h2><div class="pg-grid"><p id="low">B</p></div></div></main>`,
})
class Host {}

describe('Reveal', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('hides only blocks below the first screen and shows them once scrolled to', async () => {
    let notify!: (entries: object[]) => void;
    vi.stubGlobal('IntersectionObserver', class {
      constructor(callback: (entries: object[]) => void) { notify = callback; }
      observe() {}
      unobserve() {}
      disconnect() {}
    });
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      return { top: this.id === 'low' ? window.innerHeight + 100 : 0 } as DOMRect;
    });

    const fixture = TestBed.createComponent(Host);
    document.body.append(fixture.nativeElement);
    await fixture.whenStable();
    const el = (id: string) => fixture.nativeElement.querySelector(`#${id}`) as HTMLElement;

    expect(el('top').className).toBe('');
    expect(el('low').className).toBe('reveal');
    notify([{ target: el('low'), isIntersecting: true }]);
    expect(el('low').classList).toContain('reveal-in');
    el('low').dispatchEvent(new Event('animationend'));
    expect(el('low').className).toBe('');
    fixture.nativeElement.remove();
  });
});
