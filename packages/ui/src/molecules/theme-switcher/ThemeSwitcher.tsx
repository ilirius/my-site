import { Icon, type IconName } from '../../atoms/icon';

/**
 * Режим темы. Объявлен локально: `packages/ui` не импортирует `apps/*`
 * (единственный источник истины — `ThemeModeSchema` в `apps/web`, значение
 * совпадает по контракту).
 */
export type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeOption {
  value: ThemeMode;
  label: string;
  icon: IconName;
}

/** Строки переключателя в порядке отображения (design.md §7.3). */
const THEME_OPTIONS: readonly ThemeOption[] = [
  { value: 'dark', label: 'Темная', icon: 'dark-mode' },
  { value: 'light', label: 'Светлая', icon: 'light-mode' },
  { value: 'system', label: 'Системная', icon: 'brightness-auto' },
];

export interface ThemeSwitcherProps {
  /** Текущий режим темы. */
  value: ThemeMode;
  /** Обработчик выбора режима; вызывается при клике по строке. */
  onChange: (next: ThemeMode) => void;
  /** Escape-hatch для внешних отступов/ширины списка. */
  className?: string;
}

/**
 * Молекула `ThemeSwitcher` — вертикальный список из трёх строк выбора темы.
 *
 * Контракт:
 * - три `<button type="button">` с `aria-pressed` («Темная», «Светлая»,
 *   «Системная») и иконками `dark-mode` / `light-mode` / `brightness-auto`;
 * - геометрия строки: `w-full p-4 rounded-xl flex items-center justify-between`,
 *   подпись `text-body-lg`;
 * - активная строка: `bg-primary/10 border border-primary/20 text-on-surface`
 *   и завершающая иконка `check`; неактивная — `text-on-surface-variant
 *   hover:bg-white/5`;
 * - stateless: значение и обработчик приходят пропсами, состояния внутри нет.
 */
export function ThemeSwitcher({
  value,
  onChange,
  className,
}: ThemeSwitcherProps) {
  const listClasses = ['flex flex-col gap-2', className]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={listClasses}>
      {THEME_OPTIONS.map((option) => {
        const isActive = option.value === value;

        const rowClasses = [
          'flex w-full items-center justify-between gap-3 rounded-xl border p-4 text-left',
          'focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:outline-none',
          isActive
            ? 'bg-primary/10 border-primary/20 text-on-surface'
            : 'border-transparent text-on-surface-variant hover:bg-white/5',
        ].join(' ');

        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(option.value)}
            className={rowClasses}
          >
            <span className="flex items-center gap-3">
              <Icon name={option.icon} />
              <span className="text-body-lg">{option.label}</span>
            </span>
            {isActive ? (
              <Icon name="check" size="sm" className="text-primary" />
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
