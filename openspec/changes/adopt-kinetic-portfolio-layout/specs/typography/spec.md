# Spec Delta

## MODIFIED Requirements

### Requirement: Локальные файлы шрифтов дизайн-системы

Пакет `@repo/ui` SHALL хранить вариативные файлы шрифтов в `src/assets/fonts/`: Inter (`inter/Inter-Variable.woff2`) для роли sans и Geist Mono (`geist/GeistMono-Variable.woff2`) для роли mono, вместе с файлами лицензий `OFL.txt`. Файлы SHALL поддерживать кириллицу и диапазон весов 100–900, а внешние CDN-подключения шрифтов SHALL NOT использоваться.

#### Scenario: Файлы шрифтов присутствуют в репозитории

- **WHEN** проверяется содержимое `packages/ui/src/assets/fonts/`
- **THEN** в нём присутствуют `inter/Inter-Variable.woff2`, `geist/GeistMono-Variable.woff2` и `OFL.txt`, а файлы `.woff` и `.ttf` отсутствуют

#### Scenario: Кириллица отображается локальным шрифтом

- **WHEN** на странице выводится русскоязычный текст
- **THEN** глифы берутся из локального файла Inter, а не из системного fallback-шрифта

#### Scenario: Отсутствие внешних CDN шрифтов

- **WHEN** проверяется HTML-вывод собранного приложения
- **THEN** в нём нет ссылок на `fonts.googleapis.com` и `fonts.gstatic.com`

### Requirement: Quark шрифтов с CSS-переменными

`@repo/ui` SHALL предоставлять quark шрифтов, объявленный через `localFont` из `next/font/local`, с экспортами `inter` (CSS-переменная `--font-inter`) и `geistMono` (CSS-переменная `--font-geist-mono`), `display: "swap"` и `preload: true`. Модуль SHALL быть доступен по подпути `@repo/ui/quarks/fonts`.

#### Scenario: Импорт подпути

- **WHEN** приложение импортирует `inter` или `geistMono` из `@repo/ui/quarks/fonts`
- **THEN** импорт разрешается через `exports` в `packages/ui/package.json`

#### Scenario: Переменные определены на html

- **WHEN** в `apps/web/app/layout.tsx` элементу `html` назначены классы переменных `inter.variable` и `geistMono.variable`
- **THEN** CSS-переменные `--font-inter` и `--font-geist-mono` определены на элементе `html`

### Requirement: Связь токенов типографики со шрифтами

Токены `--font-sans` и `--font-mono` в `packages/config-tailwind/tailwind.css` SHALL начинаться с переменных шрифтового quark: `var(--font-inter), "Inter", ui-sans-serif, …` и `var(--font-geist-mono), "Geist Mono", ui-monospace, …`. Все шесть типографических токенов шкалы SHALL использовать роль sans.

#### Scenario: Класс font-sans использует Geist

- **WHEN** элементу назначен класс `font-sans` и переменная `--font-inter` определена
- **THEN** применяется локальный шрифт Inter (роль sans переведена с Geist на Inter)

#### Scenario: Деградация при отсутствии переменной

- **WHEN** переменная `--font-inter` не определена
- **THEN** стек шрифтов деградирует до системных (`ui-sans-serif`, `system-ui`, …) без потери читаемости

### Requirement: Tailwind-энтрипоинт в apps/web

`apps/web` SHALL иметь CSS-энтрипоинт `src/styles/globals.css`, импортирующий `@repo/config-tailwind/tailwind.css` и объявляющий `@source` на `packages/ui/src`, подключённый в `app/layout.tsx`.

#### Scenario: Токены и классы попадают в сборку web

- **WHEN** выполняется статическая сборка `apps/web`
- **THEN** в итоговый CSS входят токены Kinetic Portfolio System и классы, использованные в `packages/ui/src`

#### Scenario: Стили применены на странице

- **WHEN** открыта главная страница `apps/web`
- **THEN** к документу применены токены типографики из `globals.css`

### Requirement: Шрифты в Storybook

`apps/docs/.storybook/preview.css` SHALL объявлять `@font-face` для Inter и Geist Mono, ссылаясь на те же файлы из `packages/ui/src/assets/fonts/`, поскольку `@storybook/nextjs-vite` не гарантирует CSS шрифта из `next/font`. Конфигурация `.storybook/main.ts` SHALL разрешать подпуть `@repo/ui/quarks/fonts` через `viteFinal`.

#### Scenario: Сторис отображается со шрифтом дизайн-системы

- **WHEN** в Storybook открыта сторис типографики
- **THEN** текст отображается шрифтом Inter или Geist Mono из локальных файлов

#### Scenario: Разрешение подпути в Storybook

- **WHEN** сторис импортирует `@repo/ui/quarks/fonts`
- **THEN** сборка Storybook разрешает модуль без ошибок

### Requirement: Документирование типографики

`apps/docs/src/stories/Fonts.stories.tsx` SHALL демонстрировать все ступени типографической шкалы Kinetic Portfolio System (`display-lg`, `display-lg-mobile`, `headline-md`, `body-lg`, `body-sm`, `label-caps`), кириллицу, латиницу, цифры и Geist Mono.

#### Scenario: Сторис типографики открыта

- **WHEN** открыта сторис `Fonts`
- **THEN** отображаются все шесть ступеней шкалы на кириллице, латинице и цифрах, а также отдельный блок Geist Mono

#### Scenario: Проверка кириллицы

- **WHEN** в сторис выведен русскоязычный образец текста
- **THEN** все кириллические глифы отрисованы шрифтом дизайн-системы, без подмены системным шрифтом
