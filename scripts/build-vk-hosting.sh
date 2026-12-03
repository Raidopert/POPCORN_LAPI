#!/usr/bin/env bash
# СБОРКА POPCORN PAWS ДЛЯ ХОСТИНГА СТАТИКИ VK (0.0.86).
#
# Зачем: VK просит раздавать статику мини-приложения с их CDN-хостинга
# (https://dev.vk.ru/ru/mini-apps/development/hosting/overview) — это
# снимает зависимость загрузки от Vercel: CDN VK быстрый и в РФ.
#
# Как работает (всё во ВРЕМЕННОЙ копии репозитория — боевой dev-сервер
# и .next не трогаются, в отличие от build-offline.sh со stash-трюком):
#   1) rsync проекта во временный каталог (без node_modules/.next/.git);
#   2) node_modules — симлинком на боевые;
#   3) прячем src/app/api и все route.ts (статический экспорт без них);
#   4) POPCORN_EXPORT=1 + NEXT_PUBLIC_API_BASE — сборка экспорта:
#      API-вызовы из сборки идут на боевой Vercel (кросс-доменно, у
#      его API включён CORS через src/proxy.ts);
#   5) пост-обработка: абсолютные пути (/_next/..., /icon-192.png …)
#      превращаем в относительные — на хостинге VK приложение живёт
#      на вложенном хеш-пути, который меняется при каждой выкладке;
#   6) собираем итог в vk-hosting-build/ по whitelist-у ассетов игры
#      (чужие продукты — Кото-лут и прочее — и тяжёлые установщики
#      НЕ включаются: изоляция проектов и меньший ZIP).
#
# Дальше: `bun run deploy:vk` (vk-miniapps-deploy) пакует папку в ZIP
# и заливает на хостинг VK; URL приложения VK обновит сам.
#
# Итог: vk-hosting-build/ готов к деплою.

set -euo pipefail
cd "$(dirname "$0")/.."
ROOT="$(pwd)"
API_BASE="${VK_API_BASE:-https://play.raidopert.ru}"

BUILD_DIR="$(mktemp -d /tmp/popcorn-vk-XXXXXX)"
OUT_DIR="$ROOT/vk-hosting-build"

cleanup() { rm -rf "$BUILD_DIR"; }
trap cleanup EXIT

echo ">> копирую проект в $BUILD_DIR"
rsync -a \
  --exclude node_modules --exclude .next --exclude .next-export \
  --exclude .git --exclude db --exclude dev.log --exclude desktop-build \
  --exclude vk-hosting-build --exclude .api-stash \
  "$ROOT/" "$BUILD_DIR/"

# node_modules: hardlink-копия если та же ФС (мгновенно, без места),
# иначе полная копия. Симлинк не годится: Turbopack не резолвит пакеты
# вне корня воркспейса («files outside of the workspace root»).
if cp -al "$ROOT/node_modules" "$BUILD_DIR/node_modules" 2>/dev/null; then
  echo ">> node_modules: hardlink-копия"
else
  echo ">> node_modules: полная копия (разные файловые системы)"
  cp -a "$ROOT/node_modules" "$BUILD_DIR/node_modules"
fi

# --- 1. прячем серверные роуты (как в build-offline.sh) -------------------
STASH="$BUILD_DIR/.api-stash"
mkdir -p "$STASH/app"
if [ -d "$BUILD_DIR/src/app/api" ]; then mv "$BUILD_DIR/src/app/api" "$STASH/api"; fi
(cd "$BUILD_DIR/src/app" && find . -mindepth 2 -name 'route.ts' -print0) | while IFS= read -r -d '' f; do
  rel="${f#./}"
  mkdir -p "$STASH/app/$(dirname "$rel")"
  mv "$BUILD_DIR/src/app/$rel" "$STASH/app/$rel"
done

# --- 2. статический экспорт с абсолютной базой API ------------------------
echo ">> next build (статический экспорт, API → $API_BASE)…"
rm -rf "$BUILD_DIR/.next-export"
cd "$BUILD_DIR"
POPCORN_EXPORT=1 NEXT_PUBLIC_API_BASE="$API_BASE" ./node_modules/.bin/next build

# --- 3. пост-обработка: абсолютные пути → относительные -------------------
# ВАЖНО: разделитель sed — '#', т.к. в правилах есть альтернация '\|',
# которая конфликтует с '|' как разделителем.
echo ">> пост-обработка путей (абсолютные → относительные)…"
cd "$BUILD_DIR/.next-export"

# HTML: ЛЮБОЕ упоминание /_next/ → ./_next/ (включая инлайн RSC-пейлоад
# self.__next_f), плюс href/src на корневые ассеты → относительные
find . -name '*.html' -type f -print0 | while IFS= read -r -d '' f; do
  sed -i \
    -e 's#/_next/#./_next/#g' \
    -e 's#\(href=\)"/\(manifest\.json\|logo\.svg\|icon-[0-9]*\.png\|apple-touch-icon\.png\|boot/\)#\1"./\2#g' \
    -e 's#\(href=\)"/favicon\.ico#\1"./favicon.ico#g' \
    -e 's#\(src=\)"/\(icon-[0-9]*\.png\|boot/\|logo\.svg\|manifest\.json\)#\1"./\2#g' \
    "$f"
done

# RSC-пейлоады (*.txt): пути чанков → относительные
find . -name '*.txt' -type f -print0 | while IFS= read -r -d '' f; do
  sed -i 's#/_next/#./_next/#g' "$f"
done

# Манифест PWA: иконки и root-пути → относительные
if [ -f manifest.json ]; then
  sed -i \
    -e 's|"src": "/|"src": "./|g' \
    -e 's|"start_url": "/"|"start_url": "./"|g' \
    -e 's|"scope": "/"|"scope": "./"|g' \
    -e 's|"id": "/"|"id": "./"|g' \
    manifest.json
fi

# JS-чанки: регистрация SW и абсолютные пути чанков в рантайме загрузчика
find . -name '*.js' -path './_next/*' -type f -print0 | while IFS= read -r -d '' f; do
  sed -i \
    -e 's|"/_next/|"./_next/|g' \
    -e "s|'/_next/|'./_next/|g" \
    -e 's|register("/sw\.js")|register("sw.js")|g' \
    -e "s|register('/sw\.js')|register('sw.js')|g" \
    "$f"
done

# CSS: url(/...) в корень → относительный (css лежит в _next/static/chunks/)
find . -name '*.css' -type f -print0 | while IFS= read -r -d '' f; do
  sed -i -e 's|url(/|url(../../|g' "$f"
done

# --- 4. собираем vk-hosting-build по whitelist -----------------------------
echo ">> собираю $OUT_DIR"
rm -rf "$OUT_DIR"
mkdir -p "$OUT_DIR"

# приложение: html + чанки + служебные файлы корня
cp -r "$BUILD_DIR/.next-export/." "$OUT_DIR/"

# чужие продукты и тяжёлые установщики в VK-сборку не пакуем
# (изоляция проектов: Кото-лут и прочие никогда не смешиваются с основной игрой)
rm -rf "$OUT_DIR/downloads" "$OUT_DIR/koto-lut" "$OUT_DIR/studio" \
       "$OUT_DIR/balaclava-rave" "$OUT_DIR/chest-thief" "$OUT_DIR/dolina" \
       "$OUT_DIR/foodstorator" "$OUT_DIR/kate-leopard" "$OUT_DIR/muz-studia" \
       "$OUT_DIR/nutricia" "$OUT_DIR/nutricula" "$OUT_DIR/catscribbles" \
       "$OUT_DIR/vk" "$OUT_DIR/screenshots" "$OUT_DIR/artifacts/legacy"
rm -f  "$OUT_DIR"/*.zip "$OUT_DIR"/yandex_*.html

# страницы студии/приватности в VK-приложении не нужны (только игра)
rm -rf "$OUT_DIR/studio" "$OUT_DIR/privacy" 2>/dev/null || true

echo ">> ОК: $OUT_DIR готов к деплою (vk-miniapps-deploy)"
du -sh "$OUT_DIR"
echo ">> Напоминание: vk-hosting-config.json должен содержать правильный app_id!"
