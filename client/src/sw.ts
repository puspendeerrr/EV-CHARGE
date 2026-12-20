/// <reference lib="webworker" />
import { clientsClaim } from 'workbox-core';
import { ExpirationPlugin } from 'workbox-expiration';
import {
  cleanupOutdatedCaches,
  createHandlerBoundToURL,
  precacheAndRoute,
} from 'workbox-precaching';
import { NavigationRoute, registerRoute, setCatchHandler } from 'workbox-routing';
import { CacheFirst, NetworkOnly } from 'workbox-strategies';

declare let self: ServiceWorkerGlobalScope;

// Prompt-controlled update: activate only when user clicks "Update"
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    void self.skipWaiting();
  }
});

clientsClaim();
cleanupOutdatedCaches();

// Precache static build assets (JS, CSS, HTML shell, icons, offline.html)
precacheAndRoute(self.__WB_MANIFEST);

// SECURITY RULE: Never cache authenticated, auth, booking, charger, review, notification, or admin APIs
registerRoute(
  ({ url }) => url.pathname.startsWith('/api/') || url.pathname === '/api',
  new NetworkOnly()
);

// Never cache dynamic Google Maps API scripts or map tiles
registerRoute(
  ({ url }) =>
    url.hostname.endsWith('googleapis.com') ||
    url.hostname.endsWith('gstatic.com'),
  new NetworkOnly()
);

// Safely cache same-origin static images and fonts
registerRoute(
  ({ request, sameOrigin }) =>
    sameOrigin &&
    (request.destination === 'image' || request.destination === 'font'),
  new CacheFirst({
    cacheName: 'voltshare-static-media',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 60,
        maxAgeSeconds: 30 * 24 * 60 * 60,
      }),
    ],
  })
);

// SPA navigation fallback (excludes /api/*, /offline.html, /robots.txt, and /sitemap.xml)
const spaHandler = createHandlerBoundToURL('/index.html');
registerRoute(
  new NavigationRoute(spaHandler, {
    denylist: [
      /^\/api\//,
      /^\/offline\.html$/,
      /^\/robots\.txt$/,
      /^\/sitemap\.xml$/,
    ],
  })
);

// Fallback to static offline.html if a navigation request cannot be fulfilled
setCatchHandler(async ({ request }) => {
  if (request.destination === 'document') {
    const cachedOffline = await caches.match('/offline.html');
    if (cachedOffline) {
      return cachedOffline;
    }
  }
  return Response.error();
});
