import type { ComponentPropsWithoutRef, ElementType, ReactNode } from 'react';

/**
 * Внутренние отступы панели: `none` — без отступов (контент управляет ими
 * сам), `card` — адаптивный `p-card-padding` (24px в мобильной раскладке и
 * 32px с `md`).
 */
const PADDING_CLASSES = {
  none: '',
  card: 'p-card-padding',
} as const;

export type GlassPanelPadding = keyof typeof PADDING_CLASSES;

/** Семантические теги, которыми может быть отрендерена панель. */
export type GlassPanelTag =
  | 'div'
  | 'section'
  | 'article'
  | 'header'
  | 'footer';

export interface GlassPanelProps
  extends Omit<ComponentPropsWithoutRef<'div'>, 'className' | 'children'> {
  /** Тег-обёртка панели. По умолчанию `div`. */
  as?: GlassPanelTag;
  /** Отступы: `card` (по умолчанию) или `none`. */
  padding?: GlassPanelPadding;
  /**
   * Добавляет эффект `glow-border` — подсветку рамки при наведении
   * (переход `border-color` 0.3s ease из слоя эффектов).
   */
  hoverGlow?: boolean;
  /** Escape-hatch для внешних отступов/сетки. */
  className?: string;
  children?: ReactNode;
}

/**
 * Атом `GlassPanel` — стеклянная панель Kinetic Portfolio System.
 *
 * Контракт:
 * - классы `glass-panel rounded-xl` из слоя эффектов `@repo/config-tailwind`
 *   плюс адаптивный `p-card-padding` (если `padding="card"`);
 * - `hoverGlow` добавляет `glow-border` (подсветка рамки при hover);
 * - stateless серверный компонент без `'use client'`, без сети и логики.
 */
export function GlassPanel({
  as = 'div',
  padding = 'card',
  hoverGlow = false,
  className,
  children,
  ...rest
}: GlassPanelProps) {
  const Component = as as ElementType;
  const classes = [
    'glass-panel rounded-xl',
    PADDING_CLASSES[padding],
    hoverGlow ? 'glow-border' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Component className={classes} {...rest}>
      {children}
    </Component>
  );
}
