# AGENTS.md: Global Coding Standards and Gate Manifests

This file defines the strict production-ready code standards for the pnpm + Turborepo monorepo
structure.

## Section 1: Architectural Layer Rules

1. **packages/ui (Atomic Design):** Layers are `quarks` (design tokens and static assets, no
   rendering), `atoms`, and `molecules`. Only pure Atoms and Molecules are allowed as components.
   Components must be "dumb", stateless, and free of any network or business logic. Styling must use
   Tailwind CSS tokens exclusively. Quarks must not import from `atoms`/`molecules`/`organisms`;
   binary assets live in `src/assets/`. Imports from `apps/*` are strictly forbidden.
1. **apps/web (Feature-Sliced Design - FSD):** Code must strictly reside in layers (shared,
   entities, features, widgets, pages). Upper layers cannot be imported into lower layers. All state
   (Zustand/Redux) and data structures must strictly implement types from the local `OpenSpec`.
1. **apps/docs (Storybook & TDD):** Every component must have a `*.stories.tsx` file. Storybook
   `args` and mock data must be mirrored from `OpenSpec` examples. 100% test coverage via
   interaction testing (`@storybook/test` + Vitest/Playwright runner) is mandatory.

## Section 2: Gate 1 Template Spec (Architectural Manifest)

Architects must generate `BUILD_PLAN.md` strictly using this Markdown template in English for
maximum token efficiency:

### [AI ARCHITECT MANIFEST] ➔ Task: [Feature Name]

#### 1. 🛡️ Contract Validation (Based on OpenSpec)

- [ ] **Status:** [GREEN / YELLOW / CRITICAL]
- **Related Schemas:** `[e.g., UserProfileState, authEvents]`
- **Impact Description:** [Short 1-line description of state/contract changes]

#### 2. 🧱 Monorepo Topology (pnpm Workspace Layout Changes)

| Package / App | Layer (FSD / Atomic) | Files to Create / Modify           | Subagent Role       |
| :------------ | :------------------- | :--------------------------------- | :------------------ |
| `packages/ui` | **Atoms**            | `+ src/components/Badge/...`       | `ui-coder (Flash)`  |
| `apps/web`    | **Features**         | `+ src/features/auth-by-email/...` | `fsd-coder (Flash)` |
| `apps/docs`   | **Storybook**        | `+ stories/Button.stories.tsx`     | `qa-coder (Flash)`  |

#### 3. 🧪 Testing & Verification Strategy (TDD & QA)

- **Assertions:** [What to verify: e.g., hover effects, focus frames, edge cases]
- **Storybook States:** [States to generate: e.g., Loading, Error, Success]
- **CLI Verification Commands:** `pnpm --filter @repo/ui test` and `pnpm run lint`

______________________________________________________________________

🛑 [ОЖИДАНИЕ ПОДТВЕРЖДЕНИЯ ЧЕЛОВЕКА / AWAITING HUMAN APPROVAL] Выберите один из вариантов дальнейших
действий:

1. **Вариант ДА:** Напишите "Да" или "Продолжай" — ИИ автоматически создаст ветку и запустит
   pnpm-сборку через исполнителей.
1. **Вариант НЕТ:** Напишите "Нет" и укажите критику (например: "Нет, перенеси этот компонент из
   Молекул в Атомы").
