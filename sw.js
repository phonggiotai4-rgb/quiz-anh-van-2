/* Service worker â€“ Ã”n Táº­p Anh VÄƒn 2
   Chiáº¿n lÆ°á»£c: cache-first (há»c offline), cáº­p nháº­t ngáº§m báº£n má»›i khi cÃ³ máº¡ng. */
const CACHE = 'anhvan2-v10';
const ASSETS = [
  'index.html',
  'manifest.json',
  'icon-192.png',
  'icon-512.png',
  'Anh Văn 2 - Thi Tổng Hợp.html',
  'Anh VÄƒn 2 - Unit 7 Homelife.html',
  'Anh vÄƒn 2 - Unit 8 Technology.html',
  'Anh vÄƒn 2 - Unit 9 Healthy Lifestyles.html',
  'Anh vÄƒn 2 â€“ Unit 10 Money and Shopping.html',
  'Anh vÄƒn 2 â€“ Unit 11 A Global Market.html',
  'Anh vÄƒn 2 â€“ Unit 12 Entertain Me!.html'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.all(ASSETS.map(url => cache.add(url).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;

  event.respondWith((async () => {
    const cached = await caches.match(req, { ignoreSearch: true });
    if (cached) {
      fetch(req).then(res => {
        if (res && res.ok) caches.open(CACHE).then(c => c.put(req, res));
      }).catch(() => {});
      return cached;
    }
    try {
      const res = await fetch(req);
      if (res && res.ok) {
        const c = await caches.open(CACHE);
        c.put(req, res.clone());
      }
      return res;
    } catch (err) {
      if (req.mode === 'navigate') {
        const idx = await caches.match('index.html');
        if (idx) return idx;
      }
      throw err;
    }
  })());
});
