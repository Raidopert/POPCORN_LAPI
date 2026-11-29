/**
 * API облачного сейва «POPCORN PAWS» (0.0.85).
 *
 * POST /api/saves { vk, op: 'load' }            → { ok, payload?, ts? }
 * POST /api/saves { vk, op: 'save', payload }   → { ok, stored? }
 *
 * vk — подписанные параметры запуска VK (window.location.search):
 * подпись проверяется на сервере (verifyVKParams, тот же гвард, что у
 * мирового лидерборда) — сохранить/прочитать чужой сейв нельзя.
 *
 * payload — JSON-строка { v, ts, keys: {ключ: значение} } со снапшотом
 * сейва. Сервер строго валидирует (размер, имена ключей, значения) и
 * принимает только более свежий ts — LWW (см. lib/saves-db.ts).
 *
 * Без базы отвечает { ok:false, online:false } — игра живёт локально.
 */

import { NextResponse } from 'next/server'
import { ipHashOf, rateLimit, verifyVKParams } from '@/lib/leaderboard-guard'
import { loadPlayerSave, storePlayerSave } from '@/lib/saves-db'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** Потолок снапшота: 96 ключей × до 20 КБ — с запасом на любые сейвы */
const MAX_PAYLOAD_CHARS = 600_000
const MAX_KEYS = 96
const MAX_VALUE_CHARS = 20_000
const KEY_RE = /^[A-Za-z0-9_.:-]{1,64}$/

/** vk_user_id из проверенных параметров (число > 0) */
function vkIdOf(vk: Record<string, unknown>): number | null {
  const n = Math.floor(Number(vk.vk_user_id))
  return Number.isFinite(n) && n > 0 && n <= 1e10 ? n : null
}

/** Строгая валидация снапшота; возвращает ts (ms) или null */
function parsePayload(raw: unknown): number | null {
  if (typeof raw !== 'string' || !raw || raw.length > MAX_PAYLOAD_CHARS) return null
  try {
    const o = JSON.parse(raw) as Record<string, unknown>
    const ts = Math.floor(Number(o?.ts))
    if (!Number.isFinite(ts) || ts <= 0 || ts > Date.now() + 10 * 60_000) return null
    const keys = o?.keys
    if (!keys || typeof keys !== 'object' || Array.isArray(keys)) return null
    const entries = Object.entries(keys)
    if (entries.length > MAX_KEYS) return null
    for (const [k, v] of entries) {
      if (k.startsWith('!') || !KEY_RE.test(k)) return null
      if (typeof v !== 'string' || v.length > MAX_VALUE_CHARS) return null
    }
    return ts
  } catch {
    return null
  }
}

export async function POST(req: Request) {
  let body: Record<string, unknown>
  try {
    body = (await req.json()) as Record<string, unknown>
  } catch {
    return NextResponse.json({ ok: false, error: 'body' }, { status: 400 })
  }

  /* Подпись VK обязательна: без vk-полей (сайт) сейвы только локальные */
  const vk = body.vk
  if (!vk || typeof vk !== 'object' || !verifyVKParams(vk)) {
    return NextResponse.json({ ok: false, error: 'sign' }, { status: 403 })
  }
  const uid = vkIdOf(vk as Record<string, unknown>)
  if (uid === null) {
    return NextResponse.json({ ok: false, error: 'vk_user_id' }, { status: 400 })
  }

  /* Rate-limit: 90 запросов с IP в час + 40 операций на аккаунт в час */
  if (!rateLimit(ipHashOf(req), 90, 3_600_000)) {
    return NextResponse.json({ ok: false, error: 'rate' }, { status: 429 })
  }
  if (!rateLimit(`psave:${uid}`, 40, 3_600_000, 1200)) {
    return NextResponse.json({ ok: false, error: 'rate' }, { status: 429 })
  }

  const op = body.op
  if (op === 'load') {
    const row = await loadPlayerSave(uid)
    if (row === null) {
      /* пусто или база недоступна — оба случая означают «локальный режим» */
      return NextResponse.json({ ok: true, payload: null })
    }
    return NextResponse.json({ ok: true, payload: row.payload, ts: row.ts })
  }

  if (op === 'save') {
    const ts = parsePayload(body.payload)
    if (ts === null) {
      return NextResponse.json({ ok: false, error: 'payload' }, { status: 400 })
    }
    const res = await storePlayerSave(uid, body.payload as string, ts)
    if (res === null) {
      return NextResponse.json({ ok: false, online: false })
    }
    return NextResponse.json({ ok: true, stored: res === 'stored' })
  }

  return NextResponse.json({ ok: false, error: 'op' }, { status: 400 })
}
