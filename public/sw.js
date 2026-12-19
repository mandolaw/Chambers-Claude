// Lets Chambers open without a connection. Accounts and the Cell (/api) are never cached.
const CACHE = "chambers-v1";
const SHELL = ["/", "/images/logo.jpg", "/images/brothers.jpg", "/images/moses.jpg", "/icon-192.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// The first visit loads its scripts before this worker exists; the page sends the list over.
self.addEventListener("message", (e) => {
  if (!Array.isArray(e.data?.cache)) return;
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(e.data.cache.map(async (u) => (await c.match(u)) || c.add(u).catch(() => {})))));
});

const save = async (key, res) => { if (res.ok) await (await caches.open(CACHE)).put(key, res.clone()); return res; };

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  if (e.request.mode === "navigate" && url.pathname === "/") {
    // Newest version when online, last one seen when not
    e.respondWith(fetch(e.request).then((r) => save("/", r)).catch(() => caches.match("/")));
  } else if (url.pathname.startsWith("/_next/static/")) {
    // File names change whenever their contents do, so a saved copy is always right
    e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((r) => save(e.request, r))));
  } else if (url.pathname.startsWith("/images/") || url.pathname.endsWith(".png")) {
    e.respondWith(fetch(e.request).then((r) => save(e.request, r)).catch(() => caches.match(e.request)));
  }
});

// Tapping a reminder opens Chambers, or brings it forward if it's already open
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window" }).then((open) => (open[0] ? open[0].focus() : self.clients.openWindow("/"))));
});
