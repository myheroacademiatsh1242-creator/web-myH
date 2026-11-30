import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, RouterLink, RouterLinkActive, provideRouter } from '@angular/router';
import { NavLine } from './nav-line';

@Component({ template: '' })
class Blank {}

@Component({
  imports: [RouterLink, RouterLinkActive, NavLine],
  template: `<nav appNavLine>
    <a routerLink="/a" routerLinkActive ariaCurrentWhenActive="page">A</a>
    <a routerLink="/b" routerLinkActive ariaCurrentWhenActive="page">B</a>
  </nav>`,
})
class Host {}

describe('NavLine', () => {
  it('moves the underline to the link of the current page', async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: 'a', component: Blank }, { path: 'b', component: Blank }])],
    });
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const nav: HTMLElement = fixture.nativeElement.querySelector('nav');
    // jsdom has no layout, so give each link a position.
    nav.querySelectorAll('a').forEach((a, i) => {
      Object.defineProperty(a, 'offsetLeft', { value: i * 100 });
      Object.defineProperty(a, 'offsetWidth', { value: 40 + i });
    });
    const go = async (url: string) => {
      await TestBed.inject(Router).navigateByUrl(url);
      await fixture.whenStable();
      await new Promise((done) => requestAnimationFrame(done));
      return [nav.style.getPropertyValue('--line-x'), nav.style.getPropertyValue('--line-w')];
    };

    expect(await go('/a')).toEqual(['0px', '40px']);
    expect(await go('/b')).toEqual(['100px', '41px']);
  });
});
