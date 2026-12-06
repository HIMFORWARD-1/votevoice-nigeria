const CACHE = "votevoice-guides-v5";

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
  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const hit = await cache.match(request);
      const fresh = fetch(request)
        .then((response) => {
          if (response.ok) cache.put(request, response.clone());
          return response;
        })
        .catch(() => hit);
      return hit || fresh;
    }),
  );
});
