# Code-intel retrieval benchmark

Generated: 2026-12-31T15:43:16.461Z

Engines: `codegraph explore` (CLI) · `pi-knowledge knowledge_search` (MCP) · `rg -l` baseline (tokens OR).
`~tok` = payload bytes / 4. Recall = ground-truth files present in returned context.
Note: the ripgrep baseline returns only file paths; answering still requires reading the files (extra tokens).

## Summary

| Engine | Queries | Median latency | Mean latency | Mean payload | Mean ~tokens | ~tokens incl. follow-up reads | Mean recall | Files hit | ~tokens/hit |
|---|---|---|---|---|---|---|---|---|---|
| codegraph | 8 | 316.2 ms | 316.4 ms | 12294 B | 3074 | — | 0.69 | 7/10 | 3513 |
| knowledge | 8 | 222.5 ms | 996.6 ms | 2412 B | 604 | — | 0.94 | 9/10 | 536 |
| ripgrep | 8 | 8 ms | 8 ms | 2629 B | 658 | 1769 | 1 | 10/10 | 526 |

## Per query

| Query | Expected | Engine | Latency | Payload | ~tok | Recall | Files in payload |
|---|---|---|---|---|---|---|---|
| tag-item | packages/ui/src/molecules/tag-item/TagItem.tsx | codegraph | 333.2 ms | 15685 B | 3922 | 1/1 | apps/docs/src/stories/Fonts.stories.tsx, apps/docs/src/stories/TagItem.stories.tsx, packages/ui/src/atoms/icon/Icon.tsx, packages/ui/src/atoms/icon/icon.test.ts, packages/ui/src/index.ts, packages/ui/src/molecules/tag-item/TagItem.tsx |
| tag-item | packages/ui/src/molecules/tag-item/TagItem.tsx | knowledge | 576.4 ms | 2405 B | 602 | 1/1 | apps/docs/src/stories/TagItem.stories.tsx, packages/ui/src/molecules/tag-item/TagItem.tsx, packages/ui/src/molecules/tag-item/index.ts, packages/ui/src/molecules/tag-item/tag-item.test.ts, src/components/TagItem.tsx |
| tag-item | packages/ui/src/molecules/tag-item/TagItem.tsx | ripgrep | 8.3 ms | 2370 B | 593 | 1/1 | README.md, AGENTS.md, public/index.html, SYSTEM.md, public/locales/en/translation.json, src/containers/Layout.tsx |
| web-vitals | apps/web/src/features/web-vitals/WebVitals.tsx | codegraph | 331.7 ms | 13533 B | 3384 | 1/1 | apps/web/app/layout.tsx, apps/web/app/not-found.tsx, apps/web/app/page.tsx, apps/web/src/features/web-vitals/WebVitals.tsx, apps/web/src/features/web-vitals/index.ts, openspec/specs/architecture/spec.md |
| web-vitals | apps/web/src/features/web-vitals/WebVitals.tsx | knowledge | 572.1 ms | 2353 B | 589 | 1/1 | apps/web/app/layout.tsx, apps/web/src/features/web-vitals/WebVitals.tsx, apps/web/src/features/web-vitals/index.ts, src/index.tsx, src/utils/reportWebVitals.ts |
| web-vitals | apps/web/src/features/web-vitals/WebVitals.tsx | ripgrep | 8.6 ms | 3195 B | 799 | 1/1 | README.md, AGENTS.md, cspell.json, SYSTEM.md, scripts/reports/code-intel-bench.md, package.json |
| icon-registry | packages/ui/src/atoms/icon/Icon.tsx<br>packages/ui/src/atoms/icon/icons.registry.ts | codegraph | 310.6 ms | 13092 B | 3273 | 2/2 | apps/docs/src/stories/Icons.stories.tsx, packages/ui/src/atoms/icon/Icon.tsx, packages/ui/src/atoms/icon/icon.test.ts, packages/ui/src/atoms/icon/icons.registry.ts, packages/ui/src/atoms/icon/index.ts, packages/ui/src/index.ts |
| icon-registry | packages/ui/src/atoms/icon/Icon.tsx<br>packages/ui/src/atoms/icon/icons.registry.ts | knowledge | 246.7 ms | 2169 B | 543 | 2/2 | packages/ui/src/atoms/icon/Icon.tsx, packages/ui/src/atoms/icon/icon.test.ts, packages/ui/src/atoms/icon/icons.registry.ts, packages/ui/src/molecules/tag-item/TagItem.tsx, src/index.tsx |
| icon-registry | packages/ui/src/atoms/icon/Icon.tsx<br>packages/ui/src/atoms/icon/icons.registry.ts | ripgrep | 8 ms | 1818 B | 455 | 2/2 | README.md, scripts/reports/code-intel-bench.md, scripts/bench-code-intel.mjs, scripts/reports/code-intel-bench.json, public/index.html, scripts/pi-knowledge-issue.md |
| fonts | packages/ui/src/quarks/fonts/geist.ts<br>packages/ui/src/quarks/index.ts | codegraph | 323.6 ms | 12851 B | 3213 | 1/2 | apps/docs/src/stories/Colors.stories.tsx, apps/docs/src/stories/Fonts.stories.tsx, apps/web/app/layout.tsx, packages/ui/src/index.ts, packages/ui/src/quarks/fonts/geist.test.ts, packages/ui/src/quarks/fonts/geist.ts |
| fonts | packages/ui/src/quarks/fonts/geist.ts<br>packages/ui/src/quarks/index.ts | knowledge | 6031.6 ms | 2381 B | 596 | 1/2 | apps/docs/.storybook/preview.css, apps/docs/src/stories/Fonts.stories.tsx, packages/ui/src/atoms/icon/icons.registry.ts, packages/ui/src/quarks/fonts/geist.test.ts, packages/ui/src/quarks/fonts/geist.ts, packages/ui/src/quarks/fonts/index.ts |
| fonts | packages/ui/src/quarks/fonts/geist.ts<br>packages/ui/src/quarks/index.ts | ripgrep | 7.6 ms | 2656 B | 664 | 2/2 | pnpm-lock.yaml, AGENTS.md, cspell.json, scripts/reports/code-intel-bench.md, public/index.html, scripts/reports/code-intel-bench.json |
| theme-tokens | packages/config-tailwind/tailwind.css | codegraph | 312.8 ms | 15616 B | 3904 | 0/1 | apps/docs/.storybook/preview.tsx, apps/docs/src/stories/Colors.stories.tsx |
| theme-tokens | packages/config-tailwind/tailwind.css | knowledge | 112.4 ms | 2514 B | 629 | 1/1 | apps/docs/src/stories/Colors.stories.tsx, packages/config-tailwind/tailwind.css, packages/ui/src/quarks/index.ts |
| theme-tokens | packages/config-tailwind/tailwind.css | ripgrep | 8.5 ms | 3623 B | 906 | 1/1 | tsconfig.json, cspell.json, AGENTS.md, public/index.html, SYSTEM.md, openspec/specs/theming/spec.md |
| layout | apps/web/app/layout.tsx | codegraph | 319.5 ms | 11529 B | 2883 | 1/1 | apps/web/app/layout.tsx, apps/web/src/features/web-vitals/WebVitals.tsx, apps/web/src/features/web-vitals/index.ts, src/components/LayoutBackground.tsx, src/containers/Layout.tsx, src/index.tsx |
| layout | apps/web/app/layout.tsx | knowledge | 198.3 ms | 2341 B | 586 | 1/1 | apps/web/app/layout.tsx, apps/web/src/features/web-vitals/index.ts, packages/config-tailwind/tailwind.css, src/index.tsx, src/utils/reportWebVitals.ts |
| layout | apps/web/app/layout.tsx | ripgrep | 8 ms | 2152 B | 538 | 1/1 | README.md, scripts/bench-code-intel.mjs, scripts/reports/code-intel-bench.md, public/index.html, scripts/patch-pi-knowledge.sh, scripts/reports/code-intel-bench.json |
| not-found | apps/web/app/not-found.tsx | codegraph | 295.6 ms | 6376 B | 1594 | 1/1 | apps/web/app/not-found.tsx, apps/web/app/page.tsx, src/containers/Layout.tsx, src/pages/Home.tsx, src/routes/routes.tsx |
| not-found | apps/web/app/not-found.tsx | knowledge | 98.7 ms | 2507 B | 627 | 1/1 | apps/web/app/layout.tsx, apps/web/app/not-found.tsx, apps/web/app/page.tsx, openspec/specs/pages-and-routing/spec.md, src/containers/Layout.tsx, src/pages/Home.tsx |
| not-found | apps/web/app/not-found.tsx | ripgrep | 7 ms | 1641 B | 411 | 1/1 | scripts/reports/code-intel-bench.md, public/index.html, scripts/reports/code-intel-bench.json, public/locales/en/translation.json, scripts/bench-code-intel.mjs, public/locales/ru/translation.json |
| architecture-fsd | openspec/specs/architecture/spec.md | codegraph | 303.9 ms | 9668 B | 2417 | 0/1 | src/components/LayoutBackground.tsx, src/components/TagItem.tsx, src/containers/Layout.tsx, src/pages/About.tsx, src/pages/Contact.tsx, src/pages/Home.tsx |
| architecture-fsd | openspec/specs/architecture/spec.md | knowledge | 136.5 ms | 2623 B | 656 | 1/1 | openspec/specs/architecture/spec.md |
| architecture-fsd | openspec/specs/architecture/spec.md | ripgrep | 8 ms | 3578 B | 895 | 1/1 | README.md, scripts/reports/code-intel-bench.md, package.json, cspell.json, scripts/reports/code-intel-bench.json, openspec/specs/theming/spec.md |

## Queries

- **tag-item**: Where is the TagItem component defined and how does it render tag pills?
- **web-vitals**: How does the WebVitals feature report web vitals to the analytics endpoint?
- **icon-registry**: How does the Icon component resolve glyphs from the icon registry?
- **fonts**: Where are the Geist fonts configured and exported as CSS variables?
- **theme-tokens**: Which Tailwind CSS variables define the dark theme color tokens?
- **layout**: How is the root layout configured with metadata, fonts and WebVitals?
- **not-found**: How is the 404 not-found page implemented?
- **architecture-fsd**: What Feature-Sliced Design layer hierarchy does the architecture spec require?

