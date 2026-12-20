import { TestBed } from '@angular/core/testing';
import { AFTERGLOW, CHARGE, COOLDOWN, HOLD, IDLE, NOTICE, REVEAL, ThemeToggle } from './theme-toggle';
import { SPIN, WATCH_IN } from './theme-watch';

const html = document.documentElement;
const layers = () => document.querySelectorAll('.theme-veil, .theme-ring, .theme-glass, .theme-bloom').length;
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
  return { fixture, button, pass, press };
}

/** A toggle whose pocket watch is already up; its dial sits at (200, 150). */
function createWithWatch() {
  const made = create();
  const watch = {
    show: vi.fn(() => ({ x: 200, y: 150 })),
    sync: vi.fn(),
    leave: vi.fn(() => Promise.resolve()),
    hide: vi.fn(),
    dispose: vi.fn(),
  };
  made.fixture.componentInstance['clock'] = { watch, ms: WATCH_IN, spin: SPIN };
  return { ...made, watch };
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
    expect(button.getAttribute('aria-disabled')).toBe('true'); // resting
    await pass(COOLDOWN - LONG);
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
    expect(layers()).toBe(0);
    await pass(COOLDOWN);
    expect(button.getAttribute('aria-disabled')).toBe('false');
  });

  it('rests ten seconds after a switch: presses then only bring up a note, and nothing switches', async () => {
    const { button, pass, press } = create();
    const note = () => document.querySelector('.theme-wait') as HTMLElement;
    press();
    await pass(LONG);
    expect(html.classList).toContain('dark');
    expect(button.classList).toContain('cooling');
    expect(note().classList).not.toContain('show');

    press();
    await pass(0);
    expect(note().classList).toContain('show');
    expect(note().getAttribute('role')).toBe('status');
    expect(note().textContent).toContain(`${Math.ceil((COOLDOWN - LONG) / 1000)} giây`);
    await pass(LONG);
    expect(html.classList).toContain('dark'); // not switched back
    expect(write).toHaveBeenCalledTimes(1);
    expect(layers()).toBe(0);
    await pass(NOTICE);
    expect(note().classList).not.toContain('show');

    await pass(COOLDOWN);
    expect(button.classList).not.toContain('cooling');
    expect(button.getAttribute('aria-disabled')).toBe('false');
    press();
    await pass(LONG);
    expect(html.classList).not.toContain('dark');
  });

  it('keeps a note asked for mid-switch until the switch is over', async () => {
    const { pass, press } = create();
    const note = () => document.querySelector('.theme-wait') as HTMLElement;
    press();
    await pass(CHARGE / 2);
    press();
    await pass(0);
    expect(note().classList).not.toContain('show'); // the reveal would draw over it
    await pass(CHARGE + REVEAL + 100);
    expect(note().classList).toContain('show');
    expect(html.classList).toContain('dark');
    expect(write).toHaveBeenCalledTimes(1);
  });

  it('ends at once, with the theme applied and nothing left behind, when the tab is hidden', async () => {
    const { button, pass, press } = create();
    press();
    await pass(CHARGE + 100);
    vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    document.dispatchEvent(new Event('visibilitychange'));
    await pass(0);
    expect(html.classList).toContain('dark');
    expect(localStorage.getItem('theme')).toBe('dark');
    expect(layers()).toBe(0);
    await pass(COOLDOWN);
    expect(button.getAttribute('aria-disabled')).toBe('false');
  });

  it('brings the watch out first, turns the page round its dial, then sends it back', async () => {
    let spinning = false;
    stubTransition((update) => {
      spinning = html.classList.contains('spinning') && html.style.getPropertyValue('--x') === '200px';
      update();
      return { finished: new Promise<void>((done) => setTimeout(done, SPIN)) };
    });
    const { pass, press, watch } = createWithWatch();
    press();
    expect(watch.show).toHaveBeenCalledWith(true, expect.any(Number), expect.any(Number));
    await pass(WATCH_IN - 1);
    expect(html.classList).not.toContain('dark');
    expect(watch.leave).not.toHaveBeenCalled();
    await pass(1);
    expect(html.classList).toContain('dark');
    expect(spinning).toBe(true);
    expect(document.querySelector('.theme-bloom')).toBeNull(); // no afterglow until the page hits its mark
    expect(watch.sync).toHaveBeenCalledTimes(1);
    await pass(SPIN * 0.74);
    expect((document.querySelector('.theme-bloom.to-dark') as HTMLElement).style.getPropertyValue('--x')).toBe('200px');
    expect(document.querySelector('.theme-ring')).toBeNull(); // the circle is for switches without the watch
    expect(watch.leave).not.toHaveBeenCalled();
    await pass(SPIN * 0.26 + HOLD);
    expect(html.classList).not.toContain('spinning');
    expect(watch.leave).toHaveBeenCalledTimes(1);
    await pass(LONG);
    expect(layers()).toBe(0);
    TestBed.resetTestingModule();
    expect(watch.dispose).toHaveBeenCalledTimes(1);
  });

  it('hides the watch at once, with the theme applied, when the tab is hidden', async () => {
    const { pass, press, watch } = createWithWatch();
    press();
    await pass(WATCH_IN / 2);
    vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    document.dispatchEvent(new Event('visibilitychange'));
    expect(watch.hide).toHaveBeenCalled();
    await pass(0);
    expect(html.classList).toContain('dark');
    expect(watch.leave).not.toHaveBeenCalled();
    expect(layers()).toBe(0);
  });

  it('keeps the plain timing when the watch cannot be shown', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { pass, press, watch } = createWithWatch();
    watch.show.mockImplementation(() => {
      throw new Error('lost context');
    });
    press();
    await pass(CHARGE + REVEAL / 2);
    expect(html.classList).toContain('dark');
    expect(watch.hide).toHaveBeenCalled();
    expect(watch.leave).not.toHaveBeenCalled();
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
