/**
 * САЙТ СТУДИИ RAIDO PERT (ᚱ ᛈ) (v0.0.76)
 *
 * Лендинг студии: кто мы, наши игры, контакты.
 * В проде открывается на https://raidopert.ru (см. src/proxy.ts —
 * апекс рерайтим сюда), в деве и на vercel.app доступен на /studio.
 *
 * Бренд: фиолетовый леопард + золото + руны ᚱ ᛈ — те же цвета,
 * что в boot-экранах игры (boot-screens.tsx).
 */

import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Cat,
  Code2,
  Download,
  ExternalLink,
  FileDown,
  Gamepad2,
  Github,
  Globe,
  Heart,
  ImageDown,
  LayoutTemplate,
  LifeBuoy,
  Mail,
  Monitor,
  Music,
  PawPrint,
  Phone,
  Send,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Users,
} from "lucide-react";
import { GAME_VERSION } from "@/lib/game/version";
import { CopyButton } from "@/components/studio/copy-button";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.raidopert.ru"),
  title: "Raido Pert Studio (ᚱ ᛈ) — игры, сделанные ради кошек",
  description:
    "Игровая студия RaidoPert и Kate HeyNANAhey: 8-битные игры, сделанные при помощи ИИ. Наш первый проект — POPCORN PAWS «Кошачий попкорнный Беспредел». Никого не хотим обидеть — только развеселить. Всё ради кошек. 0+",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Raido Pert Studio (ᚱ ᛈ)",
    description:
      "8-битные игры при помощи ИИ. Первый проект — POPCORN PAWS. Всё ради кошек. 0+",
    url: "https://www.raidopert.ru",
    siteName: "Raido Pert Studio",
    locale: "ru_RU",
    type: "website",
    images: [
      {
        url: "https://www.raidopert.ru/boot/logo-kitten-v1.jpg",
        width: 1024,
        height: 1024,
        alt: "Логотип Raido Pert Studio — рыжий котёнок в короне с ведёрком попкорна в золотом лавровом венке",
      },
    ],
  },
};

const pixel = { fontFamily: "var(--font-pixel)" } as const;

const GAMES_URL = "https://play.raidopert.ru";
const RELEASES_URL = "https://github.com/Raidopert/POPCORN_LAPI/releases";
const LICENSE_URL =
  "https://github.com/Raidopert/POPCORN_LAPI/blob/main/LICENSE";

/** Прямые ссылки на установщики в релизе v0.0.84 (GitHub Releases) */
const EXE_URL =
  "https://github.com/Raidopert/POPCORN_LAPI/releases/download/v0.0.84/POPCORN-PAWS-Setup-0.0.84.exe";
const APK_URL =
  "https://github.com/Raidopert/POPCORN_LAPI/releases/download/v0.0.84/POPCORN-PAWS-0.0.84.apk";

/** CatScribbles — вторая программа студии (P2P доска для рисования) */
const CS_WEB_URL = "/catscribbles/";
const CS_REPO_URL = "https://github.com/Raidopert/catscribbles";
const CS_RELEASES_URL = "https://github.com/Raidopert/catscribbles/releases";
const CS_EXE_URL =
  "https://github.com/Raidopert/catscribbles/releases/download/v0.1.0/CATSCRIBBLES-Setup-0.1.0.exe";
const CS_APK_URL =
  "https://github.com/Raidopert/catscribbles/releases/download/v0.1.0/CatScribbles-0.1.0.apk";

/** МузСтудия — третья программа студии (мини-студия для записи треков) */
const MS_WEB_URL = "/muz-studia/";
const MS_REPO_URL = "https://github.com/Raidopert/E_qua_lizer";
const MS_RELEASES_URL = "https://github.com/Raidopert/E_qua_lizer/releases";
const MS_EXE_URL =
  "https://github.com/Raidopert/E_qua_lizer/releases/download/v0.1.0/MUZSTUDIO-Setup-0.1.0.exe";
const MS_APK_URL =
  "https://github.com/Raidopert/E_qua_lizer/releases/download/v0.1.0/MuzStudio-0.1.0.apk";

/** Kate Leopard — прототип мягкого похудения (веб-версия в public/kate-leopard/) */
const KL_WEB_URL = "/kate-leopard/";
const KL_REPO_URL = "https://github.com/Raidopert/KAteLeoPard";
const KL_ZIP_URL =
  "https://github.com/Raidopert/KAteLeoPard/releases/download/v0.5/Kate-Leopard-v0.5.zip";

/** Игра по умолчанию для «исходников» главной игры */
const PP_REPO_URL = "https://github.com/Raidopert/POPCORN_LAPI";

/** Рацион — кабинет нутрициолога (веб-версия в public/nutricia/) */
const NT_WEB_URL = "/nutricia/";
const NT_REPO_URL = "https://github.com/Raidopert/Nutricia-";

/** Единая карточка продукта: одинаковый вид для всех игр и приложений.
    Акцентные цвета и ховеры задаются CSS-переменными (--pc / --pc-hover),
    чтобы Tailwind мог работать с динамическими цветами продуктов. */
type Product = {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  imageW: number;
  imageH: number;
  imageAlt: string;
  accent: string;
  accentHover: string;
  onAccent: string;
  tags: string[];
  primary: { label: string; href: string; icon: "gamepad" | "paw" | "external"; external?: boolean };
  downloads: { label: string; href: string }[];
  sourceLabel: string;
  sourceHref: string;
};

const GAMES: Product[] = [
  {
    id: "popcorn-paws",
    title: "POPCORN PAWS",
    subtitle: "«Кошачий попкорнный Беспредел» (Cat Popcorn Mayhem)",
    description:
      "8-битный рогалик-аркада про рыжих котиков, куницу и рассыпанный попкорн. Бесконечные уровни, боссы, сундучки с перками, мировая таблица лидеров и чиптюн, который ускоряется к концу уровня.",
    image: "/screenshots/desktop-1280x720.png",
    imageW: 1280,
    imageH: 720,
    imageAlt: "POPCORN PAWS: главное меню — живая куница NANA в комнате, логотип P.O.P.",
    accent: "#E24B3B",
    accentHover: "#c93f31",
    onAccent: "#FFF6E6",
    tags: ["Рогалик-аркада", "PWA — ставится на телефон", "VK Mini App", "Windows и Android"],
    primary: { label: "Играть онлайн", href: GAMES_URL, icon: "gamepad", external: true },
    downloads: [
      { label: "Windows · .exe", href: EXE_URL },
      { label: "Android · .apk", href: APK_URL },
    ],
    sourceLabel: "github.com/Raidopert/POPCORN_LAPI",
    sourceHref: PP_REPO_URL,
  },
  {
    id: "koto-lut",
    title: "КОТО-ЛУТ",
    subtitle: "«Лут героя» — айдл-рейд и extract-гача",
    description:
      "Бой идёт сам: рыцарь рубит мобов, а кот Рыбец даёт ауры и комментирует всё происходящее. Из боссов извлекаются духи-обереги, монеты уходят на барахолку Мурзика. Изолированная игра — со своим миром и правилами.",
    image: "/koto-lut/card-1280x720.png",
    imageW: 1280,
    imageH: 720,
    imageAlt: "Кото-Лут: кот Рыбец на троне, рыцарь-слуга и элитный враг на Солнечных Полях",
    accent: "#E24B3B",
    accentHover: "#c93f31",
    onAccent: "#FFF6E6",
    tags: ["Айдл-рейд", "Extract-гача", "Сейв локальный", "Браузерная · 0+"],
    primary: { label: "Играть онлайн", href: "/koto-lut/", icon: "gamepad" },
    downloads: [],
    sourceLabel: "github.com/Raidopert/koto-lut",
    sourceHref: "https://github.com/Raidopert/koto-lut",
  },
  {
    id: "chest-thief",
    title: "СУНДУЧНЫЙ ВОР",
    subtitle: "«Тёмное Фэнтези» — готический кликер-RPG",
    description:
      "Готический кликер-RPG в стиле Diablo и Bloodborne. Души воришку демоническим луком — выпадают ключи, открывай сундуки десяти видов и собирай лут из тысячи предметов семи редкостей. Вторая рука сама рубит демонов в склепе: прокачка, навыки, подземелье, крафт и престиж — всё офлайн.",
    image: "/screenshots/chest-thief-01.png",
    imageW: 1280,
    imageH: 720,
    imageAlt: "Сундучный Вор: готический кликер-RPG — кликер воришки с демоническим луком и поле сундуков",
    accent: "#a855f7",
    accentHover: "#9333ea",
    onAccent: "#FFF6E6",
    tags: ["Кликер-RPG", "Dark Fantasy", "PWA — Android / iOS / ПК", "Офлайн", "1000 предметов · 7 редкостей"],
    primary: { label: "Играть онлайн", href: "/chest-thief/", icon: "gamepad" },
    downloads: [],
    sourceLabel: "github.com/Raidopert/chest-thief-game",
    sourceHref: "https://github.com/Raidopert/chest-thief-game",
  },
  {
    id: "dolina",
    title: "ТИХАЯ ДОЛИНА",
    subtitle: "3D-тамагочи о лесном зверьке",
    description:
      "Спокойный 3D-тамагочи одной рукой: тапай, корми, гуляй. Куница, кот, лис, заяц или ёж живёт своей жизнью — дышит, спит, бродит по локациям и стареет от котёнка до старика. Меняются сезоны и погода, день и ночь идут по реальному времени. Работает офлайн.",
    image: "/dolina/screenshot-1280x720.png",
    imageW: 1280,
    imageH: 720,
    imageAlt: "Тихая долина: 3D-зверёк в лесной поляне и интерфейс заботы — гладить, кормить, играть",
    accent: "#9ccf6e",
    accentHover: "#7db552",
    onAccent: "#2a0923",
    tags: ["3D-тамагочи", "5 зверей", "Сезоны и погода", "PWA офлайн"],
    primary: { label: "Играть онлайн", href: "/dolina/", icon: "gamepad" },
    downloads: [],
    sourceLabel: "github.com/Raidopert/Zabotlivy",
    sourceHref: "https://github.com/Raidopert/Zabotlivy",
  },
  {
    id: "balaclava-rave",
    title: "BALACLAVA RAVE",
    subtitle: "Ритм-игра лондонского андеграунда",
    description:
      "Неон, балаклава и барабанные мелодии. Три дорожки — бас, мелодия, перкуссия — под классику, чиптюн и драм-энд-бейс: жги на клавиатуре, геймпаде или тапом по экрану. Музыка синтезируется прямо в браузере — ни одного аудиофайла.",
    image: "/balaclava-rave/screenshot-1280x720.png",
    imageW: 1280,
    imageH: 720,
    imageAlt: "Balaclava Rave: неоновое меню с балаклавой — классика и публичное достояние",
    accent: "#e879f9",
    accentHover: "#d656db",
    onAccent: "#2a0923",
    tags: ["Ритм-игра", "Web Audio — синтез вживую", "Геймпад + тач", "Браузерная · 0+"],
    primary: { label: "Играть онлайн", href: "/balaclava-rave/", icon: "gamepad" },
    downloads: [],
    sourceLabel: "github.com/Raidopert/BalaclavaRave",
    sourceHref: "https://github.com/Raidopert/BalaclavaRave",
  },
  {
    id: "foodstorator",
    title: "FOODSTORATOR TD",
    subtitle: "Tower defense про еду",
    description:
      "Вредная еда — чипсы, кола, фри — едет по дороге к огромному открытому рту, а на пути стоят башни из здоровой еды: брокколи-пушки, морковные снайперы и чили-огнемёты. Шесть башен с уникальными механиками, девять видов джанк-фуда, 20 волн с боссами и бесконечный режим.",
    image: "/foodstorator/screenshot-menu.png",
    imageW: 1400,
    imageH: 900,
    imageAlt: "FOODSTORATOR TD: меню tower defense про здоровую и вредную еду",
    accent: "#a3e635",
    accentHover: "#84cc16",
    onAccent: "#2a0923",
    tags: ["Tower Defense", "6 башен · 9 врагов", "20 волн + бесконечный", "Векторная графика"],
    primary: { label: "Играть онлайн", href: "/foodstorator/", icon: "gamepad" },
    downloads: [],
    sourceLabel: "github.com/Raidopert/FOODSTORATOR",
    sourceHref: "https://github.com/Raidopert/FOODSTORATOR",
  },
];

const APPS: Product[] = [
  {
    id: "catscribbles",
    title: "CATSCRIBBLES",
    subtitle: "КошачьиЗакорючки · v0.1.0 — P2P-доска для рисования",
    description:
      "P2P-доска для совместного рисования в реальном времени: один создаёт комнату, второй входит по коду, ссылке или QR — и оба рисуют одновременно или по очереди. Без регистрации и без сервера — комнаты эфемерные, штрихи идут напрямую между устройствами.",
    image: "/catscribbles/screenshot-1280x720.png",
    imageW: 1280,
    imageH: 720,
    imageAlt: "CatScribbles: комната рисования — неоновый котик, нарисованный на совместной доске",
    accent: "#E24B3B",
    accentHover: "#c93f31",
    onAccent: "#FFF6E6",
    tags: ["Приложение", "P2P · WebRTC", "До 8 участников", "Релиз v0.1.0"],
    primary: { label: "Открыть веб-версию", href: CS_WEB_URL, icon: "external" },
    downloads: [
      { label: "Windows · .exe", href: CS_EXE_URL },
      { label: "Android · .apk", href: CS_APK_URL },
    ],
    sourceLabel: "github.com/Raidopert/catscribbles",
    sourceHref: CS_REPO_URL,
  },
  {
    id: "muzstudio",
    title: "MUZSTUDIO",
    subtitle: "МузСтудия · v0.1.0 — мини-студия для треков",
    description:
      "Мини-студия в кармане: запиши голос, добавь музыку файлом с устройства и собери трек на пяти дорожках — перетаскивай блоки, обрезай за края, растягивай звук за угол ◢, двигай тон на ±12 полутонов, жми плей. Готовый трек сохраняется в WAV одной кнопкой, проект автосохраняется. Полностью офлайн, без регистрации и облаков.",
    image: "/muz-studia/screenshots/editor-1280x720.png",
    imageW: 1280,
    imageH: 720,
    imageAlt: "МузСтудия — редактор с блоками на пяти дорожках, тёмная тема",
    accent: "#E24B3B",
    accentHover: "#c93f31",
    onAccent: "#FFF6E6",
    tags: ["Приложение", "Офлайн", "5 дорожек", "Windows · Android · Web", "Релиз v0.1.0"],
    primary: { label: "Открыть веб-версию", href: MS_WEB_URL, icon: "external" },
    downloads: [
      { label: "Windows · .exe", href: MS_EXE_URL },
      { label: "Android · .apk", href: MS_APK_URL },
    ],
    sourceLabel: "github.com/Raidopert/E_qua_lizer",
    sourceHref: MS_REPO_URL,
  },
  {
    id: "kate-leopard",
    title: "KATE LEOPARD",
    subtitle: "Мягкое похудение 🐾 · прототип v0.5",
    description:
      "Розовый леопард, кошачьи лапки и золотые блёстки: милое приложение, где вес объясняют гормонами и водой, а не стыдят за еду. Дневник без калорий, «Хочу съесть» с заменами, шаги, вода, марафоны и ПУШИСТЫЕ кнопки. Подростковый режим 13–17 — без дефицитов; серьёзные решения о весе — с врачом.",
    image: "/kate-leopard/screenshot-1280x720.png",
    imageW: 1280,
    imageH: 720,
    imageAlt: "Kate Leopard: главный экран — пушистые розовые карточки, маскот-леопард и нижняя навигация",
    accent: "#FF8FBF",
    accentHover: "#EF6FA5",
    onAccent: "#2a0923",
    tags: ["PWA · офлайн", "Без регистрации", "Данные только на телефоне", "Teen-режим 13–17"],
    primary: { label: "Открыть приложение", href: KL_WEB_URL, icon: "paw" },
    downloads: [{ label: "Архив · .zip (v0.5)", href: KL_ZIP_URL }],
    sourceLabel: "github.com/Raidopert/KAteLeoPard",
    sourceHref: KL_REPO_URL,
  },
  {
    id: "nutricia",
    title: "РАЦИОН",
    subtitle: "Кабинет нутрициолога · v1.0.0",
    description:
      "Приложение для врача-нутрициолога и его клиентов: дневник питания с базой из 120+ продуктов, расчёт калорий и БЖУ по формуле Миффлина-Сан Жеора, меню от врача на день или неделю, контроль веса с графиком динамики и чат с поддержкой фото блюд. Врач видит всех своих клиентов с любого устройства, realtime-обновления сообщений. Данные — на телефоне, синхронизация через Supabase по желанию.",
    image: "/nutricia/icons/icon-512.png",
    imageW: 512,
    imageH: 512,
    imageAlt: "Рацион: голубая иконка с вилкой и ложкой — приложение кабинета нутрициолога",
    accent: "#0EA5E9",
    accentHover: "#0284C7",
    onAccent: "#FFFFFF",
    tags: ["PWA · офлайн", "Без регистрации", "Дневник + меню + чат", "Realtime-синхронизация"],
    primary: { label: "Открыть приложение", href: NT_WEB_URL, icon: "paw" },
    downloads: [],
    sourceLabel: "github.com/Raidopert/Nutricia-",
    sourceHref: NT_REPO_URL,
  },
];

function ProductCard({ p }: { p: Product }) {
  const PrimaryIcon =
    p.primary.icon === "gamepad" ? Gamepad2 : p.primary.icon === "paw" ? PawPrint : ExternalLink;
  return (
    <article
      className="rps-panel rounded-2xl overflow-hidden flex flex-col pc-card"
      style={{ "--pc": p.accent, "--pc-hover": p.accentHover } as CSSProperties}
    >
      <Image
        src={p.image}
        alt={p.imageAlt}
        width={p.imageW}
        height={p.imageH}
        className="w-full aspect-video object-cover"
      />
      <div className="p-5 sm:p-6 flex flex-col gap-3 flex-1">
        <h3 className="text-xl sm:text-2xl font-bold" style={{ ...pixel, color: p.accent }}>
          {p.title}
        </h3>
        <p className="text-sm font-bold text-[#F2E3CF]/90">{p.subtitle}</p>
        <p className="text-sm text-[#F2E3CF]/85">{p.description}</p>
        <div className="flex flex-wrap gap-2 text-xs">
          {p.tags.map((t) => (
            <span key={t} className="pc-tag rounded-full bg-[#2a0923] px-2.5 py-1 text-[#F2E3CF]/85">
              {t}
            </span>
          ))}
        </div>
        <div className="mt-auto pt-2 flex flex-col gap-2">
          <div className="flex flex-wrap gap-2">
            <a
              href={p.primary.href}
              {...(p.primary.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="pc-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 font-bold transition-colors"
              style={{ color: p.onAccent }}
            >
              <PrimaryIcon className="size-4" aria-hidden />
              {p.primary.label}
            </a>
            {p.downloads.map((d) => (
              <a
                key={d.label}
                href={d.href}
                className="pc-ghost inline-flex items-center gap-2 rounded-xl px-4 py-2.5 font-bold transition-colors"
              >
                <Download className="size-4" aria-hidden />
                {d.label}
              </a>
            ))}
          </div>
          <p className="text-xs text-[#F2E3CF]/60">
            Исходники: {""}
            <a className="rps-a" href={p.sourceHref} target="_blank" rel="noopener noreferrer">
              {p.sourceLabel}
            </a>
          </p>
        </div>
      </div>
    </article>
  );
}

/** Веб-сайты студии: разработка, создание, поддержка, вёрстка.
    Отдельные работы — внешние сайты, с ними изоляция: они не связаны
    с играми и приложениями студии ни сюжетом, ни ссылками. */
const WEB_SERVICES = [
  { icon: Code2, t: "Разработка", d: "сайт с нуля: структура, код, запуск" },
  { icon: Sparkles, t: "Создание", d: "дизайн и контент под ключ" },
  { icon: LayoutTemplate, t: "Вёрстка", d: "адаптивно: телефон, планшет, ПК" },
  { icon: LifeBuoy, t: "Поддержка", d: "после запуска не бросаем" },
] as const;

const WEBSITES = [
  {
    domain: "PROGOVORIT.RU",
    href: "https://progovorit.ru",
    subtitle: "Личный сайт психолога Ирины Дрейт",
    description:
      "Только индивидуальные консультации: тревога, отношения, самооценка, выгорание. Онлайн на русском — из любой точки мира, офлайн — в Ростове-на-Дону. Первое знакомство 20 минут — бесплатно.",
    tags: ["Лендинг", "SEO и schema.org", "Яндекс.Метрика", "Поддержка"],
    accent: "#C5E1A5",
    accentHover: "#B4D492",
    onAccent: "#1F2A14",
  },
  {
    domain: "VARDSTROI.TECH",
    href: "https://vardstroi.tech",
    subtitle: "Промышленное строительство",
    description:
      "Сайт компании: заводы, склады, ангары — под ключ. Уже сейчас — тёмная презентация «скоро открытие» с фирменным стилем; полная версия в работе.",
    tags: ["Корпоративный сайт", "Фирменный стиль", "Скоро открытие"],
    accent: "#FFC400",
    accentHover: "#E6B000",
    onAccent: "#14100A",
  },
];

/** Пресс-кит: файлы лежат в public/studio/presskit/ */
const PRESSKIT_DIR = "/studio/presskit";

/** Тексты для прессы — те же, что внутри PRESS-KIT.txt */
const PRESS_SHORT =
  "POPCORN PAWS «Кошачий попкорнный Беспредел» — 8-битный рогалик-аркада про рыжих котиков, куницу и рассыпанный попкорн. Бесплатно, 0+.";
const PRESS_LONG =
  "POPCORN PAWS — бесконечный 8-битный рогалик-аркада про рыжих котиков и рассыпанный попкорн. Куница Лана таскает вкусняшки с кухни, а котики мешают ей как могут: бесконечные уровни, боссы каждые пять уровней (Малыш, Мега-Голубь, Лана-воровка, Лев и финальный Онлифансий), сундучки с перками, прокачка, леопардовый лут, боссовые баночки с эффектами и обмен 3→1: продай три одинаковых — получи вещь классом выше. Рекорды летят в мировую таблицу лидеров, чиптюн ускоряется к концу уровня. Игра сделана при помощи ИИ: код, графика и музыка — с ИИ-инструментами, идеи, стиль и любовь к котикам — только наши. Никого не хотим обидеть — только развеселить. Всё ради кошек. И немного ради попкорна.";

/** JSON-LD: структурированные данные о студии для поисковиков (Google/Яндекс).
    Все данные — публичные, с раздела «КОНТАКТЫ» этого же лендинга. */
const ORG_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://www.raidopert.ru/#organization",
      name: "Raido Pert Studio",
      alternateName: "RaidoPert Studio",
      url: "https://www.raidopert.ru/",
      logo: {
        "@type": "ImageObject",
        url: "https://www.raidopert.ru/boot/logo-kitten-v1.jpg",
        width: 1024,
        height: 1024,
      },
      image: "https://www.raidopert.ru/boot/logo-kitten-v1.jpg",
      email: "raidopert@gmail.com",
      telephone: "+7-908-190-46-75",
      founders: [
        { "@type": "Person", name: "RaidoPert", url: "https://vk.ru/raido_pert" },
        { "@type": "Person", name: "Kate HeyNANAhey" },
      ],
      sameAs: [
        "https://vk.ru/raido_pert",
        "https://vk.ru/club243375070",
        "https://github.com/Raidopert",
        "https://play.raidopert.ru/",
      ],
    },
    {
      "@type": "WebSite",
      "@id": "https://www.raidopert.ru/#website",
      url: "https://www.raidopert.ru/",
      name: "Raido Pert Studio",
      inLanguage: "ru-RU",
      publisher: { "@id": "https://www.raidopert.ru/#organization" },
    },
  ],
} as const;

export default function StudioPage() {
  return (
    <div className="min-h-screen flex flex-col text-[#FFF6E6] rps-site">
      <style>{`
        .rps-site { background-color: #1c0517; }
        .rps-leopard {
          background-image:
            radial-gradient(circle at 12% 18%, rgba(112,48,98,.5) 0 18px, rgba(58,20,50,.5) 19px 24px, transparent 25px),
            radial-gradient(circle at 34% 62%, rgba(96,40,84,.45) 0 22px, rgba(52,16,44,.45) 23px 29px, transparent 30px),
            radial-gradient(circle at 72% 24%, rgba(112,48,98,.4) 0 16px, rgba(58,20,50,.4) 17px 21px, transparent 22px),
            radial-gradient(circle at 88% 74%, rgba(96,40,84,.42) 0 20px, rgba(52,16,44,.42) 21px 26px, transparent 27px),
            radial-gradient(circle at 52% 88%, rgba(112,48,98,.35) 0 17px, rgba(58,20,50,.35) 18px 23px, transparent 24px),
            radial-gradient(circle at 8% 84%, rgba(96,40,84,.4) 0 15px, rgba(52,16,44,.4) 16px 20px, transparent 21px),
            radial-gradient(120% 120% at 50% 0%, #3d0d33 0%, #2a0923 55%, #1c0517 100%);
        }
        .rps-panel { background: rgba(61,13,51,.55); border: 1px solid rgba(232,185,92,.28); }
        .rps-gold-text {
          background: linear-gradient(180deg,#F4D489 0%, #E8B95C 55%, #C98F3C 100%);
          -webkit-background-clip: text; background-clip: text; color: transparent;
        }
        @keyframes rps-float { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-8px) } }
        .rps-float { animation: rps-float 5s ease-in-out infinite; }
        .rps-a { color: #F4D489; text-decoration: underline; text-underline-offset: 3px; }
        .rps-a:hover { color: #FFDF9E; }
        /* Единая карточка продукта: акцентный цвет приходит CSS-переменной --pc */
        .pc-primary { background: var(--pc); }
        .pc-primary:hover { background: var(--pc-hover); }
        .pc-ghost { border: 1px solid color-mix(in srgb, var(--pc) 55%, transparent); }
        .pc-ghost:hover { background: color-mix(in srgb, var(--pc) 12%, transparent); }
        .pc-tag { border: 1px solid color-mix(in srgb, var(--pc) 30%, transparent); }
      `}</style>

      {/* JSON-LD: данные о студии для Google/Яндекса */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ORG_JSON_LD) }}
      />

      {/* ШАПКА */}
      <header className="sticky top-0 z-40 border-b border-[#E8B95C]/25 backdrop-blur-md bg-[#1c0517]/80">
        <div className="mx-auto max-w-5xl w-full px-4 py-3 flex items-center gap-3">
          <Image
            src="/boot/logo-kitten-v1.jpg"
            alt="Логотип Raido Pert Studio — рыжий котёнок в короне с попкорном"
            width={44}
            height={44}
            className="rounded-full border border-[#E8B95C]/60"
          />
          <span className="font-bold tracking-wide text-lg rps-gold-text" style={pixel}>
            RAIDO PERT STUDIO
          </span>
          <nav aria-label="Разделы сайта" className="ml-auto hidden lg:flex items-center gap-4 text-sm">
            <a className="hover:text-[#F4D489] transition-colors" href="#games">Игры</a>
            <a className="hover:text-[#F4D489] transition-colors" href="#download">Скачать</a>
            <a className="hover:text-[#F4D489] transition-colors" href="#about">О студии</a>
            <a className="hover:text-[#F4D489] transition-colors" href="#programs">Программы</a>
            <a className="hover:text-[#F4D489] transition-colors" href="#websites">Сайты</a>
            <Link className="hover:text-[#F4D489] transition-colors" href="/studio/internal">Разработка</Link>
            <a className="hover:text-[#F4D489] transition-colors" href="#presskit">Press-kit</a>
            <a className="hover:text-[#F4D489] transition-colors" href="#contacts">Контакты</a>
            {/* Леопардовна — личная страница-открытка Кати (не часть каталога студии) */}
            <Link
              className="ml-1 inline-flex items-center gap-1 rounded-full border border-[#b07bd4]/50 bg-[#6a2c91]/25 px-3 py-1 text-[#d8a8ff] hover:bg-[#6a2c91]/45 hover:text-[#f0d8ff] transition-colors"
              href="/kate"
              title="Личная страница-открытка"
            >
              Леопардовна
            </Link>
          </nav>
          <nav aria-label="Разделы сайта — компактно" className="ml-auto hidden sm:flex lg:hidden items-center gap-4 text-sm">
            <a className="hover:text-[#F4D489] transition-colors" href="#games">Игры</a>
            <a className="hover:text-[#F4D489] transition-colors" href="#download">Скачать</a>
            <a className="hover:text-[#F4D489] transition-colors" href="#programs">Программы</a>
            <a className="hover:text-[#F4D489] transition-colors" href="#websites">Сайты</a>
            <a className="hover:text-[#F4D489] transition-colors" href="#contacts">Контакты</a>
            <Link
              className="inline-flex items-center rounded-full border border-[#b07bd4]/50 bg-[#6a2c91]/25 px-2.5 py-1 text-[#d8a8ff] hover:bg-[#6a2c91]/45 hover:text-[#f0d8ff] transition-colors"
              href="/kate"
              title="Личная страница-открытка"
            >
              Леопардовна
            </Link>
          </nav>
          <a
            href="#download"
            aria-label="Скачать игру"
            className="ml-auto sm:hidden inline-flex items-center justify-center rounded-xl border border-[#E8B95C]/60 hover:bg-[#E8B95C]/10 p-2.5 transition-colors"
          >
            <Download className="size-5" aria-hidden />
          </a>
          {/* Леопардовна на самых узких экранах: навигация скрыта — даём иконку */}
          <Link
            href="/kate"
            aria-label="Леопардовна — личная страница-открытка"
            title="Леопардовна — личная страница-открытка"
            className="sm:hidden inline-flex items-center justify-center rounded-xl border border-[#b07bd4]/50 bg-[#6a2c91]/25 hover:bg-[#6a2c91]/45 text-[#d8a8ff] p-2.5 transition-colors"
          >
            <Heart className="size-5" aria-hidden />
          </Link>
          <a
            href="#games"
            className="sm:ml-4 inline-flex items-center gap-2 rounded-xl bg-[#E24B3B] hover:bg-[#c93f31] px-3 py-2 text-sm font-bold transition-colors"
          >
            <Gamepad2 className="size-4" aria-hidden />
            Проекты
          </a>
        </div>
      </header>

      <main className="flex-1">
        {/* ГЕРОЙ */}
        <section className="rps-leopard">
          <div className="mx-auto max-w-5xl w-full px-4 py-14 sm:py-20 flex flex-col items-center text-center gap-6">
            <p className="text-[#E8B95C] tracking-[0.35em] text-sm sm:text-base" style={pixel}>
              ᚱ &nbsp;ᛈ&nbsp; РАЙДО · ПЕРТ &nbsp;ᛈ&nbsp; ᚱ
            </p>
            <Image
              src="/boot/logo-kitten-v1.jpg"
              alt="Логотип Raido Pert Studio — рыжий котёнок в золотой короне с ведёрком попкорна в золотом лавровом венке"
              width={192}
              height={192}
              priority
              className="rounded-full border-4 border-[#E8B95C]/70 shadow-[0_0_60px_rgba(232,185,92,.25)] rps-float"
            />
            <h1 className="text-4xl sm:text-6xl font-bold rps-gold-text" style={pixel}>
              RAIDO PERT STUDIO
            </h1>
            <p className="max-w-2xl text-base sm:text-lg text-[#F2E3CF]/90">
              Небольшая студия двух котолюбов. Делаем 8-битные игры и кошачьи
              приложения при помощи ИИ — весело, кайфово и по-семейному. Все
              проекты помечены <span className="font-bold text-[#E8B95C]">0+</span>:
              в них может играть кто угодно.
            </p>
            <div className="flex flex-wrap justify-center gap-2 text-xs sm:text-sm">
              <span className="rps-panel rounded-full px-3 py-1.5 inline-flex items-center gap-1.5">
                <ShieldCheck className="size-4 text-[#E8B95C]" aria-hidden /> 0+ для всей семьи
              </span>
              <span className="rps-panel rounded-full px-3 py-1.5 inline-flex items-center gap-1.5">
                <Sparkles className="size-4 text-[#E8B95C]" aria-hidden /> Сделано с помощью ИИ
              </span>
              <span className="rps-panel rounded-full px-3 py-1.5 inline-flex items-center gap-1.5">
                <Cat className="size-4 text-[#E8B95C]" aria-hidden /> Всё ради кошек
              </span>
            </div>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <a
                href="#games"
                className="inline-flex items-center gap-2 rounded-xl bg-[#E24B3B] hover:bg-[#c93f31] px-5 py-3 font-bold transition-colors"
              >
                <Gamepad2 className="size-5" aria-hidden />
                Смотреть проекты
              </a>
              <a
                href="#download"
                className="inline-flex items-center gap-2 rounded-xl border border-[#E8B95C]/60 hover:bg-[#E8B95C]/10 px-5 py-3 font-bold transition-colors"
              >
                <Download className="size-5" aria-hidden />
                Все скачивания
              </a>
            </div>
          </div>
        </section>

        {/* ИГРЫ — все шесть игр в одинаковых карточках */}
        <section id="games" aria-labelledby="games-title" className="mx-auto max-w-5xl w-full px-4 py-14 scroll-mt-20">
          <h2 id="games-title" className="text-3xl sm:text-4xl font-bold rps-gold-text mb-2" style={pixel}>
            НАШИ ИГРЫ
          </h2>
          <p className="text-[#F2E3CF]/80 mb-8">
            Шесть игр студии — у каждой есть онлайн-версия прямо в браузере,
            у POPCORN PAWS есть ещё и установщики на ПК и Android. Под каждой
            карточкой — кнопки запуска, скачивания и ссылка на исходники.
          </p>

          <div className="grid gap-6 md:grid-cols-3 items-stretch">
            {GAMES.map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </div>
        </section>

        {/* СКАЧАТЬ — общий хаб установщиков всех проектов студии */}
        <section id="download" aria-labelledby="download-title" className="border-y border-[#E8B95C]/20 bg-[#2a0923]/60 scroll-mt-20">
          <div className="mx-auto max-w-5xl w-full px-4 py-14">
            <h2 id="download-title" className="text-3xl sm:text-4xl font-bold rps-gold-text mb-2" style={pixel}>
              СКАЧАТЬ
            </h2>
            <p className="text-[#F2E3CF]/80 mb-8">
              Установщики всех проектов студии — прямые ссылки из актуальных
              релизов GitHub, без поиска по блоку «Assets». Онлайн-версии на
              карточках выше всегда свежие.
            </p>

            <div className="grid gap-4 md:grid-cols-2">
              {/* POPCORN PAWS v0.0.84 */}
              <article className="rps-panel rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center gap-4">
                <Image
                  src="/boot/logo-kitten-v1.jpg"
                  alt="Эмблема Raido Pert Studio — рыжий котёнок в короне с попкорном"
                  width={44}
                  height={44}
                  className="rounded-xl border border-[#E8B95C]/40 shrink-0"
                />
                <div className="flex-1 min-w-0 text-center sm:text-left">
                  <p className="font-bold text-[#E8B95C]">
                    POPCORN PAWS <span className="text-xs font-normal text-[#F2E3CF]/60">· v{GAME_VERSION}</span>
                  </p>
                  <p className="text-sm text-[#F2E3CF]/75">Рогалик-аркада · Windows и Android</p>
                </div>
                <div className="shrink-0 flex flex-wrap justify-center gap-2">
                  <a href={EXE_URL} className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8B95C]/60 hover:bg-[#E8B95C]/10 px-3 py-2 text-sm font-bold transition-colors">
                    <Download className="size-4" aria-hidden /> .exe
                  </a>
                  <a href={APK_URL} className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8B95C]/60 hover:bg-[#E8B95C]/10 px-3 py-2 text-sm font-bold transition-colors">
                    <Download className="size-4" aria-hidden /> .apk
                  </a>
                  <a href={GAMES_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8B95C]/60 hover:bg-[#E8B95C]/10 px-3 py-2 text-sm font-bold transition-colors">
                    <Gamepad2 className="size-4" aria-hidden /> Играть
                  </a>
                </div>
              </article>

              {/* CATSCRIBBLES v0.1.0 */}
              <article className="rps-panel rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center gap-4">
                <Image
                  src="/catscribbles/icon-192.png"
                  alt="Иконка CatScribbles — неоновая закорючка"
                  width={44}
                  height={44}
                  className="rounded-xl border border-[#E8B95C]/40 shrink-0"
                />
                <div className="flex-1 min-w-0 text-center sm:text-left">
                  <p className="font-bold text-[#E8B95C]">
                    CATSCRIBBLES <span className="text-xs font-normal text-[#F2E3CF]/60">· v0.1.0</span>
                  </p>
                  <p className="text-sm text-[#F2E3CF]/75">P2P-доска для рисования · Windows и Android</p>
                </div>
                <div className="shrink-0 flex flex-wrap justify-center gap-2">
                  <a href={CS_EXE_URL} className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8B95C]/60 hover:bg-[#E8B95C]/10 px-3 py-2 text-sm font-bold transition-colors">
                    <Download className="size-4" aria-hidden /> .exe
                  </a>
                  <a href={CS_APK_URL} className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8B95C]/60 hover:bg-[#E8B95C]/10 px-3 py-2 text-sm font-bold transition-colors">
                    <Download className="size-4" aria-hidden /> .apk
                  </a>
                  <a href={CS_WEB_URL} className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8B95C]/60 hover:bg-[#E8B95C]/10 px-3 py-2 text-sm font-bold transition-colors">
                    <ExternalLink className="size-4" aria-hidden /> Открыть
                  </a>
                </div>
              </article>

              {/* MUZSTUDIO v0.1.0 */}
              <article className="rps-panel rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center gap-4">
                <Image
                  src="/muz-studia/icon-192.png"
                  alt="Иконка МузСтудии — пять цветных полос эквалайзера"
                  width={44}
                  height={44}
                  className="rounded-xl border border-[#E8B95C]/40 shrink-0"
                />
                <div className="flex-1 min-w-0 text-center sm:text-left">
                  <p className="font-bold text-[#E8B95C]">
                    MUZSTUDIO <span className="text-xs font-normal text-[#F2E3CF]/60">· v0.1.0</span>
                  </p>
                  <p className="text-sm text-[#F2E3CF]/75">Мини-студия треков · Windows и Android</p>
                </div>
                <div className="shrink-0 flex flex-wrap justify-center gap-2">
                  <a href={MS_EXE_URL} className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8B95C]/60 hover:bg-[#E8B95C]/10 px-3 py-2 text-sm font-bold transition-colors">
                    <Download className="size-4" aria-hidden /> .exe
                  </a>
                  <a href={MS_APK_URL} className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8B95C]/60 hover:bg-[#E8B95C]/10 px-3 py-2 text-sm font-bold transition-colors">
                    <Download className="size-4" aria-hidden /> .apk
                  </a>
                  <a href={MS_WEB_URL} className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8B95C]/60 hover:bg-[#E8B95C]/10 px-3 py-2 text-sm font-bold transition-colors">
                    <ExternalLink className="size-4" aria-hidden /> Открыть
                  </a>
                </div>
              </article>

              {/* KATE LEOPARD v0.5 */}
              <article className="rps-panel rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center gap-4">
                <Image
                  src="/kate-leopard/icons/icon-192.png"
                  alt="Иконка Kate Leopard — пушистый розовый леопард"
                  width={44}
                  height={44}
                  className="rounded-xl border border-[#E8B95C]/40 shrink-0"
                />
                <div className="flex-1 min-w-0 text-center sm:text-left">
                  <p className="font-bold text-[#E8B95C]">
                    KATE LEOPARD <span className="text-xs font-normal text-[#F2E3CF]/60">· v0.5</span>
                  </p>
                  <p className="text-sm text-[#F2E3CF]/75">Мягкое похудение · архив приложения</p>
                </div>
                <div className="shrink-0 flex flex-wrap justify-center gap-2">
                  <a href={KL_ZIP_URL} className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8B95C]/60 hover:bg-[#E8B95C]/10 px-3 py-2 text-sm font-bold transition-colors">
                    <Download className="size-4" aria-hidden /> .zip
                  </a>
                  <a href={KL_WEB_URL} className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8B95C]/60 hover:bg-[#E8B95C]/10 px-3 py-2 text-sm font-bold transition-colors">
                    <PawPrint className="size-4" aria-hidden /> Открыть
                  </a>
                </div>
              </article>
            </div>

            <p className="text-xs text-[#F2E3CF]/60 mt-6">
              Если Windows покажет синее окно SmartScreen — «Подробнее» →
              «Выполнить в любом случае»: так бывает у новых независимых игр без
              платной подписи кода. Android спросит «разрешить установку из этого
              источника» — это нормально для .apk не из магазина. Все установщики
              студии — без единого разрешения, без рекламы и без сети.
            </p>

            {/* Kate Leopard — веб-приложение (прототип) */}
            <div className="rps-panel rounded-2xl mt-6 p-5 flex flex-col sm:flex-row items-center gap-4">
              <Image
                src="/kate-leopard/icons/icon-192.png"
                alt="Иконка Kate Leopard — пушистый розовый леопард"
                width={44}
                height={44}
                className="rounded-xl border border-[#E8B95C]/40 shrink-0"
              />
              <p className="text-[#F2E3CF]/85 flex-1 text-center sm:text-left">
                <span className="font-bold text-[#E8B95C]">Kate Leopard</span>{" "}
                — мягкое похудение 🐾: дневник без калорий, «Хочу съесть» с
                заменами, шаги, вода, марафоны и пушистые кнопки. Подростковый
                режим 13–17. Пока веб-версия (прототип v0.5), установщики —
                вместе с релизом.
              </p>
              <div className="shrink-0 flex flex-wrap justify-center gap-2">
                <a
                  href={KL_WEB_URL}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8B95C]/60 hover:bg-[#E8B95C]/10 px-3 py-2 text-sm font-bold transition-colors"
                >
                  <ExternalLink className="size-4" aria-hidden />
                  Открыть
                </a>
              </div>
            </div>

            {/* Foodstorator — веб-игра */}
            <div className="rps-panel rounded-2xl mt-6 p-5 flex flex-col sm:flex-row items-center gap-4">
              <Image
                src="/foodstorator/icons/icon-192.png"
                alt="Иконка Foodstorator — башня из здоровой еды"
                width={44}
                height={44}
                className="rounded-xl border border-[#E8B95C]/40 shrink-0"
              />
              <p className="text-[#F2E3CF]/85 flex-1 text-center sm:text-left">
                <span className="font-bold text-[#E8B95C]">FOODSTORATOR</span>{" "}
                — tower-defense про здоровую еду: брокколи-пушки и чили-огнемёты
                против чипсов и колы. Шесть башен, 20 волн с боссами,
                бесконечный режим. Веб-версия.
              </p>
              <div className="shrink-0 flex flex-wrap justify-center gap-2">
                <a
                  href="/foodstorator/"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8B95C]/60 hover:bg-[#E8B95C]/10 px-3 py-2 text-sm font-bold transition-colors"
                >
                  <ExternalLink className="size-4" aria-hidden />
                  Открыть
                </a>
              </div>
            </div>

            {/* Тихая Долина — веб-игра */}
            <div className="rps-panel rounded-2xl mt-6 p-5 flex flex-col sm:flex-row items-center gap-4">
              <Image
                src="/dolina/icon-192.png"
                alt="Иконка Тихой Долины — куница-тамагочи"
                width={44}
                height={44}
                className="rounded-xl border border-[#E8B95C]/40 shrink-0"
              />
              <p className="text-[#F2E3CF]/85 flex-1 text-center sm:text-left">
                <span className="font-bold text-[#E8B95C]">ТИХАЯ ДОЛИНА</span>{" "}
                — спокойный 3D-тамагочи одной рукой: тапай, корми, гуляй.
                Куница, кот, лис, заяц или ёж живёт своей жизнью — от котёнка
                до старика. Работает офлайн. Веб-версия.
              </p>
              <div className="shrink-0 flex flex-wrap justify-center gap-2">
                <a
                  href="/dolina/"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8B95C]/60 hover:bg-[#E8B95C]/10 px-3 py-2 text-sm font-bold transition-colors"
                >
                  <ExternalLink className="size-4" aria-hidden />
                  Открыть
                </a>
              </div>
            </div>

            {/* Balaclava Rave — веб-игра */}
            <div className="rps-panel rounded-2xl mt-6 p-5 flex flex-col sm:flex-row items-center gap-4">
              <Image
                src="/balaclava-rave/icon-192.png"
                alt="Иконка Balaclava Rave — неоновая балаклава"
                width={44}
                height={44}
                className="rounded-xl border border-[#E8B95C]/40 shrink-0"
              />
              <p className="text-[#F2E3CF]/85 flex-1 text-center sm:text-left">
                <span className="font-bold text-[#E8B95C]">BALACLAVA RAVE</span>{" "}
                — неон, балаклава и барабанные мелодии: три дорожки (бас,
                мелодия, перкуссия) под классику, чиптюн и драм-энд-бейс.
                Музыка синтезируется прямо в браузере. Веб-версия.
              </p>
              <div className="shrink-0 flex flex-wrap justify-center gap-2">
                <a
                  href="/balaclava-rave/"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8B95C]/60 hover:bg-[#E8B95C]/10 px-3 py-2 text-sm font-bold transition-colors"
                >
                  <ExternalLink className="size-4" aria-hidden />
                  Открыть
                </a>
              </div>
            </div>

            {/* Кото-Лут — веб-игра */}
            <div className="rps-panel rounded-2xl mt-6 p-5 flex flex-col sm:flex-row items-center gap-4">
              <Gamepad2 className="size-8 text-[#E8B95C] shrink-0" aria-hidden />
              <p className="text-[#F2E3CF]/85 flex-1 text-center sm:text-left">
                <span className="font-bold text-[#E8B95C]">КОТО-ЛУТ</span>{" "}
                — бой идёт сам: рыцарь рубит мобов, кот Рыбец даёт ауры и
                комментирует. Арена, гача, колесо рыб, кузница и чиптюн.
                Веб-версия.
              </p>
              <div className="shrink-0 flex flex-wrap justify-center gap-2">
                <a
                  href="/koto-lut/index.html"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8B95C]/60 hover:bg-[#E8B95C]/10 px-3 py-2 text-sm font-bold transition-colors"
                >
                  <ExternalLink className="size-4" aria-hidden />
                  Открыть
                </a>
              </div>
            </div>

            {/* Рацион — веб-приложение */}
            <div className="rps-panel rounded-2xl mt-6 p-5 flex flex-col sm:flex-row items-center gap-4">
              <Image
                src="/nutricia/icons/icon-192.png"
                alt="Иконка Рацион — вилка и ложка"
                width={44}
                height={44}
                className="rounded-xl border border-[#E8B95C]/40 shrink-0"
              />
              <p className="text-[#F2E3CF]/85 flex-1 text-center sm:text-left">
                <span className="font-bold text-[#E8B95C]">РАЦИОН</span>{" "}
                — кабинет нутрициолога: дневник питания, расчёт калорий и БЖУ,
                меню от врача и чат с фото блюд. PWA, работает офлайн.
                Веб-версия.
              </p>
              <div className="shrink-0 flex flex-wrap justify-center gap-2">
                <a
                  href={NT_WEB_URL}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8B95C]/60 hover:bg-[#E8B95C]/10 px-3 py-2 text-sm font-bold transition-colors"
                >
                  <ExternalLink className="size-4" aria-hidden />
                  Открыть
                </a>
              </div>
            </div>

            <p className="text-center text-xs text-[#F2E3CF]/55 mt-4">
              История версий и все релизы:{" "}
              <a className="rps-a" href={RELEASES_URL} target="_blank" rel="noopener noreferrer">
                github.com/Raidopert/POPCORN_LAPI/releases
              </a>
            </p>
          </div>
        </section>

        {/* О СТУДИИ */}
        <section id="about" aria-labelledby="about-title" className="border-y border-[#E8B95C]/20 bg-[#2a0923]/60 scroll-mt-20">
          <div className="mx-auto max-w-5xl w-full px-4 py-14">
            <h2 id="about-title" className="text-3xl sm:text-4xl font-bold rps-gold-text mb-6" style={pixel}>
              О СТУДИИ
            </h2>
            <div className="grid gap-8 md:grid-cols-2">
              <div className="space-y-4 text-[#F2E3CF]/90">
                <p>
                  <span className="font-bold text-[#E8B95C]">Raido Pert Studio</span> —
                  студия автора <span className="font-bold">RaidoPert</span> и соавтора,
                  музы проекта <span className="font-bold">Kate HeyNANAhey</span>. Название
                  собрано из старших рун: <span className="text-[#E8B95C] font-bold">ᚱ Райдо</span> —
                  путь и дорога, <span className="text-[#E8B95C] font-bold">ᛈ Перт</span> —
                  тайна и игра в кости. Мы идём своим путём и играем честно.
                </p>
                <p>
                  Код, графика и музыка наших игр создаются при участии
                  ИИ-инструментов — но идеи, стиль и вся любовь к котикам только
                  наши. Мы за добрые игры без злобы:{" "}
                  <span className="font-bold">никого не хотим обидеть — только
                  развеселить</span>.
                </p>
                <p className="inline-flex items-center gap-2 rps-panel rounded-xl px-4 py-3">
                  <Heart className="size-5 text-[#E24B3B] shrink-0" aria-hidden />
                  <span>Всё ради кошек. И немного ради попкорна.</span>
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4 content-start">
                {[
                  { icon: ShieldCheck, t: "0+", d: "играй всей семьёй" },
                  { icon: Sparkles, t: "ИИ внутри", d: "честно и с любовью" },
                  { icon: Music, t: "Чиптюн", d: "8-битный Web Audio" },
                  { icon: Users, t: "2 человека", d: "и целая стая котиков" },
                ].map(({ icon: Icon, t, d }) => (
                  <div key={t} className="rps-panel rounded-xl p-4 flex flex-col gap-1.5">
                    <Icon className="size-5 text-[#E8B95C]" aria-hidden />
                    <p className="font-bold text-lg" style={pixel}>{t}</p>
                    <p className="text-sm text-[#F2E3CF]/75">{d}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ПРОГРАММЫ — приложения студии (не игры), те же единые карточки */}
        <section id="programs" aria-labelledby="programs-title" className="border-y border-[#E8B95C]/20 bg-[#2a0923]/60 scroll-mt-20">
          <div className="mx-auto max-w-5xl w-full px-4 py-14">
            <h2 id="programs-title" className="text-3xl sm:text-4xl font-bold rps-gold-text mb-2" style={pixel}>
              ПРОГРАММЫ
            </h2>
            <p className="text-[#F2E3CF]/80 mb-8">
              Не только игры — кошачьи приложения студии: веб-версия в браузере
              и установщики, где они есть. Карточки в том же формате, что и у игр.
            </p>

            <div className="grid gap-6 md:grid-cols-2 items-stretch">
              {APPS.map((p) => (
                <ProductCard key={p.id} p={p} />
              ))}

              {/* Плейсхолдер под следующие программы */}
              <article className="rps-panel rounded-2xl border-dashed p-6 flex flex-col items-center justify-center gap-3 text-center min-h-[180px]">
                <PawPrint className="size-8 text-[#E8B95C]/70" aria-hidden />
                <h3 className="text-xl font-bold text-[#E8B95C]" style={pixel}>
                  СЛЕДУЮЩАЯ ПРОГРАММА
                </h3>
                <p className="text-sm text-[#F2E3CF]/80">
                  У студии есть ещё пара идей — скоро расскажем.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* ВЕБ-САЙТЫ — разработка, создание, поддержка, вёрстка */}
        <section id="websites" aria-labelledby="websites-title" className="border-y border-[#E8B95C]/20 bg-[#2a0923]/60 scroll-mt-20">
          <div className="mx-auto max-w-5xl w-full px-4 py-14">
            <h2 id="websites-title" className="text-3xl sm:text-4xl font-bold rps-gold-text mb-2" style={pixel}>
              ВЕБ-САЙТЫ
            </h2>
            <p className="text-[#F2E3CF]/80 mb-8">
              Ещё одно направление студии — сайты: разработка, создание,
              поддержка и вёрстка. Делаем под ключ — от идеи до запуска,
              и дальше остаёмся рядом.
            </p>

            {/* услуги */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-8">
              {WEB_SERVICES.map(({ icon: Icon, t, d }) => (
                <div key={t} className="rps-panel rounded-xl p-4 flex flex-col gap-1.5">
                  <Icon className="size-5 text-[#E8B95C]" aria-hidden />
                  <p className="font-bold text-base sm:text-lg" style={pixel}>{t}</p>
                  <p className="text-sm text-[#F2E3CF]/75">{d}</p>
                </div>
              ))}
            </div>

            {/* наши сайты */}
            <div className="grid gap-6 md:grid-cols-2 items-stretch">
              {WEBSITES.map((w) => (
                <article
                  key={w.domain}
                  className="rps-panel rounded-2xl p-5 sm:p-6 flex flex-col gap-3 pc-card"
                  style={{ "--pc": w.accent, "--pc-hover": w.accentHover } as CSSProperties}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="inline-flex items-center justify-center rounded-xl p-2.5 shrink-0"
                      style={{ backgroundColor: "color-mix(in srgb, var(--pc) 16%, transparent)", color: w.accent }}
                    >
                      <Globe className="size-5" aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-lg sm:text-xl font-bold truncate" style={{ ...pixel, color: w.accent }}>
                        {w.domain}
                      </h3>
                      <p className="text-sm font-bold text-[#F2E3CF]/90">{w.subtitle}</p>
                    </div>
                  </div>
                  <p className="text-sm text-[#F2E3CF]/85">{w.description}</p>
                  <div className="flex flex-wrap gap-2 text-xs">
                    {w.tags.map((t) => (
                      <span key={t} className="pc-tag rounded-full bg-[#2a0923] px-2.5 py-1 text-[#F2E3CF]/85">
                        {t}
                      </span>
                    ))}
                  </div>
                  <a
                    href={w.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pc-primary mt-auto inline-flex items-center justify-center gap-2 self-start rounded-xl px-4 py-2.5 font-bold transition-colors"
                    style={{ color: w.onAccent }}
                    aria-label={`${w.domain} — открыть в новой вкладке`}
                  >
                    <ExternalLink className="size-4" aria-hidden />
                    Открыть сайт
                  </a>
                </article>
              ))}
            </div>

            <p className="mt-8 text-[#F2E3CF]/80">
              Нужен такой же сайт — разработка, вёрстка, поддержка?{" "}
              <a className="rps-a" href="#contacts">Напишите нам</a> — договоримся.
            </p>
          </div>
        </section>

        {/* PRESS-KIT — материалы для прессы и блогеров */}
        <section id="presskit" aria-labelledby="presskit-title" className="border-y border-[#E8B95C]/20 bg-[#2a0923]/60 scroll-mt-20">
          <div className="mx-auto max-w-5xl w-full px-4 py-14">
            <h2 id="presskit-title" className="text-3xl sm:text-4xl font-bold rps-gold-text mb-2" style={pixel}>
              PRESS-KIT
            </h2>
            <p className="text-[#F2E3CF]/80 mb-8">
              Пишете обзор, делаете видео или пост? Всё нужное — здесь:
              факты, тексты и скриншоты. Логотипы в полном размере живут
              на странице <Link className="rps-a" href="/studio/internal">«Разработка»</Link>.
              Забирайте свободно, автора указывайте — Raido Pert Studio.
            </p>

            {/* весь пакет одним архивом */}
            <div className="rps-panel rounded-2xl p-5 sm:p-6 mb-6 flex flex-col sm:flex-row items-center gap-4">
              <FileDown className="size-8 text-[#E8B95C] shrink-0" aria-hidden />
              <p className="flex-1 text-[#F2E3CF]/85 text-center sm:text-left">
                <span className="font-bold text-[#E8B95C]">Всё одним архивом:</span>{" "}
                логотипы, скриншоты, факт-лист и тексты —{" "}
                <span className="font-mono text-sm">popcorn-paws-presskit-0.0.84.zip</span> (~4 МБ, включая скриншоты).
              </p>
              <a
                href={`${PRESSKIT_DIR}/popcorn-paws-presskit-0.0.84.zip`}
                download
                className="shrink-0 inline-flex items-center gap-2 rounded-xl bg-[#E24B3B] hover:bg-[#c93f31] px-4 py-2.5 font-bold transition-colors"
              >
                <FileDown className="size-4" aria-hidden />
                Скачать архив
              </a>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {/* Факт-лист + тексты */}
              <div className="rps-panel rounded-2xl p-6 flex flex-col gap-4">
                <h3 className="text-xl font-bold text-[#E8B95C]" style={pixel}>
                  ФАКТ-ЛИСТ
                </h3>
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
                  {[
                    ["Игра", "POPCORN PAWS «Кошачий попкорнный Беспредел»"],
                    ["Жанр", "рогалик-аркада, 8-бит"],
                    ["Платформы", "браузер/PWA, VK Mini App, Windows, Android"],
                    ["Версия", `${GAME_VERSION} (26.11.2026) — браузер/PWA, VK, Windows (.exe) и Android (.apk)`],
                    ["Цена", "бесплатно, без внутриигровых покупок"],
                    ["Рейтинг", "0+"],
                    ["Студия", "Raido Pert Studio — RaidoPert + Kate HeyNANAhey"],
                  ].map(([k, v]) => (
                    <div key={k} className="contents">
                      <dt className="font-bold text-[#E8B95C] whitespace-nowrap">{k}</dt>
                      <dd className="text-[#F2E3CF]/85">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="rps-panel rounded-2xl p-6 flex flex-col gap-4">
                <h3 className="text-xl font-bold text-[#E8B95C]" style={pixel}>
                  ТЕКСТЫ ДЛЯ ПУБЛИКАЦИЙ
                </h3>
                <div className="flex flex-col gap-3">
                  <p className="text-sm text-[#F2E3CF]/85">
                    <span className="font-bold text-[#F4D489]">Короткое:</span>{" "}
                    {PRESS_SHORT}
                  </p>
                  <CopyButton text={PRESS_SHORT} label="Скопировать короткое" />
                  <p className="text-sm text-[#F2E3CF]/85">
                    <span className="font-bold text-[#F4D489]">Длинное:</span>{" "}
                    {PRESS_LONG}
                  </p>
                  <CopyButton text={PRESS_LONG} label="Скопировать длинное" />
                </div>
              </div>
            </div>

            {/* Скриншоты */}
            <h3 className="text-xl font-bold text-[#E8B95C] mt-10 mb-4" style={pixel}>
              СКРИНШОТЫ
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                {
                  file: "desktop-1280x720.png",
                  w: 1280,
                  h: 720,
                  title: "Меню на ПК",
                },
                {
                  file: "desktop-play-1280x720.png",
                  w: 1280,
                  h: 720,
                  title: "Геймплей на ПК",
                },
                {
                  file: "menu-720x1280.png",
                  w: 720,
                  h: 1280,
                  title: "Меню на телефоне",
                },
                {
                  file: "play-720x1280.png",
                  w: 720,
                  h: 1280,
                  title: "Геймплей на телефоне",
                },
              ].map(({ file, w, h, title }) => (
                <figure key={file} className="rps-panel rounded-2xl p-4 flex flex-col items-center gap-3 text-center">
                  <Image
                    src={`/screenshots/${file}`}
                    alt={`POPCORN PAWS: ${title}`}
                    width={w}
                    height={h}
                    className="w-full h-auto rounded-xl border border-[#E8B95C]/40"
                  />
                  <figcaption className="flex flex-col gap-0.5">
                    <span className="font-bold text-sm">{title}</span>
                    <span className="text-xs text-[#F2E3CF]/65">PNG {w}×{h}</span>
                  </figcaption>
                  <a
                    href={`/screenshots/${file}`}
                    download
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8B95C]/50 px-3 py-1.5 text-sm font-bold hover:bg-[#E8B95C]/10 transition-colors"
                  >
                    <ImageDown className="size-4" aria-hidden />
                    Скачать
                  </a>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* ДИСКЛЕЙМЕР (эхо boot-экрана игры) */}
        <section aria-label="Дисклеймер" className="mx-auto max-w-5xl w-full px-4 py-10">
          <div className="rps-panel rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
            <Heart className="size-8 text-[#E24B3B] shrink-0" aria-hidden />
            <p className="text-[#F2E3CF]/90">
              <span className="font-bold text-[#E8B95C]">Дисклеймер:</span> игры
              Raido Pert Studio сделаны с помощью ИИ. Мы никого не хотим обидеть —
              только развеселить. Всё ради кошек.{" "}
              <span className="font-bold">0+</span>
            </p>
          </div>
        </section>

        {/* КОНТАКТЫ */}
        <section id="contacts" aria-labelledby="contacts-title" className="mx-auto max-w-5xl w-full px-4 pb-16 scroll-mt-20">
          <h2 id="contacts-title" className="text-3xl sm:text-4xl font-bold rps-gold-text mb-6" style={pixel}>
            КОНТАКТЫ
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              {
                icon: Send,
                t: "ВКонтакте — автор",
                d: "vk.ru/raido_pert",
                href: "https://vk.ru/raido_pert",
              },
              {
                icon: Users,
                t: "Сообщество POPCORN PAWS",
                d: "vk.ru/club243375070",
                href: "https://vk.ru/club243375070",
              },
              {
                icon: Mail,
                t: "Почта",
                d: "raidopert@gmail.com",
                href: "mailto:raidopert@gmail.com",
              },
              {
                icon: Phone,
                t: "Телефон",
                d: "+7 908 190-46-75",
                href: "tel:+79081904675",
              },
              {
                icon: Github,
                t: "GitHub",
                d: "github.com/Raidopert",
                href: "https://github.com/Raidopert",
              },
            ].map(({ icon: Icon, t, d, href }) => (
              <a
                key={t}
                href={href}
                className="rps-panel rounded-xl p-4 flex items-center gap-4 hover:border-[#E8B95C]/60 transition-colors"
              >
                <Icon className="size-6 text-[#E8B95C] shrink-0" aria-hidden />
                <span className="flex flex-col">
                  <span className="font-bold">{t}</span>
                  <span className="text-sm text-[#F2E3CF]/75 underline underline-offset-2">
                    {d}
                  </span>
                </span>
              </a>
            ))}
            <div className="rps-panel rounded-xl p-4 flex items-center gap-4">
              <Heart className="size-6 text-[#E24B3B] shrink-0" aria-hidden />
              <span className="flex flex-col">
                <span className="font-bold">Поддержать студию</span>
                <span className="text-sm text-[#F2E3CF]/85">Карта МИР: 2200 7020 0120 0364</span>
                <span className="text-xs text-[#F2E3CF]/60">
                  QR-код и копирование — в игре, раздел «СОЗДАТЕЛИ»
                </span>
              </span>
            </div>
          </div>
        </section>
      </main>

      {/* ФУТЕР — прилипает к низу */}
      <footer className="mt-auto border-t border-[#E8B95C]/25 bg-[#1c0517]">
        <div className="mx-auto max-w-5xl w-full px-4 py-6 flex flex-col sm:flex-row items-center gap-2 text-sm text-[#F2E3CF]/70 text-center sm:justify-between">
          <p>© 2025–2026 Raido Pert Studio (ᚱ ᛈ). Все права защищены.</p>
          <p>Игры сделаны с помощью ИИ — всё ради кошек. 0+</p>
          <p>
            <a className="rps-a" href={GAMES_URL}>play.raidopert.ru</a>
            {" · "}
            <a className="rps-a" href={LICENSE_URL}>лицензия</a>
            {" · "}
            <Link className="rps-a" href="/privacy">политика</Link>
            {" · "}
            <Link className="rps-a" href="/studio/internal">разработка</Link>
          </p>
        </div>
      </footer>
    </div>
  );
}
