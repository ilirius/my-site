# typography Specification

## Purpose

Определяет загрузку и подключение шрифтов дизайн-системы Lumina Static (Geist, Geist Mono): локальные файлы шрифтов в `@repo/ui`, их связь с токенами `--font-sans` / `--font-mono`, применение в `apps/web` и документирование типографики в Storybook.

## Requirements

### Requirement: Локальные файлы шрифтов дизайн-системы

Пакет `@repo/ui` SHALL хранить вариативные файлы шрифтов Geist и Geist Mono в `src/assets/fonts/geist/` в формате `.woff2` вместе с файлом лицензии `OFL.txt`. Файлы SHALL поддерживать кириллицу и диапазон весов 100–900.

#### Scenario: Файлы шрифтов присутствуют в репозитории

- **WHEN** проверяется содержимое `packages/ui/src/assets/fonts/geist/`
- **THEN** в нём присутствуют `Geist-Variable.woff2`, `GeistMono-Variable.woff2` и `OFL.txt`, а файлы `.woff` и `.ttf` отсутствуют

#### Scenario: Кириллица отображается локальным шрифтом

- **WHEN** на странице выводится русскоязычный текст
- **THEN** глифы берутся из локального файла шрифта, а не из системного fallback-шрифта

### Requirement: Quark шрифтов с CSS-переменными

`@repo/ui` SHALL предоставлять quark шрифтов, объявленный через `localFont` из `next/font/local`, с экспортами `geist` (CSS-переменная `--font-geist-sans`) и `geistMono` (CSS-переменная `--font-geist-mono`), `display: "swap"` и `preload: true`. Модуль SHALL быть доступен по подпути `@repo/ui/quarks/fonts`.

#### Scenario: Импорт подпути

- **WHEN** приложение импортирует `geist` или `geistMono` из `@repo/ui/quarks/fonts`
- **THEN** импорт разрешается через `exports` в `packages/ui/package.json`

#### Scenario: Переменные определены на html

- **WHEN** в `apps/web/app/layout.tsx` элементу `html` назначены классы переменных `geist.variable` и `geistMono.variable`
- **THEN** CSS-переменные `--font-geist-sans` и `--font-geist-mono` определены на элементе `html`

### Requirement: Связь токенов типографики со шрифтами

Токены `--font-sans` и `--font-mono` в `packages/config-tailwind/tailwind.css` SHALL начинаться с переменных шрифтового quark: `var(--font-geist-sans), "Geist", ui-sans-serif, …` и `var(--font-geist-mono), "Geist Mono", ui-monospace, …`.

#### Scenario: Класс font-sans использует Geist

- **WHEN** элементу назначен класс `font-sans` и переменная `--font-geist-sans` определена
- **THEN** применяется локальный шрифт Geist

#### Scenario: Деградация при отсутствии переменной

- **WHEN** переменная `--font-geist-sans` не определена
- **THEN** стек шрифтов деградирует до системных (`ui-sans-serif`, `system-ui`, …) без потери читаемости

### Requirement: Tailwind-энтрипоинт в apps/web

`apps/web` SHALL иметь CSS-энтрипоинт `src/styles/globals.css`, импортирующий `@repo/config-tailwind/tailwind.css` и объявляющий `@source` на `packages/ui/src`, подключённый в `app/layout.tsx`.

#### Scenario: Токены и классы попадают в сборку web

- **WHEN** выполняется статическая сборка `apps/web`
- **THEN** в итоговый CSS входят токены Lumina Static и классы, использованные в `packages/ui/src`

#### Scenario: Стили применены на странице

- **WHEN** открыта главная страница `apps/web`
- **THEN** к документу применены токены типографики из `globals.css`

### Requirement: Транспиляция шрифтового quark в приложениях

`apps/web` и `apps/docs` SHALL указывать `transpilePackages: ["@repo/ui"]` в `next.config.js`, а `@repo/ui` SHALL объявлять `next` в `peerDependencies`.

#### Scenario: Сборка с next/font внутри пакета

- **WHEN** `apps/web` собирается Next.js
- **THEN** модуль шрифтового quark из `@repo/ui` компилируется без ошибок и файлы `.woff2` попадают в каталог сборки

#### Scenario: Отсутствие peer-зависимости обнаружено

- **WHEN** `next` не установлен в рабочем пространстве
- **THEN** установка зависимостей сообщает о неудовлетворённой peer-зависимости `@repo/ui`

### Requirement: Шрифты в Storybook

`apps/docs/.storybook/preview.css` SHALL объявлять `@font-face` для Geist и Geist Mono, ссылаясь на те же файлы из `packages/ui/src/assets/fonts/geist/`, поскольку `@storybook/nextjs-vite` не гарантирует CSS шрифта из `next/font`. Конфигурация `.storybook/main.ts` SHALL разрешать подпуть `@repo/ui/quarks/fonts` через `viteFinal`.

#### Scenario: Сторис отображается со шрифтом дизайн-системы

- **WHEN** в Storybook открыта сторис типографики
- **THEN** текст отображается шрифтом Geist или Geist Mono из локальных файлов

#### Scenario: Разрешение подпути в Storybook

- **WHEN** сторис импортирует `@repo/ui/quarks/fonts`
- **THEN** сборка Storybook разрешает модуль без ошибок

### Requirement: Документирование типографики

`apps/docs/src/stories/Fonts.stories.tsx` SHALL демонстрировать все ступени типографической шкалы (`display`, `headline-lg`, `title-md`, `body-lg`, `body-md`, `label-caps`), кириллицу, латиницу, цифры и Geist Mono.

#### Scenario: Сторис типографики открыта

- **WHEN** открыта сторис `Fonts`
- **THEN** отображаются все ступени шкалы на кириллице, латинице и цифрах, а также отдельный блок Geist Mono

#### Scenario: Проверка кириллицы

- **WHEN** в сторис выведен русскоязычный образец текста
- **THEN** все кириллические глифы отрисованы шрифтом дизайн-системы, без подмены системным шрифтом
