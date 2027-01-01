/* Service worker – Ôn Tập Anh Văn 2
   Chiến lược: cache-first (học offline), cập nhật ngầm bản mới khi có mạng. */
const CACHE = 'anhvan2-v91';
const ASSETS = [
  'index.html',
  'manifest.json',
  'traffic.json',
  'icon-192.png',
  'icon-512.png',
  'apple-touch-icon.png',
  'exams/Anh Văn 2 - Thi Tổng Hợp.html',
  'exams/Anh Văn 2 - Review Vocab 2.html',
  'exams/English-2-Final-Test-Review.html',
  'exams/Unit-7-Homelife-Ly-Cong-Khanh.html',
  'exams/Unit-8-Technology-Ly-Cong-Khanh.html',
  'exams/Unit-9-Healthy-Lifestyles-Ly-Cong-Khanh.html',
  'exams/Unit-10-Money-and-Shopping-Ly-Cong-Khanh.html',
  'exams/Unit-11-A-Global-Market-Ly-Cong-Khanh.html',
  'exams/Unit-12-Entertain-Me-Ly-Cong-Khanh.html',
  'units/Anh Văn 2 - Unit 7 Homelife.html',
  'units/Anh văn 2 - Unit 8 Technology.html',
  'units/Anh văn 2 - Unit 9 Healthy Lifestyles.html',
  'units/Anh văn 2 – Unit 10 Money and Shopping.html',
  'units/Anh văn 2 – Unit 11 A Global Market.html',
  'units/Anh văn 2 – Unit 12 Entertain Me!.html',
  'exams/Luyentap-Mid-term-Units7-9.html',
  'exams/Luyentap-Mid-term-Units10-12.html',
  'extra/Luyentap-Extra-Activities-Unit_07.html',
  'extra/Luyentap-Extra-Activities-Unit_08.html',
  'extra/Luyentap-Extra-Activities-Unit_09.html',
  'extra/Luyentap-Extra-Activities-Unit_10.html',
  'extra/Luyentap-Extra-Activities-Unit_11.html',
  'extra/Luyentap-Extra-Activities-Unit_12.html',
  'extra/Luyentap-Unit 07.html',
  'extra/Luyentap-Unit_8.html',
  'extra/Luyentap-Unit_9.html',
  'extra/Luyentap-Unit_10.html',
  'extra/Luyentap-Unit_11.html',
  'extra/Luyentap-Unit_12.html',
  'solutions/UNIT 7 HOMELIFE.html',
  'solutions/UNIT 8 TECHNOLOGY.html',
  'solutions/UNIT 9 HEALTHY LIFESTYLES.html',
  'solutions/UNIT 10 MONEY AND SHOPPING.html',
  'solutions/UNIT 11 A GLOBAL MARKET.html',
  'solutions/UNIT 12 ENTERTAIN ME!.html'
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
