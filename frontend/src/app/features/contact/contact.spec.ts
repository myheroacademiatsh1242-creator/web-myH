import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Contact } from './contact';

describe('Contact', () => {
  async function submit(httpStatus: number) {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    const fixture = TestBed.createComponent(Contact);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const name = el.querySelector<HTMLInputElement>('#name')!;
    name.value = 'An';
    el.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    const req = TestBed.inject(HttpTestingController).expectOne('/api/contact');
    expect(req.request.body).toEqual({ name: 'An', phone: '', email: '', message: '' });
    req.flush({}, { status: httpStatus, statusText: 'x' });
    await fixture.whenStable();
    return { name, text: el.querySelector('[role=status]')!.textContent };
  }

  it('confirms and clears the form on success', async () => {
    const { name, text } = await submit(201);
    expect(text).toContain('Đã gửi');
    expect(name.value).toBe('');
  });

  it('keeps the input and says it failed on error', async () => {
    const { name, text } = await submit(500);
    expect(text).toContain('không thành công');
    expect(name.value).toBe('An');
  });
});
