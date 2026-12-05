"use client";

/**
 * Кнопка-ссылка на основной домен raidopert.ru.
 * Открывается в новой вкладке, с rel=noopener для безопасности.
 * Подчёркивает «привязку» открытки к основному сайту.
 */
export default function SiteLinkButton() {
  return (
    <a
      href="https://raidopert.ru"
      target="_blank"
      rel="noopener noreferrer"
      className="site-link-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-full transition-transform hover:scale-[1.03] active:scale-[0.98]"
      aria-label="Перейти на raidopert.ru (откроется в новой вкладке)"
      title="raidopert.ru — открыть в новой вкладке"
    >
      <span className="text-base" aria-hidden>♥</span>
      <span className="hand text-base sm:text-lg whitespace-nowrap">
        raidopert.ru
      </span>
      <span className="text-xs opacity-70" aria-hidden>↗</span>
    </a>
  );
}
