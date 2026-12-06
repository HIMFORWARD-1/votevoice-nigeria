const CACHE = "votevoice-guides-v6";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      cache.addAll(["/favicon.svg", "/brand/himforward.png", "/manifest.webmanifest"]).catch(() => undefined),
    ),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))).then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  const guide = url.pathname.startsWith("/audio/") || url.pathname.startsWith("/poster/") || url.pathname.startsWith("/intro/") || url.pathname.startsWith("/art/") || url.pathname.startsWith("/brand/") || url.pathname === "/favicon.svg" || url.pathname === "/manifest.webmanifest";
  if (!guide) return;
  // Network first, so new voice clips and pictures appear at once; the cache is only an offline fallback.
  // Range requests (audio seeking) and partial responses are never cached.
  if (request.headers.has("range")) return;
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.status === 200) {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => undefined);
        }
        return response;
      })
      .catch(() => caches.open(CACHE).then((cache) => cache.match(request)).then((hit) => hit || Response.error())),
  );
});
