/* Service worker WorshipHub.
   - Aset statis (chunk, font, ikon, gambar hasil optimasi): cache-first, sekali unduh.
   - Cover album dari Supabase Storage: cache-first.
   - Navigasi halaman: network-first, jatuh ke halaman offline bila koneksi putus.
   Permintaan non-GET (login, aksi simpan) tidak pernah lewat cache. */

const VERSION = "v1";
const STATIC_CACHE = `worshiphub-static-${VERSION}`;
const IMAGE_CACHE = `worshiphub-image-${VERSION}`;
const PAGES_CACHE = `worshiphub-pages-${VERSION}`;
const OFFLINE_URL = "/offline.html";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.add(OFFLINE_URL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith("worshiphub-") && !key.endsWith(VERSION))
          .map((key) => caches.delete(key))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) {
    const isStorageImage =
      url.hostname.endsWith(".supabase.co") && url.pathname.startsWith("/storage/");
    if (isStorageImage) event.respondWith(cacheFirst(request, IMAGE_CACHE, 80));
    return;
  }

  const isStaticAsset =
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/_next/image") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname === "/offline.html";
  if (isStaticAsset) {
    event.respondWith(cacheFirst(request, STATIC_CACHE));
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(networkFirstPage(request));
  }
});

async function cacheFirst(request, cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;
  try {
    const response = await fetch(request);
    if (response.ok) {
      cache.put(request, response.clone());
      if (maxEntries) await trimCache(cacheName, maxEntries);
    }
    return response;
  } catch (error) {
    const fallback = await caches.open(cacheName).then((c) => c.match(request));
    if (fallback) return fallback;
    throw error;
  }
}

async function networkFirstPage(request) {
  try {
    const response = await fetch(request);
    if (response.ok && request.destination === "document") {
      const cache = await caches.open(PAGES_CACHE);
      cache.put(request, response.clone());
      await trimCache(PAGES_CACHE, 30);
    }
    return response;
  } catch {
    const cache = await caches.open(PAGES_CACHE);
    const cached = await cache.match(request);
    if (cached) return cached;
    const staticCache = await caches.open(STATIC_CACHE);
    const offline = await staticCache.match(OFFLINE_URL);
    return offline ?? new Response("Kamu sedang offline.", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }
}

/** Buang entri tertua supaya cache tidak tumbuh tanpa batas. */
async function trimCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length <= maxEntries) return;
  await Promise.all(keys.slice(0, keys.length - maxEntries).map((key) => cache.delete(key)));
}
