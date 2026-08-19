## 1. Обновление контракта architecture

- [x] 1.1 Обновить `openspec/specs/architecture/spec.md` (после архивации): добавить `packages/config-tailwind` в структуру верхнего уровня и в порядок сборки Turborepo
- [x] 1.2 Актуализировать FSD-слои в спецификации: фактические имена `_app`, `_pages`, целевой слой `widgets`, сценарий реализации web-vitals в `apps/web/src/features/web-vitals/`
- [x] 1.3 Уточнить требование Atomic Design в `@repo/ui`: уровни как целевая структура, текущее состояние — только точка входа `src/index.ts`

## 2. Обновление контекста конфигурации

- [x] 2.1 Обновить `openspec/config.yaml`: структура монорепо включает `packages/config-tailwind`, фактический список FSD-слоёв, текущий статус миграции
- [x] 2.2 Проверить согласованность контекста со спецификациями (`openspec validate`)

## 3. Проверка и коммит

- [x] 3.1 Запустить `openspec validate` по обновлённым спецификациям
- [x] 3.2 Заархивировать change `update-monorepo-structure` через `openspec archive`
- [x] 3.3 Закоммитить изменения (conventional commit)
