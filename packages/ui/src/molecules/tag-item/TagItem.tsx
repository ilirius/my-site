/**
 * Таблица «тон → классы» акцентного варианта на семантических токенах
 * Kinetic Portfolio System. Прозрачность достигается утилитами Tailwind v4
 * (`bg-primary/10`, `border-primary/20`) — без ручных rgb-значений.
 */
const TONE_CLASSES = {
  primary: 'border-primary/20 bg-primary/10 text-primary',
  secondary: 'border-secondary/20 bg-secondary/10 text-secondary',
  tertiary: 'border-tertiary/20 bg-tertiary/10 text-tertiary',
} as const;

/** Акцентный тон тега: семантическая пара `--color-<tone>` / `--color-on-<tone>`. */
export type TagItemTone = keyof typeof TONE_CLASSES;

/** Семейство поверхности тега. */
export type TagItemVariant = 'accent' | 'neutral';

/** Нейтральный вариант — теги технологий на странице проекта. */
const NEUTRAL_CLASSES =
  'bg-surface-container-lowest border border-white/10 text-on-surface hover:border-primary/50 transition-colors';

export interface TagItemProps {
  /**
   * Текст тега. Пустая строка или только пробелы допустимы — пилюля
   * рендерится без видимого текста и без исключения.
   */
  text: string;
  /**
   * Вариант оформления: `accent` (по умолчанию) — цветной тег с тоном,
   * `neutral` — нейтральный тег на поверхности карточки.
   */
  variant?: TagItemVariant;
  /**
   * Акцентный тон: `primary` (по умолчанию), `secondary`, `tertiary`.
   * Учитывается только при `variant="accent"`.
   */
  tone?: TagItemTone;
  /**
   * Escape-hatch для внешних отступов/анимаций контейнера тега.
   * Не предназначен для переопределения цвета и формы.
   */
  className?: string;
}

/**
 * Молекула `TagItem` — неинтерактивный тег-«пилюля» (Pill Tags) из
 * дизайн-системы «Kinetic Portfolio System».
 *
 * Контракт:
 * - геометрия `rounded px-3 py-1 text-label-caps` (скругление 0.25rem);
 * - `variant="accent"` (по умолчанию): `bg-{tone}/10 border border-{tone}/20
 *   text-{tone}` плюс отклик на hover родительской карточки
 *   (`group-hover:-translate-y-px group-hover:brightness-110`);
 * - `variant="neutral"`: `bg-surface-container-lowest border border-white/10
 *   text-on-surface hover:border-primary/50 transition-colors`;
 * - не элемент управления: нет `tabIndex`, нет интерактивных `role`,
 *   нет обработчиков событий — фокус с клавиатуры не получает;
 * - серверный компонент без `'use client'` — пригоден для статического
 *   экспорта и серверных секций;
 * - реакция на hover родительской карточки работает через `group-hover:*`,
 *   **поэтому контейнер-родитель обязан иметь класс `group`**
 *   (например, `ProjectCard`).
 */
export function TagItem({
  text,
  variant = 'accent',
  tone = 'primary',
  className,
}: TagItemProps) {
  const variantClasses =
    variant === 'neutral'
      ? NEUTRAL_CLASSES
      : [
          'border',
          TONE_CLASSES[tone],
          'transition-transform duration-200 ease-out',
          'group-hover:-translate-y-px group-hover:brightness-110',
        ].join(' ');

  const classes = [
    'inline-flex items-center rounded px-3 py-1 text-label-caps',
    variantClasses,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return <span className={classes}>{text}</span>;
}
