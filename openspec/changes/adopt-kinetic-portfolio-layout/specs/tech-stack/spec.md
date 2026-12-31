# Spec Delta

## MODIFIED Requirements

### Requirement: Tailwind CSS v4

Стилизация SHALL осуществляться через Tailwind CSS v4 с плагином `@tailwindcss/postcss`.

#### Scenario: Импорт стилей в компоненте

- **WHEN** компонент использует утилитарные классы Tailwind
- **THEN** классы генерируются из `@theme` токенов дизайн-системы Kinetic Portfolio System

### Requirement: Общий пакет конфигурации Tailwind

Дизайн-токены SHALL храниться в общем пакете `packages/config-tailwind` (файлы `tailwind.config.js` и `tailwind.css`), переиспользуемом приложениями `apps/web` и `apps/docs`.

#### Scenario: Переиспользование токенов

- **WHEN** приложение `apps/web` или `apps/docs` импортирует `@repo/config-tailwind/tailwind.css`
- **THEN** применяются токены Kinetic Portfolio System (цвета, шрифты, скругления, spacing, эффекты)

### Requirement: Дизайн-система Stitch

Источником дизайн-токенов SHALL служить Google Stitch Design System «Kinetic Portfolio System» (проект «New of Premium Developer Portfolio Starter», id `9363334568144899938`). При расхождении между `designMd` и inline-конфигурацией макетных экранов источником истины SHALL считаться inline `tailwind.config` экранов v2.

#### Scenario: Получение токенов

- **WHEN** требуется определить значение дизайн-токена
- **THEN** токен берётся из inline `tailwind.config` актуальных экранов проекта `9363334568144899938` через MCP Stitch либо из сохранённых копий макетов

#### Scenario: Расхождение манифеста и макета

- **WHEN** значение в `designMd` противоречит inline-конфигурации экранов v2
- **THEN** применяется значение из inline-конфигурации экранов, а расхождение фиксируется в спецификации
