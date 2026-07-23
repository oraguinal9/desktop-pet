const CACHE = "ai-pet-v1";
const PRE = ["/", "/manifest.json"];

self.addEventListener("install", (e) => {
  (e as any).waitUntil(
    caches.open(CACHE).then((c) => c.addAll(PRE).catch(() => {}))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  (e as any).waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (e: any) => {
  e.respondWith(
    caches.match(e.request).then((cached) => {
      const fetched = fetch(e.request).then((res) => {
        if (res && res.status === 200) {
          const clone = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, clone));
        }
        return res;
      }).catch(() => cached || new Response("Offline"));
      return cached || fetched;
    })
  );
});
