# Proposal

## Why

`pnpm lint` в репозитории не запускается вообще: `typescript-eslint@8.77.0` (последний стабильный) при загрузке падает с `typescript-eslint does not support TS 7.0`, потому что в проекте закреплён `typescript@7.1.2`, а peer-диапазон пакета — `>=4.8.4 <6.1.0`. Из-за этого нарушены уже действующие требования `tech-stack` (линт через `pnpm lint`) и `migration-plan` (`pnpm check-types` и `pnpm lint` проходят без ошибок), а новые правила и cspell-словарь не проверяются.

## What Changes

- ESLint-тулчейн переводится на официальный side-by-side режим TypeScript 7: пакет `@repo/eslint-config` получает алиас `typescript → @typescript/typescript6@^6.0.2` (TS 6 API для `typescript-eslint`), при этом `typescript@7.1.2` остаётся в корне и приложениях и продолжает обслуживать `tsc --noEmit`.
- **BREAKING** (для конфигурации пакета): `packages/eslint-config/package.json` меняет спецификатор `typescript` на npm-алиас; `pnpm-lock.yaml` пересобирается.
- Спецификация `tech-stack` приводится в соответствие с фактом: требование о линтинге фиксирует запуск ESLint при TypeScript 7, требование о версии TypeScript — 7 вместо 5.

## Capabilities

### New Capabilities

Нет.

### Modified Capabilities

- `tech-stack`: требование «Линтинг и форматирование» дополняется сценарием запуска `pnpm lint` при TypeScript 7 (ESLint-тулчейн использует TS 6 API, `tsc` — TS 7); требование «React 19 и TypeScript 5» переименовывается в «React 19 и TypeScript 7».

## Impact

- `packages/eslint-config/package.json` (спецификатор `typescript`), `pnpm-lock.yaml`.
- Скрипты `lint` во всех воркспейсах (`packages/ui`, `apps/web`, `apps/docs`) — впервые становятся работоспособными; после починки возможны реальные замечания ESLint в существующем коде.
- Проверка типов (`check-types`, `tsc`) не затрагивается: бинарь `tsc` по-прежнему из `typescript@7.1.2`.
