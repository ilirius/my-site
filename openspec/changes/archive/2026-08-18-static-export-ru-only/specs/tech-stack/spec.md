## MODIFIED Requirements

### Requirement: Next.js 16 с SSG (SPA)
Приложение портфолио SHALL быть построено на Next.js 16 как SPA с единственной статически генерируемой страницей `/`, собираемой в режиме статического экспорта (`output: "export"`, `trailingSlash: true`) для хостинга на GitHub Pages. Разделы собираются как секции внутри страницы, навигация — по якорям с плавным скроллом. Подстраницы для проектов портфолио могут быть добавлены в будущем (при этом каждая подстраница SHALL генерироваться статически).

#### Scenario: Продакшн-сборка
- **WHEN** выполняется `next build` в apps/web
- **THEN** генерируется статический HTML главной страницы со всеми секциями в `apps/web/out/`

### Requirement: Tailwind CSS v4
Стилизация SHALL осуществляться через Tailwind CSS v4 с плагином `@tailwindcss/postcss`.

#### Scenario: Импорт стилей в компоненте
- **WHEN** компонент использует утилитарные классы Tailwind
- **THEN** классы генерируются из `@theme` токенов дизайн-системы Lumina Static

### Requirement: Общий пакет конфигурации Tailwind
Дизайн-токены SHALL храниться в общем пакете `packages/config-tailwind` (файлы `tailwind.config.js` и `tailwind.css`), переиспользуемом приложениями `apps/web` и `apps/docs`.

#### Scenario: Переиспользование токенов
- **WHEN** приложение `apps/web` или `apps/docs` импортирует `@repo/config-tailwind/tailwind.css`
- **THEN** применяются токены Lumina Static (цвета, шрифты, скругления, spacing)

### Requirement: Дизайн-система Stitch
Источником дизайн-токенов SHALL служить Google Stitch Design System "Lumina Static" (проект "Premium Developer Portfolio Starter", id `8294668701324244131`).

#### Scenario: Получение токенов
- **WHEN** требуется определить значение дизайн-токена
- **THEN** токен читается из дизайн-манифеста "Lumina Static" через MCP (Material-цвета, типографика, скругления, spacing)

### Requirement: Мониторинг Web Vitals
Приложение `apps/web` SHALL собирать метрики Core Web Vitals (CLS, FCP, INP, LCP, TTFB) на клиенте через `useReportWebVitals` из `next/web-vitals`. В production метрики SHALL выводиться в консоль браузера (отправка на серверный эндпоинт не применяется — статический экспорт не содержит сервера).

#### Scenario: Сбор метрик в development
- **WHEN** приложение запущено в dev-режиме
- **THEN** метрики Web Vitals выводятся в консоль браузера

#### Scenario: Отправка метрик в production
- **WHEN** страница загружена в production-режиме
- **THEN** метрики Web Vitals выводятся в консоль браузера (отправка на серверный эндпоинт не применяется — статический экспорт не содержит сервера)

#### Scenario: Проверка типов
- **WHEN** разработчик запускает `pnpm check-types`
- **THEN** `WebVitals.tsx` проходит проверку без ошибок

## REMOVED Requirements

### Requirement: i18next для интернационализации
**Reason**: Интернационализация удалена — сайт только на русском, статический экспорт.
**Migration**: Удалить зависимости `i18next`, `react-i18next`, `i18next-http-backend`, `i18next-browser-languagedetector`.
