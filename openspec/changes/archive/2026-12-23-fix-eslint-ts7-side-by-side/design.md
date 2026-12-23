# Design

## Context

Мотивация — в `proposal.md`. Требования — в `specs/tech-stack/spec.md`.

Текущее состояние, влияющее на решение:

- `typescript@7.1.2` закреплён в корне, `apps/web`, `apps/docs`, `packages/ui`, `packages/eslint-config` (devDependencies).
- `typescript-eslint@8.77.0` (последний стабильный, поддержки TS 7 в npm нет — трекинг в typescript-eslint#10940) имеет peer `typescript: >=4.8.4 <6.1.0` и жёсткий гейт при загрузке: `if (versionMajor >= 7) throw new Error('typescript-eslint does not support TS 7.0')`. Опции отключения нет.
- `typescript-eslint` устанавливается только в `packages/eslint-config`; конфиги приложений (`apps/web`, `apps/docs`, `packages/ui`) импортируют пресеты `@repo/eslint-config/*`, поэтому весь eslint-тулчейн резолвится из `packages/eslint-config/node_modules`.
- Скрипты `check-types` вызывают бинарь `tsc` (`tsc --noEmit`, в `apps/web` — `next typegen && tsc --noEmit`).
- Официальный рецепт TypeScript 7 для такого случая — side-by-side: алиас `typescript → @typescript/typescript6@^6.0.2` (пакет реэкспортирует TS 6 API и даёт только бинарь `tsc6`), а TS 7 ставится под именем `@typescript/native`.
- `pnpm` 12.30.1, воркспейсы `apps/*`, `packages/*`; peer-резолв pnpm привязан к импортеру пакета, объявившего зависимость.

## Goals / Non-Goals

**Goals:**

- `pnpm lint` запускается во всех воркспейсах при `typescript@7.x` в проекте.
- Проверка типов продолжает идти компилятором TypeScript 7 через `tsc`.

**Non-Goals:**

- Поддержка типовой информации (`parserOptions.project`/`projectService`) в ESLint — пресеты используют `tseslint.configs.recommended` без type-checked правил; тема не поднимается.
- Миграция на `tsgo`/нативный линтер или ожидание typescript-eslint#10940.
- Починка реальных замечаний ESLint в коде (линт впервые запустится — объём неизвестен; идёт отдельным решением).
- Дрейф спеки по `pnpm 11` (фактически 12.30.1) — вне области изменения.

## Decisions

**1. Алиас только в `packages/eslint-config`, а не во всём монорепо.**

`typescript-eslint` (и его `@typescript-eslint/*` парсер/эстрия) объявлены зависимостями `@repo/eslint-config`, поэтому pnpm резолвит их peer `typescript` из зависимостей этого пакета. Меняем только здесь:

```json
"devDependencies": {
  "typescript": "npm:@typescript/typescript6@^6.0.2"
}
```

Корень и приложения остаются на `typescript@^7.1.2`, значит бинарь `tsc` не меняется и `check-types` не затрагивается. Альтернатива — алиас во всём монорепо + TS 7 под именем `@typescript/native` — отвергнута: потребовала бы правки `check-types` во всех пакетах (`tsc6` вместо `tsc`) и повысила риск для сборок Next.js.

**2. Версия TS для линта — `^6.0.2` (`@typescript/typescript6`), а не `typescript@6.0.3` напрямую.**

Peer-диапазон typescript-eslint `<6.1.0` удовлетворяют обе; но `@typescript/typescript6` — официально опубликованный совместимый пакет (сам зависит от `@typescript/old: npm:typescript@^6`) и не приносит бинарь `tsc`, который мог бы перекрыть TS 7 в `node_modules/.bin`. Альтернатива — закрепить `typescript@6.0.3` во всём репозитории — отвергнута как откат версии компилятора.

**3. Фолбэк при неверном peer-резолве.**

Если pnpm всё же срезолвит peer `typescript` для `typescript-eslint` из корня (TS 7), добавляем в корневой `package.json`:

```json
"pnpm": { "overrides": { "typescript-eslint>typescript": "6.0.3" } }
```

(и, при необходимости, такой же селектор для `@typescript-eslint/typescript-estree`). Проверка — по пути в `node_modules/.pnpm/typescript-eslint@*_typescript@*/` и успешному `pnpm lint`.

## Risks / Trade-offs

- [ESLint-тулчейн работает на другом мажоре TS, чем компилятор → возможны расхождения парсинга новых синтаксических конструкций] → пресеты не используют type-aware правила, парсинг идёт по версии TS 6; при появлении в коде синтаксиса TS 7 линт упадёт — тогда пересматриваем решение по мере выхода поддержки в typescript-eslint.
- [После починки линта всплывут реальные замечания ESLint (`--max-warnings 0`)] → не правим код в этом изменении: фиксируем список, выносим решение отдельно.
- [`@typescript/typescript6` отстаёт от `typescript` (6.0.2 против 6.0.3)] → разницы для парсера нет; при обновлении пакета диапазон `^6.0.2` подхватит патч.
- [pnpm может не применить алиас к peer-резолву] → см. «Фолбэк» в Decisions; проверяется задачей 2.2.

## Migration Plan

1. Правка `packages/eslint-config/package.json` + `pnpm install` (обновляется только `pnpm-lock.yaml` и `.pnpm`-дерево).
2. Откат: вернуть `"typescript": "^7.1.2"` и `pnpm install` — поведение возвращается к текущему (линт не запускается).
