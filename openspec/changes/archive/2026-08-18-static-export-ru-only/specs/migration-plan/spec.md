## MODIFIED Requirements

### Requirement: Перенос стилей
Стили из `src/styles/` SHALL быть перенесены в соответствующие FSD-слои внутри `apps/web/` с рефакторингом на Tailwind CSS v4 (токены дизайн-системы Lumina Static).

#### Scenario: Перенос стилей Home
- **WHEN** компонент Home перенесён в `apps/web/src/widgets/home/`
- **THEN** легаси-стили из `src/styles/` переписаны на утилитарные классы Tailwind рядом с компонентом Home

### Requirement: Исключение CRA-артефактов
CRA-специфичные и шаблонные файлы SHALL быть исключены из миграции и удалены из `apps/web`:

- `setupTests.ts` (ошибка двойного импорта en-переводов)
- `reportWebVitals`, CRA-шаблон `public/index.html`
- `app/page.module.css` — мёртвый turborepo-шаблон, не импортируется
- Geist-шрифты (`app/fonts/GeistVF.woff`, `GeistMonoVF.woff`) — заменены на шрифты дизайн-системы Lumina Static
- Легаси SVG-ассеты (`public/*.svg`: vercel, next, globe, window, file-text, turborepo-dark, turborepo-light)

#### Scenario: Сборка Next.js
- **WHEN** выполняется `next build` в apps/web
- **THEN** CRA-артефакты и шаблонные файлы не участвуют в сборке и не включены в исходный код Next.js приложения
- **AND** шрифты и стили наследуются из `globals.css` (токены Lumina Static)

## REMOVED Requirements

### Requirement: Перенос i18n
**Reason**: Локализация RU/EN удалена — переводы `public/locales/` больше не нужны.
**Migration**: Удалить `apps/web/public/locales/**` и i18next-инициализацию.
