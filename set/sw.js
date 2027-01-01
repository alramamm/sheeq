// Keeps the page working with no internet at the cafe. The network first (a fix reaches the phones), the copy after 2.5 s.
const NAME = 'sheeq-set-2';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'manifest-ios.webmanifest', 'icon.png', 'look-1.webp', 'look-2.webp', 'social.mp3',
  'CormorantGaramond_300Light.ttf', 'PlexArabic-Regular.ttf', 'PlexArabic-Medium.ttf'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(NAME).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys()
  .then((ks) => Promise.all(ks.filter((k) => k.startsWith('sheeq-set-') && k !== NAME).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const kept = () => caches.match(e.request, { ignoreSearch: true });
  const net = fetch(e.request).then((r) => {
    if (r.ok) { const copy = r.clone(); caches.open(NAME).then((c) => c.put(e.request, copy)); }
    return r;
  });
  const wait = new Promise((r) => setTimeout(r, 2500)).then(kept);
  e.respondWith(Promise.race([net, wait]).then((r) => r || net).catch(async () => (await kept()) || Response.error()));
});
