const CACHE = 'aa1-v101-tx';
const ASSETS = ['./', './index.html', './manifest.json', './sablon.xlsx',
  './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png',
  './icons/apple-touch-icon.png', './icons/favicon-32.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => { const req=e.request; if(req.method!=='GET')return; if(/\/version\.json$/.test(new URL(req.url).pathname))return; if(req.mode==='navigate'){e.respondWith(fetch(req).then(r=>{const copy=r.clone();caches.open(CACHE).then(c=>c.put('./index.html',copy));return r}).catch(()=>caches.match('./index.html')));return;} e.respondWith(caches.match(req).then(h=>h||fetch(req).then(r=>{if(r.ok&&(new URL(req.url).origin===location.origin||/cdn\.jsdelivr\.net\/npm\/(@vladmandic\/face-api|peerjs@)|cdnjs\.cloudflare\.com\/ajax\/libs\/(livekit-client|html2canvas)|cdn\.jsdelivr\.net\/npm\/html2canvas|livekit-client@2/.test(req.url))){const copy=r.clone();caches.open(CACHE).then(c=>c.put(req,copy));}return r;}))); });
