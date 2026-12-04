import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, RouterOutlet, provideRouter } from '@angular/router';
import { AudiencePage } from './audience';

@Component({ imports: [RouterOutlet], template: '<router-outlet />' })
class Host {}

describe('AudiencePage', () => {
  function setup() {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'giai-phap/vien-truong', component: AudiencePage },
          { path: 'giai-phap/to-chuc', component: AudiencePage },
          { path: 'giai-phap/doanh-nghiep', component: AudiencePage },
          { path: 'en/giai-phap/vien-truong', component: AudiencePage },
          { path: 'en/giai-phap/to-chuc', component: AudiencePage },
          { path: 'en/giai-phap/doanh-nghiep', component: AudiencePage },
        ]),
      ],
    });
    const fixture = TestBed.createComponent(Host);
    const router = TestBed.inject(Router);
    return async (url: string) => {
      await router.navigateByUrl(url);
      await fixture.whenStable();
      return fixture.nativeElement as HTMLElement;
    };
  }

  it('renders the Vietnamese heading and three items', async () => {
    const open = setup();
    const el = await open('/giai-phap/vien-truong');
    expect(el.querySelector('h1')!.textContent).toBe('Giải pháp cho Viện và Trường');
    expect(el.querySelectorAll('li').length).toBe(3);
  });

  it('renders the English heading and three items', async () => {
    const open = setup();
    const el = await open('/en/giai-phap/doanh-nghiep');
    expect(el.querySelector('h1')!.textContent).toBe('Solutions for businesses');
    expect(el.querySelectorAll('li').length).toBe(3);
  });
});
