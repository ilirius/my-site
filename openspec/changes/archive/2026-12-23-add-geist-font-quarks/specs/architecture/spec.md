# Spec Delta

## MODIFIED Requirements

### Requirement: Atomic Design в @repo/ui

Пакет @repo/ui SHALL следовать методологии Atomic Design с разделением на уровни:

- **quarks** — «немые» токены и ассеты без рендера и логики (шрифты, дизайн-токены)
- **atoms** — базовые элементы (Button, Input, Icon, Text)
- **molecules** — простые композиции (LabelBox, TagItem, ThemeChanger)
- **organisms** — сложные блоки (Header, ProjectCard, SkillCloud)

Уровни являются целевой структурой: директории слоёв создаются по мере добавления содержимого.

#### Scenario: Импорт UI-компонента

- **WHEN** компонент в apps/web импортирует атом из `@repo/ui`
- **THEN** используется атомарный компонент из пакета @repo/ui (путь задаётся через `exports` в `packages/ui/package.json`)

#### Scenario: Текущее состояние пакета

- **WHEN** пакет @repo/ui только создан и не содержит готовых компонентов
- **THEN** в `packages/ui/src/` присутствует только точка входа `index.ts`, слои quarks/атомов/молекул/организмов могут отсутствовать

#### Scenario: Размещение токенов и ассетов в слое quarks

- **WHEN** в `@repo/ui` добавляется дизайн-токен или статический ассет (например, файлы шрифтов)
- **THEN** он размещается в слое `src/quarks/`, а бинарные ассеты — в `src/assets/`, и не оформляется как рендерящий компонент

#### Scenario: Запрет зависимостей вышестоящих уровней

- **WHEN** модуль слоя quarks пытается импортировать модуль из atoms, molecules или organisms
- **THEN** импорт считается нарушением методологии Atomic Design
