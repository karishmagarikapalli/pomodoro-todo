// Service worker for the Pomodoro Todo app.
// All URLs are derived from the registration scope so the app works under any base path
// (e.g. https://karishmagarikapalli.github.io/pomodoro-todo/).
const CACHE_PREFIX = 'pomodoro-todo-';
const CACHE_NAME = `${CACHE_PREFIX}v2`;
const SCOPE_URL = self.registration.scope;
const INDEX_URL = new URL('index.html', SCOPE_URL).href;
const PRECACHE_URLS = [SCOPE_URL, INDEX_URL];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          // Only remove this app's old caches; other apps may share the github.io origin.
          keys
            .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !url.href.startsWith(SCOPE_URL)) return;

  event.respondWith(networkFirst(event));
});

async function networkFirst(event) {
  const { request } = event;
  const cache = await caches.open(CACHE_NAME);

  try {
    const response = await fetch(request);
    if (response.status === 200 && response.type === 'basic') {
      event.waitUntil(cache.put(request, response.clone()));
    }
    return response;
  } catch (error) {
    const isNavigation = request.mode === 'navigate';
    const cached = await cache.match(request, { ignoreSearch: isNavigation });
    if (cached) return cached;

    if (isNavigation) {
      const fallback = (await cache.match(INDEX_URL)) || (await cache.match(SCOPE_URL));
      if (fallback) return fallback;
    }
    throw error;
  }
}
