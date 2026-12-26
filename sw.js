// Keeps the whole app on the phone so it works with no signal.
// When any file changes, change the number here so phones pick up the new version.
const CACHE = 'gymlog-v3';
const FILES = [
  "./",
  "index.html",
  "app.css",
  "app.js",
  "barlow-condensed-600.woff2",
  "barlow-condensed-700.woff2",
  "foods.tsv",
  "icon-180.png",
  "icon-192.png",
  "icon-512.png",
  "inter-400.woff2",
  "inter-500.woff2",
  "inter-600.woff2",
  "manifest.webmanifest",
  "scan.js",
  "shops.tsv",
  "start.js",
  "storage.js",
  "zxing.js",
  "zxing.wasm"
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)).catch(() => e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()));
});
