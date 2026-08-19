## Why

Спецификация `architecture` устарела: не отражает фактическую структуру монорепозитория (отсутствует `packages/config-tailwind`, FSD-слои записаны как `app`/`pages`, хотя фактически используются `_app`/`_pages`, слой `widgets` ещё не создан, а `@repo/ui` не имеет разделения atoms/molecules/organisms). Контракты должны соответствовать реальному состоянию кода, чтобы агенты и разработчики получали корректную модель проекта.

## What Changes

- Обновить спецификацию `architecture`:
  - добавить `packages/config-tailwind` в структуру верхнего уровня монорепо;
  - уточнить FSD-слои в `apps/web`: фактические имена `_app`, `_pages`, `features`, `entities`, `shared`; слой `widgets` помечен как целевой (создаётся по мере наполнения);
  - уточнить состояние `@repo/ui`: атомы/молекулы/организмы — целевая структура, на текущий момент пакет содержит только точку входа `src/index.ts`;
  - зафиксировать фактическое расположение реализации web-vitals (`apps/web/src/features/web-vitals/`).
- Обновить контекст в `openspec/config.yaml` (структура монорепо и текущий статус миграции).

## Capabilities

### New Capabilities
- *нет*

### Modified Capabilities
- `architecture`: уточняется структура монорепо верхнего уровня (добавляется `packages/config-tailwind`), актуализируются FSD-слои `apps/web` (префикс `_`, целевой слой `widgets`) и фиксируется текущее состояние слоёв Atomic Design в `@repo/ui`.

## Impact

- Затрагивается только контрактная документация: `openspec/specs/architecture/spec.md`, `openspec/config.yaml`.
- Код приложений и пакетов не изменяется.
- После архивации change основной `architecture` spec отразит фактическую структуру монорепо.
