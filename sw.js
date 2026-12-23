// Офлайн-режим: оболочка из кэша с фоновым обновлением, данные — сначала из сети.
const CACHE = 'nr-202612231522';
const SHELL = ['./', 'index.html', 'logo.svg', 'icon-192.png', 'icon-512.png', 'icon-180.png', 'manifest.webmanifest',
  'data/events.json', 'data/gear.json', 'data/creators.json',
  'content/plan.html', 'content/blind.html', 'content/shotlist.html', 'content/gear-intro.html', 'content/creators-intro.html'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin && !/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) return; // синхронизация и прочее чужое — мимо кэша
  if (url.origin !== location.origin) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return res; }).catch(() => hit)));
    return;
  }
  e.respondWith(fetch(req).then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return res; }).catch(() => caches.match(req, {ignoreSearch: true}).then(hit => hit || caches.match('index.html'))));
});
