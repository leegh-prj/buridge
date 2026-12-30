/* 부릿지 서비스 워커 — 홈 화면 앱 설치와 오프라인 보기.
   - 사이트 파일(html·js·json·svg)은 "네트워크 먼저": 인터넷이 되면 항상 최신(데일리 업데이트 바로 반영), 안 되거나 느리면(4초) 저장해 둔 것.
   - 처음 설치 때 홈·오늘의 강의·강의 목록만 미리 저장하고, 나머지는 본 페이지만 저장(이미 본 강의는 지하철에서도 열림).
   - /api/·방문 통계·다른 사이트는 건드리지 않음. 파일을 크게 바꾸면 VERSION을 올린다. */
const VERSION = 'buridge-v1';
const CORE = ['/', '/index.html', '/부동산_일일학습_2026.html', '/lessons-lite.js', '/lesson-notes.js', '/font-size.js', '/report.js', '/me.js', '/favicon.svg', '/icon-192.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => Promise.all(CORE.map(u => c.add(new Request(encodeURI(u), { cache: 'reload' })).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/_vercel/')) return;
  e.respondWith(fromNetwork(req).catch(() => fromCache(req)));
});
function fromNetwork(req) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => fromCache(req).then(r => r ? resolve(r) : null), 4000); // 느리면 저장본 먼저(없으면 계속 기다림)
    fetch(req).then(res => {
      clearTimeout(t);
      if (res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
      resolve(res);
    }, err => { clearTimeout(t); reject(err); });
  });
}
async function fromCache(req) {
  const c = await caches.open(VERSION);
  const hit = await c.match(req, { ignoreSearch: req.mode === 'navigate' });
  if (hit) return hit;
  if (req.mode === 'navigate') return (await c.match('/index.html')) || new Response('<meta charset="utf-8"><p style="font-family:sans-serif;padding:24px">인터넷에 연결되면 다시 열어 주세요. 이미 본 강의는 연결 없이도 열립니다.</p>', { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  return Response.error();
}
