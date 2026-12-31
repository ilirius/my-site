# Project Persistent Memory

> **Lifecycle Rule:** Read `Standing rules` before every task. Append only durable architectural
> decisions, verified workarounds, and repo-specific constraints after Gate 2. Never store temporary
> logs, task progress, or secrets.

## Standing rules

- **Scope & Boundaries:** Operate strictly inside repository root (`cwd`). Never touch files outside
  `cwd` (`../`, `~`, `/etc`, `/tmp`).
- **OpenSpec-First:** Never modify `packages/*` or `apps/*` before OpenSpec contracts are validated
  and Gate 1 is approved by the user.
- **Monorepo Layer Isolation:**
  - `packages/ui`: Stateless `quarks`/`atoms`/`molecules` only, Tailwind CSS tokens exclusively,
    zero imports from `apps/*`.
  - `apps/web`: Strict FSD hierarchy (`shared` -> `entities` -> `features` -> `widgets` -> `pages`),
    types strictly bound to `OpenSpec`.
  - `apps/docs`: Mandatory `*.stories.tsx` + `@storybook/test` interaction coverage for every
    component.
- **Token Hygiene:** Pass subagents only their scoped section from
  `openspec/changes/<feature>/tasks.md`.

## Architectural Decisions & Conventions

- **[YYYY-MM-DD] Monorepo Setup:** `pnpm` + Turborepo workspace (`packages/ui`, `apps/web`,
  `apps/docs`), Google Stitch layouts exported to `.stitch/latest_layout.json`.

## Known Pitfalls & Workarounds

- *(Add verified build/lint/test quirks or framework gotchas here as they are discovered.)*
