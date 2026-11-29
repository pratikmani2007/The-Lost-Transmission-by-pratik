import type {RouteMode} from '../types';

/**
 * Determines whether the React application is running at the valid homepage `/`
 * (HTTP 200) or inside the custom 404 experience (HTTP 404 via dist/404.html
 * or Vite dev/preview 404 middleware).
 */
export function detectRouteMode(): RouteMode {
  if (typeof document !== 'undefined' && document.documentElement.dataset.routeMode === '404') {
    return 'not-found';
  }

  if (typeof window === 'undefined') {
    return 'home';
  }

  const normalized = window.location.pathname.replace(/\/+$/, '') || '/';
  if (normalized === '/' || normalized === '/index.html') {
    return 'home';
  }

  return 'not-found';
}
