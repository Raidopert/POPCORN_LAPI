"use client";

import { useEffect, useState } from "react";

/**
 * Лёгкие плавающие сердечки на фоне. Чисто декоративно.
 */
export default function FloatingHearts() {
  const [hearts, setHearts] = useState<{ id: number; left: number; size: number; dur: number; delay: number; glyph: string }[]>([]);

  useEffect(() => {
    const glyphs = ["♥", "✦", "❀", "✧", "♡"];
    const arr = Array.from({ length: 14 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      size: 12 + Math.random() * 18,
      dur: 9 + Math.random() * 12,
      delay: Math.random() * 12,
      glyph: glyphs[Math.floor(Math.random() * glyphs.length)],
    }));
    /* react-hooks/set-state-in-effect: случайные сердечки генерируются на
       клиенте (SSR их не рисует), setState — на следующем кадре */
    const raf = requestAnimationFrame(() => setHearts(arr));
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div aria-hidden style={{ pointerEvents: "none" }}>
      {hearts.map((h) => (
        <span
          key={h.id}
          className="heart"
          style={{
            left: `${h.left}vw`,
            fontSize: `${h.size}px`,
            animationDuration: `${h.dur}s`,
            animationDelay: `${h.delay}s`,
          }}
        >
          {h.glyph}
        </span>
      ))}
    </div>
  );
}
