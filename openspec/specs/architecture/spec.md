# architecture Specification

## Purpose

Определяет архитектурную организацию проекта: структуру монорепо, слой FSD внутри apps/web и методологию Atomic Design в @repo/ui.
## Requirements
### Requirement: Структура монорепо

Проект SHALL быть организован в монорепо со следующей структурой верхнего уровня:

```
pixel-and-code/
├── apps/
│   ├── web/          — SSG на Next.js (одна страница с якорями, подстраницы проектов отдельно)
│   └── docs/         — Storybook (документирование компонентов @repo/ui)
├── packages/
│   ├── ui/           — переиспользуемые UI-компоненты (Atomic Design)
│   ├── config-tailwind/ — общие Tailwind-токены дизайн-системы Lumina Static
│   ├── eslint-config/ — общие ESLint-конфигурации
│   └── typescript-config/ — общие TypeScript-конфигурации
├── src/              — наследие CRA, референс для миграции
├── public/           — статические ресурсы
└── openspec/         — спецификации проекта
```

#### Scenario: Сборка через Turborepo

- **WHEN** запускается `turbo build`
- **THEN** пакеты собираются в порядке зависимости: typescript-config → config-tailwind → ui → apps/web, apps/docs

### Requirement: Feature-Sliced Design в apps/web

Приложение в apps/web SHALL следовать методологии Feature-Sliced Design (FSD) со следующими слоями (сверху вниз):

- **_app** — инициализация, провайдеры, стили (фактическое имя слоя с префиксом `_`)
- **_pages** — композиция секций для главной страницы (фактическое имя слоя с префиксом `_`; в будущем: подстраницы проектов портфолио)
- **widgets** — самостоятельные блоки интерфейса (целевой слой, создаётся по мере наполнения контентом)
- **features** — фичи с пользовательской ценностью (переключение темы, web-vitals)
- **entities** — бизнес-сущности (проект портфолио, навык)
- **shared** — переиспользуемые утилиты, типы, API, конфигурация

#### Scenario: Импорт между слоями

- **WHEN** модуль на слое импортирует модуль с нижележащего слоя
- **THEN** импорт разрешается — соблюдается правило «слой может импортировать только нижележащие слои»

#### Scenario: Вложенный импорт запрещён

- **WHEN** модуль на слое shared пытается импортировать модуль из entities
- **THEN** линтер сообщает об ошибке — импорт с верхнего слоя запрещён

#### Scenario: Реализация web-vitals

- **WHEN** компонент `WebVitals` используется в `apps/web/app/layout.tsx`
- **THEN** его реализация расположена в слое features по пути `apps/web/src/features/web-vitals/`

### Requirement: Atomic Design в @repo/ui

Пакет @repo/ui SHALL следовать методологии Atomic Design с разделением на уровни:

- **atoms** — базовые элементы (Button, Input, Icon, Text)
- **molecules** — простые композиции (LabelBox, TagItem, ThemeChanger)
- **organisms** — сложные блоки (Header, ProjectCard, SkillCloud)

Уровни являются целевой структурой: на текущий момент пакет содержит точку входа `src/index.ts`, а директории слоёв создаются по мере добавления компонентов.

#### Scenario: Импорт UI-компонента

- **WHEN** компонент в apps/web импортирует атом из `@repo/ui`
- **THEN** используется атомарный компонент из пакета @repo/ui (путь задаётся через `exports` в `packages/ui/package.json`)

#### Scenario: Текущее состояние пакета

- **WHEN** пакет @repo/ui только создан и не содержит готовых компонентов
- **THEN** в `packages/ui/src/` присутствует только точка входа `index.ts`, слои атомов/молекул/организмов могут отсутствовать

### Requirement: Tailwind CSS для стилей

Стили SHALL храниться рядом с компонентами (colocation) с использованием утилитарных классов Tailwind CSS v4 и токенов Lumina Static из `@repo/config-tailwind`.

#### Scenario: Стили компонента

- **WHEN** компонент находится в `packages/ui/src/`
- **THEN** его стили задаются утилитарными классами Tailwind внутри JSX (colocation)

