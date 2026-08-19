## 1. Конфигурация статического экспорта

- [ ] 1.1 Обновить `apps/web/next.config.js`: оставить `output: "export"` и `trailingSlash: true`, добавить `images.unoptimized: true`
- [ ] 1.2 Обновить `.pi/SYSTEM.md`: заменить «Next.js (SSG/SPA режим)» на «Next.js (статический SSG-экспорт под GitHub Pages)»

## 2. Удаление интернационализации

- [ ] 2.1 Удалить зависимости `i18next`, `react-i18next`, `i18next-http-backend`, `i18next-browser-languagedetector` из `apps/web` и `packages/ui` (package.json + pnpm-lock)
- [ ] 2.2 Удалить `apps/web/public/locales/**` (файлы переводов)
- [ ] 2.3 Удалить RU/EN-переключатель и чипы языка из навигации/шторки настроек
- [ ] 2.4 Удалить локальный `I18nContext` и toolbar-переключатель языка из `apps/docs/.storybook/preview.tsx`

## 3. Приведение дизайн-референсов и токенов

- [ ] 3.1 Заменить токены «Ventura Mono»/«Kinetic Portfolio System»/«Silicon Desktop» на «Lumina Static» в `packages/config-tailwind` и `apps/web/src`
- [ ] 3.2 Зафиксировать референсный макет «Инженерное портфолио v2 — Мобильная адаптация» в спецификациях и ТЗ агентов

## 4. Мониторинг Web Vitals

- [ ] 4.1 Убрать отправку `sendBeacon → /api/vitals`; оставить `console.log` метрик в `apps/web/src/features/web-vitals`

## 5. Валидация и архивация

- [ ] 5.1 Выполнить `openspec validate static-export-ru-only --strict`
- [ ] 5.2 Проверить статическую сборку `pnpm --filter web build` (создаётся `apps/web/out/`)
- [ ] 5.3 Заархивировать change
