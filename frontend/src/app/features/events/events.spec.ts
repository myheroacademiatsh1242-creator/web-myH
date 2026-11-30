import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Events } from './events';

describe('Events', () => {
  it('opens on the events and filters by tab', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Events);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const show = async (tab: string) => {
      [...el.querySelectorAll('button')].find((b) => b.textContent!.trim() === tab)!.click();
      await fixture.whenStable();
      return el.querySelectorAll('article').length;
    };
    expect(el.querySelectorAll('article').length).toBe(5);
    expect(await show('Tất cả')).toBe(8);
    expect(await show('Tuyển sinh')).toBe(0);
    expect(el.textContent).toContain('Chưa có bài viết');
  });
});
