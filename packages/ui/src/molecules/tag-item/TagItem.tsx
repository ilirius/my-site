/**
 * Таблица «тон → классы» на семантических токенах Lumina Static.
 * Прозрачность 10% достигается утилитой Tailwind v4 (`bg-primary/10` и т.п.) —
 * без ручных rgb-значений и без новых токенов палитры.
 */
const TONE_CLASSES = {
  primary: 'bg-primary/10 text-primary',
  secondary: 'bg-secondary/10 text-secondary',
  tertiary: 'bg-tertiary/10 text-tertiary',
} as const;

/** Акцентный тон тега: семантическая пара `--color-<tone>` / `--color-on-<tone>`. */
export type TagItemTone = keyof typeof TONE_CLASSES;

export interface TagItemProps {
  /**
   * Текст тега. Пустая строка или только пробелы допустимы — пилюля
   * рендерится без видимого текста и без исключения.
   */
  text: string;
  /** Акцентный тон: `primary` (по умолчанию), `secondary`, `tertiary`. */
  tone?: TagItemTone;
  /**
   * Escape-hatch для внешних отступов/анимаций контейнера тега.
   * Не предназначен для переопределения цвета и формы.
   */
  className?: string;
}

/**
 * Молекула `TagItem` — неинтерактивный тег-«пилюля» (Pill Tags) из
 * дизайн-системы «Lumina Static» (Stitch-проект 8294668701324244131,
 * «Kinetic Portfolio System»).
 *
 * Контракт:
 * - форма full-pill (`rounded-full`), фон — акцентный цвет с прозрачностью
 *   ~10%, высококонтрастный текст, **без рамки**;
 * - не элемент управления: нет `tabIndex`, нет интерактивных `role`,
 *   нет обработчиков событий — фокус с клавиатуры не получает;
 * - серверный компонент без `'use client'` — пригоден для статического
 *   экспорта и серверных секций;
 * - реакция на hover родительской карточки: `group-hover:*` смещает и
 *   подсвечивает тег, **поэтому контейнер-родитель обязан иметь класс
 *   `group`** (например, Bento Card: `rounded-lg border group`).
 */
export function TagItem({ text, tone = 'primary', className }: TagItemProps) {
  const classes = [
    'inline-flex items-center rounded-full px-2.5 py-1',
    'font-mono text-label-caps',
    'transition-transform duration-200 ease-out',
    'group-hover:-translate-y-px group-hover:brightness-110',
    TONE_CLASSES[tone],
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return <span className={classes}>{text}</span>;
}
