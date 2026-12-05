import Gallery from "@/components/kate-site/Gallery";
import MusicPlayer from "@/components/kate-site/MusicPlayer";
import FloatingHearts from "@/components/kate-site/FloatingHearts";
import SideEndearment from "@/components/kate-site/SideEndearment";
import HeroMusicButton from "@/components/kate-site/HeroMusicButton";
import SiteLinkButton from "@/components/kate-site/SiteLinkButton";

/**
 * ЛЕОПАРДОВНА — сайт-открытка для Кати.
 * Перенесена из отдельного проекта «Катерина · сайт-открытка» один в один:
 * контент не менялся. Отличие каркаса: фон-«шкура» и виньетка живут внутри
 * .kate-root (isolated stacking context), контент — в .kate-content над ними.
 */
export default function KatePage() {
  return (
    <main className="kate-root">
      {/* Фон леопард + виньетка — под контентом, внутри .kate-root */}
      <div className="leopard-bg" aria-hidden />
      <div className="leopard-vignette" aria-hidden />

      <div className="kate-content">
        <FloatingHearts />

        {/* HERO */}
        <section className="relative min-h-[88vh] flex flex-col items-center justify-center px-4 py-16 text-center fade-rise">
          <div className="max-w-4xl">
            <p className="hand text-2xl sm:text-3xl text-royal-glow text-glow mb-3">
              для моей любимой
            </p>

            <h1 className="gothic violet-text text-glow text-5xl sm:text-7xl md:text-8xl leading-tight">
              Катерина
            </h1>
            <h2 className="gothic gold-text text-3xl sm:text-5xl md:text-6xl mt-2">
              Катя · Леопольдовна
            </h2>

            <div className="divider-ornate my-8 max-w-md mx-auto">
              <span>❦</span>
            </div>

            <p className="gothic-up text-base sm:text-xl text-cream/90 tracking-wider">
              мы вместе · я рядом · всё хорошо
            </p>
            <p className="hand text-4xl sm:text-6xl md:text-7xl violet-text text-glow mt-4">
              навсегда!!!
            </p>

            {/* Знаки зодиака: Овен + Близнецы */}
            <div className="mt-10 flex items-center justify-center gap-6 sm:gap-10">
              <div className="flex flex-col items-center">
                <span className="zodiac-glyph" title="Овен">♈</span>
                <span className="hand text-base sm:text-lg text-cream/80 mt-2">овен</span>
              </div>
              <span className="gothic text-2xl sm:text-3xl gold-text text-glow">∞</span>
              <div className="flex flex-col items-center">
                <span className="zodiac-glyph" title="Близнецы">♊</span>
                <span className="hand text-base sm:text-lg text-cream/80 mt-2">близнецы</span>
              </div>
            </div>

            <p className="mt-6 text-cream/70 italic text-sm sm:text-base max-w-lg mx-auto">
              огонь и воздух — вместе горим ярко
            </p>

            {/* Отдельная CTA-кнопка: «слушать нашу песню» */}
            <div className="mt-10 flex flex-col items-center gap-3">
              <HeroMusicButton />
              <p className="hand text-sm text-cream/60 text-center">
                нажми — заиграет наша мелодия
              </p>
            </div>
          </div>
        </section>

        {/* ТЕЗИСЫ */}
        <section className="relative px-4 py-16 max-w-5xl mx-auto fade-rise">
          <div className="ornate-frame px-6 py-10 sm:px-12 sm:py-14">
            <h2 className="gothic text-3xl sm:text-5xl text-center violet-text text-glow mb-8">
              мои тезисы о тебе
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8 mt-6">
              <ThesisCard glyph="♛" title="Котичковна" line="лёгкая, как котик с подоконника" />
              <ThesisCard glyph="♥" title="Любими" line="та, кого выбираю каждый день" />
              <ThesisCard glyph="✦" title="Моя радость" line="солнце, даже когда за окном дождь" />
            </div>

            <div className="divider-ornate my-8 max-w-md mx-auto">
              <span>❦</span>
            </div>

            <p className="hand text-2xl sm:text-3xl text-center text-cream text-glow leading-relaxed">
              «Катерина, Катя, Леопольдовна —<br />
              мы вместе. я рядом. всё хорошо!<br />
              навсегда!!!»
            </p>
          </div>
        </section>

        {/* ГАЛЕРЕЯ */}
        <section className="relative px-4 py-16 max-w-7xl mx-auto fade-rise">
          <h2 className="gothic text-4xl sm:text-6xl text-center violet-text text-glow mb-2">
            наш альбом
          </h2>
          <p className="hand text-xl sm:text-2xl text-center text-cream/70 mb-10">
            кадры, где мы — это мы
          </p>
          <Gallery />
        </section>

        {/* ФИНАЛ */}
        <section className="relative px-4 py-24 text-center fade-rise">
          <div className="ornate-frame max-w-2xl mx-auto px-6 py-12">
            <p className="gothic-up text-sm sm:text-base text-cream/70 tracking-widest mb-4">
              и всё-таки
            </p>
            <p className="hand text-5xl sm:text-7xl gold-text text-glow leading-tight">
              сами лучши
            </p>
            <p className="hand text-2xl sm:text-3xl violet-text text-glow mt-4">
              мы — самые лучшие
            </p>

            <div className="divider-ornate my-8 max-w-xs mx-auto">
              <span>❦</span>
            </div>

            <p className="gothic italic text-xl sm:text-2xl text-cream/90">
              я рядом. всегда. навсегда.
            </p>
            <p className="hand text-3xl sm:text-4xl violet-text text-glow mt-3">
              ♥
            </p>
          </div>
        </section>

        <footer className="relative px-4 py-10 text-center">
          <div className="flex flex-col items-center gap-5">
            {/* Отдельная кнопка-ссылка на основной сайт */}
            <SiteLinkButton />
            <p className="text-cream/50 text-sm hand">
              сделано с любовью · для Кати · {new Date().getFullYear()}
            </p>
          </div>
        </footer>

        {/* Музыкальный плеер */}
        <MusicPlayer />

        {/* Боковая надпись «Кисенька · сладкий · моя радость» */}
        <SideEndearment />
      </div>
    </main>
  );
}

function ThesisCard({ glyph, title, line }: { glyph: string; title: string; line: string }) {
  return (
    <div className="text-center px-2">
      <div className="text-4xl sm:text-5xl gold-text text-glow mb-2 gothic" aria-hidden>
        {glyph}
      </div>
      <h3 className="gothic text-2xl sm:text-3xl violet-text text-glow mb-2">
        {title}
      </h3>
      <p className="text-cream/80 text-base sm:text-lg italic leading-snug">
        {line}
      </p>
    </div>
  );
}
