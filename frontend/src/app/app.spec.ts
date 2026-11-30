import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';
import { topics } from './features/topic/topics';

@Component({ template: '' })
class Blank {}

describe('App', () => {
  it('offers the English page only where it exists, and switches the menu there', async () => {
    const pages = ['linh-vuc', 'en/linh-vuc', 'tin-tuc'].map((path) => ({ path, component: Blank }));
    TestBed.configureTestingModule({ providers: [provideRouter(pages)] });
    const fixture = TestBed.createComponent(App);
    const el: HTMLElement = fixture.nativeElement;
    const open = async (url: string) => {
      await TestBed.inject(Router).navigateByUrl(url);
      await fixture.whenStable();
      return [el.querySelector('header nav a')!.textContent!.trim(), el.querySelector('a.lang')?.getAttribute('href') ?? null];
    };
    expect(await open('/linh-vuc')).toEqual(['Trang chủ', '/en/linh-vuc']);
    expect(await open('/en/linh-vuc')).toEqual(['Home', '/linh-vuc']);
    expect(await open('/tin-tuc')).toEqual(['Trang chủ', null]);
  });

  it('opens the phone menu with the button and closes it when a link is chosen', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([{ path: 'tin-tuc', component: Blank }])] });
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const burger = el.querySelector<HTMLButtonElement>('.burger')!;
    burger.click();
    await fixture.whenStable();
    expect(burger.getAttribute('aria-expanded')).toBe('true');
    el.querySelector<HTMLAnchorElement>('nav a[href="/tin-tuc"]')!.click();
    await fixture.whenStable();
    expect(burger.getAttribute('aria-expanded')).toBe('false');
  });

  it('has a route for every sub-page, and every sub-page button leads to a route', () => {
    const paths = routes.map((r) => r.path);
    for (const topic of topics) {
      expect(paths).toContain(topic.path);
      expect(paths).toContain(topic.ask.link.slice(1));
    }
  });
});
