## RENAMED Requirements

- FROM: `### Requirement: React 19 и TypeScript 5`
- TO: `### Requirement: React 19 и TypeScript 7`

## MODIFIED Requirements

### Requirement: React 19 и TypeScript 7

Интерфейс SHALL быть написан на React 19 с использованием TypeScript 7 в строгом режиме (strict: true).

#### Scenario: Проверка типов

- **WHEN** разработчик запускает `tsc --noEmit`
- **THEN** все файлы проходят проверку типов без ошибок

### Requirement: Линтинг и форматирование

Проект SHALL использовать ESLint 9 и cspell для орфографии: `pnpm lint` запускает ESLint по всем воркспейсам и затем проверку орфографии cspell по `apps/**` и `packages/**`. Линтинг SHALL работать при TypeScript 7: ESLint-тулчейн использует API TypeScript 6, а `tsc` — TypeScript 7.

#### Scenario: Проверка линтинга

- **WHEN** разработчик запускает `pnpm lint`
- **THEN** ESLint проверяет код, выводятся предупреждения или ошибки при несоответствии правилам

#### Scenario: Проверка орфографии

- **WHEN** разработчик запускает `pnpm lint` и в коде встречается слово, отсутствующее в `cspell.json`
- **THEN** cspell завершает проверку с ошибкой и указывает файл, строку и неизвестное слово

#### Scenario: Линтинг при TypeScript 7

- **WHEN** в проекте установлен `typescript` 7.x и разработчик запускает `pnpm lint`
- **THEN** ESLint запускается без ошибки о неподдерживаемой версии TypeScript и проверяет все воркспейсы

#### Scenario: Проверка типов не затронута

- **WHEN** после включения ESLint-тулчейна разработчик запускает `pnpm check-types`
- **THEN** проверка типов выполняется компилятором TypeScript 7 и завершается без ошибок

### Requirement: Окружение и пакетный менеджер

Проект SHALL использовать Node.js >= 18 и pnpm 12 как пакетный менеджер; версия pnpm фиксируется в `packageManager` и поддерживается актуальной.

#### Scenario: Установка зависимостей

- **WHEN** разработчик запускает `pnpm install` из корня
- **THEN** зависимости устанавливаются для всех workspace-пакетов согласно `pnpm-workspace.yaml`
