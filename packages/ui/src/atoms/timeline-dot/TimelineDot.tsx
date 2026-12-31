import type { ComponentPropsWithoutRef } from 'react';

export interface TimelineDotProps
  extends Omit<ComponentPropsWithoutRef<'span'>, 'children'> {
  /**
   * Активное состояние: добавляет класс `active`, который в слое эффектов
   * `@repo/config-tailwind` перекрашивает точку в `primary`, включает свечение
   * и масштабирует её (`transform: scale(1.5)`).
   */
  active?: boolean;
  /** Escape-hatch для позиционирования на линии ленты опыта. */
  className?: string;
}

/**
 * Атом `TimelineDot` — маркер на вертикальной линии ленты опыта.
 *
 * Контракт:
 * - база `timeline-dot size-2 rounded-full bg-white/20 border border-white/40`;
 * - `active` переключает класс `active` (переход `all 0.3s ease` из слоя
 *   эффектов);
 * - декоративен: скрыт от скринридеров (`aria-hidden`), не элемент
 *   управления;
 * - stateless серверный компонент без `'use client'`.
 */
export function TimelineDot({
  active = false,
  className,
  ...rest
}: TimelineDotProps) {
  const classes = [
    'timeline-dot size-2 rounded-full bg-white/20 border border-white/40',
    active ? 'active' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return <span aria-hidden="true" className={classes} {...rest} />;
}
