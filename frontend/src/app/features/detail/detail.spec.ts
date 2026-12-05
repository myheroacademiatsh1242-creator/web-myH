import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';

describe('detail pages', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter(routes)] }));
  const text = (h: RouterTestingHarness, sel: string) => [...h.routeNativeElement!.querySelectorAll(sel)].map((e) => e.textContent!.trim());

  it('shows a story with the other stories beside and below it, and follows a related link', async () => {
    const h = await RouterTestingHarness.create('/su-kien/cmc-telecom');
    expect(text(h, 'h1')).toEqual(['Thảo luận hợp tác với CMC Telecom']);
    expect(text(h, '.dt-side li').length).toBe(5);
    expect(text(h, '.dt-related h3')).not.toContain('Thảo luận hợp tác với CMC Telecom');
    await h.navigateByUrl('/su-kien/hoi-thao');
    expect(text(h, 'h1')).toEqual(['Tinh thần đoàn kết tại Hội thao']);
  });

  it('shows an English project with the two others', async () => {
    const h = await RouterTestingHarness.create('/en/linh-vuc/smart-campus');
    expect(text(h, 'h1')).toEqual(['Smart Campus 4.0']);
    expect(text(h, '.dt-related h3')).toEqual(['AI-Vision', 'Dual degree programme']);
  });

  it('shows a home-page project with its three sections, and keeps the AI Lab page on its own route', async () => {
    const h = await RouterTestingHarness.create('/du-an/ket-noi-hop-tac');
    expect(text(h, 'h1')).toEqual(['Kết nối và hợp tác']);
    expect(text(h, '.pd-body h2')).toEqual(['Tổng quan', 'Nội dung có thể trao đổi', 'Các bước đề xuất']);
    expect(text(h, '.dt-related h3').length).toBe(6);
    await h.navigateByUrl('/du-an/phong-lab-ai');
    expect(h.routeNativeElement!.querySelector('.pd-hero')).toBeNull();
  });

  it('sends an unknown name back to the list', async () => {
    const h = await RouterTestingHarness.create();
    await h.navigateByUrl('/su-kien/khong-co');
    await h.fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe('/su-kien');
  });
});
