"use client";

/**
 * Вертикальная плавающая надпись сбоку — «Кисенька сладкий моя радость»
 * На широких экранах: справа по центру, вертикально.
 * На узких: переходит в нижний-правый блок, чтобы не перекрывать контент.
 */
export default function SideEndearment() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed z-30 select-none"
      style={{
        right: "0.5rem",
        top: "50%",
        transform: "translateY(-50%)",
      }}
    >
      {/* Десктоп: вертикальная надпись */}
      <div
        className="hidden md:flex items-center gap-3"
        style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
      >
        <span className="hand text-2xl lg:text-3xl violet-text text-glow whitespace-nowrap tracking-wide">
          Кисенька · сладкий · моя радость
        </span>
        <span className="text-royal-glow text-xl twinkle">❀</span>
      </div>

      {/* Мобильный: компактная плашка внизу-слева */}
      <div className="md:hidden absolute bottom-0 left-0 right-0">
        <div className="player-panel rounded-lg px-3 py-1.5 inline-flex items-center gap-2">
          <span className="text-royal-glow twinkle text-sm">❀</span>
          <span className="hand text-base violet-text text-glow whitespace-nowrap">
            Кисенька · сладкий · моя радость
          </span>
        </div>
      </div>
    </div>
  );
}
