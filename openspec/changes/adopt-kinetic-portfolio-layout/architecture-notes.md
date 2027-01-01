# Architecture Notes & Deferred Items — adopt-kinetic-portfolio-layout

Free-form working notes (not an OpenSpec artifact, not validated). Purpose: park architectural observations
discovered during implementation so they are not lost. Revisit before archiving the change or during the
next refactoring pass.

Legend: **OPEN** = needs a decision; **DEFERRED** = accepted for now, revisit later; **RESOLVED** = kept for the record.

---

## 1. `NavItem` does not forward `aria-expanded` / `aria-haspopup` — OPEN
- **Where:** `packages/ui/src/molecules/nav-item/NavItem.tsx`; consumers `apps/web/src/widgets/side-nav/ui/VerticalDock.tsx`, `apps/web/src/widgets/bottom-nav/ui/BottomNavBar.tsx`.
- **Problem:** the Settings trigger must expose `aria-expanded={isSettingsOpen}` and `aria-haspopup="dialog"` (OpenSpec `navigation-shell` delta, design.md §11.4), but the molecule only accepts `icon/label/active/variant/href/onClick/tooltip/className`.
- **Workaround in place:** both widgets render the Settings item as a local `<button type="button">` whose classes mirror the `dock` / `bottom` variant of `NavItem`, inside the same `<nav>`.
- **Risk:** the variant class table is now duplicated in three places (`packages/ui`, `VerticalDock`, `BottomNavBar`) — visual drift when tokens change.
- **Options:**
  - **A (current):** keep local buttons; zero `packages/ui` changes.
  - **B (preferred later):** add optional `ariaExpanded?: boolean` and `ariaHaspopup?: 'dialog' | 'menu' | 'listbox'` (forwarded to the rendered `<a>`/`<button>`) to `NavItem`; update `apps/docs/src/stories/**/NavItem*.stories.tsx` (mandatory story/interaction coverage for every UI component per AGENTS.md) and `packages/ui` Vitest tests; then remove both local buttons.
- **Decision needed from:** human (Gate 1 style approval because it touches `packages/ui`).

## 2. Navigation item list duplicated across two widgets — DEFERRED
- **Where:** `DOCK_ITEMS` in `VerticalDock.tsx`, `BOTTOM_ITEMS` in `BottomNavBar.tsx` (both `readonly { href; label; icon; section }[]` with the same three entries: «Главная» `/`, «Проекты» `/#timeline-section`, «Обо мне» `/#about`).
- **Why duplicated:** FSD forbids importing one `widgets` slice from another.
- **Proposed fix:** move the list to `apps/web/src/shared/config/navigation.ts` (or `shared/lib/navigation.ts`) and type it with `IconName` + `ActiveSection`; then both widgets import it. Do this together with item 1 (single refactor of the navigation layer).

## 3. No JS anchor click handler (`scrollIntoView` + `history.replaceState`) — DEFERRED
- **Where:** design.md §11 mentions a click handler on `/#about` / `/#timeline-section` links; grep across `apps/web/src` finds no `scrollIntoView` / `replaceState` usage.
- **Current behaviour:** anchors rely on native fragment navigation plus `scroll-behavior: smooth` in the base CSS layer (with a `prefers-reduced-motion` fallback that disables smooth scrolling).
- **Open question:** on the project page (`/projects/[slug]`) the dock's `/#about` and `/#timeline-section` are cross-document fragment links — native behaviour navigates to `/` and scrolls; `history.replaceState` is not needed. Verify at Gate 2 manual QA that this feels acceptable (and that the browser scrolls to the section after hydration of the home page).
- **Action:** confirm during manual QA (task line 85); if cross-document anchors mis-scroll with SSG export (`trailingSlash: true`), implement a click handler in the `nav` feature.

## 4. `Icon` registry glyph quality — DEFERRED
- **Where:** `packages/ui/src/atoms/icon/icons.registry.ts`.
- **Observation:** the Stitch mockup's inline Telegram SVG path was visually incorrect (flagged in `.stitch/extracted/report-home.md`); the registry uses the Lucide glyph instead. `github`/`telegram` are Lucide, the other 16 are Material Symbols Outlined 400.
- **Action:** eyeball the brand icons in Storybook (`Icons` story) before release.

## 5. `data-testid` absent in Storybook stories and widgets — DEFERRED
- **Where:** all `apps/docs/src/stories/**/*.stories.tsx`, all widgets.
- **Current approach:** interaction tests and manual QA rely on roles, `aria-label`s and visible text (`getByRole`, `getByLabelText`).
- **Action:** revisit only if an e2e (Playwright) suite is introduced and role-based selectors prove brittle.

## 6. `next/image` with `images: { unoptimized: true }` — RESOLVED (constraint to remember)
- **Where:** `apps/web/next.config.js` (`output: 'export'`, `trailingSlash: true`, `images.unoptimized`).
- **Consequence:** static export cannot use the Next.js image optimizer; `next/image` is used only for `fill` / `priority` / `sizes` semantics and emits plain `<img>` with the original asset. Any real optimization must be done at build time (e.g. pre-generated variants in `apps/web/public/images/`).
- **Assets verified present:** `apps/web/public/images/{avatar,ml-architecture,project-dashboard,project-data-architecture,project-monitoring}.jpg`.

## 7. Copyright year hardcoded to 2024 — DEFERRED
- **Where:** `apps/web/src/widgets/footer/ui/Footer.tsx` (`© 2024 {profile.name}`).
- **Why:** the OpenSpec delta requirement literally specifies «© 2024 Иван Гаврилов».
- **Action:** decide whether the year becomes dynamic (`new Date().getFullYear()` at build time — note it prints the build year, not the current year) or stays a literal.

## 8. `useTimelineObserver` relies on implicit DOM contract — DEFERRED
- **Where:** `apps/web/src/features/timeline-observer` (`rootMargin: '-50% 0px -50% 0px'`, picks `.timeline-item[id]` and their inner `.timeline-dot`); consumer `ExperienceTimeline.tsx` emits `<article id={entry.id} class="timeline-item">` + `TimelineDot`.
- **Risk:** dropping either the `id` or the `.timeline-dot` class silently disables dot activation (the hook skips such items).
- **Action:** consider a `data-timeline-item` / `data-timeline-dot` contract (or documenting it in `design.md`) when the timeline feature is touched again.

## 9. Mockup defect: Summary section was mobile-only — RESOLVED
- **Where:** mockup `.stitch/extracted/report-home.md` §3.1 (desktop) omits `#about`, §3.2 renders it only on mobile; dock links were `href="#"`.
- **Resolution:** `SummarySection` renders `<section id="about">` on both breakpoints (design.md §12 lists it as a defect the implementation fixes), and all navigation links use real hrefs.
- **Verified:** no stale `Lumina` references remain in `apps/docs`; `openspec validate adopt-kinetic-portfolio-layout --strict` passes.

## 10. `openspec/specs/**` still contains the old Lumina requirements — OPEN (must be resolved at archive time)
- **Where:** e.g. `openspec/specs/pages-and-routing/spec.md` (IG logo, «Front-End Developer», 5 anchors About/Experience/Projects/Tech Stack/Contact).
- **Situation:** the authoritative Kinetic requirements currently live only in the change delta specs under `openspec/changes/adopt-kinetic-portfolio-layout/specs/` (12 files, including `pages-and-routing`, `portfolio-content`, `project-detail-page`, `navigation-shell`).
- **Action:** run the OpenSpec sync (`openspec-sync-specs` / archive flow) when the change is archived so main specs stop describing the deprecated Lumina design. Do not archive before the remaining `apps/web` widget/route tasks are done.

## 11. Root `pnpm lint` fails on `cspell` (pre-existing baseline) — OPEN
- **Where:** `turbo run lint` (ESLint, `--max-warnings 0`) passes; the trailing `pnpm run spell` step reports 21 unknown words across 7 files, all Russian tokens (`ФИНТЕХ`, `Микросервисы`, …), including the new `apps/docs/src/stories/Effects.stories.tsx`.
- **Constraint:** cspell configuration must not be edited (project rule at the time of writing).
- **Action:** decide whether a Russian/Markdown dictionary or an `ignoreWords` list is allowed for `apps/**` / `packages/**`, otherwise treat task lines 80/81 as conditionally satisfied (ESLint green, cspell baseline red).

---

## Open decisions summary (for the human)

| # | Item | Needs decision |
|---|------|----------------|
| 1 | `NavItem` aria forwarding vs local Settings buttons | **Yes — A or B** |
| 3 | Anchor click handler vs native smooth scrolling | verify at manual QA |
| 7 | Dynamic vs literal copyright year | **Yes — pick one** |
| 10 | Sync Lumina → Kinetic main specs at archive | scheduled (archive time) |
| 11 | cspell dictionary for Russian words | **Yes — allowed or accept red baseline** |
