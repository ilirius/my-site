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
- **Token Hygiene:** Pass subagents only their scoped section from `openspec/changes/<feature>/tasks.md`.
- **OpenSpec via CLI, not file loops:** There is no native OpenSpec tool — the CLI is invoked through
  `bash`. Always prefer the structured commands over `for f in openspec/specs/*/spec.md; do grep/awk`:
  `openspec list --specs --json`, `openspec list --changes --json`, `openspec show <change> --deltas-only --json`,
  `openspec show <spec> --json --requirements`, `openspec show <change> --diff`, `openspec status --change <name> --all`,
  `openspec validate <name> --strict`. Parse the JSON with `node -e`/`jq`. Raw `grep` over `openspec/**` is allowed
  only for textual leftovers (e.g. stale `Lumina` / `#experience` strings) that the CLI cannot express.
  Note: `openspec status <name>` is invalid — it requires `--change <name>` or `--all`.
  Read the matching `.agents/skills/openspec-*/SKILL.md` before any mutation (`new change`, `sync`, `archive`,
  `validate`); `architect`/`coder` have no `bash` tool, so the Main Router passes `openspec show --json` excerpts
  in the spawn prompt.

## Architectural Decisions & Conventions

- **[2026-12-31] Code Intelligence Routing:** Use `codegraph_explore` first for code structure/symbols/call paths (verbatim source in one call; index covers code+config only, not `openspec/*.md` or CSS tokens); use `knowledge_search`/`knowledge_symbol_search` (kb `pixel-and-code`) for semantic/spec/docs questions; `grep`/`read` as fallback.
- **[2026-12-31] Index Auto-Update:** codegraph watcher lives in the `codegraph serve --mcp` server (Pi session) and offline freshness is covered by versioned `.githooks/{post-commit,post-merge,post-checkout}` -> `codegraph sync` (activated by `git config core.hooksPath .githooks`). pi-knowledge daemon watcher is enabled by `PI_KNOWLEDGE_WATCH=true` (`~/.config/environment.d/pi-knowledge.conf`); `knowledge_status` shows `Active watchers`.
- **[2026-12-31] Code-Intel Fallback Gate (variant B, deterministic):** `grep`/`find`/`read` is allowed ONLY for an allowlisted non-indexed path (`openspec/**`, `**/*.md`, `**/*.css`, `**/*.html`, `public/**`, lockfiles, `.stitch/**`, `scripts/reports/**`, legacy root `src/**`), OR after a `codegraph_explore` attempt returned empty/insufficient (cite it), OR when `codegraph status`/`knowledge_status` really reports stale (then sync/update first). "Exact string" alone is not a valid reason.
- **[2026-12-31] Legacy root `src/**` excluded from search & indexing:** dead CRA code (58 files, unreferenced) is dropped from codegraph via repo-root `codegraph.json` (`{"exclude": ["/src/"]}` — leading slash is required so nested `apps/**/src` stays indexed) and from the KB via `exclude_paths: ["src"]` in `knowledge_bases.source_options` (prefix match, root-only). Re-index after option changes: `codegraph index -q .`, `knowledge_update`.
- **[2026-12-31] Git & GitHub MCP Split:** remote GitHub ops (branches, commits, files, PRs, issues, reviews) go through `mcp__github__*` (server `github` in `~/.pi/agent/mcp.json`, repo `ilirius/my-site`, verified with `list_branches`/`get_commit`); local git ops stay in `bash git …` because no local git MCP server is configured. `push_files`/`create_or_update_file` commit server-side via API and ignore the local checkout — never use them to save local edits; verify a push with `mcp__github__get_commit` == `git rev-parse HEAD`.
- **[2026-12-31] Retrieval Benchmark:** `node scripts/bench-code-intel.mjs` (or `pnpm bench:code-intel`) compares `codegraph explore` vs `pi-knowledge knowledge_search` vs `rg -l` over 8 ground-truth queries and writes `scripts/reports/code-intel-bench.{md,json}`.

- **[2026-12-31] Storybook 11 (`apps/docs`):** interaction helpers (`expect`, `fireEvent`, `within`, `fn`, `userEvent`) are imported from `storybook/test` — the standalone `@storybook/test` package is NOT installed. Stories mirror the existing convention: Russian JSDoc stating the OpenSpec contract, `tags: ['autodocs']`, `Stage` wrapper (`min-h-screen bg-background p-8 text-on-background`), `satisfies` option arrays typed from `@repo/ui` exports, `Controlled*` wrapper + `key={args.value}` to keep Controls driving stateful stories. `pnpm --filter docs build` runs in ~7s (Vite >500 kB chunk warning only); `pnpm --filter docs lint` prints an unrelated browserslist-age notice.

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

## In-Progress Change: adopt-kinetic-portfolio-layout (branch `feat/adopt-kinetic-portfolio-layout`)

- **[2026-12-31] Contract:** OpenSpec change `adopt-kinetic-portfolio-layout` is GREEN (`openspec validate --strict` passes): proposal.md + 12 delta specs (new capabilities `design-tokens`, `project-detail-page`, `portfolio-content`) + `design.md` (740 lines) + `tasks.md` (57 tasks). Gate 1 approved by user.
- **Done (committed):** `packages/config-tailwind` (49 colours, light palette, adaptive overrides, effects layer in `@layer components`, `shadow-glow-*`/`animate-pulse-subtle`); `packages/ui` quarks (self-hosted `assets/fonts/inter/Inter-Variable.woff2`, `--font-inter`, `--font-geist-mono`, Geist Variable deleted) and atoms/molecules (`GlassPanel`, `SpotlightCard`, `TimelineDot`, `TagItem` variant accent|neutral, `ThemeSwitcher`, `NavItem`, `MetricCard`, `ProjectCard`; 79 vitest tests green); `apps/web` shared (Zod schemas, `app-state.tsx`), entities (profile/experience/project + registry), features (theme, settings-sheet, nav, timeline-observer, cursor-glow), `public/images/*`, zod dep, `images.unoptimized`.
- **Next (not done):** `apps/web` widgets (Hero, Summary, ExperienceTimeline, Footer, SideNav, BottomNav, ProjectDetail) + `_pages`/routing (`/` and `/projects/[slug]`, `app/layout.tsx` must switch `geist` → `inter` quark — currently a type error), then `apps/docs` (17 Storybook tasks). Do NOT archive the change until those are complete.
- **Gotcha:** subagent balance error 402 aborts architect/coder mid-run; verify `mcp__routerai__get_balance` before large delegations.
- **[2026-12-31] apps/docs atoms stories (done):** `GlassPanel.stories.tsx` (Default/NoPadding/HoverGlow/WithContent), `SpotlightCard.stories.tsx` (Default/WithTagList + `play` pointerMove), `TimelineDot.stories.tsx` (Idle/Active). Storybook 11.1.0 exports `./test`, so interaction APIs must be imported from `storybook/test` — `@storybook/test` is NOT installed (design.md contract C5).
- **[2026-12-31] SpotlightCard story harness:** the atom is a stateless server component and never writes `--mouse-x`/`--mouse-y` (that is `apps/web` `AmbientGlow`'s single delegated `pointermove` listener, design.md §11.1); `SpotlightCard.stories.tsx` therefore ships a local `SpotlightPointerStage` client harness mirroring that delegation (`closest('.spotlight-card')` + `getBoundingClientRect()` percentages, `50%` fallback for zero-size rects) so the play test asserts real behavior. Any future story for a pointer-driven effects class needs the same harness pattern.
- **Gotcha (docs):** `.storybook/preview.css` still references the deleted `packages/ui/src/assets/fonts/geist/Geist-Variable.woff2`; `pnpm --filter docs build` passes anyway (Vite leaves the url unresolved), so the stale face must be fixed by the pending docs `preview.css` task, not by a build failure.
- **Gotcha (spell):** root `pnpm run spell` (cspell) already fails on 11 Russian words in `apps/web/src/entities/**/model/*.data.ts`; docs-scope work must not be blocked by it and cspell.json is not to be edited for that.
- **[2026-12-31] Storybook `title` taxonomy (decided):** story titles mirror the `packages/ui` layer — `Quarks/*` for design tokens/font modules (`Quarks/Colors`, `Quarks/Fonts`), `Atoms/*` / `Molecules/*` named after the exported component (`Atoms/Icon`, `Atoms/GlassPanel`, `Molecules/TagItem`), and `Docs/*` only for non-component pages (`Docs/Welcome`). Never use `Docs/*` for a component that exists in `packages/ui`.
- **[2026-02-20] Fonts quark:** `@repo/ui/quarks/fonts` exports `inter` + `geistMono` only (`geist` removed); `--font-inter`/`--font-geist-mono` are mapped to `--font-sans`/`--font-mono` in `packages/config-tailwind/tailwind.css`; root layout must use `${inter.variable} ${geistMono.variable}`.
- **[2026-02-20] GitHub PR:** `GITHUB_MCP_PAT` returns 403 on `create_pull_request` (no PR write); fallback chain is MCP → `gh` CLI → report both errors (`gh` is authed as ilirius and works).
- **[2026-02-20] GitHub PAT:** `GITHUB_MCP_PAT` (fine-grained, defined in `~/.config/environment.d/github_mpc.conf`) now has Contents + Pull requests RW: MCP `create_pull_request` returns 422 «already exists» instead of 403; `Issues: write` also granted. Fine-grained PAT perms are UI-only (no local file / API edit).

## Progress: adopt-kinetic-portfolio-layout (2027-01-01)

- **[2027-01-01] apps/docs scope DONE (branch `ai/kinetic-docs-stories`, PR #27):** Storybook migrated to Kinetic Portfolio System — `preview.css` declares `Inter` (`packages/ui/src/assets/fonts/inter/Inter-Variable.woff2`) + `Geist Mono` and no longer references the deleted `Geist`; `main.ts` has `staticDirs: [{ from: "../../web/public", to: "/" }]` (same `/images/...` URLs); `preview.tsx` backgrounds `#0b1325` / `#f6f8ff`; `Colors.stories.tsx` covers all 49 tokens with dark+light hex; `Fonts.stories.tsx` 7 type steps; `Icons.stories.tsx` current 18-icon registry; `Welcome.stories.tsx` inventory; new `Quarks/Effects` story with a local bottom-sheet client harness (`backdrop`/`bottom-sheet` + `open`, backdrop click and `Escape` remove `open`) — `apps/docs` cannot import `apps/web` features.
- **[2027-01-01] Verification state:** `pnpm --filter docs {check-types,lint,build}`, `pnpm check-types`, `pnpm -r test` (79 ui tests), `pnpm build`, `openspec validate adopt-kinetic-portfolio-layout --strict` all pass. `pnpm run spell` (cspell) still fails on Russian words across `apps/web/**` and several stories (baseline, `cspell.json` must not be edited).
- **Remaining for this change:** `apps/web` widgets (Hero, Summary, ExperienceTimeline, Footer, VerticalDock, BottomNavBar, project-detail sections), `app/layout.tsx`, `src/_pages/**`, `/projects/[slug]`, `not-found.tsx`; then verification (`pnpm build` must emit `out/projects/<slug>/index.html`), Gate 2, archive.

## Progress: adopt-kinetic-portfolio-layout — apps/web widgets (2027-01-01, branch `ai/kinetic-web-widgets`)

- **[2027-01-01] Widgets DONE (6/10, uncommitted until fixation):** `Hero` (server), `SummarySection` (server, `#about` on both breakpoints), `ExperienceTimeline` (`'use client'`, `.timeline-item` + `.timeline-dot` observer contract, geometry line `left-[7px] md:left-[150px]`), `Footer` (server, `FOOTER_LINKS` from `profile.socials`, `© 2024` literal), `VerticalDock` (`'use client'`, `DOCK_ITEMS`, `backHref?` for project page), `BottomNavBar` (`'use client'`, `BOTTOM_ITEMS`, `md:hidden`). `pnpm --filter web check-types` and `lint` green after each.
- **[2027-01-01] NavItem aria gap:** `packages/ui` `NavItem` does not forward `aria-expanded`/`aria-haspopup`, so both nav widgets render the Settings trigger as a local `<button>` mirroring the `dock`/`bottom` variant classes. Options A (keep) / B (extend NavItem + docs story + tests) are recorded in `openspec/changes/adopt-kinetic-portfolio-layout/architecture-notes.md` (§1) — decision pending from the human.
- **[2027-01-01] architecture-notes.md:** new free-form file inside the change dir listing deferred/open items (NavItem aria, duplicated nav item list, native smooth scroll vs JS anchor handler, `shadow-glow-cyan` is the only glow token, icon glyph quality, no `data-testid`, `next/image` unoptimized, hardcoded 2024 year, timeline DOM contract, Lumina main specs must be synced at archive, cspell Russian baseline). Not an OpenSpec artifact; `openspec validate --strict` still passes.
- **Remaining:** project-detail widget set (ProjectHeader, ProjectHero, ChallengeSection, SolutionGrid, ArchitectureSection), `_pages` + routing (`app/layout.tsx`, `/`, `/projects/[slug]`, `not-found.tsx`), then `pnpm build` (out/projects/<slug>/index.html), Gate 2, archive.

## Progress: adopt-kinetic-portfolio-layout — apps/web complete in 2 parallel waves (2027-01-01, branch `ai/kinetic-web-widgets`)

- **[2027-01-01] Parallel wave mode (used ad-hoc, not written into SYSTEM.md yet):** pre-step `pnpm --filter web exec next typegen` by Main Router, then N `coder` runs in one message with disjoint file scopes; coder verification limited to `cd apps/web && npx tsc --noEmit -p tsconfig.json` + `pnpm --filter web lint` (never `check-types`/`build` concurrently — `next typegen` rewrites `apps/web/.next/types`); no git from coders; Main Router runs full `check-types` + `pnpm build` after the wave. Wave 1 = 3 coders (ProjectHeader+ProjectHero / Challenge+SolutionGrid+Architecture / app layout+not-found), wave 2 = 2 coders (project-detail barrel + ProjectDetailPage + `app/projects/[slug]/page.tsx` / HomePage + `app/page.tsx`); total ~2 min wall time.
- **[2027-01-01] All `apps/web` tasks done:** 5 project-detail widgets, `_pages/home` + `_pages/project-detail` (barrels), rewritten `app/layout.tsx` (anti-FOUC script, AppStateProvider, WebVitals, metadata + metadataBase `https://ilirius.github.io`), `app/not-found.tsx`, `app/page.tsx`, `app/projects/[slug]/page.tsx` (`dynamicParams=false`, `generateStaticParams`, `generateMetadata`).
- **[2027-01-01] Verified:** `pnpm --filter web check-types` 0, `lint` 0, root `pnpm build` OK → `out/index.html`, `out/404.html`, `out/projects/{analytics-dashboard,data-architecture,microservices-migration,ml-platform,stream-processing}/index.html`; HTML spot-checks confirm hero/summary/timeline/dock on home and badges/challenge/solutions/metrics on project pages. tasks.md lines 48, 51-54, 83 ticked; only cspell line (81) and manual QA line (85) remain; `openspec validate --strict` valid.
- **Next:** manual QA (theme/dock/sheet/timeline/glow/768–1290px overlap), decide cspell dictionary, then sync Lumina → Kinetic main specs + archive the change.
