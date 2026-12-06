const CACHE = "votevoice-guides-v7";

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
  // Audio and video always go straight to the network: phones stream media with Range (206) requests,
  // and a service worker answering them can stop the Listen buttons from playing.
  if (url.pathname.startsWith("/audio/") || request.destination === "audio" || request.destination === "video" || request.headers.has("range")) return;
  const guide = url.pathname.startsWith("/poster/") || url.pathname.startsWith("/intro/") || url.pathname.startsWith("/art/") || url.pathname.startsWith("/brand/") || url.pathname === "/favicon.svg" || url.pathname === "/manifest.webmanifest";
  if (!guide) return;
  // Network first, so new voice clips and pictures appear at once; the cache is only an offline fallback.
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
