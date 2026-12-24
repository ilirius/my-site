# Tasks

## 1. Молекула TagItem в @repo/ui

- [ ] 1.1 Создать структуру слоя молекул `packages/ui/src/molecules/tag-item/` и убедиться, что директория содержит только файлы компонента (`TagItem.tsx`, `index.ts`, `tag-item.test.ts`) — проверка: `ls packages/ui/src/molecules/tag-item`
- [ ] 1.2 Реализовать `TagItem.tsx`: серверный компонент без `'use client'`, пропсы `text: string`, `tone?: 'primary' | 'secondary' | 'tertiary'` (по умолчанию `primary`), `className?: string`; таблица «тон → классы» на семантических токенах (`bg-primary/10 text-primary`, `bg-secondary/10 text-secondary`, `bg-tertiary/10 text-tertiary`), форма `rounded-full`, без рамок, `transition-*` + `group-hover`-эффект — проверка: `pnpm --filter @repo/ui check-types` без ошибок, JSDoc описывает контракт «родитель помечен `group`»
- [ ] 1.3 Написать `tag-item.test.ts` (Vitest, `renderToStaticMarkup`, по образцу `atoms/icon/icon.test.ts`): рендер текста одним элементом, full-pill класс и полупрозрачный акцентный фон, отсутствие `border`, отсутствие `tabindex` и интерактивных `role`, пустой/пробельный текст не бросает исключение, переключение `tone` меняет классы — проверка: `pnpm --filter @repo/ui test` зелёный
- [ ] 1.4 Экспортировать компонент и типы пропсов из `packages/ui/src/molecules/tag-item/index.ts` — проверка: импорт `{ TagItem }` и `TagItemProps` из `./molecules/tag-item` компилируется в тесте

## 2. Публичный API пакета

- [ ] 2.1 Добавить реэкспорт `TagItem` и `TagItemProps` в `packages/ui/src/index.ts` — проверка: тест импортирует `TagItem` из корня `src/index.ts` и рендерит его
- [ ] 2.2 Расширить `exports` в `packages/ui/package.json` подпутём `"./molecules/tag-item": "./src/molecules/tag-item/index.ts"` — проверка: `node -e "require('./packages/ui/package.json').exports"` перечисляет подпуть, `pnpm check-types` без ошибок
- [ ] 2.3 Проверить, что молекула не нарушает границы Atomic Design (нет импортов из `atoms`/`organisms`/`apps/*`) — проверка: `pnpm --filter @repo/ui lint` без предупреждений

## 3. Витрина в Storybook

- [ ] 3.1 Создать `apps/docs/src/stories/TagItem.stories.tsx` (CSF, `title: 'Molecules/TagItem'`, описание «Chips (Tags) / Pill Tags», `tags: ['autodocs']`) с состояниями `Default`, `LongText`, `Tones`, `InCard` (Bento-каркас `rounded-lg border group` с демонстрацией `group-hover`) — проверка: `pnpm docs:build` завершается без ошибок
- [ ] 3.2 Убедиться, что сторис корректно рендерится в обеих темах через существующий декоратор темы — проверка: `InCard` и `Tones` визуально читаемы в Dark и Light в `pnpm docs:dev`

## 4. Интеграционная проверка

- [ ] 4.1 Прогнать полный набор проверок: `pnpm check-types`, `pnpm lint`, `pnpm --filter @repo/ui test`, `pnpm docs:build` — все команды завершаются успешно
- [ ] 4.2 Убедиться, что `apps/web` не затронут (нет новых импортов `@repo/ui` в секциях) и legacy `src/components/TagItem.tsx` остался без изменений — проверка: `git diff --stat` не содержит файлов `apps/web` и `src/`

## Workflow follow-up

- Заархивировать change после ревью артефактов и реализации; при архивации спека `tag-item` станет основной в `openspec/specs/tag-item/spec.md`.
