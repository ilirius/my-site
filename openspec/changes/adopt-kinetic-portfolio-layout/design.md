# Design: Adopt Kinetic Portfolio Layout

## 1. Context & Goals

Replace the "Lumina Static" design system and single-page SPA with the Google Stitch
"Kinetic Portfolio System" (project `9363334568144899938`, v2 screens) across
`packages/config-tailwind`, `packages/ui`, `apps/web`, `apps/docs`.

Goals (must all hold at Gate 1 completion):

1. One token source (`packages/config-tailwind/tailwind.css`) declaring the 49-colour
   Kinetic palette, 5 spacing tokens, radius scale, 6-step type scale, self-hosted
   Inter (sans) + Geist Mono (mono).
2. Effects CSS layer (`glass-panel`, `glow-border`, `spotlight-card`, `bg-glow`,
   `cursor-glow`, `scroll-collapse-card`, `timeline-dot`, `bottom-sheet`, `backdrop`)
   shipped from `@repo/config-tailwind` and consumed by Tailwind utility classes.
3. Home `/` = Hero + «Краткое резюме» (`#about`) + «Опыт & Проекты» (`#timeline-section`)
   + footer; new static route `/projects/[slug]` with `generateStaticParams`.
4. Dark default, Light derived from the same semantic tokens, System resolves via
   `prefers-color-scheme`; anti-FOUC inline script.
5. Mockup defects fixed (see §12): real `shadow-glow-*` / `animate-pulse-subtle`, `h1`
   on the project page = project title, header menu items in `body-sm`, `pr-[100px]`
   dock compensation on both pages, no conflicting `text-*` pairs.
6. Storybook: a story per component + `play` interaction tests for every interactive one.

Non-goals: no new runtime dependency (no zustand/redux/framer-motion), no Google Fonts
or Fontsource CDN at runtime, no organisms layer in `packages/ui`, no i18n.

## 2. Pre-flight contract findings

| # | Finding | Resolution |
|---|---------|-----------|
| C1 | `proposal.md` puts the effects CSS in `packages/ui/src/quarks/**`, while `design-tokens` and `architecture` deltas require it from `@repo/config-tailwind`. | Follow the deltas: effects live in `packages/config-tailwind/tailwind.css`. |
| C2 | `proposal.md` says Inter goes to `packages/ui/src/quarks/fonts`; `typography` delta pins binaries at `packages/ui/src/assets/fonts/inter/`. | Follow the delta: binary in `assets/fonts/inter/`, module in `src/quarks/fonts/inter.ts`. |
| C3 | `tag-item` delta keeps the `tone` requirement (`secondary`/`tertiary`) and adds `variant: accent\|neutral`. | **Confirmed by Main Router:** both props coexist — `variant` selects the surface family, `tone` selects the accent hue when `variant="accent"`. |
| C4 | `packages/ui/src/atoms/icon/icons.registry.ts` already contains all 11 required glyphs (`home`, `account-tree`, `person`, `settings`, `arrow-back`, `location-on`, `work`, `dark-mode`, `light-mode`, `brightness-auto`, `check`) with `filled` variants where needed. | No new glyph data; only a registry test is added. |
| C5 | `apps/docs` has `storybook@11.1.0`, which exports interaction APIs from `storybook/test` — there is **no** `@storybook/test` package in the workspace. | Stories import `{ expect, userEvent, within } from 'storybook/test'`. No dependency added. |
| C6 | `apps/web` has no `zod` dependency, but `portfolio-content` requires Zod schemas in `apps/web/src/shared`. | Add `"zod": "^4.6.7"` to `apps/web/package.json` (same range already used by `@repo/ui`). |
| C7 | `apps/web/src/pages` would be picked up by the Next.js Pages Router as real routes. | The FSD `pages` layer lives in `apps/web/src/_pages/` (existing convention: `_app`, `_pages`). |

**Contract Status: GREEN** — C3 confirmed by the Main Router (both props coexist); C1/C2 are
proposal-vs-delta wording divergences resolved in favour of the deltas; C4–C7 are implementation
facts, not schema gaps.

## 3. Token architecture (`packages/config-tailwind/tailwind.css`)

File layout (single file, ordered):

```
@import "tailwindcss";
@custom-variant dark (&:where(.dark, .dark *));   /* preserved */
@theme { ... }                                    /* dark palette + all scales */
:root { ... }                                     /* light palette overrides */
.dark { ... }                                     /* dark restore */
@media (min-width: 48rem) { :root { ... } }       /* responsive token overrides */
@layer base { ... }
@layer components { ... }                         /* effects layer */
```

Mechanism: Tailwind v4 emits **every** `@theme` entry as a CSS variable on `:root`
inside `@layer theme`, and utilities reference those variables (`p-card-padding` →
`padding: var(--spacing-card-padding)`, `text-headline-md` →
`font-size: var(--text-headline-md)`). Unlayered `:root` / `.dark` / media-query blocks
therefore re-point tokens at runtime without touching utility output, and unlayered
rules always win over `@layer theme`. Never use `@theme inline` (it drops the variable
and breaks the override).

### 3.1 Colours — 49 tokens (`--color-*`)

Dark values (identical to the mock, desktop = mobile):

```
background #0b1325          surface #0b1325               surface-dim #0b1325
surface-bright #31394d      surface-variant #2d3448       surface-tint #7bd0ff
surface-container-lowest #060e1f   surface-container-low #131b2e
surface-container #181f32          surface-container-high #222a3d
surface-container-highest #2d3448
on-surface #dbe2fb          on-surface-variant #bdc8d1    on-background #dbe2fb
inverse-surface #dbe2fb     inverse-on-surface #283043
outline #87929a             outline-variant #3e484f
primary #8ed5ff             on-primary #00354a            primary-container #38bdf8
on-primary-container #004965  primary-fixed #c4e7ff       primary-fixed-dim #7bd0ff
on-primary-fixed #001e2c    on-primary-fixed-variant #004c69  inverse-primary #00668a
secondary #bdc2ff           on-secondary #131e8c          secondary-container #2f3aa3
on-secondary-container #a8afff  secondary-fixed #e0e0ff   secondary-fixed-dim #bdc2ff
on-secondary-fixed #000767  on-secondary-fixed-variant #2f3aa3
tertiary #ffc177            on-tertiary #472a00           tertiary-container #e1a65e
on-tertiary-container #623c00  tertiary-fixed #ffddb8     tertiary-fixed-dim #f8bb71
on-tertiary-fixed #2b1700   on-tertiary-fixed-variant #653e00
error #ffb4ab               on-error #690005              error-container #93000a
on-error-container #ffdad6
glow-cyan rgba(142, 213, 255, 0.15)   glow-spotlight rgba(142, 213, 255, 0.03)
```

No colour token is redefined inside a media query (spec: same palette on both
breakpoints).

### 3.2 Spacing + adaptive `card-padding`

```css
@theme {
  --spacing-gutter: 24px;
  --spacing-container-max: 1200px;
  --spacing-section-gap: 120px;
  --spacing-margin-mobile: 16px;
  --spacing-card-padding: 24px;   /* mobile-first */
}
@media (min-width: 48rem) {
  :root { --spacing-card-padding: 32px; }
}
```

`p-card-padding` / `px-card-padding` / `gap-card-padding` resolve to
`var(--spacing-card-padding)` and therefore switch 24px → 32px at `md` (768px) with no
`md:` variants in components. This is the only mechanism that keeps a single utility
name (`p-card-padding`) adaptive; `@theme` cannot hold media queries, and a custom
`@utility` would only cover `card-padding`, not `px-`/`py-`/`gap-`.

### 3.3 Radius

```css
@theme {
  --radius-lg: 0.5rem;
  --radius-xl: 0.75rem;
  --radius-2xl: 1rem;
}
```

`rounded` (0.25rem) and `rounded-full` (9999px) are Tailwind v4 static utilities that
already equal the spec values, so they are not re-declared. `rounded-2xl` (1rem) is
declared explicitly because the mock relies on the default without listing it.

### 3.4 Typography — 6 tokens + `title-md` (mobile-first, adaptive via variables)

```css
@theme {
  --text-display-lg: 64px;
  --text-display-lg--line-height: 1.1;
  --text-display-lg--letter-spacing: -0.04em;
  --text-display-lg--font-weight: 800;

  --text-display-lg-mobile: 32px;             /* md → 40px */
  --text-display-lg-mobile--line-height: 1.2;
  --text-display-lg-mobile--letter-spacing: -0.02em;
  --text-display-lg-mobile--font-weight: 800;

  --text-headline-md: 24px;                   /* md → 32px */
  --text-headline-md--line-height: 1.3;
  --text-headline-md--font-weight: 700;

  --text-body-lg: 16px;                       /* md → 18px */
  --text-body-lg--line-height: 1.6;
  --text-body-lg--font-weight: 400;

  --text-body-sm: 14px;
  --text-body-sm--line-height: 1.5;
  --text-body-sm--font-weight: 400;

  --text-label-caps: 12px;
  --text-label-caps--line-height: 1;
  --text-label-caps--letter-spacing: 0.1em;
  --text-label-caps--font-weight: 600;

  /* defect fix: replaces the mock's conflicting `text-headline-md text-xl` */
  --text-title-md: 20px;
  --text-title-md--line-height: 1.3;
  --text-title-md--font-weight: 700;
}

@media (min-width: 48rem) {
  :root {
    --text-display-lg-mobile: 40px;
    --text-headline-md: 32px;
    --text-body-lg: 18px;
  }
}
```

Consequences: `text-headline-md` is 24px below `md` and 32px from `md` (spec scenarios
"Мобильные размеры заголовков" / "Десктопные размеры текста") with a single class.
Because `text-<token>` sets size + line-height + weight + tracking, the mock's duplicated
`font-headline-md text-headline-md` pairs collapse to `text-headline-md` alone.
`font-*` utilities are reserved for font families only.

Element mapping: `h1` home → `text-display-lg-mobile md:text-display-lg`; project hero
`h1` → `text-display-lg-mobile md:text-display-lg`; section `h2`/`h3` →
`text-headline-md`; solution `h4` → `text-title-md`; body copy → `text-body-lg` /
`text-body-sm`; badges, tags, captions, nav tooltips → `text-label-caps`; project header
menu items → `text-body-sm` (mock used `text-headline-md` — defect).

### 3.5 Font families

```css
@theme {
  --font-sans: var(--font-inter), "Inter", ui-sans-serif, system-ui,
    -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial,
    sans-serif;
  --font-mono: var(--font-geist-mono), "Geist Mono", ui-monospace, SFMono-Regular,
    Menlo, Monaco, Consolas, monospace;
}
```

`--font-inter` is provided by the quark (`next/font/local`), `--font-geist-mono` by the
existing Geist Mono quark. Degrades to system stacks when the variables are absent.
`--font-geist-sans` and the `Geist-Variable.woff2` binary are deleted.

### 3.6 Shadows & animations (defect fixes)

```css
@theme {
  --shadow-glow-cyan: 0 0 30px var(--color-glow-cyan);
  --shadow-glow-spotlight: 0 0 24px var(--color-glow-spotlight);

  --animate-pulse-subtle: pulse-subtle 3s ease-in-out infinite;
  --animate-ring-spin: ring-spin 20s linear infinite;

  @keyframes pulse-subtle {
    50% { opacity: 0.85; }
  }
  @keyframes ring-spin {
    to { transform: rotate(360deg); }
  }
}
```

`shadow-glow-cyan` / `shadow-glow-spotlight` now emit real box-shadows (mock had only
`--tw-shadow-color`). `animate-pulse-subtle` pulses opacity only — it must not touch
`transform`, because the active dock item also carries `scale-110`. `animate-ring-spin`
replaces the mock's inline `animation-duration: 20s` on `animate-spin`.

## 4. Theme strategy

- `@theme` = dark palette (canonical, generates utilities).
- `:root` (unlayered, after `@theme`) = light palette for every token that changes;
  `.dark` (unlayered, after `:root`) restores the dark values for the same set.
- `:root { color-scheme: light }`, `.dark { color-scheme: dark }`.
- Default = dark: the anti-FOUC script adds `.dark` when `localStorage.theme` is absent.
- `.dark` selector + `@custom-variant dark` stay class-based.

### 4.1 Light palette (derived, contrast ≥ 4.5:1 for text)

| token | light | contrast on `#f6f8ff` |
|---|---|---|
| `background` / `surface` | `#f6f8ff` | — |
| `surface-dim` | `#eef1fa` | — |
| `surface-bright` | `#ffffff` | — |
| `surface-variant` | `#e4e9f7` | — |
| `surface-container-lowest` | `#ffffff` | — |
| `surface-container-low` | `#eff2fb` | — |
| `surface-container` | `#eaeef9` | — |
| `surface-container-high` | `#e2e7f5` | — |
| `surface-container-highest` | `#dae0f0` | — |
| `surface-tint` | `#00668a` | 6.0:1 |
| `on-surface` / `on-background` | `#0b1325` | 17.5:1 |
| `on-surface-variant` | `#45505c` | 7.6:1 |
| `inverse-surface` | `#131b2e` | — |
| `inverse-on-surface` | `#dbe2fb` | — |
| `outline` | `#5b6675` | 5.4:1 |
| `outline-variant` | `#c2cbe0` | non-text |
| `primary` | `#00668a` | 6.0:1 |
| `on-primary` | `#ffffff` | 6.4:1 on `#00668a` |
| `primary-container` | `#c4e7ff` | — |
| `on-primary-container` | `#004965` | 8.6:1 |
| `inverse-primary` | `#8ed5ff` | — |
| `secondary` | `#3f47c9` | 6.7:1 |
| `on-secondary` | `#ffffff` | — |
| `secondary-container` | `#dfe1ff` | — |
| `on-secondary-container` | `#131e8c` | 9.9:1 |
| `tertiary` | `#8a5000` | 6.1:1 |
| `on-tertiary` | `#ffffff` | — |
| `tertiary-container` | `#ffddb8` | — |
| `on-tertiary-container` | `#472a00` | 10.3:1 |
| `error` | `#ba1a1a` | 6.0:1 |
| `on-error` | `#ffffff` | — |
| `error-container` | `#ffdad6` | — |
| `on-error-container` | `#410002` | 12.6:1 |
| `glow-cyan` | `rgba(0, 102, 138, 0.15)` | — |
| `glow-spotlight` | `rgba(0, 102, 138, 0.05)` | — |

`*-fixed*` tokens are theme-invariant (Material convention) and are not overridden.

### 4.2 `white/*` overlay inversion

The mock paints hairlines and hovers with `border-white/10`, `bg-white/5`, `bg-white/20`
(specs pin these classes literally, e.g. `tag-item` neutral variant). Those utilities
resolve through `--color-white`, so light theme re-points the token:

```css
:root { --color-white: #0b1325; }   /* white/10 → navy 10% hairline */
.dark { --color-white: #ffffff; }
```

Rule that follows: never use `text-white` / `bg-white` for literal white — use
`text-on-surface` / `bg-surface`. `--color-black` is left untouched (`bg-black/50`
backdrop works in both themes).

### 4.3 Anti-FOUC + runtime switching

`apps/web/app/layout.tsx` renders an inline `<script>` as the first child of `<body>`:

```js
(function () {
  try {
    var t = localStorage.getItem('theme') || 'dark';
    var dark = t === 'dark' || (t === 'system' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', dark);
  } catch (e) { document.documentElement.classList.add('dark'); }
})();
```

The React provider (`apps/web/src/shared/model/app-state.tsx`) owns the same contract:
`theme` persisted under the `theme` key, `matchMedia('(prefers-color-scheme: dark)')`
listener active only while `theme === 'system'`, class toggle + `localStorage.setItem`.

## 5. Effects CSS layer (`@layer components`)

Everything is wrapped in `@layer components` so that Tailwind utilities
(`bg-surface-container-lowest`, `border-primary/20`, …) can still override it — plain
unlayered `.glass-panel` would beat `@layer utilities` and silently kill the
`bg-surface-container-lowest` overrides used on highlighted project cards.

```css
@layer components {
  .glass-panel {
    background-color: var(--glass-bg);            /* dark rgba(11,19,37,0.4) */
    -webkit-backdrop-filter: blur(20px);
    backdrop-filter: blur(20px);
    border: 1px solid var(--glass-border);        /* dark rgba(255,255,255,0.05) */
  }
  .glass-panel:hover,
  .glow-border:hover { border-color: var(--glass-border-hover); transition: border-color 0.3s ease; }
  .glow-border { border: 1px solid var(--glass-border); transition: border-color 0.3s ease; }

  .spotlight-card { position: relative; overflow: hidden; }
  .spotlight-card::before {
    content: "";
    position: absolute;
    inset: 0;
    background: radial-gradient(800px circle at var(--mouse-x, 50%) var(--mouse-y, 50%),
      var(--spotlight-color), transparent 40%);
    opacity: 0;
    transition: opacity 0.5s ease;
    pointer-events: none;
    z-index: 0;
  }
  .spotlight-card:hover::before { opacity: 1; }
  .content-relative { position: relative; z-index: 1; }

  .bg-glow {
    position: fixed;
    inset: 0;
    width: 100vw;
    height: 100vh;
    pointer-events: none;
    z-index: -1;
    background: radial-gradient(circle at 50% 50%, var(--color-glow-spotlight) 0%, transparent 50%);
  }
  @media (min-width: 48rem) {
    .bg-glow {
      background: radial-gradient(circle at var(--cursor-x, 50%) var(--cursor-y, 50%),
        var(--color-glow-spotlight) 0%, transparent 50%);
    }
  }

  .cursor-glow {
    position: fixed;
    width: 600px;
    height: 600px;
    border-radius: 50%;
    background: radial-gradient(circle, var(--cursor-glow-color) 0%, transparent 70%);
    transform: translate(-50%, -50%);
    z-index: -1;
    pointer-events: none;
    transition: left 0.1s ease-out, top 0.1s ease-out;
  }

  .timeline-dot { transition: all 0.3s ease; }
  .timeline-dot.active {
    background-color: var(--color-primary);
    box-shadow: 0 0 15px var(--color-primary);
    transform: scale(1.5);
  }

  .bottom-sheet { transform: translateY(100%); transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
  .bottom-sheet.open { transform: translateY(0); }
  .backdrop { opacity: 0; pointer-events: none; transition: opacity 0.3s ease; }
  .backdrop.open { opacity: 1; pointer-events: auto; }

  @supports (animation-timeline: view()) {
    .scroll-collapse-card {
      animation: collapse-card linear both;
      animation-timeline: view();
      animation-range: exit-crossing 0% exit-crossing 100%;
      transform-origin: top center;
    }
    @keyframes collapse-card {
      to { transform: scale(0.9) translateY(-50px); opacity: 0; }
    }
  }
}

@layer base {
  html { scroll-behavior: smooth; }
  body { position: relative; }                     /* required for z-index:-1 layers */
  @media (prefers-reduced-motion: reduce) {
    html { scroll-behavior: auto; }
    .scroll-collapse-card { animation: none; }
    .spotlight-card::before { transition: none; }
  }
}
```

Theme-dependent effect variables (dark defaults in `@theme`, light in `:root`):

| variable | dark | light |
|---|---|---|
| `--glass-bg` | `rgba(11, 19, 37, 0.4)` | `rgba(255, 255, 255, 0.62)` |
| `--glass-border` | `rgba(255, 255, 255, 0.05)` | `rgba(11, 19, 37, 0.08)` |
| `--glass-border-hover` | `rgba(142, 213, 255, 0.3)` | `rgba(0, 102, 138, 0.35)` |
| `--spotlight-color` | `rgba(142, 213, 255, 0.06)` | `rgba(0, 102, 138, 0.08)` |
| `--cursor-glow-color` | `rgba(142, 213, 255, 0.08)` | `rgba(0, 102, 138, 0.10)` |

## 6. Entry points & `@source`

Unchanged: `apps/web/src/styles/globals.css` keeps
`@import "@repo/config-tailwind/tailwind.css";` + `@source "../../../../packages/ui/src";`
(and the same pair in `apps/docs/src/styles/globals.css`). The `@source` is still
mandatory — the new atoms/molecules are scanned from `packages/ui/src`. Effect classes are
plain CSS, so they do not depend on scanning; the scan is needed for the utility classes
used inside `packages/ui`.

## 7. Component registry — `packages/ui`

Layers: `quarks` (no render) → `atoms` → `molecules`. No `organisms`. Every component is a
server component (no `'use client'`), stateless, Tailwind tokens only, no `apps/*` imports.
Public API: root barrel `packages/ui/src/index.ts`; subpath exports stay `./quarks/fonts`
and `./molecules/tag-item`.

### 7.1 Quarks

- `src/assets/fonts/inter/Inter-Variable.woff2` + `OFL.txt` (variable 100–900, cyrillic +
  latin). `src/assets/fonts/geist/Geist-Variable.woff2` deleted; `GeistMono-Variable.woff2`
  and its `OFL.txt` stay.
- `src/quarks/fonts/inter.ts` → `export const inter = localFont({ src:
  "../../assets/fonts/inter/Inter-Variable.woff2", weight: "100 900", display: "swap",
  preload: true, variable: "--font-inter", fallback: [...] })`.
- `src/quarks/fonts/index.ts` → `export { inter } from "./inter"; export { geistMono } from
  "./geist";`. `geist.ts` keeps only `geistMono`.

### 7.2 Atoms

| Atom | File | Props | Notes |
|---|---|---|---|
| `Icon` | `atoms/icon/Icon.tsx` (exists) | `name: IconName`, `size?: 'xs'\|'sm'\|'md'\|'lg'\|'xl'`, `filled?: boolean`, `label?: string` | Registry already covers all required glyphs (C4). Only add a registry test. |
| `GlassPanel` | `atoms/glass-panel/GlassPanel.tsx` | `as?: 'div'\|'section'\|'article'\|'header'\|'footer'`, `padding?: 'none' \| 'card'` (default `card` → `p-card-padding`), `hoverGlow?: boolean` (adds `glow-border`), `className?`, `children` | `glass-panel rounded-xl` base. |
| `SpotlightCard` | `atoms/spotlight-card/SpotlightCard.tsx` | `as?: 'div'\|'article'`, `padding?: 'none' \| 'card'`, `className?`, `children` | Renders `glass-panel spotlight-card rounded-xl` + inner `<div className="content-relative">`; pointer vars are written by the web layer (§11.1). |
| `TimelineDot` | `atoms/timeline-dot/TimelineDot.tsx` | `active?: boolean`, `className?` | Renders `timeline-dot` (+ `active`), `size-2 rounded-full bg-white/20 border border-white/40`. |

### 7.3 Molecules

| Molecule | Props | Variants / contract |
|---|---|---|
| `TagItem` (exists, reworked) | `text: string`, `variant?: 'accent' \| 'neutral'` (default `accent`), `tone?: 'primary' \| 'secondary' \| 'tertiary'` (default `primary`, used only when `variant='accent'`), `className?` | `rounded px-3 py-1 text-label-caps` (no longer `rounded-full`). `accent`: `bg-{tone}/10 border border-{tone}/20 text-{tone}` + `group-hover:-translate-y-px group-hover:brightness-110`. `neutral`: `bg-surface-container-lowest border border-white/10 text-on-surface hover:border-primary/50 transition-colors`. Non-interactive (no `tabIndex`/`role`/handlers). |
| `ThemeSwitcher` | `value: ThemeMode`, `onChange: (next: ThemeMode) => void`, `className?` | Vertical list of three `<button type="button" aria-pressed>` rows: «Темная» (`dark_mode`), «Светлая» (`light_mode`), «Системная» (`brightness_auto`). Active row: `bg-primary/10 border border-primary/20 text-on-surface` + trailing `Icon name="check"`; inactive: `text-on-surface-variant hover:bg-white/5`. Row geometry: `w-full p-4 rounded-xl flex items-center justify-between`, label `text-body-lg`. `ThemeMode = 'light' \| 'dark' \| 'system'` declared locally (packages/ui must not import apps). |
| `NavItem` | `icon: IconName`, `label: string`, `active?: boolean`, `variant: 'dock' \| 'bottom' \| 'header'`, `href?: string`, `onClick?: () => void`, `tooltip?: boolean`, `className?` | Renders `<a>` when `href` else `<button type="button">`. Always `aria-label={label}`; `aria-current={active ? 'page' : undefined}`. `dock`: `p-3 rounded-full border border-transparent`, active `bg-primary/20 text-primary scale-110 animate-pulse-subtle`, inactive `text-on-surface-variant hover:border-primary/30 hover:scale-105 transition-transform`; `tooltip` renders a `group-hover` label (`text-label-caps`) to the left. `bottom`: `p-2 rounded-full`, active `bg-primary/20 text-primary`, inactive `hover:bg-white/5`. `header`: text-only `text-body-sm`, active `text-primary font-bold`, inactive `text-on-surface-variant hover:text-primary transition-colors`. Active icon gets `filled`. |
| `MetricCard` | `value: string`, `label: string`, `className?` | `glass-panel p-6 rounded-xl border-l-2 border-l-primary flex flex-col gap-2`; value `text-display-lg-mobile md:text-display-lg text-on-surface`; label `text-label-caps text-on-surface-variant`. |
| `ProjectCard` | `title`, `summary`, `tags: string[]`, `href: string`, `highlighted?: boolean`, `media?: ReactNode`, `className?` | `group glass-panel spotlight-card scroll-collapse-card p-card-padding rounded-xl mb-8` + `content-relative`. `highlighted` adds `bg-surface-container-lowest border-l-2 border-l-primary` and the `w-1 bg-gradient-to-b from-primary/50 to-transparent` strip. Title `text-title-md`, summary `text-body-sm text-on-surface-variant`, tags `TagItem variant="accent"` in `flex flex-wrap gap-2`. `media` is wrapped in `w-full md:w-1/3 h-32 rounded-lg overflow-hidden border border-white/10 relative` and switches the content to `flex flex-col md:flex-row gap-6 items-start` (image passed as a slot — `packages/ui` never imports `next/image`). Root is a `<Link>`-free `<article>` with an inner link on the title so the card stays a server component. |

## 8. FSD slices — `apps/web`

`apps/web/app/**` is the Next.js router (FSD `app` layer); the FSD `pages` layer lives in
`apps/web/src/_pages/` (C7).

```
apps/web/src/
  shared/
    lib/cn.ts                              # className joiner (no deps)
    lib/schemas/profile.ts                 # Zod: ProfileSchema + Profile type
    lib/schemas/experience.ts              # ExperienceEntrySchema, ProjectCardSchema
    lib/schemas/project.ts                 # ProjectDetailSchema (solutions.length===2, metrics.length===2)
    lib/schemas/theme.ts                   # ThemeModeSchema, ActiveSectionSchema
    model/app-state.tsx                    # 'use client' AppStateProvider + useTheme/useActiveSection/useSettingsSheet
  entities/
    profile/model/profile.data.ts          # mock + `parse` at module load
    experience/model/experience.data.ts    # 3 entries / 4 project cards
    project/model/projects.data.ts         # 4 detail projects
    project/model/registry.ts              # buildRegistry(): throws on duplicate slug; getProjectBySlug; PROJECT_SLUGS
  features/
    theme/ui/ThemeToggle.tsx               # 'use client' connects useTheme → ThemeSwitcher
    settings-sheet/ui/SettingsBottomSheet.tsx  # 'use client' sheet shell, children slot
    nav/model/useActiveSection.ts          # IntersectionObserver on #about / #timeline-section
    timeline-observer/model/useTimelineObserver.ts  # rootMargin -50% → active ids
    cursor-glow/ui/AmbientGlow.tsx         # 'use client' rAF pointer effects (variant 'field' | 'spot')
  widgets/
    hero/ui/Hero.tsx                       # avatar + ring + h1 + SpotlightCard copy
    summary/ui/SummarySection.tsx          # #about
    experience-timeline/ui/ExperienceTimeline.tsx  # #timeline-section
    footer/ui/Footer.tsx                   # © 2024 Иван Гаврилов + 3 links
    side-nav/ui/VerticalDock.tsx           # 'use client' md+ dock
    bottom-nav/ui/BottomNavBar.tsx         # 'use client' mobile capsule
    project-detail/ui/{ProjectHeader,ProjectHero,ChallengeSection,SolutionGrid,ArchitectureSection}.tsx
  _pages/
    home/ui/HomePage.tsx
    project-detail/ui/ProjectDetailPage.tsx
```

Import direction only downwards (`shared` → `entities` → `features` → `widgets` →
`pages`). `features/*` never import each other: `SettingsBottomSheet` takes `children`,
the page composes `<SettingsBottomSheet><ThemeToggle /></SettingsBottomSheet>`.

## 9. Content model (Zod) & mock data

`apps/web/src/shared/lib/schemas/` — schemas and inferred types only:

- `ProfileSchema`: `name`, `role`, `heroDescription`, `summary: string[]` (min 1),
  `location`, `currentPosition`, `avatar: { src, alt }`, `socials: { telegram, github, mail }`
  (all `z.string().url()` or `mailto:` for mail).
- `ExperienceEntrySchema`: `id`, `period`, `company`, `projects: ProjectCardSchema[]`
  (min 1). `ProjectCardSchema`: `slug`, `title`, `summary`, `tags: string[]` (min 1),
  `image?: { src, alt }`.
- `ProjectDetailSchema`: `slug`, `category`, `year`, `title`, `summary`,
  `cover: { src, alt }`, `challenge`, `solutions: z.array(SolutionSchema).length(2)`,
  `metrics: z.array(MetricSchema).length(2)`, `architecture`, `tags: string[]`.
  `SolutionSchema = { image: { src, alt }, title, description }`;
  `MetricSchema = { value, label }`.
- `ThemeModeSchema = z.enum(['light', 'dark', 'system'])`,
  `ActiveSectionSchema = z.enum(['home', 'projects', 'about'])`.

Mock data (`entities/*/model/*.data.ts`) is exported as `ProfileSchema.parse({...})` so a
schema drift fails at build time (SSG renders the modules). Verbatim mock content:

- Profile: «Иван Гаврилов», «Инженер Архитектуры», hero copy from the mockup, summary
  «Опытный системный инженер с более чем 5-летним опытом…», «Москва, Россия (Удаленно)»,
  «Senior Backend Engineer @ TechCorp».
- Experience: `2023 - НАСТ. ВРЕМЯ` / TechCorp (1 card: «Миграция на Микросервисы»,
  tags `KUBERNETES, GO, gRPC`); `2021 - 2023` / DataGen (2 cards: «Система Обработки
  Потоковых Данных» `KAFKA, PYTHON, CLICKHOUSE`; «Внутренний Дашборд Аналитики`
  `REACT, D3.JS`); `2019 - 2021` / StartupX (1 card: «Платформа Машинного Обучения»
  `AWS, DOCKER, TENSORFLOW`, image `home-2.jpg`).
- Projects (detail): `data-architecture` («Масштабируемая Архитектура Данных»,
  «ФИНТЕХ ПЛАТФОРМА», 2024, metrics `400%` / `12ms`, tags `KUBERNETES, GO, POSTGRESQL,
  KAFKA`) plus one detail entry per remaining timeline card so every `/projects/<slug>`
  resolves.
- `registry.ts` builds `Map<slug, ProjectDetail>` at module load and throws
  `Error('Duplicate project slug: …')` on collision (spec: «Уникальность slug»).

## 10. Routing

- `/` → `apps/web/app/page.tsx` (server) → `HomePage`: `<Hero/>`, `<SummarySection/>`
  (`id="about"`), `<ExperienceTimeline/>` (`id="timeline-section"`), `<Footer/>`,
  `<VerticalDock/>`, `<BottomNavBar/>`, `<SettingsBottomSheet><ThemeToggle/></SettingsBottomSheet>`,
  `<AmbientGlow variant="field"/>`.
- `/projects/[slug]` → `apps/web/app/projects/[slug]/page.tsx`:

```tsx
export const dynamicParams = false;
export function generateStaticParams() { return PROJECT_SLUGS.map((slug) => ({ slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { … }
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();
  return <ProjectDetailPage project={project} />;
}
```

`params` is a Promise (Next 16). `dynamicParams = false` + `output: "export"` +
`trailingSlash: true` (already set in `next.config.js`) yields
`out/projects/<slug>/index.html`; unknown slugs fall through to `app/not-found.tsx`
(`out/404.html`).
- `apps/web/next.config.js`: add `images: { unoptimized: true }` — mandatory for
  `next/image` under `output: "export"`.
- `app/layout.tsx`: `<html lang="ru" className={`${inter.variable} ${geistMono.variable}`}>`,
  body `bg-background text-on-surface font-sans antialiased`, anti-FOUC script (§4.3),
  `AppStateProvider`, `WebVitals`, metadata (`title` template `%s — Иван Гаврилов`,
  description «Инженер Архитектуры…», `metadataBase`, `openGraph`).
- Anchor navigation: «Главная» → `/`, «Обо мне» → `/#about`, «Проекты» → `/#timeline-section`
  (on the home page smooth scroll + `history.replaceState` to `/#about`), «Настройки» →
  sheet, «Назад» → `/#timeline-section`.

## 11. Client interactivity (React)

All pointer/animation work is client-only (`'use client'`), guarded by
`prefers-reduced-motion` and `matchMedia('(pointer: fine)')` where relevant.

1. **Pointer effects** — `features/cursor-glow/ui/AmbientGlow.tsx`
   - One `pointermove` listener on `window`, coalesced through `requestAnimationFrame`
     (a pending flag; at most one write per frame). Writes `--cursor-x` / `--cursor-y` on
     `document.documentElement` (`variant="field"` → `.bg-glow`).
   - `variant="spot"` renders `<div className="cursor-glow">` and sets `left`/`top` on the
     element via a ref (the 0.1s CSS transition provides the trailing lag).
   - Spotlight: the same frame resolves `event.target.closest('.spotlight-card')` and writes
     `--mouse-x` / `--mouse-y` from `getBoundingClientRect()` — event delegation instead of
     the mock's `querySelectorAll` on every move.
2. **Timeline dots** — `features/timeline-observer/model/useTimelineObserver.ts`
   `IntersectionObserver` with `rootMargin: '-50% 0px -50% 0px'`, `threshold: 0`; returns
   `ReadonlySet<string>` of intersecting entry ids; `ExperienceTimeline` maps it to
   `<TimelineDot active={active.has(entry.id)} />`. Items without a dot are never observed
   (mock threw `TypeError`).
3. **Active section** — `features/nav/model/useActiveSection.ts`
   Same observer options over `#about` and `#timeline-section`; default `home`; on the
   project page the value is fixed to `projects`. Writes `activeSection` into
   `shared/model/app-state` so both navs stay in sync.
4. **Bottom sheet** — `features/settings-sheet/ui/SettingsBottomSheet.tsx`
   Renders `backdrop` + `bottom-sheet` divs (classes toggled with `open`), handle, heading
   «Тема оформления». Behaviour: `role="dialog"` `aria-modal="true"`
   `aria-labelledby`, focus moved to the panel on open, `Tab`/`Shift+Tab` focus trap,
   `Escape` closes, backdrop click closes, `document.body.style.overflow = 'hidden'`
   scroll lock restored on close, focus returned to the Settings trigger. The trigger
   (in `VerticalDock` / `BottomNavBar`) carries `aria-expanded={isSettingsOpen}` and
   `aria-haspopup="dialog"`. The sheet never unmounts while animating out — it stays
   mounted with `open` toggled and `inert`/`aria-hidden` when closed.
5. **Theme** — `shared/model/app-state.tsx` (§4.3) + `features/theme/ui/ThemeToggle.tsx`
   (renders `ThemeSwitcher` with `value`/`onChange`).
6. **Anchors** — click handler on `/#about` / `/#timeline-section` links:
   `scrollIntoView({ behavior: 'smooth' })` + `history.replaceState` (skipped for
   `prefers-reduced-motion`).

## 12. Mockup defects — resolution map

| Defect | Resolution |
|---|---|
| `shadow-glow-cyan` / `shadow-glow-spotlight` emitted no CSS | `--shadow-glow-*` tokens (§3.6) |
| `animate-pulse-subtle` undefined | `--animate-pulse-subtle` + `@keyframes` (§3.6) |
| `animate-spin` with inline 20s duration | `animate-ring-spin` token |
| `font-sans` not wired to Inter | `--font-sans` starts with `var(--font-inter)` (§3.5) |
| `text-white` on mobile vs `text-on-surface` on desktop | always `text-on-surface` |
| Project page `h1` = brand | `h1` = project title; brand is `<span>` inside the sticky header |
| Header menu items in `text-headline-md` | `text-body-sm` (§3.4) |
| `text-on-surface` + `text-primary` on one `<h3>` | single `text-primary` |
| `text-headline-md` + `text-xl` on solution `h4` | `text-title-md` (20px/1.3/700) |
| Metrics `text-display-lg` without mobile step | `text-display-lg-mobile md:text-display-lg` |
| Project page lacked `pr-[100px]` dock compensation | `md:pr-[100px]` on `main` and footer container of both pages |
| Missing `#about` on desktop | section rendered on both breakpoints |
| `body { position: relative }` missing on project page | added in `@layer base` |
| Duplicate Material Symbols `<link>` / external font CDN | inline SVG icons (existing) + self-hosted woff2 |

## 13. Assets

| Source (`.stitch/assets/`) | Target | Consumer |
|---|---|---|
| `home-1.jpg` | `apps/web/public/images/avatar.jpg` | `Hero` avatar (`alt="Иван Гаврилов"`) |
| `home-2.jpg` | `apps/web/public/images/ml-architecture.jpg` | StartupX `ProjectCard` media slot |
| `project-01.jpg` | `apps/web/public/images/project-data-architecture.jpg` | project hero cover |
| `project-02.jpg` | `apps/web/public/images/project-dashboard.jpg` | solution card 1 |
| `project-03.jpg` | `apps/web/public/images/project-monitoring.jpg` | solution card 2 |

Import strategy: **`next/image` with string `src` paths** (`/images/<file>`) inside
`apps/web` widgets, `fill` + `object-cover` + `sizes` inside fixed-height wrappers
(`h-32`, `h-64`, `h-96`), `images: { unoptimized: true }` for static export. Images are
never imported by `packages/ui` — molecules receive a `ReactNode` slot or `{ src, alt }`
data. Storybook serves the same files through
`staticDirs: [{ from: '../../web/public', to: '/' }]` in `apps/docs/.storybook/main.ts`
(resolved from `apps/docs/.storybook`), so stories use the identical `/images/...` URLs
with no duplicated binaries. Remaining timeline cards without artwork fall back to the
text-only card layout.

## 14. Accessibility & SEO

- Landmarks: one `<main id="main">` per page, `<header>`, `<footer>`, `<nav aria-label="Основная навигация">`.
- RU labels everywhere: `aria-label` «Главная», «Проекты», «Обо мне», «Настройки»,
  «Назад»; active item `aria-current="page"`; footer icon links `aria-label`
  «Telegram» / «GitHub» / «Mail».
- Heading order: home `h1` «Инженер Архитектуры» → `h2` sections → `h3` card titles;
  project page `h1` project title → `h2` block titles (rendered as `h3` visually sized
  `text-headline-md`) → `h4` solution titles.
- Focus visible on every interactive element (`focus-visible:ring-2
  focus-visible:ring-primary/60 focus-visible:outline-none`), keyboard reachable dock and
  sheet, sheet focus trap (§11.4).
- `prefers-reduced-motion: reduce` disables ring spin, pulse, collapse animation,
  pointer glow and smooth scroll.
- Contrast: dark palette from the mock; light palette ≥ 4.5:1 for all text tokens (§4.1).
- SEO: `metadata` in `app/layout.tsx` (title template, description, `metadataBase`,
  `openGraph`, `alternates.canonical`), `generateMetadata` per project (title, summary as
  description, cover as `og:image`), `lang="ru"`, `not-found.tsx` kept.

## 15. Storybook plan (`apps/docs`)

Config: `preview.css` declares `@font-face` for `Inter` (from
`packages/ui/src/assets/fonts/inter/Inter-Variable.woff2`) and `Geist Mono`;
`main.ts` adds `staticDirs` for `/images`; `preview.tsx` background values become
`#0b1325` / `#f6f8ff`. Interaction APIs come from `storybook/test` (C5).

| Story file | States | Interaction tests (`play`) |
|---|---|---|
| `Colors.stories.tsx` (update) | 49 tokens in groups, both themes | none (static swatches) |
| `Fonts.stories.tsx` (update) | 6 steps + `title-md`, cyrillic/latin/digits, Geist Mono, fallback | none |
| `Icons.stories.tsx` (update) | all icons, filled/outlined, sizes | none |
| `Welcome.stories.tsx` (update) | token/component inventory | none |
| `GlassPanel.stories.tsx` | Default, NoPadding, HoverGlow, WithContent | none |
| `SpotlightCard.stories.tsx` | Default, WithTagList | `pointerMove` over the card → assert `--mouse-x` / `--mouse-y` set on the element |
| `TimelineDot.stories.tsx` | Idle, Active | none |
| `TagItem.stories.tsx` (update) | Accent, Neutral, Tones, LongText, InCard | assert non-interactive: `tabIndex` absent, no `button`/`link` role |
| `ThemeSwitcher.stories.tsx` | Dark, Light, System | click each row → `onChange` called with the right value; `check` icon moves; `aria-pressed` flips |
| `NavItem.stories.tsx` | Dock (default/active), Bottom, Header, WithTooltip | click → `onClick` fires; `aria-label` present; active has `aria-current="page"` |
| `MetricCard.stories.tsx` | Throughput, Latency | none |
| `ProjectCard.stories.tsx` | Default, Highlighted, WithMedia, LongTags | link `href` resolves to `/projects/<slug>`; hover keeps tags visible (no layout shift) |
| `Effects.stories.tsx` | Glass panel, Glow border, Bottom sheet open/closed, Timeline dot active | sheet: click backdrop → `open` removed; `Escape` → closed |

Mandatory `play` coverage (AGENTS.md 100% interaction): `SpotlightCard`, `ThemeSwitcher`,
`NavItem`, `ProjectCard`, `Effects`. All other stories are static.

## 16. Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Tailwind emits `@theme` vars inside `@layer theme`; a stray unlayered rule elsewhere can shadow the light overrides | theme switch silently breaks | keep all overrides in `tailwind.css` in the documented order; verify by building and inspecting `:root`/`.dark` in the output CSS |
| `--color-white` inversion means `text-white`/`bg-white` become navy in light theme | invisible text | lint-review rule: never use literal white utilities; `text-on-surface` / `bg-surface` only |
| `@layer components` for effects | if placed outside a layer, `bg-surface-container-lowest` overrides stop working | the layer wrapper is part of the task acceptance |
| `animation-timeline: view()` unsupported (Firefox/Safari stable) | collapse effect missing | wrapped in `@supports`; cards stay fully visible otherwise |
| `backdrop-filter` cost on low-end mobile | jank | single glass layer per card, no animation on `backdrop-filter` |
| Inter woff2 download requires network at task time | blocked quark task | rsms/inter v4.1 release (`web/InterVariable.woff2` + `LICENSE.txt`) or Fontsource `inter:vf` full-charset file; acceptance check: cyrillic glyphs + `OFL.txt` |
| Images are 1408×768 JPEG without alpha; `mix-blend-screen` on hero | slightly "dirty" edges | keep `opacity-80` + `mix-blend-screen` as in the mock, or drop blend if it reads badly |
| Storybook has no configured test runner; `play` functions are only type-checked by `storybook build` | interaction tests not executed in CI | out of scope for this change; noted as follow-up (add Vitest browser mode + `@storybook/addon-vitest`) |
| `apps/web` has no unit-test runner, so Zod schemas are validated only at build time | schema regressions caught late | `Schema.parse()` at module load + registry throw; adding Vitest to `apps/web` is a follow-up |
| Inter variable font weight axis + `font-weight: 800` on display tokens | fallback mismatch before swap | `display: "swap"` + `size-adjust` not needed; preload enabled |
| `contract C3` unresolved (`tone` vs `variant`) | `TagItem` API churn | implemented as `variant` + `tone`; confirm before Gate 1 |

## 17. Implementation order

1. `packages/config-tailwind` — tokens, themes, responsive overrides, effects layer.
2. `packages/ui` — Inter asset + quark swap, atoms, molecules, unit tests.
3. `apps/web` — schemas → entities → features → widgets → pages/routing → layout/SEO.
4. `apps/docs` — Storybook config, story updates, new stories + `play` tests.
5. Verification.

## 18. Definition of Done

- `pnpm run lint` (ESLint + cspell) clean, `pnpm check-types` clean.
- `pnpm -r test` green (`packages/ui` Vitest: fonts quark, icon registry, TagItem,
  ThemeSwitcher/NavItem/MetricCard/ProjectCard/GlassPanel/SpotlightCard/TimelineDot render
  tests).
- `pnpm build` green: `apps/web/out/index.html`, `out/projects/<slug>/index.html` for every
  slug, `out/404.html`; Storybook static build green.
- `openspec validate adopt-kinetic-portfolio-layout --strict` passes.
- Manual checks: dock/bottom-nav active states, sheet (Escape/backdrop/focus/scroll lock),
  theme switch (dark → light → system, persisted after reload, no flash), timeline dot
  activation, spotlight + cursor glow, no `pr-[100px]` overlap at 768–1290px.
