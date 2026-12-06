/* Bump VERSION when you ship a new build to clear old caches. */
const VERSION = 'quizx-v3'
const SCOPE = self.registration.scope

const SHELL = [
  'manifest.json',
  'icon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-192.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png'
]

async function precache() {
  const cache = await caches.open(VERSION)
  await Promise.all(
    SHELL.map((u) => cache.add(new URL(u, SCOPE).href).catch(() => {}))
  )
  try {
    const res = await fetch(SCOPE, { cache: 'reload' })
    const copy = res.clone()
    const html = await res.text()
    await cache.put(SCOPE, copy)
    const urls = [...html.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g)].map(
      (m) => new URL(m[1], SCOPE).href
    )
    await Promise.all(urls.map((u) => cache.add(u).catch(() => {})))
    for (const u of urls.filter((x) => x.endsWith('.js'))) {
      try {
        const js = await (await fetch(u)).text()
        const more = [...js.matchAll(/assets\/[\w.-]+\.(?:js|css)/g)].map((m) => new URL(m[0], SCOPE).href)
        await Promise.all(more.map((x) => cache.add(x).catch(() => {})))
      } catch {
        /* ignore */
      }
    }
  } catch {
    /* offline during install: runtime caching fills the gaps */
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(precache())
})

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return

  // Pages: network first, cached shell when offline
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone()
          caches.open(VERSION).then((c) => c.put(SCOPE, copy))
          return res
        })
        .catch(() => caches.match(SCOPE).then((r) => r || Response.error()))
    )
    return
  }

  // Assets: cached copy first, refreshed in the background
  event.respondWith(
    caches.match(req).then((hit) => {
      const net = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone()
            caches.open(VERSION).then((c) => c.put(req, copy))
          }
          return res
        })
        .catch(() => hit || Response.error())
      return hit || net
    })
  )
})
