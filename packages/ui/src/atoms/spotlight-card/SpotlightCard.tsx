import type { ComponentPropsWithoutRef, ElementType, ReactNode } from 'react';

/**
 * Внутренние отступы карточки: `none` — без отступов, `card` — адаптивный
 * `p-card-padding` (24px в мобильной раскладке и 32px с `md`).
 */
const PADDING_CLASSES = {
  none: '',
  card: 'p-card-padding',
} as const;

export type SpotlightCardPadding = keyof typeof PADDING_CLASSES;

/** Семантические теги, которыми может быть отрендерена карточка. */
export type SpotlightCardTag = 'div' | 'article';

export interface SpotlightCardProps
  extends Omit<ComponentPropsWithoutRef<'div'>, 'className' | 'children'> {
  /** Тег-обёртка карточки. По умолчанию `div`. */
  as?: SpotlightCardTag;
  /** Отступы: `card` (по умолчанию) или `none`. */
  padding?: SpotlightCardPadding;
  /** Escape-hatch для внешних отступов/сетки. */
  className?: string;
  children?: ReactNode;
}

/**
 * Атом `SpotlightCard` — карточка с радиальным spotlight-эффектом.
 *
 * Контракт:
 * - корень `glass-panel spotlight-card rounded-xl` (+ `p-card-padding`);
 * - внутренняя обёртка `content-relative` поднимает контент над слоем
 *   `::before` (z-index 1);
 * - переменные `--mouse-x` / `--mouse-y` пишет клиентский слой `apps/web`
 *   (делегирование `pointermove` по `.spotlight-card`), сам атом остаётся
 *   stateless серверным компонентом без `'use client'`.
 */
export function SpotlightCard({
  as = 'div',
  padding = 'card',
  className,
  children,
  ...rest
}: SpotlightCardProps) {
  const Component = as as ElementType;
  const classes = [
    'glass-panel spotlight-card rounded-xl',
    PADDING_CLASSES[padding],
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Component className={classes} {...rest}>
      <div className="content-relative">{children}</div>
    </Component>
  );
}
