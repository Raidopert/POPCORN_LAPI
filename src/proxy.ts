/**
 * ПРОКСИ ПО ДОМЕНУ (v0.0.74) — доменная архитектура Raido Pert Studio:
 *
 *   raidopert.ru  /  www.raidopert.ru  →  сайт студии (рендер маршрута /studio)
 *   play.raidopert.ru / *.vercel.app / localhost  →  игра POPCORN PAWS (как раньше)
 *
 * В Next.js 16 файл-конвенция middleware.ts переименована в proxy.ts.
 * Рерайтим ТОЛЬКО корень «/» на студийных хостах: API, ассеты и сам /studio
 * доступны с любого домена — ничего в игре и лидерборде не ломается.
 */

import { NextResponse, type NextRequest } from 'next/server'

const STUDIO_HOSTS = new Set(['raidopert.ru', 'www.raidopert.ru'])

/**
 * CORS для API (0.0.86) — игра на хостинге статики VK.
 * Хостинг VK меняет URL приложения при каждой выкладке (хеш-путь), и
 * статика живёт на его CDN-домене. Вызовы нашего бэкенда (сейвы,
 * лидерборд) оттуда кросс-доменные — браузер требует CORS-разрешение.
 *
 *  - Access-Control-Allow-Origin: * — куки не используются (VK-авторизация
 *    по подписанным параметрам запуска), секреты остаются на сервере;
 *  - OPTIONS (preflight) отвечаем сразу 204, не доходя до роутов;
 *  - /api/kotolut не трогаем — у Кото-лута свои CORS-заголовки в роутах
 *    (игра изолирована, чужие заголовки ей не нужны).
 */
const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Max-Age': '86400',
}

export function proxy(request: NextRequest) {
  const host = (request.headers.get('host') ?? '')
    .toLowerCase()
    .split(':')[0]

  if (STUDIO_HOSTS.has(host) && request.nextUrl.pathname === '/') {
    return NextResponse.rewrite(new URL('/studio', request.url))
  }

  const path = request.nextUrl.pathname
  if (path.startsWith('/api/')) {
    /* preflight — отвечаем сразу, до обработчиков роутов */
    if (request.method === 'OPTIONS') {
      return new NextResponse(null, { status: 204, headers: CORS_HEADERS })
    }
    /* kotolut уже отдаёт свои CORS-заголовки — не дублируем */
    if (!path.startsWith('/api/kotolut/')) {
      const res = NextResponse.next()
      for (const [k, v] of Object.entries(CORS_HEADERS)) {
        if (k !== 'Access-Control-Max-Age') res.headers.set(k, v)
      }
      return res
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/', '/studio', '/api/:path*'],
}
