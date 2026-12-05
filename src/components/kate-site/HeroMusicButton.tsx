"use client";

import { useEffect, useState } from "react";

/**
 * Большая отдельная CTA-кнопка в hero: «слушать нашу песню».
 * Диспатчит window-событие 'katya:play-music', которое MusicPlayer слушает.
 * Слушает 'katya:music-started' чтобы понять, что музыка заиграла.
 */
export default function HeroMusicButton() {
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const onStarted = () => setStarted(true);
    const onPaused = () => setStarted(false);
    window.addEventListener("katya:music-started", onStarted);
    // Простой опрос состояния раз в секунду (на случай паузы через плеер)
    const interval = setInterval(() => {
       
      const playBtn = document.querySelector('[aria-label="Пауза"]');
      setStarted(!!playBtn);
    }, 800);
    return () => {
      window.removeEventListener("katya:music-started", onStarted);
      window.removeEventListener("katya:music-paused", onPaused);
      clearInterval(interval);
    };
  }, []);

  function handleClick() {
    window.dispatchEvent(new CustomEvent("katya:play-music"));
  }

  return (
    <button
      onClick={handleClick}
      className="hero-cta group relative inline-flex items-center justify-center gap-3 px-8 py-4 sm:px-10 sm:py-5 rounded-full overflow-hidden transition-transform hover:scale-[1.04] active:scale-[0.98]"
      aria-label={started ? "Музыка играет — спасибо" : "Слушать нашу песню"}
    >
      {/* Внутренний фон кнопки */}
      <span className="hero-cta-bg absolute inset-0 -z-10" aria-hidden />

      {/* Пульсирующее кольцо */}
      {!started && (
        <span className="absolute inset-0 rounded-full -z-20" aria-hidden>
          <span className="hero-cta-ring block w-full h-full rounded-full" />
        </span>
      )}

      <span className={`text-2xl ${started ? "twinkle" : ""}`} aria-hidden>
        {started ? "♥" : "♫"}
      </span>
      <span className="hand text-xl sm:text-2xl text-cream text-glow whitespace-nowrap">
        {started ? "играет наша песня" : "слушать нашу песню"}
      </span>
      <span className="text-lg" aria-hidden>{started ? "❚❚" : "►"}</span>
    </button>
  );
}
