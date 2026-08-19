## REMOVED Requirements

### Requirement: Поддержка русского и английского языков
**Reason**: Поддержка динамической локализации (RU/EN) полностью удалена из требований ради оптимизации под статический экспорт. Сайт разрабатывается исключительно на русском языке.
**Migration**: Тексты задаются напрямую на русском в компонентах; i18next-зависимости удаляются.

### Requirement: Автоматическое определение языка
**Reason**: Автоопределение языка больше не требуется — сайт одноязычный (русский).
**Migration**: Удалить логику определения языка (ключ `i18nextLng` в localStorage/sessionStorage).

### Requirement: Файлы переводов
**Reason**: Файлы переводов `public/locales/{lang}/translation.json` не нужны для одноязычного статического сайта.
**Migration**: Удалить `public/locales/**` и зависимость `i18next-http-backend`.

### Requirement: Переключение языка в интерфейсе
**Reason**: RU/EN-переключатель удалён из интерфейса.
**Migration**: Удалить атом переключателя языка и чипы RU/EN из шторки настроек.

### Requirement: Локальный i18n-контекст для Storybook
**Reason**: Локализация удалена, локальный `I18nContext` в Storybook не нужен.
**Migration**: Удалить `I18nContext` и глобальный toolbar-переключатель языка из `apps/docs/.storybook/preview.tsx`.

### Requirement: Интерполяция и Trans-компонент
**Reason**: `react-i18next` `<Trans>` не используется — HTML-разметка пишется напрямую в JSX.
**Migration**: Заменить `<Trans>` на обычный JSX.
