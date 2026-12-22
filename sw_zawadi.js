// SmartBooks™ 2023 service worker.
// Keeps the app shell on the phone so it installs as an app and opens offline;
// everything else is network first, falling back to the last copy when offline.
const CACHE = 'zawadi-gift-hub-v3';
const APP_PAGE = './Zawadi-Gift-Hub.html';
const SHELL = ['./', APP_PAGE, './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});
self.addEventListener('message', e => { if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())
));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith(self.location.origin)) return;
  e.respondWith(
    fetch(r)
      .then(res => {
        if (res && res.ok && res.type === 'basic') { const c = res.clone(); caches.open(CACHE).then(x => x.put(r, c)); }
        return res;
      })
      .catch(() => caches.match(r).then(hit => hit || (r.mode === 'navigate' ? caches.match(APP_PAGE) : undefined)))
  );
});
