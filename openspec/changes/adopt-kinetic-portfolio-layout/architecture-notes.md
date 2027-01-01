# Архитектурные заметки и отложенные пункты — adopt-kinetic-portfolio-layout

Свободный рабочий файл (НЕ артефакт OpenSpec, не валидируется). Цель: фиксировать архитектурные наблюдения,
возникшие в ходе реализации, чтобы они не потерялись. Пересмотреть перед архивацией изменения или
во время следующего рефакторинга.

Обозначения: **OPEN** = нужно решение; **DEFERRED** = принято как есть, вернуться позже; **RESOLVED** = оставлено для истории.

---

## 1. `NavItem` не пробрасывает `aria-expanded` / `aria-haspopup` — OPEN
- **Где:** `packages/ui/src/molecules/nav-item/NavItem.tsx`; потребители — `apps/web/src/widgets/side-nav/ui/VerticalDock.tsx`, `apps/web/src/widgets/bottom-nav/ui/BottomNavBar.tsx`.
- **Проблема:** кнопка «Настройки» обязана иметь `aria-expanded={isSettingsOpen}` и `aria-haspopup="dialog"` (дельта OpenSpec `navigation-shell`, design.md §11.4), но молекула принимает только `icon/label/active/variant/href/onClick/tooltip/className`.
- **Текущий обход:** оба виджета рендерят пункт «Настройки» локальным `<button type="button">`, классы которого копируют `dock`/`bottom`-вариант `NavItem`, внутри того же `<nav>`.
- **Риск:** таблица классов вариантов теперь продублирована в трёх местах (`packages/ui`, `VerticalDock`, `BottomNavBar`) — возможен визуальный дрейф при изменении токенов.
- **Варианты:**
  - **A (сейчас):** оставить локальные `<button>`; ноль изменений в `packages/ui`.
  - **B (предпочтительно позже):** добавить в `NavItem` опциональные `ariaExpanded?: boolean` и `ariaHaspopup?: 'dialog' | 'menu' | 'listbox'` (пробрасываются на отрендеренный `<a>`/`<button>`); обновить `apps/docs/src/stories/**/NavItem*.stories.tsx` (по AGENTS.md обязательна история и interaction-покрытие для каждого компонента UI) и Vitest-тесты в `packages/ui`; после этого удалить оба локальных `<button>`.
- **Решение требуется от:** человека (по правилам Gate 1, т.к. затрагивает `packages/ui`).

## 2. Список пунктов навигации дублируется в двух виджетах — DEFERRED
- **Где:** `DOCK_ITEMS` в `VerticalDock.tsx`, `BOTTOM_ITEMS` в `BottomNavBar.tsx` (оба `readonly { href; label; icon; section }[]` с одинаковыми тремя пунктами: «Главная» `/`, «Проекты» `/#timeline-section`, «Обо мне» `/#about`).
- **Почему дублируется:** FSD запрещает импортировать один слайс `widgets` из другого.
- **Планируемое решение:** вынести список в `apps/web/src/shared/config/navigation.ts` (или `shared/lib/navigation.ts`) и типизировать через `IconName` + `ActiveSection`; оба виджета импортируют его. Делать вместе с пунктом 1 (один рефакторинг навигационного слоя).

## 3. Нет JS-обработчика кликов по якорям (`scrollIntoView` + `history.replaceState`) — DEFERRED
- **Где:** design.md §11 упоминает обработчик клика на ссылках `/#about` / `/#timeline-section`; grep по `apps/web/src` не находит ни `scrollIntoView`, ни `replaceState`.
- **Текущее поведение:** якоря работают через нативную фрагментную навигацию и `scroll-behavior: smooth` в базовом CSS-слое (с fallback на `prefers-reduced-motion`, отключающим плавную прокрутку).
- **Открытый вопрос:** на странице проекта (`/projects/[slug]`) пункты дока `/#about` и `/#timeline-section` — это кросс-документные фрагментные ссылки; нативно браузер переходит на `/` и скроллит; `history.replaceState` не требуется. Проверить на ручном QA на Gate 2, что это приемлемо и что браузер доскролливает до секции после гидрации домашней страницы.
- **Действие:** подтвердить на ручном QA (строка 85 tasks.md); если кросс-документные якоря прокручивают неверно при SSG-экспорте (`trailingSlash: true`) — реализовать обработчик клика в фиче `nav`.

## 4. Качество глифов в реестре `Icon` — DEFERRED
- **Где:** `packages/ui/src/atoms/icon/icons.registry.ts`.
- **Наблюдение:** inline-SVG Telegram из макета Stitch визуально некорректен (отмечено в `.stitch/extracted/report-home.md`); в реестре используется глиф Lucide. `github`/`telegram` — Lucide, остальные 16 — Material Symbols Outlined 400.
- **Действие:** визуально проверить брендовые иконки в Storybook (story `Icons`) перед релизом.

## 5. В историях Storybook и виджетах нет `data-testid` — DEFERRED
- **Где:** все `apps/docs/src/stories/**/*.stories.tsx`, все виджеты.
- **Текущий подход:** interaction-тесты и ручной QA опираются на роли, `aria-label` и видимый текст (`getByRole`, `getByLabelText`).
- **Действие:** вернуться, только если появится e2e (Playwright) и селекторы по ролям окажутся хрупкими.

## 6. `next/image` при `images: { unoptimized: true }` — RESOLVED (ограничение, помнить)
- **Где:** `apps/web/next.config.js` (`output: 'export'`, `trailingSlash: true`, `images.unoptimized`).
- **Следствие:** static export не может использовать оптимизатор изображений Next.js; `next/image` применяется только ради семантики `fill` / `priority` / `sizes` и отдаёт обычный `<img>` с исходным ассетом. Реальная оптимизация возможна лишь на этапе сборки (например, заранее сгенерированные варианты в `apps/web/public/images/`).
- **Ассеты проверены и присутствуют:** `apps/web/public/images/{avatar,ml-architecture,project-dashboard,project-data-architecture,project-monitoring}.jpg`.

## 7. Год в копирайте захардкожен на 2024 — DEFERRED
- **Где:** `apps/web/src/widgets/footer/ui/Footer.tsx` (`© 2024 {profile.name}`).
- **Почему:** дельта OpenSpec буквально требует «© 2024 Иван Гаврилов».
- **Действие:** решить, станет ли год динамическим (`new Date().getFullYear()` на этапе сборки — учтите, что это год сборки, а не текущий год) или останется литералом.

## 8. `useTimelineObserver` держится на неявном DOM-контракте — DEFERRED
- **Где:** `apps/web/src/features/timeline-observer` (`rootMargin: '-50% 0px -50% 0px'`, ищет `.timeline-item[id]` и вложенный `.timeline-dot`); потребитель — `ExperienceTimeline.tsx`, который рендерит `<article id={entry.id} class="timeline-item">` + `TimelineDot`.
- **Риск:** если убрать `id` или класс `.timeline-dot`, активация точки молча перестанет работать (хук такие элементы пропускает).
- **Действие:** при следующем касании фичи таймлайна рассмотреть контракт на `data-timeline-item` / `data-timeline-dot` (или задокументировать текущий в `design.md`).

## 9. Дефект макета: Summary был только для mobile — RESOLVED
- **Где:** макет `.stitch/extracted/report-home.md` §3.1 (десктоп) не содержит `#about`, §3.2 рендерит его только на mobile; ссылки дока были `href="#"`.
- **Решение:** `SummarySection` рендерит `<section id="about">` на обоих брейкпоинтах (design.md §12 относит это к дефектам, которые исправляет реализация), а все ссылки навигации используют настоящие href.
- **Проверено:** в `apps/docs` не осталось упоминаний `Lumina`; `openspec validate adopt-kinetic-portfolio-layout --strict` проходит.

## 10. В `openspec/specs/**` всё ещё старые требования Lumina — OPEN (закрыть при архивации)
- **Где:** например `openspec/specs/pages-and-routing/spec.md` (IG-логотип, «Front-End Developer», 5 якорей About/Experience/Projects/Tech Stack/Contact).
- **Ситуация:** актуальные требования Kinetic сейчас живут только в дельта-спеках изменения `openspec/changes/adopt-kinetic-portfolio-layout/specs/` (12 файлов, включая `pages-and-routing`, `portfolio-content`, `project-detail-page`, `navigation-shell`).
- **Действие:** выполнить синхронизацию OpenSpec (`openspec-sync-specs` / поток архивации), когда изменение будет архивироваться, чтобы основные спеки перестали описывать устаревший дизайн Lumina. Не архивировать до завершения оставшихся задач `apps/web` (виджеты/роутинг).

## 11. Корневой `pnpm lint` падает на `cspell` (предсуществующий baseline) — OPEN
- **Где:** `turbo run lint` (ESLint, `--max-warnings 0`) проходит; завершающий шаг `pnpm run spell` сообщает о 21 неизвестном слове в 7 файлах — все русские токены (`ФИНТЕХ`, `Микросервисы`, …), включая новый `apps/docs/src/stories/Effects.stories.tsx`.
- **Ограничение:** конфиг cspell в текущий момент править нельзя (правило проекта).
- **Действие:** решить, допустимы ли русский словарь или список `ignoreWords` для `apps/**` / `packages/**`; иначе считать строки задач 80/81 условно выполненными (ESLint зелёный, cspell — красный baseline).

---

## Сводка открытых решений (для человека)

| # | Пункт | Нужно решение |
|---|-------|---------------|
| 1 | Проброс aria в `NavItem` vs локальные кнопки «Настройки» | **Да — A или B** |
| 3 | JS-обработчик якорей vs нативный smooth scroll | проверить на ручном QA |
| 7 | Динамический vs литеральный год копирайта | **Да — выбрать** |
| 10 | Синхронизация основных спек Lumina → Kinetic при архивации | планово (в момент архивации) |
| 11 | Словарь cspell для русских слов | **Да — разрешить или принять красный baseline** |
