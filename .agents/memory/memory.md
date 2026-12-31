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

- **[2026-12-31] Code Intelligence Routing:** Use `codegraph_explore` first for code structure/symbols/call paths (verbatim source in one call; index covers code+config only, not `openspec/*.md` or CSS tokens); use `knowledge_search`/`knowledge_symbol_search` (kb `pixel-and-code`) for semantic/spec/docs questions; `grep`/`read` as fallback.
- **[2026-12-31] Index Auto-Update:** codegraph watcher lives in the `codegraph serve --mcp` server (Pi session) and offline freshness is covered by versioned `.githooks/{post-commit,post-merge,post-checkout}` -> `codegraph sync` (activated by `git config core.hooksPath .githooks`). pi-knowledge daemon watcher is enabled by `PI_KNOWLEDGE_WATCH=true` (`~/.config/environment.d/pi-knowledge.conf`); `knowledge_status` shows `Active watchers`.
- **[2026-12-31] Retrieval Benchmark:** `node scripts/bench-code-intel.mjs` (or `pnpm bench:code-intel`) compares `codegraph explore` vs `pi-knowledge knowledge_search` vs `rg -l` over 8 ground-truth queries and writes `scripts/reports/code-intel-bench.{md,json}`.

- **[YYYY-MM-DD] Monorepo Setup:** `pnpm` + Turborepo workspace (`packages/ui`, `apps/web`,
  `apps/docs`), Google Stitch layouts exported to `.stitch/latest_layout.json`.
- **[2026-07-14] Subagent Config:** Project agents live in `.pi/agents/*.md`. Under provider `routerai`
  use a canonical id: `routerai/deepseek/deepseek-v4.1-flash-1214` (pinned, == `~deepseek/deepseek-v4-flash-latest`,
  newest cheapest reasoning tier, 3.4/13.6 RUB per 1M) for the architect; the non-`~` alias without suffix
  is not in the catalog. Architect runs `thinking: xhigh` + `acceptanceRole: read-only`; coder `thinking: medium`.
  Custom agents default to `inheritProjectContext: false`, so `AGENTS.md` is only visible when
  `inheritProjectContext: true` is set explicitly. Delegation tool is `subagent` (singular;
  `subagent_workflow` for parallel); there is no `stitch-extractor` agent — Stitch data is pulled via MCP `stitch_*` tools.
  Global settings (~/.pi/agent/settings.json) define defaultModel `~deepseek/deepseek-v4-flash-latest`,
  defaultThinkingLevel `medium`, and no `agentOverrides` — project settings are authoritative.

## Known Pitfalls & Workarounds

- **[2026-12-31] pi-knowledge MCP handshake:** stdio server requires a legacy `initialize` with `protocolVersion` in `2025-11-25 | 2025-06-18 | 2025-03-26` (not `2024-11-05`); after a legacy handshake no `params._meta` is needed. Requests must be line-delimited JSON and stdin must stay open until the response arrives.
- **[2026-12-31] ripgrep via execFile:** always pass an explicit path (e.g. `.`) — with stdio pipe stdin `rg` searches stdin and hangs.
- **[2026-12-31] pi-knowledge patch:** `scripts/patch-pi-knowledge.sh` (q8 embedding dtype) must be re-run after every pi-knowledge upgrade; re-index afterwards.
- **[2026-12-31] Stale vs codegraph scope:** codegraph reports `Index is up to date` but never indexes markdown/OpenSpec/CSS — such queries must go to pi-knowledge or grep.
