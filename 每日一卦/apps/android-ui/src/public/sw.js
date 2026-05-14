/**
 * 周易每日一卦 - Service Worker
 */
const CACHE_VERSION = 'v1.1.0';
const PRECACHE_CACHE_NAME = `iching-precache-${CACHE_VERSION}`;
const RUNTIME_CACHE_NAME = `iching-runtime-${CACHE_VERSION}`;
const PRECACHE_URLS = [
  './',
  './index.html',
  './manifest.json',
];

async function putCache(cacheName, request, response) {
  if (!response || response.status !== 200 || response.type === 'opaque') {
    return response;
  }

  const cache = await caches.open(cacheName);
  await cache.put(request, response.clone());
  return response;
}

async function handleNavigation(request) {
  try {
    const response = await fetch(request);
    return putCache(PRECACHE_CACHE_NAME, './index.html', response);
  } catch {
    return (await caches.match(request)) ||
      (await caches.match('./index.html')) ||
      (await caches.match('./')) ||
      new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain;charset=utf-8' } });
  }
}

async function handleRuntimeRequest(request) {
  const cached = await caches.match(request);
  if (cached) {
    return cached;
  }

  const response = await fetch(request);
  return putCache(RUNTIME_CACHE_NAME, request, response);
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(PRECACHE_CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => ![PRECACHE_CACHE_NAME, RUNTIME_CACHE_NAME].includes(key))
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') {return;}

  if (event.request.mode === 'navigate') {
    event.respondWith(handleNavigation(event.request));
    return;
  }

  event.respondWith(handleRuntimeRequest(event.request));
});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
