/**
 * Service Worker «POPCORN PAWS»:
 *  - кэширует оболочку игры и работает офлайн;
 *  - статика — «устарел-пока-обновлялся» (мгновенная загрузка + фоновое обновление);
 *  - API /api/leaders не кэшируем — лидерборд всегда живой.
 */

const VERSION = 'popcorn-v31'
const CORE = [
  '/',
  '/manifest.json',
  '/cat-menu.png',
  '/popcorn-room.png',
  '/logo.svg',
  '/icon-192.png',
  '/icon-512.png',
  '/icon-192-maskable.png',
  '/icon-512-maskable.png',
  '/apple-touch-icon.png',
  '/rooms/cinema.webp',
  '/rooms/kitchen.webp',
  '/rooms/yard.webp',
  '/rooms/arcade.webp',
  '/rooms/roof.webp',
  '/rooms/park.webp',
  '/rooms/attic.webp',
  '/rooms/basement.webp',
  /* Плакаты перебивки: без них перебивка после 5-го уровня в PWA/офлайне
     открывается пустой рамкой (запрос раньше шёл только в момент показа) */
  '/posters/game/poster-1.webp',
  '/posters/game/poster-2.webp',
  '/posters/game/poster-3.webp',
  '/posters/game/poster-4.webp',
  '/posters/game/poster-5.webp',
  '/posters/game/poster-6.webp',
  /* v0.0.67: победный плакат (7) и трон босс-интро — без них офлайн-PWA
     показывал пустые рамки на победе и перед боссом */
  '/posters/game/poster-7.webp',
  '/throne.webp',
]

/* 0.0.85: базовые 66 иконок инвентаря в офлайн-кэше — без них PWA
   без сети показывал пустые иконки склада (обмен 3→1 и леопардовый
   лут дорисуются в кэш при первом показе, они редкие) */
const INV_ICONS = [
  "/inventory/bra-beads.png",
  "/inventory/bra-gold.png",
  "/inventory/bra-legend.png",
  "/inventory/bra-leopard.png",
  "/inventory/bra-silver.png",
  "/inventory/claw-dusk.png",
  "/inventory/claw-frost.png",
  "/inventory/claw-leopard-gold.png",
  "/inventory/claw-leopard-mega.png",
  "/inventory/claw-leopard.png",
  "/inventory/claw-panther.png",
  "/inventory/claw-sun.png",
  "/inventory/col-diamond.png",
  "/inventory/col-leather.png",
  "/inventory/col-leopard.png",
  "/inventory/col-red.png",
  "/inventory/col-spiked.png",
  "/inventory/crown-ancient.png",
  "/inventory/crown-diamond.png",
  "/inventory/crown-gold.png",
  "/inventory/crown-leopard.png",
  "/inventory/crown-rose.png",
  "/inventory/jar-berry.png",
  "/inventory/jar-gypsy.png",
  "/inventory/jar-honey.png",
  "/inventory/jar-kid.png",
  "/inventory/jar-leopard-gold.png",
  "/inventory/jar-leopard-mega.png",
  "/inventory/jar-leopard.png",
  "/inventory/jar-lion.png",
  "/inventory/jar-marten.png",
  "/inventory/jar-mint.png",
  "/inventory/jar-pigeon.png",
  "/inventory/jar-star.png",
  "/inventory/magic-aurora.png",
  "/inventory/magic-comet.png",
  "/inventory/magic-leopard-gold.png",
  "/inventory/magic-leopard-mega.png",
  "/inventory/magic-leopard.png",
  "/inventory/magic-moon.png",
  "/inventory/magic-star.png",
  "/inventory/pad-cloth.png",
  "/inventory/pad-grip.png",
  "/inventory/pad-leopard.png",
  "/inventory/pad-plush.png",
  "/inventory/pad-silicone.png",
  "/inventory/perf-amber.png",
  "/inventory/perf-citrus.png",
  "/inventory/perf-lavender.png",
  "/inventory/perf-leopard.png",
  "/inventory/perf-mint.png",
  "/inventory/perf-orchid.png",
  "/inventory/perf-rose.png",
  "/inventory/perf-vanilla.png",
  "/inventory/ring-amber.png",
  "/inventory/ring-emerald.png",
  "/inventory/ring-leopard-gold.png",
  "/inventory/ring-leopard-mega.png",
  "/inventory/ring-leopard.png",
  "/inventory/ring-silver.png",
  "/inventory/ring-sunstone.png",
  "/inventory/wrist-champ.png",
  "/inventory/wrist-foam.png",
  "/inventory/wrist-leopard.png",
  "/inventory/wrist-sport.png",
  "/inventory/wrist-striped.png",
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(VERSION)
      .then((cache) => cache.addAll(CORE.concat(INV_ICONS)))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return
  if (url.pathname.startsWith('/api/')) return // живые данные — только сеть

  // Навигация: сеть → при офлайне отдаём кэшированную оболочку
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          /* в кэш оболочки — только успешные ответы, иначе битая страница залипает для офлайна */
          if (res.ok) {
            const copy = res.clone()
            caches.open(VERSION).then((c) => c.put('/', copy))
          }
          return res
        })
        .catch(() => caches.match('/').then((r) => r || Response.error())),
    )
    return
  }

  // Статика: из кэша сразу, обновляем в фоне
  event.respondWith(
    caches.match(req).then((cached) => {
      const network = fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone()
            caches.open(VERSION).then((c) => c.put(req, copy))
          }
          return res
        })
        .catch(() => cached || Response.error())
      return cached || network
    }),
  )
})
