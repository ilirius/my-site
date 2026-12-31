# AGENTS.md: Monorepo Coding Standards & Gate Manifests

This file defines production coding standards, directory scopes, dynamic skill routing, and Gate parameters for the `pnpm` + Turborepo monorepo.

## Section 1: Agent & Subagent Directory Scopes (`.pi/agents/`)
- **Main Router:** `openspec/`, `.agents/memory/memory.md` (orchestration & OpenSpec lifecycle)
- `stitch-extractor`: `.stitch/latest_layout.json`
- `architect` (`read-only` for application code, `xhigh` reasoning, `inheritProjectContext: true`): `openspec/changes/<feature>/` (reads entire `cwd`, writes only `design.md` and `tasks.md` via its `write` tool)
- `coder` (`Flash`): `packages/ui`, `apps/web`, `apps/docs` (strictly restricted to the scope passed at spawn)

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
   - 100% interaction test coverage (`@storybook/test` + Vitest/Playwright runner) is mandatory.

## Section 3: Dynamic Skill Routing (On-Demand Loading)
All agents share a single source of truth for local skills located in `.agents/skills/<skill-name>/SKILL.md` (symlinked in `.pi/skills/`). Before planning or modifying files in a target directory, read ONLY the matching `SKILL.md` files on demand:
- **Main Router (`openspec/`):**
  - `.agents/skills/openspec-explore/SKILL.md`
  - `.agents/skills/openspec-propose/SKILL.md`
  - `.agents/skills/openspec-update-change/SKILL.md`
  - `.agents/skills/openspec-sync-specs/SKILL.md`
  - `.agents/skills/openspec-apply-change/SKILL.md`
  - `.agents/skills/openspec-archive-change/SKILL.md`
  - **OpenSpec interface = CLI only:** query and mutate specs through `npx openspec … --json` and parse the JSON with `node -e`/`jq` — `openspec list --specs --json`, `openspec show <spec> --json --requirements`, `openspec show <change> --deltas-only --json`, `openspec show <change> --diff`, `openspec status --change <name> --all`, `openspec instructions <artifact> --change <name> --json`, `openspec validate <name> --strict`. Never loop `for f in openspec/specs/*/spec.md; do grep/awk`; raw `grep` over `openspec/**` is allowed only for stale-text leftovers (e.g. `Lumina`, `#experience`). `openspec status <name>` is invalid — use `--change`/`--all`.
  - **Skill loading is mandatory before mutations:** read the matching `.agents/skills/openspec-*/SKILL.md` before `new change`, `sync`, `archive`, or `validate`, and follow its commands.
  - **Subagents have no `bash` tool:** never instruct `architect` or `coder` to run `openspec`; the Main Router passes the needed `openspec show … --json` excerpt in the spawn prompt.
- **`packages/ui` (Atomic & Tailwind):**
  - `.agents/skills/atomic-design-quarks/SKILL.md`
  - `.agents/skills/atomic-design-integration/SKILL.md`
  - `.agents/skills/tailwind-css-patterns/SKILL.md`
  - `.agents/skills/vercel-composition-patterns/SKILL.md`
- **`apps/web` (FSD & React):**
  - `.agents/skills/feature-sliced-design/SKILL.md`
  - `.agents/skills/vercel-react-best-practices/SKILL.md`
  - `.agents/skills/vercel-composition-patterns/SKILL.md`
- **`apps/docs` (Storybook & TDD):**
  - `.agents/skills/storybook/SKILL.md`
  - `.agents/skills/storybook-args-controls/SKILL.md`
  - `.agents/skills/tdd-red-green-refactor/SKILL.md`

### Code Intelligence & Knowledge Routing (codegraph + pi-knowledge)
Both indexes auto-update: codegraph via the MCP server watcher (`codegraph serve --mcp`, started per Pi session) plus `.githooks/{post-commit,post-merge,post-checkout}` -> `codegraph sync` (enabled with `git config core.hooksPath .githooks`); pi-knowledge via its daemon file watcher (`PI_KNOWLEDGE_WATCH=true` in `~/.config/environment.d/pi-knowledge.conf`).
- **Code structure / symbols / call paths / "where is X used":** call `codegraph_explore` first. It returns verbatim on-disk source grouped by file + call flow in one call — do not re-`Read` files it already returned. Its index covers code/config only, NOT `openspec/`, `*.md` specs, or CSS design tokens.
- **Semantic / design / spec questions** (OpenSpec requirements, architecture rules, conventions, "how should X work"): call `knowledge_search` (`knowledge_symbol_search` for exact identifiers first; `kb_id: pixel-and-code`).
- **Fallback (variant B, deterministic shut-off):** `grep`/`find`/`read` is allowed ONLY if at least one of these holds — otherwise it is a rule violation:
  1. **Non-indexed path allowlist:** `openspec/**`, `**/*.md`, `**/*.css`, `**/*.html`, `public/**`, lockfiles (`pnpm-lock.yaml`, `package-lock.json`), `.stitch/**`, `scripts/reports/**`, legacy root `src/**`.
  2. **`codegraph_explore` already tried** for the same query and returned empty/insufficient — cite the call in one line in the answer.
  3. **Index really stale:** `codegraph status` prints `Index is out of date` / `knowledge_status` reports stale — then run `codegraph sync -q .` / `knowledge_update` first and grep only while the refresh runs.
  "It's just an exact string" is NOT a valid reason on its own: if the path is indexed code, call `codegraph_explore` first.
- **Legacy root `src/**` (dead CRA code, 58 files) is excluded from BOTH search and indexing:** codegraph ignores it via repo-root `codegraph.json` (`"exclude": ["/src/"]`), the KB ignores it via `exclude_paths: ["src"]` in `source_options`. Never grep it, never read it, never reuse code from it — the live Next.js app is `apps/web/src/**` + `apps/web/app/**`, UI primitives are in `packages/ui`.
- **Manual refresh:** `codegraph sync -q .` and `knowledge_update` (watchers normally cover this); `node scripts/bench-code-intel.mjs` re-runs the retrieval benchmark (`scripts/reports/code-intel-bench.md`).
- **After a pi-knowledge upgrade:** re-run `scripts/patch-pi-knowledge.sh` (q8 embedding dtype patch is lost on update) and re-index the KB.

## Section 4: Gate 1 Parameters & Compact Task Spec
- **Gate 1 Action (Вариант ДА):** «ИИ автоматически создаст ветку и запустит pnpm-сборку через исполнителей».
- **Gate 1 Criticism Example (Вариант НЕТ):** «Нет, перенеси этот компонент из Молекул в Атомы».
- **CLI Verification Commands (Step 8):** `pnpm run lint`, `pnpm -r test`, and `pnpm build`.

The `architect` subagent must generate `openspec/changes/<feature>/tasks.md` strictly in English using this token-efficient format (grouped by `## Scope:` for clean subagent slicing):

```markdown
# Tasks: [Feature Name]
- **Contract Status:** [GREEN | YELLOW (needs schema update)]
- **OpenSpec Schemas:** `[e.g., UserProfileState, authEvents]`
- **Execution Mode:** [SINGLE (<=4 tasks) | HYBRID (new UI + web/docs) | PARALLEL (>4 independent tasks)]

## Scope: packages/ui
- [ ] Create `src/components/Badge/Badge.tsx` (Atom, stateless, Tailwind tokens only)

## Scope: apps/web
- [ ] Create `src/features/auth-by-email/ui/LoginForm.tsx` (FSD features layer, bound to `authEvents`)

## Scope: apps/docs
- [ ] Create `stories/Badge.stories.tsx` (States: Default, Loading, Error + `@storybook/test` interaction checks)
```
