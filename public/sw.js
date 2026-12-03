/**
 * Service Worker «POPCORN PAWS» (v0.0.86 — лёгкий старт):
 *  - ставит в precache ТОЛЬКО лёгкую оболочку (~0,3 МБ): раньше при каждой
 *    установке качалось ~12–14 МБ (комнаты + плакаты + 66 иконок склада)
 *    прямо посреди загрузки игры — «долго грузится у всех», особенно на
 *    мобильной сети и сразу после релиза;
 *  - тяжёлые ассеты живут в ОТДЕЛЬНОМ вечном кэше: греются фоном по команде
 *    «pp-warm-cache» (страница шлёт её через 9 c после старта) и
 *    докэшируются сами по мере показа; ПРИ РЕЛИЗАХ КЭШ АССЕТОВ НЕ СТИРАЕТСЯ —
 *    обновление больше не пере-скачивает всё заново;
 *  - статика — «устарел-пока-обновлялся» (мгновенная загрузка + фоновое
 *    обновление), офлайн работает после первого показа ассета;
 *  - API /api/* не кэшируем — лидерборд и сейвы всегда живые.
 */

/* Кэш оболочки: версия меняется при релизе — старая удаляется в activate */
const SHELL = 'popcorn-shell-v33'
/* Кэш ассетов: ИМЯ ПОСТОЯННО, содержимое самообновляется (stale-while-revalidate) */
const ASSETS = 'popcorn-assets-v1'

/* 0.0.86: база приложения от scope SW — работает и на сайте (scope = '/'),
   и на хостинге VK, где приложение живёт на вложенном хеш-пути,
   меняющемся при каждой выкладке. Все пути ниже — ОТНОСИТЕЛЬНЫЕ к SW:
   SW лежит в корне сборки, поэтому относительный путь всегда попадает
   в нужное место независимо от того, на каком пути развёрнуто приложение. */
const SCOPE_URL = self.registration.scope
const BASE = new URL(SCOPE_URL).pathname
/* нормализация абсолютного pathname запроса к пути «внутри приложения» */
function appPath(pathname) {
  return BASE !== '/' && pathname.startsWith(BASE)
    ? '/' + pathname.slice(BASE.length)
    : pathname
}

/** Лёгкая оболочка: только то, без чего нельзя показать первый кадр */
const CORE = [
  SCOPE_URL,
  'manifest.json',
  'logo.svg',
  'icon-192.png',
  'icon-512.png',
  'icon-192-maskable.png',
  'icon-512-maskable.png',
  'apple-touch-icon.png',
]

/* Тяжёлые ассеты: греются фоном (pp-warm-cache) и докэшируются по мере показа.
   В офлайне PWA они появятся после первого показа либо после прогрева. */
const WARM = [
  /* Комнаты забега */
  'rooms/cinema.webp',
  'rooms/kitchen.webp',
  'rooms/yard.webp',
  'rooms/arcade.webp',
  'rooms/roof.webp',
  'rooms/park.webp',
  'rooms/attic.webp',
  'rooms/basement.webp',
  /* Плакаты перебивки + победный + трон босс-интро */
  'posters/game/poster-1.webp',
  'posters/game/poster-2.webp',
  'posters/game/poster-3.webp',
  'posters/game/poster-4.webp',
  'posters/game/poster-5.webp',
  'posters/game/poster-6.webp',
  'posters/game/poster-7.webp',
  'throne.webp',
  /* Прочее некритичное для первого кадра */
  'cat-menu.png',
  'popcorn-room.png',
  /* 0.0.85: базовые иконки инвентаря — обмен 3→1 и леопардовый лут
     дорисуются в кэш при первом показе, они редкие */
  'inventory/paw.webp',
  'inventory/bra-beads.png',
  'inventory/bra-gold.png',
  'inventory/bra-legend.png',
  'inventory/bra-leopard.png',
  'inventory/bra-silver.png',
  'inventory/claw-dusk.png',
  'inventory/claw-frost.png',
  'inventory/claw-leopard-gold.png',
  'inventory/claw-leopard-mega.png',
  'inventory/claw-leopard.png',
  'inventory/claw-panther.png',
  'inventory/claw-sun.png',
  'inventory/col-diamond.png',
  'inventory/col-leather.png',
  'inventory/col-leopard.png',
  'inventory/col-red.png',
  'inventory/col-spiked.png',
  'inventory/crown-ancient.png',
  'inventory/crown-diamond.png',
  'inventory/crown-gold.png',
  'inventory/crown-leopard.png',
  'inventory/crown-rose.png',
  'inventory/jar-berry.png',
  'inventory/jar-gypsy.png',
  'inventory/jar-honey.png',
  'inventory/jar-kid.png',
  'inventory/jar-leopard-gold.png',
  'inventory/jar-leopard-mega.png',
  'inventory/jar-leopard.png',
  'inventory/jar-lion.png',
  'inventory/jar-marten.png',
  'inventory/jar-mint.png',
  'inventory/jar-pigeon.png',
  'inventory/jar-star.png',
  'inventory/magic-aurora.png',
  'inventory/magic-comet.png',
  'inventory/magic-leopard-gold.png',
  'inventory/magic-leopard-mega.png',
  'inventory/magic-leopard.png',
  'inventory/magic-moon.png',
  'inventory/magic-star.png',
  'inventory/pad-cloth.png',
  'inventory/pad-grip.png',
  'inventory/pad-leopard.png',
  'inventory/pad-plush.png',
  'inventory/pad-silicone.png',
  'inventory/perf-amber.png',
  'inventory/perf-citrus.png',
  'inventory/perf-lavender.png',
  'inventory/perf-leopard.png',
  'inventory/perf-mint.png',
  'inventory/perf-orchid.png',
  'inventory/perf-rose.png',
  'inventory/perf-vanilla.png',
  'inventory/ring-amber.png',
  'inventory/ring-emerald.png',
  'inventory/ring-leopard-gold.png',
  'inventory/ring-leopard-mega.png',
  'inventory/ring-leopard.png',
  'inventory/ring-silver.png',
  'inventory/ring-sunstone.png',
  'inventory/wrist-champ.png',
  'inventory/wrist-foam.png',
  'inventory/wrist-leopard.png',
  'inventory/wrist-sport.png',
  'inventory/wrist-striped.png',
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL)
      .then((cache) => cache.addAll(CORE))
      /* Сразу перехватываем управление: тяжёлое греется позже, в фоне */
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        /* Чистим ТОЛЬКО старые кэши оболочки. Кэш ассетов (popcorn-assets-v1)
           переживает релизы: иконки/комнаты/плакаты не пере-скачиваются */
        Promise.all(keys.filter((k) => k !== SHELL && k !== ASSETS).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  )
})

/** Прогрев ассетов: по 4 параллельно, ошибки одиночных не роняют прогрев */
async function warmAssets() {
  const cache = await caches.open(ASSETS)
  const batch = 4
  for (let i = 0; i < WARM.length; i += batch) {
    await Promise.all(
      WARM.slice(i, i + batch).map((url) =>
        cache.add(url).catch(() => {
          /* нет сети / 404 — догреется при следующем показе или прогреве */
        }),
      ),
    )
  }
}

self.addEventListener('message', (event) => {
  if (event?.data !== 'pp-warm-cache') return
  /* Прогрев живёт в extensionlife SW: если воркер уснёт посреди —
     недогретое докэшируется runtime-стратегией при первом показе */
  event.waitUntil(warmAssets())
})

/** Ассетные пути — кэшируются в вечный ASSETS, остальная статика — в SHELL */
function isAssetPath(pathname) {
  const p = appPath(pathname)
  return (
    p.startsWith('/rooms/') ||
    p.startsWith('/posters/') ||
    p.startsWith('/inventory/') ||
    p.startsWith('/avatars/') ||
    p.startsWith('/artifacts/') ||
    p.startsWith('/boot/') ||
    p === '/throne.webp' ||
    p === '/cat-menu.png' ||
    p === '/popcorn-room.png'
  )
}

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return
  if (appPath(url.pathname).startsWith('/api/')) return // живые данные — только сеть

  // Навигация: сеть → при офлайне отдаём кэшированную оболочку
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          /* в кэш оболочки — только успешные ответы, иначе битая страница залипает для офлайна */
          if (res.ok) {
            const copy = res.clone()
            caches.open(SHELL).then((c) => c.put(SCOPE_URL, copy))
          }
          return res
        })
        .catch(() => caches.match(SCOPE_URL).then((r) => r || Response.error())),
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
            /* ассеты — в вечный кэш, служебная статика — в оболочку */
            caches.open(isAssetPath(url.pathname) ? ASSETS : SHELL).then((c) => c.put(req, copy))
          }
          return res
        })
        .catch(() => cached || Response.error())
      return cached || network
    }),
  )
})
