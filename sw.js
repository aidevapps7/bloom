// Service worker template – filled in at build time by the "bloom-offline" plugin in vite.config.ts.
const VERSION = 'mxu31zwq'
const CACHE = 'bloom-' + VERSION
const FILES = ["./","./apple-touch-icon.png","./articles.json","./assets/Baby3D-DHQJH30G.js","./assets/index-B5e7rpTj.js","./assets/index-Bb9MZ2s6.css","./icon-192.png","./icon-512.png","./index.html","./manifest.webmanifest","./models/cs12.glb","./models/cs14.glb","./models/cs16.glb","./models/cs18.glb","./models/cs20.glb","./models/cs23.glb","./models/manifest.json","./robots.txt"]
const NETWORK_FIRST = ['articles.json', 'models/manifest.json']   // refreshable data: try network, fall back to cache

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()))
})
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('bloom-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()))
})
self.addEventListener('fetch', e => {
  const req = e.request
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return
  const url = new URL(req.url)
  if (NETWORK_FIRST.some(p => url.pathname.endsWith(p))) {
    e.respondWith(fetch(req).then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return res })
      .catch(() => caches.match(req, { ignoreSearch: true })))
    return
  }
  if (req.mode === 'navigate') {   // app shell: always open, even offline
    e.respondWith(fetch(req).catch(() => caches.match('./', { ignoreSearch: true }).then(r => r || caches.match('./index.html'))))
    return
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)) }
    return res
  })))
})
