import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Home } from './home';

describe('Home', () => {
  async function render() {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])] });
    const fixture = TestBed.createComponent(Home);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const click = async (selector: string, text?: string) => {
      [...el.querySelectorAll<HTMLElement>(selector)].find((b) => !text || b.textContent!.trim() === text)!.click();
      await fixture.whenStable();
    };
    return { el, click };
  }

  it('wraps the slider in both directions', async () => {
    const { el, click } = await render();
    const active = () => [...el.querySelectorAll('.h-slider img')].findIndex((i) => i.classList.contains('on'));
    await click('.prev');
    expect(active()).toBe(3);
    await click('.next');
    expect(active()).toBe(0);
  });

  it('climbs the rating scale from 01 to 04 and starts over', () => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])] });
    const fixture = TestBed.createComponent(Home);
    const seen: string[] = [];
    for (let step = 0; step < 6; step++) {
      fixture.detectChanges();
      seen.push(fixture.nativeElement.querySelector('.h-scale li.on b').textContent);
      vi.advanceTimersByTime(900);
    }
    expect(seen).toEqual(['04', '01', '02', '03', '04', '01']);
    fixture.destroy();
    vi.useRealTimers();
  });

  it('turns the news carousel by arrow and dot, wrapping around', async () => {
    const { el, click } = await render();
    const title = () => el.querySelector('.h-feature h3')!.textContent;
    await click('.h-controls [aria-label="Bài trước"]');
    expect(title()).toContain('Samsung & Horion');
    await click('.h-controls [aria-label="Bài sau"]');
    expect(title()).toContain('Kết nối tri thức');
    await click('.h-controls .dot[aria-label^="Bài 4:"]');
    expect(title()).toContain('CMC Telecom');
  });

  it('sends the cooperation form to the contact API', async () => {
    const { el } = await render();
    const form = el.querySelector<HTMLFormElement>('.h-connect form')!;
    const values: Record<string, string> = { 'Công ty': 'ACME', name: 'An', email: 'an@acme.vn', phone: '0901234567' };
    for (const [key, value] of Object.entries(values)) form.querySelector<HTMLInputElement>(`[name="${key}"]`)!.value = value;
    form.dispatchEvent(new Event('submit', { cancelable: true }));
    const req = TestBed.inject(HttpTestingController).expectOne('/api/contact');
    expect(req.request.body).toEqual({
      name: 'An', phone: '0901234567', email: 'an@acme.vn',
      message: 'Nguồn: Trang chủ - Kết nối hợp tác\nCông ty: ACME',
    });
  });

  it('shows what each criterion of the diagram means', async () => {
    const { el, click } = await render();
    // An SVG element has no click(); send the event itself.
    el.querySelector('.h-pill[aria-label="An toàn"]')!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await TestBed.inject(ApplicationRef).whenStable();
    expect(el.querySelector('dialog h2')!.textContent).toBe('An toàn');
    expect(el.querySelector('dialog p')!.textContent).toContain('sao lưu');
    await click('dialog .x');
    expect(el.querySelector('dialog')).toBeNull();
  });

  it('filters projects by category', async () => {
    const { el, click } = await render();
    expect(el.querySelectorAll('.h-grid img').length).toBe(7);
    await click('.h-filters button', 'Chuyển đổi số');
    expect(el.querySelectorAll('.h-grid img').length).toBe(2);
    await click('.h-filters button', 'Tất cả');
    expect(el.querySelectorAll('.h-grid img').length).toBe(7);
  });

  it('opens each project card on its own detail page', async () => {
    const { el } = await render();
    const links = [...el.querySelectorAll('.h-grid a')].map((a) => a.getAttribute('href'));
    expect(links[0]).toBe('/du-an/chuyen-doi-so-ai');
    expect(links[6]).toBe('/du-an/ket-noi-hop-tac');
  });
});
