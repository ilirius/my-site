import { Icon, type IconName } from '../../atoms/icon';

/** Вариант размещения пункта навигации. */
export type NavItemVariant = 'dock' | 'bottom' | 'header';

interface VariantClasses {
  base: string;
  active: string;
  inactive: string;
}

/**
 * Таблица «вариант → классы» (design.md §7.3).
 * `dock` — вертикальный док на десктопе, `bottom` — мобильная капсула,
 * `header` — текстовый пункт меню шапки страницы проекта.
 */
const VARIANT_CLASSES: Record<NavItemVariant, VariantClasses> = {
  dock: {
    base: 'p-3 rounded-full border border-transparent',
    active: 'bg-primary/20 text-primary scale-110 animate-pulse-subtle',
    inactive:
      'text-on-surface-variant hover:border-primary/30 hover:scale-105 transition-transform',
  },
  bottom: {
    base: 'p-2 rounded-full',
    active: 'bg-primary/20 text-primary',
    inactive: 'text-on-surface-variant hover:bg-white/5',
  },
  header: {
    base: 'text-body-sm',
    active: 'text-primary font-bold',
    inactive: 'text-on-surface-variant hover:text-primary transition-colors',
  },
};

export interface NavItemProps {
  /** Имя иконки из реестра `Icon` (для `dock` и `bottom`). */
  icon: IconName;
  /** Подпись пункта — же и доступное имя (`aria-label`). */
  label: string;
  /** Активный пункт: `aria-current="page"` и залитая иконка. */
  active?: boolean;
  /** Вариант размещения: `dock`, `bottom` или `header`. */
  variant: NavItemVariant;
  /** Если задан — рендерится `<a href>`, иначе `<button type="button">`. */
  href?: string;
  /** Обработчик клика (используется, например, триггером настроек). */
  onClick?: () => void;
  /**
   * Показывать подпись-подсказку слева от иконки при наведении
   * (`group-hover`, `text-label-caps`). Доступно для `dock`.
   */
  tooltip?: boolean;
  /** Escape-hatch для внешних отступов/раскладки. */
  className?: string;
}

/**
 * Молекула `NavItem` — пункт навигации (док, нижняя капсула, меню шапки).
 *
 * Контракт:
 * - рендерится `<a>`, когда передан `href`, иначе `<button type="button">`;
 * - всегда `aria-label={label}` и `aria-current={active ? 'page' : undefined}`;
 * - активный пункт: `bg-primary/20 text-primary`, для `dock` дополнительно
 *   `scale-110 animate-pulse-subtle`; иконка активного пункта — `filled`;
 * - `tooltip` добавляет подпись слева через `group-hover` (`text-label-caps`);
 * - stateless: активность, ссылка и обработчик приходят пропсами
 *   (`'use client'` не нужен — компонент используется внутри клиентских
 *   виджетов навигации).
 */
export function NavItem({
  icon,
  label,
  active = false,
  variant,
  href,
  onClick,
  tooltip = false,
  className,
}: NavItemProps) {
  const variantClasses = VARIANT_CLASSES[variant];
  const isHeader = variant === 'header';

  const classes = [
    'inline-flex items-center justify-center',
    'focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:outline-none',
    tooltip ? 'group relative' : '',
    variantClasses.base,
    active ? variantClasses.active : variantClasses.inactive,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const content = (
    <>
      {isHeader ? (
        <span>{label}</span>
      ) : (
        <Icon name={icon} filled={active} />
      )}
      {tooltip ? (
        <span className="pointer-events-none absolute top-1/2 right-full mr-3 -translate-y-1/2 rounded bg-surface-container-high px-2 py-1 text-label-caps whitespace-nowrap text-on-surface opacity-0 transition-opacity group-hover:opacity-100">
          {label}
        </span>
      ) : null}
    </>
  );

  const handleClick = onClick ? () => onClick() : undefined;

  if (href) {
    return (
      <a
        href={href}
        aria-label={label}
        aria-current={active ? 'page' : undefined}
        onClick={handleClick}
        className={classes}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      type="button"
      aria-label={label}
      aria-current={active ? 'page' : undefined}
      onClick={handleClick}
      className={classes}
    >
      {content}
    </button>
  );
}
