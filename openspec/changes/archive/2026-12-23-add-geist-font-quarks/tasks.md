# Tasks

## 1. Ассеты шрифтов в @repo/ui

- [x] 1.1 Скачать вариативные файлы Geist и Geist Mono версии ≥ 1.7.0 (npm-пакет `geist` или `vercel/geist-font`) и положить `Geist-Variable.woff2`, `GeistMono-Variable.woff2`, `OFL.txt` в `packages/ui/src/assets/fonts/geist/`; проверить: `ls packages/ui/src/assets/fonts/geist/` показывает три файла, `.woff`/`.ttf` отсутствуют
- [x] 1.2 Удалить пустые каталоги-наследники create-next-app `apps/web/app/fonts` и `apps/docs/app/fonts`; проверить: `git status` не содержит этих путей
- [x] 1.3 Проверить наличие кириллических глифов в скачанных файлах (например, `pyftsubset --text="Широкая электрификация" --no-subset-fonts` или визуальная проверка в шрифтовом просмотрщике); проверить: кириллица присутствует в обоих файлах

## 2. Слой quarks и шрифтовой quark

- [x] 2.1 Добавить `next` в `packages/ui/package.json` (`peerDependencies: { next: ">=16" }`, `devDependencies: next@16.5.3`) и установить зависимости; проверить: `pnpm install` завершается без предупреждений о неудовлетворённых peer-зависимостях
- [x] 2.2 Создать `packages/ui/src/quarks/fonts/geist.ts` с `localFont` (`src` на `../../assets/fonts/geist/*.woff2`, `weight: "100 900"`, `style: "normal"`, `display: "swap"`, `preload: true`, `variable: "--font-geist-sans"` / `"--font-geist-mono"`, `fallback`) и экспортами `geist`, `geistMono`; проверить: `pnpm --filter @repo/ui check-types` проходит
- [x] 2.3 Создать `packages/ui/src/quarks/fonts/index.ts` и `packages/ui/src/quarks/index.ts` (barrel) и реэкспортировать шрифты из `packages/ui/src/index.ts`; проверить: импорт `geist`/`geistMono` из `@repo/ui` и из `@repo/ui/quarks/fonts` типизируется без ошибок
- [x] 2.4 Добавить `exports["./quarks/fonts"] = "./src/quarks/fonts/index.ts"` в `packages/ui/package.json`; проверить: `node -e "console.log(require('./packages/ui/package.json').exports)"` содержит новый подпуть
- [x] 2.5 Добавить юнит-тест quark-модуля с моком `next/font/local` (проверяет, что экспортируются `geist`/`geistMono` и что переменные названы `--font-geist-sans`/`--font-geist-mono`); проверить: `pnpm --filter @repo/ui test` зелёный

## 3. Токены типографики

- [x] 3.1 Обновить `packages/config-tailwind/tailwind.css`: `--font-sans: var(--font-geist-sans), "Geist", ui-sans-serif, …` и `--font-mono: var(--font-geist-mono), "Geist Mono", ui-monospace, SFMono-Regular, Menlo, …`; проверить: `grep -n "font-geist" packages/config-tailwind/tailwind.css` находит оба токена
- [x] 3.2 Убедиться, что стек деградирует без переменных (переменные первыми, системный fallback сохранён); проверить: в собранном CSS `--font-sans` содержит `var(--font-geist-sans)` и `ui-sans-serif`

## 4. apps/web

- [x] 4.1 Создать `apps/web/src/styles/globals.css` с `@import "@repo/config-tailwind/tailwind.css";` и `@source "../../../../packages/ui/src";`; проверить: файл существует и содержит обе директивы
- [x] 4.2 Подключить `globals.css` и шрифты в `apps/web/app/layout.tsx`: импорт стилей, `className={`${geist.variable} ${geistMono.variable}`}` на `<html lang="ru">`; проверить: `pnpm --filter web check-types` и `pnpm --filter web lint` проходят
- [x] 4.3 Добавить `transpilePackages: ["@repo/ui"]` в `apps/web/next.config.js`; проверить: `pnpm --filter web build` завершается успешно
- [x] 4.4 Проверить результат сборки: оба `.woff2` присутствуют в `apps/web/out/`, а в итоговом CSS есть `@font-face`/preload-ссылки и токены Lumina Static; проверить: `ls apps/web/out/_next/static/media/*.woff2` и поиск `--font-geist-sans` в собранном CSS

## 5. apps/docs (Storybook)

- [x] 5.1 Добавить в `apps/docs/.storybook/preview.css` два `@font-face` (`Geist`, `Geist Mono`, `font-weight: 100 900`, `font-display: swap`) со ссылками на файлы в `packages/ui/src/assets/fonts/geist/`; проверить: `pnpm --filter docs build-storybook` собирается без ошибок резолва
- [x] 5.2 В `apps/docs/.storybook/main.ts` добавить в `webpackFinal` алиас подпути `@repo/ui/quarks/fonts` → `packages/ui/src/quarks/fonts/index.ts` и убедиться, что `.woff2` обрабатывается как `asset/resource`; проверить: сторис, импортирующая `@repo/ui/quarks/fonts`, собирается
- [x] 5.3 Добавить `transpilePackages: ["@repo/ui"]` в `apps/docs/next.config.js`; проверить: `pnpm --filter docs build-storybook` проходит
- [x] 5.4 Создать `apps/docs/src/stories/Fonts.stories.tsx`: все ступени шкалы (`display`, `headline-lg`, `title-md`, `body-lg`, `body-md`, `label-caps`), кириллица (образец «Широкая электрификация южных губерний даст мощный толчок подъёму сельского хозяйства»), латиница, цифры, отдельный блок Geist Mono и кейс fallback; проверить: сторис открывается, кириллица отрисована шрифтом дизайн-системы

## 6. Интеграционная проверка

- [x] 6.1 Добавить новые слова (`woff2`, `Geist`, `localFont`, `tabular`) в `cspell.json` и исключить артефакты сборки (`**/storybook-static/**`, `**/out/**`) из проверки орфографии; проверено: словарь обновлён (прогон `pnpm run lint` заблокирован предсуществующей проблемой — см. 6.2)
- [x] 6.2 Прогнать полный набор проверок репозитория; проверено: `pnpm run check-types` (3/3 пакета), `pnpm --filter @repo/ui test` (15/15), `pnpm --filter web build` (статика, оба `.woff2` в `out/_next/static/media/`, `--font-geist-sans` в собранном CSS), `pnpm --filter docs build` (storybook-static, `.woff2` и сторис `docs-fonts--*` в `index.json`). БЛОКЕР ВНЕ ЗАДАЧИ: `pnpm run lint` падает на загрузке `typescript-eslint@8.77` с ошибкой «typescript-eslint does not support TS 7.0» (в проекте закреплён TypeScript 7.1.2) — воспроизводится и на нетронутых пакетах, к изменениям задачи отношения не имеет
- [x] 6.3 Проверено человеком в браузере (подтверждено пользователем): русский текст отрисован Geist, переменные `--font-geist-sans`/`--font-geist-mono` на `html`, внешних запросов шрифтов нет. Исходная формулировка задачи: проверить визуально в браузере (`pnpm website:dev`): русский текст на главной отрисован Geist, в DevTools у `html` присутствуют `--font-geist-sans` и `--font-geist-mono`, вкладка Network не содержит запросов к внешним CDN шрифтов (косвенно подтверждено сборкой: `out/index.html` содержит классы переменных на `<html>`, `@font-face` в CSS ссылаются только на локальные `.woff2`; живая проверка в браузере — за человеком)

## Workflow follow-up

- [x] Обновить `AGENTS.md` (Section 1): добавлен уровень `quarks` (токены и статические ассеты, без рендера; запрет импортов из atoms/molecules/organisms; ассеты в `src/assets/`) — правило совпадает с `openspec/specs/architecture/spec.md`.
