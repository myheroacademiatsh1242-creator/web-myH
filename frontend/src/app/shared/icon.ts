import { Component, input } from '@angular/core';

// Redrawn to match the Figma icons; replace with exported SVGs when available.
const PATHS = {
  cap: 'M2 9l10-5 10 5-10 5zM6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5M22 9v6',
  idea: 'M9.5 18h5M10.5 21h3M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z',
  code: 'M17 10V3H7v18h6M16 14l-2.5 3 2.5 3M19 14l2.5 3-2.5 3',
  globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3.5 3 3.5 15 0 18M12 3c-3.5 3-3.5 15 0 18',
  book: 'M12 6.5C10 5 7 4.5 4 5.5v13c3-1 6-.5 8 1 2-1.5 5-2 8-1v-13c-3-1-6-.5-8 1zM12 6.5v13',
  handshake: 'M3 8l4-3 5 2 5-2 4 3-3 7-4.500 4-2.500-1.500-2 .5-3-3zM12 7l-3.500 4c1 1.500 3 1.500 4.500-.5l5 4.500',
  rocket: 'M13 5c3-2 5.500-2 7-1.500.5 1.500.5 4-1.500 7L13 16l-5-5zM8.500 10H5l-2 4 4.500.5M14 15.500V19l-4 2-.5-4.500M15 9h.01M4 20l2.500-2.500',
  cube: 'M3.500 8V3.500H8M16 3.500h4.500V8M20.500 16v4.500H16M8 20.500H3.500V16M12 7l5 2.500v5L12 17l-5-2.500v-5zM7 9.500l5 2.500 5-2.500M12 12v5',
  building: 'M4 21V4h9v17M13 9h7v12M2.500 21h19M7 8h3M7 12h3M7 16h3M16 13h1M16 17h1',
  shield: 'M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6zM8.500 12l2.500 2.500 4.500-5',
  badge: 'M12 2.500 14.500 5H19v4.500l2.500 2.500-2.500 2.500V19h-4.500L12 21.500 9.500 19H5v-4.500L2.500 12 5 9.500V5h4.500zM8.500 12l2.500 2.500 4.500-5',
  hub: 'M12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM12 3v6.500M12 14.500V21M4.200 7.500l5.600 3.200M14.200 13.300l5.600 3.200M4.200 16.500l5.600-3.200M14.200 10.700l5.600-3.200',
};

@Component({
  selector: 'app-icon',
  template: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path [attr.d]="paths[name()]" /></svg>`,
})
export class Icon {
  readonly name = input.required<keyof typeof PATHS>();
  protected readonly paths = PATHS;
}
