// Carols service worker. Kept small on purpose: tenants are on prepaid data and
// low-end phones, so it only caches what never changes and an offline page.
// Pages themselves are never cached, so nobody sees a stale balance or another
// person's data on a shared phone.

// Set from the build ID in the registration URL, so each deploy gets its own
// caches and the old ones are deleted on activate.
const VERSION = new URL(self.location.href).searchParams.get("build") ?? "dev"
const STATIC_CACHE = `carols-static-${VERSION}`
const ASSET_CACHE = `carols-assets-${VERSION}`
const OFFLINE_URL = "/offline"

self.addEventListener("install", (event) => {
  event.waitUntil(precacheOfflinePage())
  self.skipWaiting()
})

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keep = new Set([STATIC_CACHE, ASSET_CACHE])
      const names = await caches.keys()
      await Promise.all(names.filter((name) => name.startsWith("carols-") && !keep.has(name)).map((name) => caches.delete(name)))
      await self.clients.claim()
    })()
  )
})

self.addEventListener("fetch", (event) => {
  const { request } = event
  if (request.method !== "GET") return

  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return

  if (request.mode === "navigate") {
    event.respondWith(networkOrOffline(request))
    return
  }

  // Hashed build files never change, so the cached copy is always right.
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(cacheFirst(request, STATIC_CACHE))
    return
  }

  if (/^\/(icons|illustrations|logos)\//.test(url.pathname)) {
    event.respondWith(staleWhileRevalidate(request, ASSET_CACHE))
  }
})

// The offline page needs its CSS, fonts and pictures to look right with no
// signal, so read them off the page and cache them at install.
async function precacheOfflinePage() {
  const cache = await caches.open(STATIC_CACHE)
  const response = await fetch(OFFLINE_URL, { cache: "reload" })
  if (!response.ok) return
  const html = await response.clone().text()
  await cache.put(OFFLINE_URL, response)

  const assets = new Set()
  for (const match of html.matchAll(/(?:src|href)="(\/(?:_next\/static|illustrations|icons|logos)\/[^"]+)"/g)) {
    assets.add(match[1].replace(/&amp;/g, "&"))
  }
  await Promise.all(
    [...assets].map(async (path) => {
      try {
        const asset = await fetch(path)
        if (asset.ok) {
          const name = path.startsWith("/_next/static/") ? STATIC_CACHE : ASSET_CACHE
          await (await caches.open(name)).put(path, asset)
        }
      } catch {
        // A missing extra is fine: the page still reads without it.
      }
    })
  )
}

async function networkOrOffline(request) {
  try {
    return await fetch(request)
  } catch {
    const cached = await caches.match(OFFLINE_URL)
    return cached ?? Response.error()
  }
}

async function cacheFirst(request, cacheName) {
  const cached = await caches.match(request)
  if (cached) return cached
  const response = await fetch(request)
  if (response.ok) {
    const cache = await caches.open(cacheName)
    cache.put(request, response.clone())
  }
  return response
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName)
  const cached = await cache.match(request)
  const network = fetch(request)
    .then((response) => {
      if (response.ok) cache.put(request, response.clone())
      return response
    })
    .catch(() => cached)
  return cached ?? network
}
