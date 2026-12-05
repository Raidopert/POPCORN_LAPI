"use client";

import { useEffect, useState } from "react";

const PHOTOS = [
  "/kate/photos/photo_01.jpg",
  "/kate/photos/photo_02.jpg",
  "/kate/photos/photo_03.jpg",
  "/kate/photos/photo_04.jpg",
  "/kate/photos/photo_05.jpg",
  "/kate/photos/photo_06.jpg",
  "/kate/photos/photo_07.jpg",
  "/kate/photos/photo_08.jpg",
  "/kate/photos/photo_09.jpg",
  "/kate/photos/photo_10.jpg",
];

export default function Gallery() {
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    if (active === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
      if (e.key === "ArrowRight") setActive((i) => (i === null ? i : (i + 1) % PHOTOS.length));
      if (e.key === "ArrowLeft") setActive((i) => (i === null ? i : (i - 1 + PHOTOS.length) % PHOTOS.length));
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [active]);

  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
        {PHOTOS.map((src, i) => (
          <figure
            key={src}
            className="photo-card aspect-[3/4] fade-rise"
            style={{ animationDelay: `${i * 80}ms` }}
            onClick={() => setActive(i)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setActive(i); } }}
            aria-label={`Фото ${i + 1}`}
          >
            <img src={src} alt={`Наше фото ${i + 1}`} loading="lazy" />
          </figure>
        ))}
      </div>

      {active !== null && (
        <div
          className="lightbox fade-rise"
          onClick={() => setActive(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Просмотр фото"
        >
          <button
            className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 player-btn rounded-full w-11 h-11 text-xl z-10"
            onClick={(e) => { e.stopPropagation(); setActive((i) => (i === null ? i : (i - 1 + PHOTOS.length) % PHOTOS.length)); }}
            aria-label="Предыдущее"
          >‹</button>

          <figure
            className="max-w-[90vw] max-h-[88vh] flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={PHOTOS[active]}
              alt={`Наше фото ${active + 1}`}
              className="max-w-full max-h-[78vh] object-contain rounded-lg border-2 border-royal-glow/60 shadow-[0_0_40px_rgba(216,168,255,0.5)]"
            />
            <p className="mt-3 text-cream/60 text-xs gothic-up">
              {active + 1} / {PHOTOS.length} · Esc — закрыть
            </p>
          </figure>

          <button
            className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 player-btn rounded-full w-11 h-11 text-xl z-10"
            onClick={(e) => { e.stopPropagation(); setActive((i) => (i === null ? i : (i + 1) % PHOTOS.length)); }}
            aria-label="Следующее"
          >›</button>

          <button
            className="absolute top-4 right-4 player-btn rounded-full w-10 h-10 text-base z-10"
            onClick={(e) => { e.stopPropagation(); setActive(null); }}
            aria-label="Закрыть"
          >✕</button>
        </div>
      )}
    </>
  );
}
