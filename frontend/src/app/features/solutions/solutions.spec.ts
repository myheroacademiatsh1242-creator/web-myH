import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Solutions } from './solutions';

describe('Solutions', () => {
  it('opens a module in a popup and closes it again', async () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])] });
    const fixture = TestBed.createComponent(Solutions);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    el.querySelectorAll<HTMLButtonElement>('button.link')[1].click();
    await fixture.whenStable();
    const dialog = el.querySelector('dialog')!;
    expect(dialog.querySelector('small')!.textContent).toBe('MODULE 02');
    expect(dialog.querySelector('h2')!.textContent).toContain('Phòng thực hành ảo');
    dialog.querySelector<HTMLButtonElement>('.close')!.click();
    await fixture.whenStable();
    expect(el.querySelector('dialog')).toBeNull();
  });
});
