'use client'

/**
 * GAME SHELL (0.0.86) — лёгкая оболочка игровой страницы, разгружает старт.
 *
 * Проблема: раньше page.tsx статично импортировал PopcornGame (~11k строк
 * кода + framer-motion) — весь маршрут уезжал одним тяжёлым чанком, и до
 * первого экрана приходилось ждать загрузки/гидрации ВСЕЙ игры. В VK было
 * вдвойне обидно: системный спиннер VK висит до VKWebAppInit, а тот
 * отправлялся из глубины игрового компонента — минуты ожидания.
 *
 * Решение:
 *  1. Оболочка крошечная — рендерится мгновенно, сразу показывает лоадер;
 *  2. VKWebAppInit отправляется из оболочки ДО загрузки игрового чанка —
 *     спиннер VK исчезает почти сразу (initVK() идемотичен: игровой
 *     компонент позже получит уже инициализированный bridge);
 *  3. Сама игра догружается отдельным чанком через next/dynamic —
 *     первый кадр больше не заблокирован тяжёлым бандлом.
 *
 * BootScreens (лого студии + дисклеймер) рендерятся здесь же — вне VK они
 * честно перекрывают лоадер, пока игра догружается под ними.
 */

import dynamic from 'next/dynamic'
import { useEffect } from 'react'
import { initVK } from '@/lib/game/vk'
import { BootScreens } from '@/components/game/boot-screens'

/** Мгновенный лоадер: виден, пока едет чанк игры */
function GameLoader() {
  return (
    <div
      className="fixed inset-0 z-[99998] flex flex-col items-center justify-center gap-4 select-none"
      style={{
        background: 'radial-gradient(120% 120% at 50% 0%, #3d0d33 0%, #2a0923 55%, #1c0517 100%)',
      }}
      role="status"
      aria-live="polite"
      aria-label="Игра загружается"
    >
      <style>{`
        @keyframes pp-shell-pop { 0%, 100% { transform: scale(1) } 50% { transform: scale(1.12) } }
        @keyframes pp-shell-spin { to { transform: rotate(360deg) } }
      `}</style>
      {/* Лоадер до загрузки чанка игры: иконка уже в SW CORE — мгновенно из кэша */}
      <img
        src="/icon-192.png"
        alt=""
        aria-hidden
        className="h-16 w-16 rounded-2xl shadow-[0_12px_40px_rgba(0,0,0,0.5)]"
        style={{ animation: 'pp-shell-pop 1.4s ease-in-out infinite' }}
      />
      <span className="font-pixel text-lg tracking-[0.3em] text-[#f6dfa0]/90">P.O.P.</span>
      <span
        aria-hidden
        className="h-6 w-6 rounded-full border-[3px] border-[#f6dfa0]/25 border-t-[#e8952f]"
        style={{ animation: 'pp-shell-spin 0.9s linear infinite' }}
      />
    </div>
  )
}

const PopcornGame = dynamic(
  () => import('@/components/game/popcorn-game').then((m) => m.PopcornGame),
  {
    ssr: false,
    loading: GameLoader,
  },
)

export function GameShell() {
  /* VK-инициализация — сразу, не дожидаясь игрового чанка (спиннер VK уходит раньше) */
  useEffect(() => {
    void initVK()
  }, [])

  return (
    <>
      <PopcornGame />
      <BootScreens />
    </>
  )
}
