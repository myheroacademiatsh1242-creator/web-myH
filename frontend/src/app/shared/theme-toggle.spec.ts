import { TestBed } from '@angular/core/testing';
import { AFTERGLOW, CHARGE, IDLE, REVEAL, ThemeToggle } from './theme-toggle';

const html = document.documentElement;
const layers = () => document.querySelectorAll('.theme-veil, .theme-ring, .theme-bloom').length;
/** The whole switch, with room for the stuck-transition deadline. */
const LONG = CHARGE + REVEAL * 2 + AFTERGLOW;

function create() {
  const fixture = TestBed.createComponent(ThemeToggle);
  fixture.detectChanges();
  const button = (fixture.nativeElement as HTMLElement).querySelector('button')!;
  const pass = async (ms: number) => {
    await vi.advanceTimersByTimeAsync(ms);
    fixture.detectChanges();
  };
  const press = () => {
    button.click();
    fixture.detectChanges();
  };
  return { button, pass, press };
}

describe('ThemeToggle', () => {
  let write: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
    html.classList.remove('dark', 'theming');
    write = vi.spyOn(Storage.prototype, 'setItem');
  });
  afterEach(() => {
    TestBed.resetTestingModule();
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    delete (document as Partial<Document> & Record<string, unknown>)['startViewTransition'];
  });

  const stubTransition = (start: (update: () => void) => unknown) =>
    Object.defineProperty(document, 'startViewTransition', { value: start, configurable: true });

  it('starts from the remembered theme without writing it back', () => {
    localStorage.setItem('theme', 'dark');
    write.mockClear();
    const { button } = create();
    expect(html.classList).toContain('dark');
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(write).not.toHaveBeenCalled();
  });

  it('charges first, then switches once however often it is pressed, and cleans up', async () => {
    const { button, pass, press } = create();
    press();
    press();
    await pass(CHARGE - 1);
    expect(html.classList).not.toContain('dark');
    expect(button.getAttribute('aria-disabled')).toBe('true');
    press();
    await pass(1 + REVEAL / 2);
    expect(html.classList).toContain('dark');
    expect(localStorage.getItem('theme')).toBe('dark');
    expect(document.querySelector('.theme-bloom.to-dark')).not.toBeNull(); // glows from the moment it switches
    press();
    await pass(LONG);
    expect(write).toHaveBeenCalledTimes(1);
    expect(layers()).toBe(0);
    expect(button.getAttribute('aria-disabled')).toBe('false');

    press();
    await pass(LONG);
    expect(html.classList).not.toContain('dark');
    expect(localStorage.getItem('theme')).toBe('light');
    expect(write).toHaveBeenCalledTimes(2);
  });

  it('is remembered by the next page load', async () => {
    const first = create();
    first.press();
    await first.pass(LONG);
    TestBed.resetTestingModule();
    html.classList.remove('dark');
    expect(create().button.getAttribute('aria-pressed')).toBe('true');
    expect(html.classList).toContain('dark');
  });

  it('switches inside a view transition where there is one', async () => {
    const start = vi.fn((update: () => void) => {
      update();
      return { finished: Promise.resolve() };
    });
    stubTransition(start);
    const { pass, press } = create();
    press();
    await pass(CHARGE);
    expect(html.classList).toContain('dark');
    expect(document.querySelector('.theme-bloom.to-dark')).not.toBeNull(); // made with the new theme, so it spreads with it
    expect(document.querySelector('.theme-ring.to-dark')).not.toBeNull();
    await pass(LONG);
    expect(start).toHaveBeenCalledTimes(1);
    expect(write).toHaveBeenCalledTimes(1);
    expect(html.classList).toContain('dark');
    expect(html.classList).not.toContain('theming');
    expect(html.style.getPropertyValue('--d')).toBe('');
    expect(layers()).toBe(0);
  });

  it.each([
    ['throws', () => { throw new Error('no'); }],
    ['hangs without ever switching', () => ({ ready: new Promise(() => {}), finished: new Promise(() => {}) })],
  ])('still switches and unlocks when the view transition %s', async (_, start) => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    stubTransition(start);
    const { button, pass, press } = create();
    press();
    await pass(LONG);
    expect(html.classList).toContain('dark');
    expect(localStorage.getItem('theme')).toBe('dark');
    expect(html.classList).not.toContain('theming');
    expect(button.getAttribute('aria-disabled')).toBe('false');
    expect(layers()).toBe(0);
  });

  it('switches at once, with no effects, for visitors who ask for less motion', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    const { button, press } = create();
    press();
    expect(html.classList).toContain('dark');
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(layers()).toBe(0);
  });

  it('still switches when storage is blocked', async () => {
    write.mockImplementation(() => { throw new Error('blocked'); });
    const { pass, press } = create();
    press();
    await pass(LONG);
    expect(html.classList).toContain('dark');
  });

  it('stops its own movement after five seconds and runs again on hover or focus', async () => {
    const { button, pass } = create();
    expect(button.classList).toContain('live');
    await pass(IDLE);
    expect(button.classList).not.toContain('live');
    button.dispatchEvent(new Event('pointerenter'));
    await pass(0);
    expect(button.classList).toContain('live');
    await pass(IDLE);
    button.dispatchEvent(new Event('focus'));
    await pass(0);
    expect(button.classList).toContain('live');
  });
});
