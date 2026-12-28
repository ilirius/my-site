# Design

## Context

См. `proposal.md` — Why. Состояние репозитория, определяющее подход:

- `packages/ui/src/` содержит только `src/index.ts`, `atoms/icon/` (`Icon.tsx`, `icons.registry.ts`, `icon.test.ts`, `index.ts`) и `quarks/fonts/`. Слоя `molecules` ещё нет.
- `packages/ui/package.json` объявляет `exports["."]` и `exports["./quarks/fonts"]`; подпути для `atoms/icon` нет — атом импортируется только через корень.
- Стили — Tailwind v4 + токены Lumina Static из `@repo/config-tailwind/tailwind.css`: `--radius-lg: 1rem`, семантические пары `--color-primary/--color-on-primary`, `--color-secondary/--color-on-secondary`, `--color-tertiary/--color-on-tertiary`, `--color-surface*`, `--color-on-surface`; `@custom-variant dark (&:where(.dark, .dark *))`.
- `apps/docs/src/styles/globals.css` уже включает `@source "../../../../packages/ui/src"`, декоратор темы — `apps/docs/.storybook/preview.tsx`. Стори лежат в `apps/docs/src/stories/` (`Colors`, `Fonts`, `Icons`, `Welcome`).
- Тесты `packages/ui` — Vitest, `environment: "node"`, рендер через `renderToStaticMarkup` из `react-dom/server` (см. `atoms/icon/icon.test.ts`). DOM-окружения и `@testing-library/react` в пакете нет.
- Дизайн-система Stitch «Kinetic Portfolio System» (проект `8294668701324244131`, asset `f6654364e16c4c6bbd404f4d3115b729`) → «Pill Tags»: full-pill, фон 10% opacity акцента, контрастный текст, без рамки, non-interactive, при hover родительской карточки — subtle shift/brighten.
- Там же → «Bento Cards»: `rounded-lg`, 1px border, hover-бордер переходит в акцент; карточка — родитель для тегов.
- Legacy `src/components/TagItem.tsx` рендерит `<span class="tag" rel="tag">{text}</span><span class="comma">,</span>` и используется в `src/pages/About.tsx`.

## Goals / Non-Goals

**Goals:**

- Первая молекула `@repo/ui`: заложить структуру `src/molecules/<name>/` и правило подпути в `exports`, пригодные для следующих молекул (`LabelBox`, `ThemeChanger`) без переделок.
- Контракт тега, полностью определяемый токенами Lumina Static — без хардкода hex-цветов.
- Покрытие, воспроизводимое в обоих окружениях: Node-тесты `packages/ui` (`renderToStaticMarkup`) + витрина Storybook.

**Non-Goals:**

- Замена legacy `src/components/TagItem.tsx` и миграция секций `#about` / `#tech-stack` в `apps/web` — это задачи `migration-plan`.
- Состояния `selected` / `removable` / `onClick`, интерфейс `Chip` с удалением — тег по макету неинтерактивен.
- Явная поддержка маркера запятой между тегами (как в легаси) — разделители остаются ответственностью списка у потребителя.
- Интерактивные тесты кликов/фокуса через Playwright-раннер Storybook.

## Decisions

**1. Имя компонента — `TagItem`, а не `Chip`/`Tag`.**
`openspec/specs/architecture/spec.md` уже закрепляет `TagItem` в списке планируемых molecules, а дизайн-система Stitch («Kinetic Portfolio System») использует термин «Pill Tags». Альтернатива — назвать `Chip` (как в пользовательском запросе) — отвергнута: потребовала бы дельты к `architecture` и расходилась бы с макетной терминологией. «Chips (Tags)» фиксируем как синоним в описании сторис.

**2. Компонент остаётся «глупым» серверным компонентом без `'use client'`.**
Тег неинтерактивен и не имеет состояния, поэтому директива `'use client'` не нужна — это важно для статического экспорта `apps/web` и для того, чтобы тег можно было рендерить внутри серверных секций. Альтернатива — сделать клиентским ради собственного hover-эффекта — отвергнута: hover реализуется CSS-утилитами.

**3. Тон — проп `tone` с тремя значениями (`primary` / `secondary` / `tertiary`), по умолчанию `primary`.**
Палитра Lumina Static даёт три акцентные пары; таблица «тон → классы» вместо свободного `color`-пропа. Альтернатива — принимать произвольные Tailwind-классы через `className` — отвергнута: ломает предсказуемость и контраст. `className` при этом остаётся как escape-hatch для внешних отступов/анимаций родителя.

**4. Фон — `bg-primary/10` + `text-primary`, без `border`.**
Tailwind v4 умеет прозрачность у токенизированных цветов (`--color-primary` → `bg-primary/10`), поэтому 10% достижимы без ручных `rgb(... / 10%)` и без новых токенов. В `:root` (Light) семантические акценты не объявлены — стратегия тем по `config-tailwind` определяется в `theming`; тег полагается на семантические пары и в Light-теме не вводит собственных hex-значений. Альтернатива — ввести новый токен `--color-tag-bg` — отвергнута: размножает палитру до появления реальных Light-токенов.

**5. Форма и типографика — `rounded-full`, `text-label-caps` + `font-mono`.**
`--text-label-caps` (12/600) — ближайший по смыслу размер для микро-меток, `font-mono` подчёркивает «технический» характер стека. Альтернатива — `text-body-md` — отвергнута: тег перестаёт быть компактной меткой и ломает плотность облака тегов.

**6. Hover родителя — `group-hover:*` по контракту «родитель помечен `group`».**
Тег не может знать о родителе, поэтому в базовых классах используются `transition-*` + `group-hover:-translate-y-px` / `group-hover:brightness-110`; карточка-потребитель обязана иметь класс `group`. Альтернатива — CSS-правило `:hover > tag` или `data-` атрибуты — отвергнута: требует внешнего CSS и нарушает colocation. Компромисс: без класса `group` тег просто статичен (валидное поведение, не поломка).

**7. Подпуть `./molecules/tag-item` добавляется в `exports`, но основным способом импорта остаётся корень.**
Правило `atoms/icon` (только корень) сохраняется для атомов; для молекул подпуть даёт точечный импорт, если корневой barrel начнёт расти. Альтернатива — не трогать `exports` — отвергнута: тогда следующий слой organisms не сможет импортировать молекулу без вытягивания всего пакета; `exports` расширяется в этой задаче, чтобы не менять конфиг пакета при каждой новой молекуле.

**8. Тесты — `renderToStaticMarkup`, без новых зависимостей.**
`packages/ui` уже тестирует `Icon` так; добавление `jsdom` + `@testing-library/react` ради молекулы без состояния — лишний вес. Классы проверяются на строке разметки, интерактивные атрибуты — их отсутствием. Альтернатива — `@storybook/test` + Playwright-раннер — отвергнута: в этом change нет клиентского поведения, требующего событий.

**9. Сторис живут в `apps/docs/src/stories/`, а не рядом с компонентом.**
Соответствует существующим `Colors`/`Fonts`/`Icons`. Стори `InCard` рендерит локальный Bento-каркас (`rounded-lg`, `border`, `group`, hover-акцент) — organism `ProjectCard` ещё не существует, и заводить его здесь было бы выходом за рамки.

## Risks / Trade-offs

- **[Light-тема не имеет объявленных акцентных токенов]** → тег использует только семантические пары; сценарий `Переключение темы` проверяется визуально в сторис, а полноценная Light-палитра остаётся задачей `theming`.
- **[`group-hover` не сработает, если потребитель забыл `group`]** → фиксируем требование в docs/сторис (`InCard` демонстрирует правильный каркас) и описываем в JSDoc пропсов; деградация — статичный тег, не поломка вёрстки.
- **[`text-label-caps` + `font-mono` может не совпасть с макетом по трекингу]** → значение letter-spacing берётся из токена, корректировка возможна без изменения API; сценарий сторис `LongText` показывает поведение на длинных названиях.
- **[Прозрачность `bg-primary/10` зависит от способа объявления токена]** → токены объявлены как `--color-*` в `@theme`, что в Tailwind v4 гарантирует генерацию `bg-primary/10`; проверяется юнит-тестом на наличие класса в разметке.
- **[Появление `molecules` в `exports` создаёт прецедент]** → правило зафиксировано в design: подпуть нужен только там, где компонент уникален; корневой `index.ts` остаётся публичным фасадом.

## Migration Plan

1. `packages/ui/src/molecules/tag-item/{TagItem.tsx,index.ts,tag-item.test.ts}` → 2. экспорт в `packages/ui/src/index.ts` и `exports` в `packages/ui/package.json` → 3. сторис в `apps/docs` → 4. проверки `pnpm --filter @repo/ui test`, `pnpm check-types`, `pnpm lint`, `pnpm docs:build`.
Откат: удалить `src/molecules/`, вернуть `src/index.ts` и `package.json` к предыдущему виду, удалить `TagItem.stories.tsx`; потребителей у молекулы на момент change нет, поэтому откат не затрагивает приложения.
