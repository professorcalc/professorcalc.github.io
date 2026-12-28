// Professor Calc service worker: makes the site open offline.
// Pages and files from this site: network first, cached copy when offline.
// Fonts, the math library and the Firebase SDK: cached after the first visit.
// Sign-in and database traffic is never cached.
const CACHE = "professor-calc-v31";
const CORE = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./logo.svg", "./logo-clear.svg", "./favicon.svg",
  "./moving.js?v=20", "./rooms.js?v=1", "./scenes.js?v=3", "./alt.js?v=2", "./pictures.js?v=2", "./lesson.js?v=3", "./home.js?v=10", "./pages.css?v=2", "./quiet.css?v=26", "./rooms.css?v=1", "./lib/gsap.min.js", "./lib/ScrollTrigger.min.js", "./lib/DrawSVGPlugin.min.js",
  "./fonts/site.css?v=4", "./fonts/title.woff2", "./fonts/friendly.woff2", "./fonts/pc-latin.woff2", "./fonts/pc-cyrillic.woff2", "./fonts/pc-cyrillic-ext.woff2", "./fonts/gothic-latin.woff2", "./fonts/gothic-cyrillic.woff2", "./fonts/gothic-cyrillic-ext.woff2"];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const STATIC_HOSTS = ["fonts.googleapis.com", "fonts.gstatic.com", "www.gstatic.com", "cdnjs.cloudflare.com"];

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  if (url.origin === self.location.origin) {
    event.respondWith(
      fetch(req)
        .then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return res; })
        .catch(() => caches.match(req).then(hit => hit || caches.match("./index.html")))
    );
    return;
  }

  if (STATIC_HOSTS.includes(url.hostname)) {
    event.respondWith(
      caches.match(req).then(hit => hit || fetch(req).then(res => {
        const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return res;
      }))
    );
  }
  // everything else (Firebase sign-in, Firestore) goes straight to the network
});
