// Zo Food service worker: works offline after the first visit.
// - Pages: network first, fall back to cache (so the menu shows offline).
// - Static assets (JS/CSS/images/fonts): cache first.
const VERSION = "zofood-v2";
const PAGES = ["/", "/menu/", "/panier/", "/reservation/", "/infos/"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(VERSION)
      .then((c) => c.addAll(PAGES))
      .catch(() => {})
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  // Never cache the dashboard or private API answers; only the public menu is kept for offline use.
  if (url.pathname.startsWith("/admin") || (url.pathname.startsWith("/api/") && url.pathname !== "/api/menu")) return;

  const isStatic = url.pathname.startsWith("/_next/static/") || /\.(?:png|webp|jpg|svg|woff2?|css|js)$/.test(url.pathname);

  if (isStatic) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(VERSION).then((c) => c.put(req, copy));
            }
            return res;
          })
      )
    );
    return;
  }

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match("/")))
  );
});
