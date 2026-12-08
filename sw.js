/* 술술사주 서비스 워커: 먼저 네트워크에서 새 파일을 받고, 연결이 없을 때만 저장본을 씁니다. */
const CACHE = 'sulsul-saju-v7';
const FILES = ['./', 'index.html', 'style.css', 'calendar-data.js', 'calendar.js', 'rules.js', 'story.js', 'luck.js', 'lore.js', 'insight.js', 'art.js', 'app.js',
  'manifest.webmanifest', 'calendar-sources.txt', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(fetch(e.request, {cache: 'no-cache'}).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match(e.request, {ignoreSearch: true}).then(hit => hit || caches.match('index.html'))));
});
