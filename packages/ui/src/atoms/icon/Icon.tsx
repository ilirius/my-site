import type { ComponentPropsWithoutRef } from 'react';

import { ICONS, type IconName } from './icons.registry';

/**
 * Размеры иконок в шаге сетки Tailwind (1 шаг = 4px).
 * `md` (24px) совпадает с номинальным размером глифов Material Symbols.
 */
const SIZE_CLASSES = {
  xs: 'size-4',
  sm: 'size-5',
  md: 'size-6',
  lg: 'size-8',
  xl: 'size-12',
} as const;

export type IconSize = keyof typeof SIZE_CLASSES;

export interface IconProps
  extends Omit<ComponentPropsWithoutRef<'svg'>, 'name' | 'children'> {
  /** Имя иконки из реестра `ICONS`. */
  name: IconName;
  /** Размер: `xs` 16px, `sm` 20px, `md` 24px, `lg` 32px, `xl` 48px. */
  size?: IconSize;
  /**
   * Залитая форма глифа (FILL 1) — для активного состояния пунктов навигации.
   * Доступна только у иконок Material Symbols; у контурных брендовых иконок
   * (`github`, `telegram`) флаг игнорируется.
   */
  filled?: boolean;
  /**
   * Доступное имя иконки. Если задано, иконка объявляется как `role="img"`;
   * если нет — считается декоративной и скрывается от скринридеров.
   */
  label?: string;
}

/**
 * Атом `Icon` — единственный способ отрисовать иконку из макета.
 *
 * Иконка наследует цвет текста через `currentColor`, поэтому окрашивается
 * классами вроде `text-[var(--color-primary)]`.
 */
export function Icon({
  name,
  size = 'md',
  filled = false,
  label,
  className,
  ...rest
}: IconProps) {
  const definition = ICONS[name];
  const isStroke = definition.rendering === 'stroke';
  const path =
    filled && 'filled' in definition ? definition.filled : definition.outlined;
  const classes = ['shrink-0', SIZE_CLASSES[size], className]
    .filter(Boolean)
    .join(' ');

  return (
    <svg
      viewBox={definition.viewBox}
      className={classes}
      fill={isStroke ? 'none' : 'currentColor'}
      stroke={isStroke ? 'currentColor' : undefined}
      strokeWidth={isStroke ? 2 : undefined}
      strokeLinecap={isStroke ? 'round' : undefined}
      strokeLinejoin={isStroke ? 'round' : undefined}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
      {...rest}
    >
      <path d={path} />
    </svg>
  );
}
