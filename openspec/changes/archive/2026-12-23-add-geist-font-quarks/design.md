# Design

## Context

См. `proposal.md` — Why. Состояние репозитория, определяющее подход:

- `packages/ui` — единственный слой сейчас: `src/index.ts` + `src/atoms/icon/` (`Icon.tsx`, `icons.registry.ts`, `icon.test.ts`, `index.ts`). Зависимостей на `next` нет: `react`, `react-dom`, `zod`.
- `packages/ui/package.json` объявляет только `exports["."] = "./src/index.ts"`.
- `packages/config-tailwind/tailwind.css` в `@theme` уже содержит `--font-sans: "Geist", ui-sans-serif, …`, `--font-mono` (генерик-стек) и всю шкалу `--text-*` (display 64/800, headline-lg 32/700, title-md 20/600, body-lg 18/400, body-md 16/400, label-caps 12/600).
- `apps/web` — статический экспорт (`output: "export"`, `trailingSlash: true`), `postcss.config.mjs` с `@tailwindcss/postcss` и зависимость `@repo/config-tailwind` есть, но CSS-файлов и импорта Tailwind нет вообще; `app/fonts/` пуст.
- `apps/docs` — Storybook 10 на `@storybook/nextjs` с `experimentalRSC`, stories из `packages/ui/src` и `src/stories`; `webpackFinal` алиасит `@repo/*`; `src/styles/globals.css` импортирует `@repo/config-tailwind/tailwind.css` и задаёт `@source "../../../../packages/ui/src"`; `.storybook/preview.css` существует, но пуст (уже импортируется в `preview.tsx`); `preview.tsx` уже ссылается на `fontFamily: "var(--font-sans)"`.
- Файлов шрифтов в репозитории нет; `.stitch/DESIGN.md` заявляет **Geist** единственным шрифтом системы, бинарников не содержит.
- Локализация — только русский язык (`<html lang="ru">`).

## Goals / Non-Goals

**Goals:**

- Единый источник шрифтов в монорепо (`@repo/ui`), пригодный для всех потребителей (`apps/web`, Storybook).
- Связать загрузку шрифта с существующими токенами так, чтобы `font-sans` / `font-mono` работали без правок в компонентах.
- Рабочая типографика в Storybook, изоморфная продакшену.

**Non-Goals:**

- Замена/дополнение типографической шкалы (`--text-*`) — она уже есть и не меняется.
- Подключение сторонних сервисов шрифтов (Google Fonts CDN, `next/font/google`) и внешних запросов в рантайме.
- Оптимизация метрик шрифтов (`size-adjust`, `adjustFontFallback`) сверх `display: "swap"`.
- Локализация/поддержка латиницы как отдельной темы — латиница только в сторис.

## Decisions

**1. Шрифты хранятся в `@repo/ui`, а не в `apps/web`.**
Альтернатива — файлы в `apps/web/app/fonts/` (как в шаблоне create-next-app) — отвергнута: тогда Storybook и приложение используют разные файлы, а `--font-sans` в общем пакете токенов ссылается на шрифт, которого нет в области видимости пакета. Один источник правды — `packages/ui/src/assets/fonts/geist/`.

**2. Источник и версия: npm-пакет `geist` / `vercel/geist-font`, версия ≥ 1.7.0.**
Альтернатива — оставить `GeistVF.woff` из шаблона create-next-app — отвергнута: он latin-only, а приложение ru-only (кириллица появилась в Geist 1.7.0). Только `.woff2` + `OFL.txt` (SIL OFL 1.1 требует включения лицензии при распространении). Вариативный файл один на гарнитуру: диапазон весов `100 900` покрывает все используемые в манифесте веса (400/600/700/800).

**3. Уровень `quarks` вместо `atoms`.**
Шрифт ничего не рендерит — это токен/ассет, а не атом. По методологии Atomic Design quarks лежат ниже atoms. Альтернатива — положить в `atoms/fonts` — отвергнута: «атом», который не возвращает JSX, ломает семантику слоя и `generate:component`. В репозитории слоя `quarks` ещё нет, поэтому в change включена дельта к `architecture/spec.md`, разрешающая его.

**4. `localFont` из `next/font/local` в quark-модуле `@repo/ui`.**
Альтернативы: (a) `next/font/local` только в `apps/web/app/layout.tsx` — тогда Storybook и приложение дублируют объявление; (b) чистый `@font-face` в CSS — теряется автоматическая генерация fallback-метрик и preload от Next. Выбран `localFont` в пакете: монорепо и оба приложения — Next.js, поэтому связность приемлема, но требует явных мер (см. Risks).
Переменные называются `--font-geist-sans` / `--font-geist-mono`, а не `--font-sans` / `--font-mono`: иначе класс с переменной конкурирует по специфичности с `@theme`-объявлением в `:root` из `@repo/config-tailwind`, и результат зависит от порядка CSS.

**5. Токены ссылаются на переменные первыми в стеке.**
`--font-sans: var(--font-geist-sans), "Geist", ui-sans-serif, …`. Альтернатива — заменить `"Geist"` на `var(--font-geist-sans)` без fallback — отвергнута: при отсутствии переменной (изолированный рендер, тесты) стек обнуляется.

**6. Storybook получает `@font-face` вручную.**
`@storybook/nextjs` подменяет `next/font` моком (возвращает `className`/`variable`/`style` с именем семейства), поэтому в Storybook шрифт не загружается сам. Отсюда два `@font-face` в `.storybook/preview.css` (файл уже импортируется в `preview.tsx`), ссылающиеся на те же `.woff2`. Альтернатива — отдельная копия файлов в `apps/docs` — отвергнута (дублирование источника правды).

**7. `apps/web` получает Tailwind-энтрипоинт в этой же задаче.**
Без `globals.css` подключение шрифта не даёт видимого результата: классы `font-sans` и токены в `apps/web` не применяются вовсе. Файл повторяет `apps/docs/src/styles/globals.css`, включая `@source "../../../../packages/ui/src"` (Tailwind v4 сканирует от cwd и не видит соседний пакет без `@source`).

## Risks / Trade-offs

- **[Кириллица отсутствует в старых сборках Geist]** → фиксируем в задаче версию ≥ 1.7.0 и проверяем кириллицу отдельным сценарием сторис; при подмене файла сценарий падает визуально.
- **[`next/font` не компилируется внутри пакета из `node_modules`]** → `transpilePackages: ["@repo/ui"]` в обоих `next.config.js`; проверка — сборка `apps/web` и наличие `.woff2` в `out/`.
- **[`@repo/ui` становится зависимым от Next.js]** → `next` объявляется в `peerDependencies` (не в `dependencies`), версия согласована с приложениями; в `devDependencies` пакета — для типов и тестов.
- **[Vitest в `packages/ui` падает на импорте `next/font/local`]** → тест quark-модуля мокает `next/font/local`; `environment: "node"` и `include: ["src/**/*.test.ts"]` сохраняются.
- **[Storybook не резолвит подпуть `@repo/ui/quarks/fonts`]** → в `webpackFinal` добавляется алиас подпути (существующий алиас указывает только на `src/index.ts`), а также проверяется правило `asset/resource` для `.woff2`.
- **[Двойной источник правды по шрифтам: `localFont` + `@font-face` в Storybook]** → осознанный компромисс из-за мока `next/font`; оба указывают на один и тот же файл в `packages/ui/src/assets/fonts/geist/`.
- **[Рост бандла из-за `preload` двух вариативных шрифтов]** → вариативный файл один на гарнитуру (вместо 4+ статических начертаний); при необходимости `preload` для Geist Mono отключается отдельным решением.
- **[Правка `--font-mono` меняет вид уже существующего кода]** → на момент изменения потребителей `font-mono` в репозитории нет; поведение проверяется сторис.

## Migration Plan

1. Ассеты и quark-модуль в `@repo/ui` → 2. токены в `config-tailwind` → 3. `apps/web` (globals.css + layout + next.config) → 4. `apps/docs` (preview.css + main.ts + next.config + сторис) → 5. удаление пустых `app/fonts` в обоих приложениях.
Откат: изменения изолированы; удаление quark-слоя, возврат `--font-sans` к `"Geist"`-стеку и снятие `transpilePackages` возвращают исходное состояние без миграции данных.
