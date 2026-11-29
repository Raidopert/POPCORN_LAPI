/**
 * Облачные сейвы POPCORN PAWS на Prisma (0.0.85).
 *
 * Один VK-аккаунт = один сейв (PlayerSave, ключ vkId). Зачем: localStorage
 * в вебвью VK живёт недолго — клиент чистит хранилище, телефоны меняются,
 * и игрок терял прогресс. Теперь снапшот сейва лежит на сервере, клиент
 * синхронизируется по подписанным параметрам запуска (та же проверка
 * подписи, что у мирового лидерборда — подделать vk_user_id нельзя).
 *
 * Конфликты решает LWW (last-write-wins): у каждой правки есть ts, сервер
 * принимает только более свежую запись (atomic UPDATE ... WHERE ts < new).
 *
 * Без базы (DATABASE_URL) все функции возвращают null: API отвечает
 * { online: false }, игра продолжает жить на локальном сейве устройства.
 *
 * DDL-дубль для автосоздания в Supabase Postgres — как в leaders-db.ts:
 * правка схемы = prisma/schema.prisma + POSTGRES_DDL ОДНОВРЕМЕННО.
 */

import { db } from '@/lib/db'

export interface CloudSaveRow {
  payload: string
  ts: number
}

/* ---------- автосоздание таблиц (Supabase: нулевая настройка) ---------- */

const POSTGRES_DDL: readonly string[] = [
  `CREATE TABLE IF NOT EXISTS "PlayerSave" (
    "vkId" INTEGER NOT NULL,
    "payload" TEXT NOT NULL,
    "ts" TIMESTAMP(3) NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "PlayerSave_pkey" PRIMARY KEY ("vkId")
  )`,
]

let ensurePromise: Promise<void> | null = null

function isPostgresUrl(): boolean {
  return /^postgres(ql)?:/i.test((process.env.DATABASE_URL ?? '').trim())
}

function ensureTables(): Promise<void> {
  if (!isPostgresUrl()) return Promise.resolve()
  if (!ensurePromise) {
    ensurePromise = (async () => {
      for (const sql of POSTGRES_DDL) await db.$executeRawUnsafe(sql)
    })().catch((err) => {
      ensurePromise = null // повтор на следующем запросе
      throw err
    })
  }
  return ensurePromise
}

function dbReady(): boolean {
  return Boolean((process.env.DATABASE_URL ?? '').trim())
}

/* ---------- операции ---------- */

/** Прочитать сейв VK-игрока (null — пусто или база недоступна) */
export async function loadPlayerSave(vkId: number): Promise<CloudSaveRow | null> {
  if (!dbReady()) return null
  try {
    await ensureTables()
    const row = await db.playerSave.findUnique({
      where: { vkId },
      select: { payload: true, ts: true },
    })
    if (!row) return null
    return { payload: row.payload, ts: row.ts.getTime() }
  } catch {
    return null
  }
}

/**
 * Записать сейв, если он СВЕЖЕ хранящегося (LWW). Возвращает 'stored'
 * (записано), 'kept' (на сервере уже новее) или null (нет базы/ошибка).
 */
export async function storePlayerSave(
  vkId: number,
  payload: string,
  ts: number,
): Promise<'stored' | 'kept' | null> {
  if (!dbReady()) return null
  try {
    await ensureTables()
    const date = new Date(ts)
    const upd = await db.playerSave.updateMany({
      where: { vkId, ts: { lt: date } },
      data: { payload, ts: date },
    })
    if (upd.count > 0) return 'stored'
    /* Свежее уже лежит — оставляем серверную версию */
    const exists = await db.playerSave.findUnique({ where: { vkId }, select: { vkId: true } })
    if (exists) return 'kept'
    await db.playerSave.create({ data: { vkId, payload, ts: date } })
    return 'stored'
  } catch (err) {
    console.error('[saves-db] storePlayerSave:', err)
    return null
  }
}
