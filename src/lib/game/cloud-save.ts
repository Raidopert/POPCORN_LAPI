/**
 * ОБЛАЧНЫЙ СЕЙВ VK-ИГРОКА (0.0.85).
 *
 * Зачем: localStorage в вебвью VK живёт недолго — клиент VK чистит
 * хранилище, телефоны меняются, и игрок терял прогресс. Теперь снапшот
 * сейва синхронизируется с сервером: один VK-аккаунт = один сейв,
 * живущий поверх любых чисток и устройств.
 *
 * Как работает:
 *  - область игрока — 'vk<id>' (storage.ts); сайт ('web') облако не
 *    трогает: там один браузер = один игрок, и идентичности нет;
 *  - авторизация — подписанные параметры запуска VK (та же подпись,
 *    что у мирового лидерборда: сервер проверяет HMAC, подделать
 *    vk_user_id нельзя);
 *  - при старте: тянем облачный снапшот; если он СВЕЖЕ локального —
 *    разворачиваем его в область игрока (восстановление прогресса);
 *  - каждая локальная правка (событие SAVE_WRITE_EVENT) планирует
 *    выгрузку с дебаунсом ~2 с; при уходе со страницы — мгновенный
 *    дожим (fetch keepalive);
 *  - конфликты решает LWW: у каждой правки есть ts ('!ts' в области),
 *    сервер принимает только более свежую запись.
 *
 * До завершения первой загрузки выгрузки НЕ отправляются: иначе
 * пустой локальный сейв нового устройства затёр бы облачный.
 */

import {
  SAVE_WRITE_EVENT,
  dispatchSaveChanged,
  saveBulkWrite,
  saveEntries,
  saveLocalTs,
  saveScope,
  saveSetLocalTs,
} from './storage'
import { getVKSignedParams } from './vk'
import { apiUrl } from './api'
import { migrateXpBank, resetXpMigration } from './meta'
import { reloadLife } from './lifestats'
import { reloadDailies } from './dailies'
import { reloadInventory } from './inventory'
import { reloadMarket } from './market'
import { reloadMarten } from './marten'
import { reloadStyle } from './style'

/** Событие для UI (настройки): статус облака изменился */
export const CLOUD_STATUS_EVENT = 'paws-cloud-status'

export type CloudStatus = 'off' | 'loading' | 'ready' | 'error'

const UPLOAD_DEBOUNCE_MS = 2000
/** Пауза первой загрузки: дольше — считаем облако недоступным, играем локально */
const BOOT_TIMEOUT_MS = 4500
const REQUEST_TIMEOUT_MS = 8000

let status: CloudStatus = 'off'
/** Что произошло при последней синхронизации — для строки в настройках */
let lastSync: '' | 'restored' | 'stored' | 'kept' | 'fail' | 'off' = ''
let booted = false
let dirty = false
let adopting = false
let inFlight = false
let uploadTimer: number | null = null

export function cloudStatus(): CloudStatus {
  return status
}

/** vk<id> — облачный игрок; web — локальный */
export function cloudKind(): 'vk' | 'web' {
  return /^vk\d+$/.test(saveScope()) ? 'vk' : 'web'
}

/** id VK-игрока для подписи в настройках (null — веб) */
export function cloudVkId(): number | null {
  const m = /^vk(\d+)$/.exec(saveScope())
  return m ? Number(m[1]) : null
}

/** Короткий человеческий статус последней синхронизации */
export function cloudLastSync(): string {
  return lastSync
}

function notifyUI(): void {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(CLOUD_STATUS_EVENT))
}

function setStatus(s: CloudStatus, sync?: typeof lastSync): void {
  status = s
  if (sync !== undefined) lastSync = sync
  notifyUI()
}

/** Подписанные параметры запуска (объект со sign) — пропуск в облако */
function signedVK(): Record<string, string> | null {
  const p = getVKSignedParams()
  if (!p || typeof p !== 'object') return null
  const out: Record<string, string> = {}
  let hasSign = false
  for (const [k, v] of Object.entries(p)) {
    if (v === undefined || v === null) continue
    out[k] = String(v)
    if (k === 'sign') hasSign = true
  }
  return hasSign && out.vk_user_id !== undefined ? out : null
}

/** true — облако вообще применимо (VK-игрок с подписью) */
function cloudApplicable(): boolean {
  return cloudKind() === 'vk' && signedVK() !== null
}

interface CloudResponse {
  ok?: boolean
  payload?: string | null
  ts?: number
  stored?: boolean
  online?: boolean
  error?: string
}

async function cloudFetch(
  body: Record<string, unknown>,
  timeoutMs: number,
  keepalive = false,
): Promise<CloudResponse | null> {
  const vk = signedVK()
  if (!vk) return null
  const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null
  const to = ctl
    ? window.setTimeout(() => ctl.abort(), timeoutMs)
    : 0
  try {
    const res = await fetch(apiUrl('/api/saves'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...body, vk }),
      keepalive,
      signal: ctl?.signal,
    })
    if (!res.ok) return null
    return (await res.json()) as CloudResponse
  } catch {
    return null
  } finally {
    if (to) window.clearTimeout(to)
  }
}

/* ---------- восстановление (download) ---------- */

async function restoreFromCloud(): Promise<void> {
  setStatus('loading')
  const res = await cloudFetch({ op: 'load' }, BOOT_TIMEOUT_MS)
  if (!res || res.ok !== true) {
    /* облако недоступно (нет базы/сети) — играем на локальном сейве */
    setStatus('ready', 'off')
    if (dirty) scheduleUpload()
    return
  }
  if (typeof res.payload === 'string' && res.payload) {
    try {
      const obj = JSON.parse(res.payload) as { ts?: number; keys?: Record<string, unknown> }
      const cloudTs = Math.floor(Number(obj?.ts)) || 0
      const localTs = saveLocalTs()
      if (cloudTs > localTs && obj.keys && typeof obj.keys === 'object') {
        /* Облако свежее — разворачиваем снапшот в область игрока */
        adopting = true
        const entries = Object.entries(obj.keys).filter(
          (entry): entry is [string, string] => typeof entry[1] === 'string',
        )
        saveBulkWrite(entries)
        saveSetLocalTs(Date.now())
        adopting = false
        dirty = false
        /* Снапшот мог приехать со старой версии: флаги экономических
           миграций лежат в сейве — прогоняем их заново и сбрасываем
           кэши памяти, чтобы всё меню подняло свежие данные */
        resetXpMigration()
        migrateXpBank()
        reloadLife()
        reloadDailies()
        reloadInventory()
        reloadMarket()
        reloadMarten()
        reloadStyle()
        dispatchSaveChanged()
        setStatus('ready', 'restored')
        return
      }
    } catch {
      /* битый облачный снапшот — тихо играем локально */
    }
  }
  /* Облако проверено, данных нет (или они старее) — локальный сейв
     главный; помечаем «сохранено», чтобы строка статуса не висла в
     «проверяем облако…» до первой правки */
  setStatus('ready', 'stored')
  if (dirty) scheduleUpload()
}

/* ---------- выгрузка (upload) ---------- */

function scheduleUpload(): void {
  if (uploadTimer !== null || status !== 'ready') return
  uploadTimer = window.setTimeout(() => {
    uploadTimer = null
    void uploadNow()
  }, UPLOAD_DEBOUNCE_MS)
}

async function uploadNow(keepalive = false): Promise<void> {
  if (!dirty || status !== 'ready' || inFlight || adopting) return
  inFlight = true
  try {
    const snapshot = JSON.stringify({
      v: 1,
      ts: saveLocalTs() || Date.now(),
      keys: Object.fromEntries(saveEntries()),
    })
    const res = await cloudFetch({ op: 'save', payload: snapshot }, REQUEST_TIMEOUT_MS, keepalive)
    if (res && res.ok) {
      dirty = false
      setStatus('ready', res.stored === false ? 'kept' : 'stored')
    } else {
      setStatus('ready', 'fail')
    }
  } finally {
    inFlight = false
  }
  /* правка случилась во время полёта — повторяем */
  if (dirty) scheduleUpload()
}

/** Мгновенный дожим при уходе со страницы (keepalive переживает закрытие) */
function flushOnLeave(): void {
  if (uploadTimer !== null) {
    window.clearTimeout(uploadTimer)
    uploadTimer = null
  }
  if (dirty && status === 'ready') void uploadNow(true)
}

function onLocalWrite(): void {
  if (adopting) return
  dirty = true
  if (status === 'ready') scheduleUpload()
}

/**
 * Инициализация (один раз, при старте игры рядом с initVK).
 * Подпись берётся из URL — bridge ждать не нужно.
 */
export function initCloudSave(): void {
  if (booted) return
  booted = true
  if (typeof window === 'undefined') return
  if (!cloudApplicable()) {
    setStatus('off', 'off')
    return
  }
  window.addEventListener(SAVE_WRITE_EVENT, onLocalWrite)
  window.addEventListener('pagehide', flushOnLeave)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) flushOnLeave()
  })
  void restoreFromCloud()
}

/** Ручная выгрузка из настроек («СИНХРОНИЗИРОВАТЬ СЕЙЧАС») */
export function syncCloudNow(): void {
  if (status !== 'ready') return
  dirty = true
  if (uploadTimer !== null) {
    window.clearTimeout(uploadTimer)
    uploadTimer = null
  }
  void uploadNow()
}
