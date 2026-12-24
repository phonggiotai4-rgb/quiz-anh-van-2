/* Service worker – Ôn Tập Anh Văn 2
   Chiến lược: cache-first (học offline), cập nhật ngầm bản mới khi có mạng. */
const CACHE = 'anhvan2-v21';
const ASSETS = [
  'index.html',
  'manifest.json',
  'icon-192.png',
  'icon-512.png',
  'Anh Văn 2 - Thi Tổng Hợp.html',
  'Anh Văn 2 - Review Vocab 2.html',
  'Anh Văn 2 - Unit 7 Homelife.html',
  'Anh văn 2 - Unit 8 Technology.html',
  'Anh văn 2 - Unit 9 Healthy Lifestyles.html',
  'Anh văn 2 – Unit 10 Money and Shopping.html',
  'Anh văn 2 – Unit 11 A Global Market.html',
  'Anh văn 2 – Unit 12 Entertain Me!.html',
  'Luyentap-Mid-term-Units7-9.html',
  'Luyentap-Mid-term-Units10-12.html',
  'Luyentap-Extra-Activities-Unit_07.html',
  'Luyentap-Extra-Activities-Unit_08.html',
  'Luyentap-Extra-Activities-Unit_09.html',
  'Luyentap-Extra-Activities-Unit_10.html',
  'Luyentap-Extra-Activities-Unit_11.html',
  'Luyentap-Extra-Activities-Unit_12.html',
  'Luyentap-Unit 07.html',
  'Luyentap-Unit_8.html',
  'Luyentap-Unit_9.html',
  'Luyentap-Unit_10.html',
  'Luyentap-Unit_11.html',
  'Luyentap-Unit_12.html',
  'UNIT 7 HOMELIFE.html',
  'UNIT 8 TECHNOLOGY.html',
  'UNIT 9 HEALTHY LIFESTYLES.html',
  'UNIT 10 MONEY AND SHOPPING.html',
  'UNIT 11 A GLOBAL MARKET.html',
  'UNIT 12 ENTERTAIN ME!.html'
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
