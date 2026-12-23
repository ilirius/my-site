# Tasks

## 1. ESLint-тулчейн на TS 6 API

- [x] 1.1 В `packages/eslint-config/package.json` заменить спецификатор `typescript` на `"npm:@typescript/typescript6@^6.0.2"`, оставив `typescript-eslint@^8.77.0` и остальные зависимости без изменений; проверить: в файле нет `"typescript": "^7` в этом пакете, а в корне/`apps/*`/`packages/ui` остался `^7.1.2`
- [x] 1.2 Выполнено `pnpm install`; проверено: появился каталог `node_modules/.pnpm/typescript-eslint@8.77.0_@typescript+typescript6@6.0.2_…`, `require.resolve('typescript/package.json', {paths:['packages/eslint-config']})` → `@typescript/typescript6@6.0.2`. Фолбэк из `design.md` (overrides) НЕ потребовался
- [x] 1.3 Проверено: `require('typescript/package.json').version` из корня = `7.1.2`, `tsc --version` в `packages/ui` = `Version 7.1.2`

## 2. Проверка запуска линта

- [x] 2.1 `pnpm --filter @repo/ui lint` — чисто (0 ошибок, 0 warning, 11 файлов). Негативный тест подтвердил, что правила работают: временный файл с `any` дал warning `@typescript-eslint/no-explicit-any`. Реальных замечаний в коде нет
- [x] 2.2 `pnpm --filter web lint` — чисто (8 файлов, 0/0); `pnpm --filter docs lint` — чисто (9 файлов, 0/0, включая `Fonts.stories.tsx`). Итог: `pnpm run lint` — 3/3 пакета зелёные

## 3. Регрессия и итоговая проверка

- [x] 3.1 `pnpm run check-types` — 3/3 пакета зелёные, компилятор TS 7.1.2
- [x] 3.2 `pnpm --filter @repo/ui test` — 15/15 зелёные (2 файла)
- [x] 3.3 `pnpm website:build` — успешно (статический экспорт), `pnpm docs:build` — storybook-static собран
- [x] 3.4 `openspec validate fix-eslint-ts7-side-by-side --strict` — valid

## 4. Орфография, дрейф спеки и чистота `.pnpm`

- [x] 4.1 Подключено: root devDependency `cspell@^10.7.0` (актуальная версия), скрипты `spell` (`cspell --no-progress "apps/**" "packages/**"`) и `lint` (`turbo run lint && pnpm run spell`); `pnpm install` обновил lockfile, `pnpm run spell` запускается
- [x] 4.2 `cspell.json` дополнен (26 слов: бренды/термины + русские словоформы; в pattern `локальныеТермины-M-PL` добавлены окончания `ятся|ится|яться|ить|ит`; описание обновлено под `pnpm lint`). Проверено: `pnpm run spell` — `Files checked: 51, Issues found: 0`, негативный тест (временный файл `zzzqqwxk blorptastic`) дал 2 ошибки и код возврата 1
- [x] 4.3 Спека `tech-stack` приведена к факту: pnpm 12 (в `packageManager` — 12.30.1, версия не понижалась), cspell в составе `pnpm lint`, Prettier убран из требования; `openspec validate --strict` — valid
- [x] 4.4 `pnpm prune` удалил устаревшие записи: остались только `typescript-eslint@8.77.0_@typescript+typescript6@6.0.2_…`, `typescript@7.1.2` и `typescript@6.0.3` (внутренняя зависимость `@typescript/typescript6`); `typescript-eslint@8.66.0` (TS 5.9.2) и `typescript@5.9.2/7.0.2` удалены
- [x] 4.5 Регрессия зелёная: `pnpm run lint` (turbo 3/3 + cspell 0 issues), `pnpm run check-types` (3/3), `pnpm --filter @repo/ui test` (15/15), `pnpm website:build` (1/1), `pnpm docs:build` (1/1)

## Workflow follow-up

- [x] Изменение заархивировано (`openspec/changes/archive/`); реальных замечаний ESLint в коде не оказалось — разбор 2.1/2.2 не потребовался.
- Prettier: если форматирование потребуется — отдельной задачей (установка, конфиг, `format:check` без массового переформатирования).
