import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import {
  PreloadAllModules,
  provideRouter,
  withInMemoryScrolling,
  withPreloading,
  withRouterConfig,
  withViewTransitions,
} from '@angular/router';
import { provideHttpClient } from '@angular/common/http';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      // Pages are separate files, fetched in the background after the first one is shown.
      withPreloading(PreloadAllModules),
      withInMemoryScrolling({ anchorScrolling: 'enabled', scrollPositionRestoration: 'enabled' }),
      withRouterConfig({ onSameUrlNavigation: 'reload' }),
      // Cross-fade between pages; browsers without View Transitions just switch instantly.
      withViewTransitions({
        skipInitialTransition: true,
        onViewTransitionCreated: ({ transition, from, to }) => {
          // Jumping to an anchor on the same page should only scroll.
          if (from.firstChild?.routeConfig === to.firstChild?.routeConfig) transition.skipTransition();
          // The pixel wipe (shared/effects.ts) runs over the new page once the swap is ready.
          else transition.ready.then(() => dispatchEvent(new Event('pixel-wipe'))).catch(() => {});
        },
      }),
    ),
    provideHttpClient()
  ]
};
