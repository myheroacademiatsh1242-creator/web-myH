import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

/** Once the logo has finished appearing, flies it into its place in the header and removes the loading screen. */
async function hideSplash() {
  const splash = document.getElementById('splash');
  if (!splash) return;
  const logo = [...splash.querySelectorAll('img')].flatMap((img) => img.getAnimations());
  await Promise.allSettled(logo.map((a) => a.finished));
  // Hold the complete logo for a moment.
  await new Promise((done) => setTimeout(done, 350));

  const box = splash.querySelector('div')!;
  const target = document.querySelector<HTMLImageElement>('app-root > header img');
  await target?.decode().catch(() => {});
  const from = box.getBoundingClientRect();
  const to = target?.getBoundingClientRect();
  splash.style.pointerEvents = 'none';

  // Nowhere to fly to (header scrolled away, app failed) or reduced motion: just fade.
  if (!target || !to?.width || to.bottom <= 0 || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    await splash.animate({ opacity: [1, 0] }, { duration: 450, fill: 'forwards' }).finished;
  } else {
    const timing = { duration: 950, easing: 'cubic-bezier(.7, 0, .2, 1)', fill: 'forwards' as const };
    target.style.visibility = 'hidden';
    // From whatever the theme painted it; the dark theme's plate behind the logo goes with it.
    splash.animate({ backgroundColor: 'transparent' }, timing);
    box.animate({ backgroundColor: 'transparent' }, timing);
    const move = `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${to.width / from.width})`;
    await box.animate({ transform: ['none', move] }, timing).finished;
    target.style.visibility = '';
  }
  splash.remove();
  document.dispatchEvent(new Event('splash-gone'));
}

bootstrapApplication(App, appConfig)
  // Stable = the first page has been loaded and drawn.
  .then((app) => app.whenStable())
  .catch((err) => console.error(err))
  .finally(hideSplash);
