# Proposal (DRAFT — awaiting Gate 1 / contract update approval)

## Why

A new Google Stitch layout **"New of Premium Developer Portfolio Starter"** (project
`9363334568144899938`, DESIGN_V2 remix, design system **"Kinetic Portfolio System"**) supersedes the
current "Lumina Static" layout. The new screens change the visual tokens, the page structure, the
navigation model and the content domain:

- **Tokens/typography:** new dark palette (primary `#8ed5ff`, background `#0b1325`, tertiary
  `#ffc177`, secondary `#bdc2ff`), Inter-family type scale, new spacing scale (`card-padding 32px`,
  `gutter 24px`, `container-max 1200px`, `section-gap 120px`, `margin-mobile 16px`) and new radius
  scale (`4/8/12/full`).
- **Pages:** `/` becomes Hero + «Краткое резюме» + a combined «Опыт & Проекты» timeline; a **new
  project detail page** (`project-detail-v2` screen) appears with «Вызов», «Интерфейсные Решения»,
  «Архитектура & Производительность» (metrics) blocks. The current anchor sections
  `#about/#experience/#projects/#tech-stack/#contact` no longer exist in the layout.
- **Navigation:** the dock/bottom bar has 4 items (Home, Projects, About, Settings); "Back to Top"
  and the 5 anchor items are gone. The project page dock adds a "Back" item and the page gets a
  sticky top header nav.
- **Effects:** glass panels, cursor-following ambient glow, spotlight cards, scroll-collapse cards
  and IntersectionObserver-driven timeline dots are part of the layout.
- **Content domain:** the layout positions an «Инженер Архитектуры» (systems/backend architect) with
  different project and experience content than the current Front-End Developer persona.

Current `openspec/specs/*` contracts (Lumina Static tokens, single-page SPA, 5 anchor nav items,
no project sub-pages) therefore **do not support** this layout and must be updated first.

## What Changes

1. **`theming` + `typography` + new `design-tokens` delta:** replace Lumina Static tokens with the
   Kinetic Portfolio System palette/spacing/radius/type scale; add local self-hosted Inter woff2
   fonts to `packages/ui/src/quarks/fonts` (keep Geist Mono); add quark CSS layer for
   `glass-panel`, `spotlight-card`, `bg-glow`, `timeline-dot`, `scroll-collapse-card`; keep
   Light/Dark/System with dark as default (light palette derived, not present in the mockup).
2. **`pages-and-routing`:** `/` = Hero + «Краткое резюме» + `#timeline-section` («Опыт & Проекты»)
   + footer; add `/projects/[slug]` static route (`generateStaticParams`, `output: "export"`);
   drop the 5 anchor sections.
3. **`navigation-shell`:** 4 nav items (Home, Projects, About, Settings) for `VerticalDock` and
   `BottomNavBar`; add "Back" item and sticky header nav on the project page; remove "Back to Top";
   `SettingsBottomSheet` keeps the theme switcher only.
4. **New `portfolio-content` capability:** typed Zod models for projects (slug, category, year,
   title, summary, challenge, interface solutions, architecture metrics, tech tags, media) and
   timeline entries (period, company, role, description, tags), with OpenSpec-mirrored mock data.
5. **New `project-detail-page` capability:** layout, blocks, metrics grid, back navigation,
   responsive behaviour (12-column desktop grid, single column mobile).
6. **`architecture` / `tag-item` / `project-overview`:** update component inventory (atoms/molecules
   for glass panel, spotlight card, nav icon button, timeline item/dot, theme switcher, bottom
   sheet), restyle `TagItem` to the new accent tokens, update persona wording.
7. **Storybook/QA:** stories + `@storybook/test` interaction coverage for every new component
   (nav active state, sheet open/close, theme switch, spotlight/glow, timeline dot activation).

## Capabilities

- **New Capabilities:** `design-tokens`, `portfolio-content`, `project-detail-page`
- **Modified Capabilities:** `theming`, `typography`, `pages-and-routing`, `navigation-shell`,
  `architecture`, `tag-item`, `project-overview`, `migration-plan`, `tech-stack`

## Decisions (resolved with the user)

- **Persona:** name «Иван Гаврилов» is kept; positioning and content follow the mockup
  («Инженер Архитектуры», «Senior Backend Engineer @ TechCorp», Москва).
- **"About" nav item:** the «Краткое резюме» section (`#about`) is rendered on both breakpoints so
  the About item has a target on desktop too.
- **Fonts:** Inter is self-hosted (`Inter-Variable.woff2`, cyrillic + latin, OFL) and becomes the
  sans role; Geist Mono stays the mono role. No Google Fonts / Fontsource CDN at runtime.
- **Light theme:** dark stays default; the light palette is derived from the same semantic tokens
  (contrast ≥ 4.5:1 for text).
- **Locale:** UI labels, aria-labels and copyright follow the RU-only rule («Главная», «Проекты»,
  «Обо мне», «Настройки», «© 2024 Иван Гаврилов»).
- **Mockup defects fixed in specs:** dangling utilities (`shadow-glow-cyan`, `animate-pulse-subtle`)
  get real definitions; `h1` on the project page belongs to the project title; header menu items
  use `body-sm` instead of the heading token; the dock offset `pr-[100px]` applies on both pages.

## Impact

- `packages/config-tailwind/tailwind.css` (full token replacement), `packages/ui/src/quarks/**`
  (fonts + effects CSS), `packages/ui/src/{atoms,molecules}/**` (new components, `TagItem` restyle),
  `packages/ui/src/assets/**` (Inter woff2, avatar/project images extracted from the mockup).
- `apps/web/src/{entities,features,widgets,pages,shared}/**` (new FSD slices), `apps/web/app/page.tsx`,
  new `apps/web/app/projects/[slug]/page.tsx`, `apps/web/app/layout.tsx` (fonts, metadata).
- `apps/docs/src/stories/**` (stories + interaction tests), `.storybook/preview.css` (Inter
  `@font-face`).
- `openspec/specs/{theming,typography,pages-and-routing,navigation-shell,architecture,tag-item,project-overview}/spec.md`
  + new specs `design-tokens`, `portfolio-content`, `project-detail-page`.
