/* Offline copy. The page is fetched fresh whenever the phone is online, so each update arrives on the next launch. */
const APP = 'pocketdraft-2027-01-02-pdf';
const CORE = ['./', './index.html', './manifest.webmanifest', './icons/apple-touch-icon.png', './icons/icon-192.png', './fonts/barlow-semi-condensed-latin-400-normal.woff2', './fonts/barlow-semi-condensed-latin-500-normal.woff2', './fonts/barlow-semi-condensed-latin-600-normal.woff2', './lib/pdf.min.js', './lib/pdf.worker.min.js', './lib/pdf-lib.min.js'];

self.addEventListener('install', e => e.waitUntil(caches.open(APP).then(c => c.addAll(CORE.map(u => new Request(u, {cache: 'reload'})))).then(() => self.skipWaiting())));

// Other apps on the same github.io address keep their own caches, so only remove old copies of this one.
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('pocketdraft-') && n !== APP).map(n => caches.delete(n)))).then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (req.mode === 'navigate' || /\/(index\.html)?$/.test(url.pathname)) {
    e.respondWith(fetch(req, {cache: 'no-store'}).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(APP).then(c => c.put('./index.html', copy)); }
      return res;
    }).catch(() => caches.open(APP).then(c => c.match('./index.html'))));
    return;
  }
  e.respondWith(caches.open(APP).then(c => c.match(req, {ignoreSearch: true}).then(hit => hit || fetch(req).then(res => { if (res.ok) c.put(req, res.clone()); return res; }))));
});
