## Why

Проект переводится на полностью статический экспорт под хостинг GitHub Pages, а поддержка динамической локализации (RU/EN) удаляется ради оптимизации под статику. Одновременно утверждён новый дизайн-референс: макет «Инженерное портфолио v2 — Мобильная адаптация» и сквозная дизайн-система «Lumina Static». Текущие спецификации по-прежнему описывают мультиязычность (i18next), старые светлые макеты и токены «Ventura Mono» / «Kinetic Portfolio System» / «Silicon Desktop» — их необходимо привести в соответствие с новой реальностью.

## What Changes

- **BREAKING**: Полное удаление интернационализации. Сайт разрабатывается исключительно на русском языке. Удаляются i18next-зависимости, файлы переводов `public/locales/{ru,en}/`, RU/EN-переключатели и локальный `I18nContext` в Storybook.
- **BREAKING**: Приложение `apps/web` собирается строго в статическом режиме SSG-экспорта (`output: "export"`, `trailingSlash: true`) для GitHub Pages. Исключаются серверные возможности: API-маршруты (`/api/vitals`), `next/image`-оптимизация на сервере, `next start`.
- Новый референсный макет Google Stitch: «Инженерное портфолио v2 — Мобильная адаптация» (проект «Premium Developer Portfolio Starter», id `8294668701324244131`). Старые светлые версии макетов полностью удалены с холста.
- Сквозная дизайн-система: «Lumina Static» — все цветовые токены, шрифты и скругления берутся строго из неё (заменяет «Kinetic Portfolio System», «Silicon Desktop» и токены «Ventura Mono»).
- Мониторинг Web Vitals упрощается: сбор на клиенте остаётся, но отправка `sendBeacon → /api/vitals` удаляется (нет сервера в статике).

## Capabilities

### New Capabilities

_(нет — новых capability не вводится)_

### Modified Capabilities

- `i18n`: capability удаляется целиком (интернационализация RU/EN больше не является требованием).
- `project-overview`: удалить требование «Двуязычная поддержка»; уточнить, что SPA собирается статически для GitHub Pages.
- `tech-stack`: удалить требование i18next; заменить «Дизайн-система Stitch (Silicon Desktop)» и токены «Ventura Mono» на «Lumina Static»; уточнить Next.js SSG как статический экспорт; упростить мониторинг Web Vitals (без `/api/vitals`).
- `pages-and-routing`: убрать RU/EN-переключатель и англоязычные варианты заголовков; уточнить SSG как статический экспорт; зафиксировать референсный макет.
- `navigation-shell`: убрать `language (ru | en)` из контракта состояния и сценарий переключения языка; зафиксировать новый макет.
- `architecture`: убрать «смена языка» из слоя FSD `features`; заменить токены «Ventura Mono» на «Lumina Static».
- `migration-plan`: удалить «Перенос i18n»; заменить «Ventura Mono» / Geist-шрифты на «Lumina Static».
- `theming`: заменить ссылку на манифест «Kinetic Portfolio System» на «Lumina Static».

## Impact

- **Код**: `apps/web/next.config.js` (`output: "export"`, `trailingSlash: true`), `apps/web/app/layout.tsx`, `apps/web/app/page.tsx`, `apps/web/src/**`, `apps/web/public/locales/**` (удаление).
- **Зависимости**: удаление `i18next`, `react-i18next`, `i18next-http-backend`, `i18next-browser-languagedetector` из `apps/web` и `packages/ui`; настройка `next/image` на `unoptimized`.
- **Инфраструктура**: деплой — статический `out/` на GitHub Pages; `next start` и API-маршруты неприменимы.
- **Документация**: `openspec/config.yaml` (секция «Интернационализация», токены, деплой), `.pi/SYSTEM.md` (режим SSG-экспорта).
