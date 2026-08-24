# AGENTS.md: Global Coding Standards and Gate Manifests

This file defines the strict production-ready code standards for the pnpm + Turborepo monorepo structure.

## Section 1: Architectural Layer Rules

1. **packages/ui (Atomic Design):** Only pure Atoms and Molecules are allowed. Components must be "dumb", stateless, and free of any network or business logic. Styling must use Tailwind CSS tokens exclusively. Imports from `apps/*` are strictly forbidden.
2. **apps/web (Feature-Sliced Design - FSD):** Code must strictly reside in layers (shared, entities, features, widgets, pages). Upper layers cannot be imported into lower layers. All state (Zustand/Redux) and data structures must strictly implement types from the local `OpenSpec`.
3. **apps/docs (Storybook & TDD):** Every component must have a `*.stories.tsx` file. Storybook `args` and mock data must be mirrored from `OpenSpec` examples. 100% test coverage via interaction testing (`@storybook/test` + Vitest/Playwright runner) is mandatory.

## Section 2: Gate 1 Template Spec (Архитектурный Манифест)

Architects must generate `BUILD_PLAN.md` strictly using this Markdown template in Russian:

### [AI ARCHITECT MANIFEST] ➔ Задача: [Краткое название фичи]

#### 1. 🛡️ Валидация Контракта (По данным OpenSpec)

- [ ] **Статус:** [ЗЕЛЕНЫЙ (Соответствует) / ЖЕЛТЫЙ (Обновлен субагентом spec-designer) / КРИТИЧЕСКИЙ (Нарушен)]
- **Связанные схемы:** `[UserProfileState, authEvents]`
- **Влияние на логику:** [Описание изменений в 1 строку на русском]

#### 2. 🧱 Топология Монорепозитория (Файловая структура pnpm)

| Пакет / Приложение | Слой (FSD / Atomic) | Файлы для создания/изменения       | Роль Субагента      |
| :----------------- | :------------------ | :--------------------------------- | :------------------ |
| `packages/ui`      | **Atoms**           | `+ src/components/Button/...`      | `ui-coder (Flash)`  |
| `apps/web`         | **Features**        | `+ src/features/auth-by-email/...` | `fsd-coder (Flash)` |
| `apps/docs`        | **Storybook**       | `+ stories/Button.stories.tsx`     | `qa-coder (Flash)`  |

#### 3. 🧪 План Тестирования и Верификации (TDD & QA)

- **Тесты:** [Что проверяем: клики, hover, фокус, валидация пропсов на русском]
- **Storybook:** [Описываемые состояния: Loading, Error, Success]
- **CLI Команды:** `pnpm --filter @repo/ui test` и `pnpm run lint`

---

🛑 [ОЖИДАНИЕ ПОДТВЕРЖДЕНИЯ ЧЕЛОВЕКА]
Выберите один из вариантов:

1. **Вариант ДА:** Напишите "Да" или "Продолжай" — ИИ автоматически создаст ветку и запустит pnpm-сборку.
2. **Вариант НЕТ:** Напишите "Нет" и укажите критику (например: "Нет, перенеси этот компонент из Молекул в Атомы").
