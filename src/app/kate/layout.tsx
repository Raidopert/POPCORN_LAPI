import type { Metadata } from "next";
import { Cormorant_Garamond, Marck_Script, PT_Serif, Pirata_One } from "next/font/google";
import "./kate.css";

/**
 * ЛЕОПАРДОВНА (/kate) — личный сайт-открытка для Кати (Kate HeyNANAhey).
 *
 * Шрифты открыточки подключены ЗДЕСЬ (а не в корневом layout), чтобы
 * четыре woff2 не грузились ни на игре, ни на студии — только на
 * самой открытке. Переменные шрифтов наследуются вниз, стили в
 * kate.css подхватывают их через var(--font-*).
 */

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["cyrillic", "latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const marck = Marck_Script({
  variable: "--font-marck",
  subsets: ["cyrillic", "latin"],
  weight: ["400"],
  display: "swap",
});

const ptSerif = PT_Serif({
  variable: "--font-pt",
  subsets: ["cyrillic", "latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const pirata = Pirata_One({
  variable: "--font-pirata",
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Катерина · Леопардовна · мы вместе · навсегда",
  description: "Личный сайт-открытка: леопардовый фон, наш альбом и две мелодии",
  /* Личная страница — вне поиска и вне sitemap студии */
  robots: { index: false, follow: false },
};

export default function KateLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className={`${cormorant.variable} ${marck.variable} ${ptSerif.variable} ${pirata.variable}`}
    >
      {children}
    </div>
  );
}
