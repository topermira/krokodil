/* Офлайн-кэш «Крокодил: Москва».
   После первого открытия все файлы сохраняются в телефоне, и сайт
   открывается даже без интернета. Если вы поменяли words.js или другие
   файлы — увеличьте номер версии ниже, чтобы телефоны быстрее получили обновление. */
var CACHE = 'krokodil-moskva-v2';
var FILES = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './words.js',
  './favicon.svg',
  './manifest.webmanifest',
  './fonts/onest-cyrillic.woff2',
  './fonts/onest-latin.woff2'
];
// фото слов берём прямо из words.js, чтобы новые снимки тоже работали без интернета
try {
  importScripts('words.js');
  (self.CROCODILE_WORDS || []).forEach(function (w) { if (w && w.photo) FILES.push('./' + w.photo); });
} catch (e) { /* если в words.js ошибка — кэшируем хотя бы основные файлы */ }

self.addEventListener('install', function (event) {
  event.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

// Сначала отдаём из кэша (быстро и без сети), а в фоне обновляем файл.
self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(caches.open(CACHE).then(function (cache) {
    return cache.match(req, { ignoreSearch: true }).then(function (cached) {
      var network = fetch(req).then(function (res) {
        if (res && res.ok) cache.put(req, res.clone());
        return res;
      }).catch(function () { return cached; });
      return cached || network;
    });
  }));
});
