# Spec Delta

## Purpose

Определяет дизайн-токены дизайн-системы «Kinetic Portfolio System» (палитра, шкалы отступов, скруглений и типографики, CSS-слой эффектов стекла, свечения и таймлайна), которые поставляются пакетом `@repo/config-tailwind` и применяются в `apps/web` и `apps/docs`.

## ADDED Requirements

### Requirement: Палитра Kinetic Portfolio System

Пакет `@repo/config-tailwind` SHALL объявлять семантическую палитру Kinetic Portfolio System из 49 цветовых токенов: `background`/`surface`/`surface-dim` `#0b1325`, `primary` `#8ed5ff`, `secondary` `#bdc2ff`, `tertiary` `#ffc177`, `on-surface`/`on-background` `#dbe2fb`, `outline` `#87929a`. Значения SHALL быть одинаковыми на мобильном и десктопном макетах.

#### Scenario: Базовые цвета применены

- **WHEN** компонент использует класс `bg-background` или `text-on-surface`
- **THEN** применяются значения `#0b1325` и `#dbe2fb` соответственно

#### Scenario: Акцентные цвета

- **WHEN** компонент использует классы `text-primary`, `bg-secondary`, `text-tertiary`
- **THEN** применяются `#8ed5ff`, `#bdc2ff` и `#ffc177` соответственно

#### Scenario: Контейнерные поверхности

- **WHEN** компонент использует `bg-surface-container-lowest`, `-low`, `-container`, `-high`, `-highest`
- **THEN** применяются `#060e1f`, `#131b2e`, `#181f32`, `#222a3d` и `#2d3448` соответственно

#### Scenario: Полный набор токенов палитры

- **WHEN** проверяется конфигурация `@theme` в `packages/config-tailwind/tailwind.css`
- **THEN** в ней присутствуют все 49 токенов палитры, включая пары `on-*`, `*-fixed`, `inverse-*`, `surface-tint`, `error*` и два токена свечения

#### Scenario: Одинаковая палитра на обоих брейкпоинтах

- **WHEN** сравниваются наборы цветовых токенов мобильного и десктопного макетов
- **THEN** расхождений нет: ни один цветовой токен не переопределяется внутри медиазапроса

### Requirement: Токены свечения

Палитра SHALL включать два полупрозрачных токена свечения: `glow-cyan` = `rgba(142, 213, 255, 0.15)` и `glow-spotlight` = `rgba(142, 213, 255, 0.03)`.

#### Scenario: Токен glow-cyan доступен

- **WHEN** компонент ссылается на цвет `glow-cyan`
- **THEN** он разрешается в `rgba(142, 213, 255, 0.15)`

#### Scenario: Токен glow-spotlight доступен

- **WHEN** компонент ссылается на цвет `glow-spotlight`
- **THEN** он разрешается в `rgba(142, 213, 255, 0.03)`

### Requirement: Шкала отступов

Пакет SHALL объявлять 5 токенов отступов: `gutter` 24px, `container-max` 1200px, `section-gap` 120px, `margin-mobile` 16px и адаптивный `card-padding` — 24px на мобильном и 32px от брейкпоинта `md`.

#### Scenario: Значения по умолчанию

- **WHEN** компонент использует классы `px-gutter`, `max-w-container-max`, `pb-section-gap`, `px-margin-mobile`
- **THEN** применяются 24px, 1200px, 120px и 16px соответственно

#### Scenario: Адаптивный card-padding

- **WHEN** компонент использует класс `p-card-padding`
- **THEN** на ширине меньше `md` применяется 24px, а от `md` и выше — 32px

### Requirement: Шкала скруглений

Пакет SHALL объявлять скругления: `rounded` = 0.25rem, `rounded-lg` = 0.5rem, `rounded-xl` = 0.75rem, `rounded-2xl` = 1rem, `rounded-full` = 9999px.

#### Scenario: Применение скруглений

- **WHEN** компонент использует `rounded`, `rounded-lg`, `rounded-xl`, `rounded-2xl`, `rounded-full`
- **THEN** применяются 0.25rem, 0.5rem, 0.75rem, 1rem и 9999px соответственно

#### Scenario: Скругление шторки настроек

- **WHEN** шторка настроек использует класс `rounded-t-2xl`
- **THEN** верхние углы скругляются на 1rem

### Requirement: Типографическая шкала

Пакет SHALL объявлять 6 типографических токенов: `display-lg` 64px/1.1/-0.04em/800, `display-lg-mobile` 40px/1.2/-0.02em/800 (32px на мобильном), `headline-md` 32px/1.3/700 (24px на мобильном), `body-lg` 18px/1.6/400 (16px на мобильном), `body-sm` 14px/1.5/400, `label-caps` 12px/1.0/0.1em/600.

#### Scenario: Крупный заголовок

- **WHEN** заголовок использует класс `text-display-lg`
- **THEN** применяется размер 64px, межстрочный интервал 1.1, трекинг -0.04em и насыщенность 800

#### Scenario: Мобильные размеры заголовков

- **WHEN** ширина экрана меньше `md`
- **THEN** `text-display-lg-mobile` даёт 32px, `text-headline-md` — 24px, `text-body-lg` — 16px

#### Scenario: Десктопные размеры текста

- **WHEN** ширина экрана не меньше `md`
- **THEN** `text-display-lg-mobile` даёт 40px, `text-headline-md` — 32px, `text-body-lg` — 18px

#### Scenario: Подпись-капслок

- **WHEN** элемент использует класс `text-label-caps`
- **THEN** применяется 12px, межстрочный интервал 1.0, трекинг 0.1em и насыщенность 600

### Requirement: CSS-слой эффектов стекла

`@repo/config-tailwind` SHALL предоставлять утилитарные классы стеклянных панелей: `.glass-panel` (фон `rgba(11,19,37,0.4)`, `backdrop-filter: blur(20px)`, рамка `1px solid rgba(255,255,255,0.05)`) и `.glow-border` (рамка `rgba(255,255,255,0.05)` с переходом цвета рамки к `rgba(142,213,255,0.3)` при наведении).

#### Scenario: Стеклянная панель

- **WHEN** элемент имеет класс `glass-panel`
- **THEN** он получает полупрозрачный фон, размытие 20px и рамку 1px

#### Scenario: Подсветка рамки при наведении

- **WHEN** курсор наведён на элемент с классом `glass-panel` или `glow-border`
- **THEN** цвет рамки меняется на `rgba(142,213,255,0.3)` за 0.3s

### Requirement: Эффект spotlight-карточки

`@repo/config-tailwind` SHALL предоставлять классы `.spotlight-card` и `.content-relative`: псевдоэлемент `::before` рисует радиальный градиент радиусом 800px в точке `--mouse-x`/`--mouse-y` с цветом `rgba(142,213,255,0.06)`, проявляется при наведении за 0.5s и не перехватывает события; `.content-relative` поднимает контент над слоем эффекта.

#### Scenario: Проявление подсветки

- **WHEN** курсор наведён на элемент с классом `spotlight-card`
- **THEN** псевдоэлемент `::before` становится видимым (opacity 1) за 0.5s

#### Scenario: Позиция подсветки следует за курсором

- **WHEN** пользователь перемещает курсор внутри `spotlight-card`
- **THEN** CSS-переменные `--mouse-x` и `--mouse-y` обновляются координатами курсора относительно карточки

#### Scenario: Контент над подсветкой

- **WHEN** внутри `spotlight-card` есть блок с классом `content-relative`
- **THEN** контент отображается поверх слоя подсветки

### Requirement: Фоновое свечение за курсором

`@repo/config-tailwind` SHALL предоставлять эффект `.bg-glow`: фиксированный слой на весь вьюпорт, не перехватывающий события, с радиальным градиентом `rgba(142,213,255,0.03)` в точке `--cursor-x`/`--cursor-y` и `z-index: -1`; на мобильных градиент статичен и центрирован.

#### Scenario: Свечение следует за курсором на десктопе

- **WHEN** пользователь перемещает курсор на десктопе
- **THEN** CSS-переменные `--cursor-x` и `--cursor-y` на корневом элементе обновляются координатами курсора

#### Scenario: Статичное свечение на мобильном

- **WHEN** страница открыта на мобильном устройстве
- **THEN** свечение отрисовано по центру вьюпорта без привязки к курсору

### Requirement: Эффект сворачивания карточки при скролле

`@repo/config-tailwind` SHALL предоставлять класс `.scroll-collapse-card` с анимацией `collapse-card` по `animation-timeline: view()` в диапазоне `exit-crossing 0% → 100%` (масштаб 0.9, сдвиг вверх на 50px, прозрачность 0) и `transform-origin: top center`, подключаемую только внутри `@supports (animation-timeline: view())`.

#### Scenario: Браузер поддерживает view-таймлайн

- **WHEN** браузер поддерживает `animation-timeline: view()` и карточка покидает вьюпорт
- **THEN** карточка сворачивается по ключевым кадрам `collapse-card`

#### Scenario: Браузер без поддержки

- **WHEN** браузер не поддерживает `animation-timeline: view()`
- **THEN** карточка остаётся в исходном состоянии без анимации

### Requirement: Индикатор точки таймлайна

`@repo/config-tailwind` SHALL предоставлять класс `.timeline-dot` (переход всех свойств 0.3s) и состояние `.timeline-dot.active` — фон `#8ed5ff`, тень свечения 15px, масштаб 1.5.

#### Scenario: Точка активна

- **WHEN** элемент с классом `timeline-dot` получает класс `active`
- **THEN** его фон становится `#8ed5ff`, добавляется свечение 15px и масштаб 1.5

#### Scenario: Точка неактивна

- **WHEN** класс `active` снят
- **THEN** точка возвращается к исходному виду за 0.3s

### Requirement: Слой шторки и подложки

`@repo/config-tailwind` SHALL предоставлять классы `.bottom-sheet` (сдвиг вниз на 100%, переход `transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)`) с состоянием `.open` (сдвиг 0) и `.backdrop` (прозрачность 0, события отключены) с состоянием `.open` (прозрачность 1, события включены).

#### Scenario: Открытие шторки

- **WHEN** к шторке и подложке добавлен класс `open`
- **THEN** шторка выезжает снизу за 0.3s, подложка проявляется до непрозрачности 1

#### Scenario: Закрытие шторки

- **WHEN** класс `open` снят
- **THEN** шторка уезжает вниз, подложка перестаёт перехватывать события

### Requirement: Определённые утилиты свечения и пульсации

Пакет SHALL определять утилиты, отсутствовавшие в макете: `shadow-glow-cyan` и `shadow-glow-spotlight` (цвет тени из токенов свечения) и `animate-pulse-subtle` (плавная пульсация активного пункта навигации), чтобы они давали реальный CSS.

#### Scenario: Тень свечения работает

- **WHEN** элемент использует класс `shadow-glow-cyan`
- **THEN** в вычисленных стилях присутствует ненулевая тень с цветом `rgba(142,213,255,0.15)`

#### Scenario: Пульсация активного пункта

- **WHEN** активный пункт навигации использует класс `animate-pulse-subtle`
- **THEN** применяется бесконечная анимация пульсации
