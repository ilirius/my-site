# Proposal

## Why

В `@repo/ui` нет ни одного компонента уровня molecules, хотя теги — единственный визуальный элемент, который нужен сразу в двух секциях (`#about` — облако интересов, `#tech-stack`) и уже описан в дизайн-системе как «Pill Tags». Сейчас его роль выполняет CRA-наследие `src/components/TagItem.tsx` (span с классом `tag` + запятая), которое не переносится в монорепо и не имеет Tailwind-контракта. Без молекулы миграция секций About и Tech Stack в `apps/web` каждый раз будет заканчиваться локальным дублированием разметки тега.

## What Changes

- Новая молекула `TagItem` в `@repo/ui` (`packages/ui/src/molecules/tag-item/`) — первый компонент слоя molecules.
- Форма и палитра по дизайн-системе Stitch «Kinetic Portfolio System» (проект `8294668701324244131`, asset `f6654364e16c4c6bbd404f4d3115b729`), раздел «Pill Tags»: full-pill, фон — акцентный цвет с прозрачностью ~10%, высококонтрастный текст, без бордера, non-interactive.
- Публичный экспорт из корня `@repo/ui` и через подпуть `@repo/ui/molecules/tag-item`.
- Storybook-витрина в `apps/docs`: Default, длинный текст, группа тегов внутри Bento Card, hover-состояние родителя, Light/Dark.
- Vitest-проверки молекулы в `packages/ui` (по образцу `atoms/icon/icon.test.ts`).
- Legacy `src/components/TagItem.tsx` не удаляется — остаётся референсом до завершения миграции по `migration-plan`.

## Capabilities

### New Capabilities

- `tag-item`: контракт молекулы `TagItem` — API пропсов, визуальные требования Pill Tags, non-interactive семантика, поведение при hover родительской карточки, доступность и обязательное покрытие сторис/тестами.

### Modified Capabilities

<!-- Пусто: требования `architecture` (молекула `TagItem` уже заявлена в списке molecules), `pages-and-routing` и `migration-plan` не меняются — состав секций и порядок миграции остаются прежними. -->

## Impact

- `packages/ui`: новый слой `src/molecules/`, файлы `TagItem.tsx`, `index.ts`, `tag-item.test.ts`; правки `src/index.ts` и `packages/ui/package.json` (`exports`).
- `apps/docs`: `src/stories/TagItem.stories.tsx`; при необходимости — `.storybook` не меняется (Tailwind-пипелайн уже включает `packages/ui/src`).
- `apps/web`: изменений нет — компонент будет подключён в задачах миграции секций `#about` и `#tech-stack`.
- Зависимости: новых пакетов не требуется (React + Tailwind-токены `@repo/config-tailwind` уже есть).
- `src/` (CRA-наследие): без изменений.
