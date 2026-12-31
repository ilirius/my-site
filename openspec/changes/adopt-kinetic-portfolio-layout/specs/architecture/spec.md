# Spec Delta

## MODIFIED Requirements

### Requirement: Структура монорепо

Проект SHALL быть организован в монорепо со следующей структурой верхнего уровня:

```
pixel-and-code/
├── apps/
│   ├── web/          — SSG на Next.js (главная страница + /projects/[slug])
│   └── docs/         — Storybook (документирование компонентов @repo/ui)
├── packages/
│   ├── ui/           — переиспользуемые UI-компоненты (Atomic Design)
│   ├── config-tailwind/ — общие Tailwind-токены дизайн-системы Kinetic Portfolio System
│   ├── eslint-config/ — общие ESLint-конфигурации
│   └── typescript-config/ — общие TypeScript-конфигурации
├── src/              — наследие CRA, референс для миграции
├── public/           — статические ресурсы
└── openspec/         — спецификации проекта
```

#### Scenario: Сборка через Turborepo

- **WHEN** запускается `turbo build`
- **THEN** пакеты собираются в порядке зависимости: typescript-config → config-tailwind → ui → apps/web, apps/docs

### Requirement: Atomic Design в @repo/ui

Пакет @repo/ui SHALL следовать методологии Atomic Design с разделением на уровни:

- **quarks** — «немые» токены и ассеты без рендера и логики (шрифты, дизайн-токены)
- **atoms** — базовые элементы (Icon, GlassPanel, SpotlightCard, TimelineDot)
- **molecules** — простые композиции (TagItem, ThemeSwitcher, NavItem, MetricCard)

Уровни — целевая структура: директории создаются по мере наполнения.

#### Scenario: Импорт UI-компонента

- **WHEN** компонент в apps/web импортирует атом из `@repo/ui`
- **THEN** используется атомарный компонент из пакета @repo/ui (путь задаётся через `exports` в `packages/ui/package.json`)

#### Scenario: Текущее состояние пакета

- **WHEN** пакет @repo/ui только создан и не содержит готовых компонентов
- **THEN** в `packages/ui/src/` присутствует только точка входа `index.ts`, слои quarks/атомов/молекул могут отсутствовать

#### Scenario: Размещение токенов и ассетов в слое quarks

- **WHEN** в `@repo/ui` добавляется дизайн-токен или статический ассет (например, файлы шрифтов)
- **THEN** он размещается в слое `src/quarks/`, а бинарные ассеты — в `src/assets/`, и не оформляется как рендерящий компонент

#### Scenario: Запрет зависимостей вышестоящих уровней

- **WHEN** модуль слоя quarks пытается импортировать модуль из atoms, molecules или organisms
- **THEN** импорт считается нарушением методологии Atomic Design

#### Scenario: Отсутствие организмов в пакете

- **WHEN** в `packages/ui/src/` появляется директория `organisms`
- **THEN** это считается нарушением: сложные блоки собираются в `apps/web`

### Requirement: Tailwind CSS для стилей

Стили SHALL храниться рядом с компонентами (colocation) с использованием утилитарных классов Tailwind CSS v4 и токенов Kinetic Portfolio System из `@repo/config-tailwind`.

#### Scenario: Стили компонента

- **WHEN** компонент находится в `packages/ui/src/`
- **THEN** его стили задаются утилитарными классами Tailwind внутри JSX (colocation)

#### Scenario: Использование эффектов дизайн-системы

- **WHEN** компоненту нужна стеклянная панель или подсветка карточки
- **THEN** он использует классы `glass-panel`, `glow-border`, `spotlight-card` из CSS-слоя `@repo/config-tailwind`, а не локальные CSS-файлы
