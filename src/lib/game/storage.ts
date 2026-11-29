/**
 * ЕДИНОЕ ХРАНИЛИЩЕ СОХРАНЕНИЙ «POPCORN PAWS» (0.0.85).
 *
 * Проблема, которую закрывает модуль: VK-версия и сайт живут на одном
 * домене (play.raidopert.ru) и до 0.0.85 делили ОДИН localStorage:
 *   - все посетители VK-приложения на одном устройстве играли в один сейв;
 *   - игрок сайта и игрок VK перезаписывали сохранение друг друга;
 *   - мобильные вебвью VK регулярно чистят хранилище — прогресс терялся.
 *
 * Решение — области игроков (scope). Каждое сохранение получает свой префикс:
 *   в VK   →  paws:vk<user_id>:<ключ>   (id из подписанных параметров запуска,
 *                                          тех же, что проверяет лидерборд)
 *   на сайте →  paws:web:<ключ>         (без логина: один браузер = один игрок)
 *
 * Разовая миграция: старые «бесхозные» ключи popcorn-* при первом запуске
 * 0.0.85 ПЕРЕезжают (копия + удаление оригинала) в область текущего игрока —
 * ни один старый игрок не теряет прогресс. Флаг '!mig' живёт в самой области.
 *
 * Логический ключ времени последней локальной правки ('!ts') нужен облаку
 * (cloud-save.ts) для LWW-сравнения «что свежее — телефон или сервер».
 *
 * Все модули игры обязаны читать/писать только через saveGet/saveSet/
 * saveRemove — прямой доступ к localStorage остался лишь у device id
 * (он осознанно общий на устройство: дедупликация мировой статистики).
 */

const PFX = 'paws:'
/** логический ключ: время последней локальной правки (для LWW облака) */
export const TS_KEY = '!ts'
/** логический ключ: флаг «миграция legacy-ключей в эту область выполнена» */
const MIG_KEY = '!mig'
/** событие: локальная правка сейва (слушает облако, чтобы запланировать выгрузку) */
export const SAVE_WRITE_EVENT = 'paws-local-write'

/** Все legacy-ключи (до 0.0.85 были общими на весь браузер) */
const LEGACY_KEYS: readonly string[] = [
  'popcorn-ach',
  'popcorn-ach-mig',
  'popcorn-ad-ts',
  'popcorn-best',
  'popcorn-coins',
  'popcorn-coins-mig28',
  'popcorn-dailies',
  'popcorn-flags',
  'popcorn-inventory',
  'popcorn-leaders',
  'popcorn-lifestats',
  'popcorn-market',
  'popcorn-marten',
  'popcorn-muted',
  'popcorn-name',
  'popcorn-nick-set',
  'popcorn-owned',
  'popcorn-paw',
  'popcorn-run-snap',
  'popcorn-settings',
  'popcorn-style',
  'popcorn-totalxp',
  'popcorn-tree',
  'popcorn-tut-done',
  'popcorn-upgrades',
  'popcorn-xp',
  'popcorn-xp-mig10',
  'popcorn-xp-mig25',
]

/* ================= область игрока (scope) ================= */

let scopeCache: string | null = null
let migDone = false

/** vk_user_id из URL запуска — тот же источник правды, что подписывает лидерборд */
function vkUidFromUrl(): number | null {
  try {
    const m = /[?&]vk_user_id=(-?\d+)/.exec(window.location.search)
    if (m) {
      const n = Math.abs(Number(m[1]))
      if (Number.isFinite(n) && n > 0 && n <= 1e10) return n
    }
  } catch {
    /* SSR/узкие вебвью — ниже берём кэш прошлых запусков */
  }
  return null
}

/** Область игрока: 'vk<id>' внутри VK-приложения, 'web' на сайте */
export function saveScope(): string {
  if (scopeCache) return scopeCache
  if (typeof window === 'undefined') return 'web'
  let scope = 'web'
  const uid = vkUidFromUrl()
  if (uid !== null) {
    scope = `vk${uid}`
    /* помним id: если следующий запуск придёт без vk_user_id в URL
       (старый клиент VK), область всё равно останется личной */
    try {
      window.localStorage.setItem('paws!vkuid', String(uid))
    } catch {
      /* приватный режим */
    }
  } else {
    try {
      const saved = Number(window.localStorage.getItem('paws!vkuid'))
      if (Number.isFinite(saved) && saved > 0 && /[?&]vk_app_id=/.test(window.location.search)) {
        scope = `vk${saved}`
      }
    } catch {
      /* нет кэша — значит и не было VK-запусков */
    }
  }
  scopeCache = scope
  return scope
}

/** true — сохранение принадлежит VK-аккаунту (доступно облако) */
export function isVKSave(): boolean {
  return /^vk\d+$/.test(saveScope())
}

/** vk_user_id текущей области (null — веб-игрок без VK) */
export function saveVkId(): number | null {
  const m = /^vk(\d+)$/.exec(saveScope())
  return m ? Number(m[1]) : null
}

function scoped(key: string): string {
  return `${PFX}${saveScope()}:${key}`
}

/**
 * Разовая миграция: старые общие ключи переезжают в область текущего игрока.
 * Переезд (а не копия): после разведения областей «хвосты» в корне хранилища
 * только путали бы — какой игрок владелец, определяем один раз, кто первый
 * зашёл после обновления. Каждый новый игрок получает чистый сейв.
 */
function ensureScope(): void {
  if (migDone || typeof window === 'undefined') return
  try {
    if (window.localStorage.getItem(scoped(MIG_KEY)) === '1') {
      migDone = true
      return
    }
  } catch {
    return /* приватный режим — читаем память, ничего не переносим */
  }
  let moved = 0
  try {
    for (const key of LEGACY_KEYS) {
      const legacy = window.localStorage.getItem(key)
      if (legacy === null) continue
      const sk = scoped(key)
      if (window.localStorage.getItem(sk) === null) {
        window.localStorage.setItem(sk, legacy)
        moved++
      }
      window.localStorage.removeItem(key)
    }
    window.localStorage.setItem(scoped(MIG_KEY), '1')
    if (moved > 0) window.dispatchEvent(new Event(SAVE_WRITE_EVENT))
  } catch {
    /* приватный режим — сейвы работают в памяти, миграция повторится */
  }
  migDone = true
}

/* ================= базовый API (единственная точка доступа) ================= */

/** Прочитать значение сохранения текущего игрока (null — ещё не записано) */
export function saveGet(key: string): string | null {
  if (typeof window === 'undefined') return null
  ensureScope()
  try {
    return window.localStorage.getItem(scoped(key))
  } catch {
    return null
  }
}

/** Записать значение сохранения текущего игрока (и отметить правку для облака) */
export function saveSet(key: string, value: string): void {
  if (typeof window === 'undefined') return
  ensureScope()
  try {
    window.localStorage.setItem(scoped(key), value)
    window.localStorage.setItem(scoped(TS_KEY), String(Date.now()))
    window.dispatchEvent(new Event(SAVE_WRITE_EVENT))
  } catch {
    /* приватный режим — не беда */
  }
}

/** Удалить ключ сохранения текущего игрока */
export function saveRemove(key: string): void {
  if (typeof window === 'undefined') return
  ensureScope()
  try {
    window.localStorage.removeItem(scoped(key))
    window.localStorage.setItem(scoped(TS_KEY), String(Date.now()))
    window.dispatchEvent(new Event(SAVE_WRITE_EVENT))
  } catch {
    /* приватный режим */
  }
}

/* ================= время правки (LWW для облака) ================= */

/** Время последней локальной правки сейва (0 — сейв ещё не трогали) */
export function saveLocalTs(): number {
  const n = Number(saveGet(TS_KEY))
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0
}

/** Поставить время правки вручную (после восстановления из облака/кода) */
export function saveSetLocalTs(ts: number): void {
  if (typeof window === 'undefined') return
  ensureScope()
  try {
    window.localStorage.setItem(scoped(TS_KEY), String(Math.max(0, Math.floor(ts))))
  } catch {
    /* приватный режим */
  }
}

/* ================= снапшоты (облако, код-бэкап) ================= */

/**
 * Все пары [ключ, значение] текущего игрока. Служебные ключи ('!…')
 * не входят. Именно этот снапшот улетает в облако и в код-бэкап.
 */
export function saveEntries(): Array<[string, string]> {
  if (typeof window === 'undefined') return []
  ensureScope()
  const pre = `${PFX}${saveScope()}:`
  const out: Array<[string, string]> = []
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i)
      if (!k || !k.startsWith(pre)) continue
      const logical = k.slice(pre.length)
      if (logical.startsWith('!')) continue
      const v = window.localStorage.getItem(k)
      if (v !== null) out.push([logical, v])
    }
  } catch {
    /* приватный режим */
  }
  return out
}

/**
 * Записать набор ключей разом (восстановление из облака / кода).
 * Служебные ('!…') и посторонние ключи игнорируются. Пишет без событий
 * на каждый ключ — одно общее оповещение в конце.
 */
export function saveBulkWrite(entries: Array<[string, string]>): void {
  if (typeof window === 'undefined') return
  ensureScope()
  try {
    for (const [key, value] of entries) {
      if (key.startsWith('!') || !/^[A-Za-z0-9_.:-]{1,64}$/.test(key)) continue
      if (typeof value !== 'string') continue
      window.localStorage.setItem(scoped(key), value)
    }
    window.localStorage.setItem(scoped(TS_KEY), String(Date.now()))
  } catch {
    /* приватный режим */
  }
}

/**
 * Разослать все события обновления — каждый экран игры перечитывает
 * своё сохранение живьём (после восстановления из облака или кода).
 */
export function dispatchSaveChanged(): void {
  if (typeof window === 'undefined') return
  for (const ev of [
    'popcorn-store-update',
    'popcorn-settings-update',
    'popcorn-inventory-update',
    'popcorn-market-update',
    'popcorn-marten-update',
    'popcorn-ach-update',
    'popcorn-dailies-update',
    'popcorn-flags-update',
    'storage',
  ]) {
    window.dispatchEvent(new Event(ev))
  }
}
