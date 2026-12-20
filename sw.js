// Fluentopia service worker — cacheaza shell-ul aplicatiei pentru pornire rapida.
// v837: adaugat packs/ (ghiduri + IQ, lazy). v837.1: adaugat fonts/ + audio/ (sunete scurte) in runtime cache.
// v914: adaugat packs/guides.js + packs/iq.js (lazy, cache la cerere).
// v918: adaugat packs/ew.js, packs/readp.js, packs/errors.js, packs/tutor.js.
// v919: cache v15. v920: cache v16. v922: cache v18. v923: cache v19. v924: cache v20. v925: cache v21. v926: cache v22. v927: cache v23. v928: cache v24. v929: cache v25. v930: cache v26.
const CACHE = "fluentopia-v26";
const CORE = ["/fluentopia-app/", "/fluentopia-app/index.html", "/fluentopia-app/manifest.json", "/fluentopia-app/icon-192.png", "/fluentopia-app/icon-512.png"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return; // Firebase/CDN: retea directa
  if (e.request.method !== "GET") return;
  const isCore = CORE.some((p) => url.pathname === p) || url.pathname.endsWith("/packs/") || url.pathname.includes("/packs/");
  if (isCore) {
    // network-first pentru shell + packs: versiunea noua castiga mereu; cache doar ca rezerva offline
    e.respondWith(
      fetch(e.request).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      }).catch(() => caches.match(e.request))
    );
    return;
  }
  // restul (imagini/audio/fonturi din acelasi origin): cache-first cu populare la prima folosire
  e.respondWith(
    caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy));
      return res;
    }))
  );
});
