import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';
import { topics } from './features/topic/topics';
import { topicsEn } from './features/topic/topics-en';

@Component({ template: '' })
class Blank {}

describe('App', () => {
  it('switches every page to its twin in the other language, and the menu with it', async () => {
    const pages = ['', 'en', 'linh-vuc', 'en/linh-vuc'].map((path) => ({ path, component: Blank }));
    TestBed.configureTestingModule({ providers: [provideRouter(pages)] });
    const fixture = TestBed.createComponent(App);
    const el: HTMLElement = fixture.nativeElement;
    const open = async (url: string) => {
      await TestBed.inject(Router).navigateByUrl(url);
      await fixture.whenStable();
      return [el.querySelector('header nav a')!.textContent!.trim(), el.querySelector('a.lang')?.getAttribute('href'), document.documentElement.lang];
    };
    expect(await open('/linh-vuc')).toEqual(['Trang chủ', '/en/linh-vuc', 'vi']);
    expect(await open('/en/linh-vuc')).toEqual(['Home', '/linh-vuc', 'en']);
    expect(await open('/')).toEqual(['Trang chủ', '/en', 'vi']);
    expect(await open('/en')).toEqual(['Home', '/', 'en']);
    expect(el.querySelector('header nav a')!.getAttribute('href')).toBe('/en');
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
    for (const topic of topicsEn) {
      expect(paths).toContain('en/' + topic.path);
      expect(paths).toContain(topic.ask.link.slice(1));
    }
  });

  it('has an English twin for every Vietnamese page', () => {
    const paths = routes.map((r) => r.path!).filter((p) => p !== '**');
    const twins = paths.filter((p) => !p.startsWith('en')).map((p) => (p ? 'en/' + p : 'en'));
    expect(paths.filter((p) => p.startsWith('en')).sort()).toEqual(twins.sort());
  });
});
