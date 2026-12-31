# AGENTS.md: Monorepo Coding Standards & Gate Manifests

This file defines production coding standards, directory scopes, and OpenSpec task formats for the `pnpm` + Turborepo monorepo.

## Section 1: Universal Agent Scopes
- **Main Router:** `openspec/`, `.agents/memory/memory.md` (orchestration & spec design only; no app code)
- **`architect` (Read-Only):** Explores codebase and writes `openspec/changes/<feature>/design.md` and `tasks.md`
- **`coder` (Execution):** Implements tasks strictly within assigned directory scopes (`packages/ui`, `apps/web`, `apps/docs`)

## Section 2: Architectural Layer Rules
1. **`packages/ui` (Atomic Design):**
   - Allowed layers: `quarks` (design tokens and static assets, no rendering), `atoms`, and `molecules`.
   - Components must be stateless, "dumb", and free of network or business logic.
   - Styling must use Tailwind CSS tokens exclusively.
   - `quarks` must not import from `atoms`/`molecules`/`organisms`; binary assets live in `src/assets/`.
   - Imports from `apps/*` are strictly forbidden.
2. **`apps/web` (Feature-Sliced Design — FSD):**
   - Strict layer hierarchy: `shared` -> `entities` -> `features` -> `widgets` -> `pages`. Upper layers must never be imported into lower layers.
   - All state (Zustand/Redux) and data structures must strictly implement types from local `OpenSpec` contracts.
3. **`apps/docs` (Storybook & TDD):**
   - Every UI component must have a corresponding `*.stories.tsx` file.
   - Storybook `args` and mock data must mirror `OpenSpec` examples.
   - Every component with interactive states must have 100% interaction test coverage
     (`@storybook/test` + Vitest/Playwright runner).

## Section 3: Gate 1 Parameters & Native OpenSpec Task Format
- **Gate 1 Action (Вариант ДА):** «ИИ автоматически создаст ветку и запустит pnpm-сборку через исполнителей».
- **Gate 1 Criticism Example (Вариант НЕТ):** «Нет, перенеси этот компонент из Молекул в Атомы».
- **CLI Verification Commands (Step 8):** `pnpm run lint`, `pnpm -r test`, and `pnpm build`.

`architect` must write `openspec/changes/<feature>/tasks.md` strictly in English using a compact, token-efficient checklist (no decorative tables or filler prose):

```markdown
# Tasks: [Feature Name]
- **Contract Status:** [GREEN / YELLOW / CRITICAL] | **Schemas:** `[e.g., UserProfileState, authEvents]`

## Scope: `packages/ui` (Atomic Design)
- [ ] **Atoms:** `packages/ui/src/components/Badge/Badge.tsx` — stateless component using Tailwind tokens only.

## Scope: `apps/web` (FSD)
- [ ] **Features:** `apps/web/src/features/auth-by-email/ui/LoginForm.tsx` — form bound to `AuthSchema` state.

## Scope: `apps/docs` (Storybook & QA)
- [ ] **Storybook:** `apps/docs/stories/Badge.stories.tsx` — states: `Default`, `Loading`, `Error`; interaction tests for hover/focus (`@storybook/test`).
```
