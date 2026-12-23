# Proposal

## Why

Дизайн-система Lumina Static требует шрифт Geist, и токен `--font-sans` в `packages/config-tailwind/tailwind.css` уже ссылается на `"Geist"`, но в репозитории **нет ни одного файла шрифта и ни одного способа его загрузки**: `next/font` не используется, `@font-face` не объявлен, каталоги `apps/web/app/fonts` и `apps/docs/app/fonts` пусты, а в `apps/web` вообще отсутствует CSS-энтрипоинт. В результате сайт рендерится системным fallback-шрифтом, типографическая шкала манифеста не воспроизводится, а Storybook показывает не тот шрифт, что продакшен.

## What Changes

- В `@repo/ui` вводится слой **quarks** — «немые» токены и ассеты без рендера и логики; первым содержимым становится quark шрифтов.
- В `packages/ui/src/assets/fonts/geist/` добавляются вариативные `Geist-Variable.woff2` и `GeistMono-Variable.woff2` (версия Geist ≥ 1.7.0 — обязательное условие кириллицы) и лицензия `OFL.txt`.
- Шрифты объявляются через `localFont` из `next/font/local` с CSS-переменными `--font-geist-sans` и `--font-geist-mono`, экспортируются как `geist` / `geistMono` по подпути `@repo/ui/quarks/fonts`.
- Токены `--font-sans` и `--font-mono` связываются с этими переменными (первыми в стеке).
- В `apps/web` добавляется CSS-энтрипоинт `src/styles/globals.css` (Tailwind + `@source` на `packages/ui/src`) и подключение шрифтов в `app/layout.tsx`.
- В `apps/docs` объявляются `@font-face` в `.storybook/preview.css` (фреймворк `@storybook/nextjs` мокает `next/font`), разрешается подпуть в `.storybook/main.ts` и добавляется сторис типографики.
- **BREAKING** (для контрибьюторов): `@repo/ui` получает `peerDependencies.next`; в `apps/web` и `apps/docs` включается `transpilePackages: ["@repo/ui"]`.
- Удаляются пустые каталоги-наследники create-next-app: `apps/web/app/fonts`, `apps/docs/app/fonts`.

## Capabilities

### New Capabilities

- `typography`: загрузка и подключение шрифтов дизайн-системы (Geist, Geist Mono), связь шрифтов с токенами `--font-sans` / `--font-mono`, транспиляция шрифтового quark в приложениях, документирование типографики в Storybook.

### Modified Capabilities

- `architecture`: в Atomic Design пакета `@repo/ui` добавляется уровень `quarks`, предшествующий `atoms`.

## Impact

- `packages/ui`: новый слой `src/quarks/fonts/`, ассеты `src/assets/fonts/geist/`, `package.json` (`exports`, `peerDependencies`/`devDependencies` на `next`), мок `next/font/local` для vitest.
- `packages/config-tailwind`: значения токенов `--font-sans`, `--font-mono` в `tailwind.css`.
- `apps/web`: `app/layout.tsx`, новый `src/styles/globals.css`, `next.config.js`.
- `apps/docs`: `.storybook/preview.css`, `.storybook/main.ts`, `next.config.js`, новая сторис `src/stories/Fonts.stories.tsx`.
- Линтинг: словарь `cspell.json` (`woff2`, `Geist`, `localFont`).
- Бандл: два `.woff2`-файла с `preload` в статическом экспорте `apps/web/out/`.
