import { GlassPanel } from '../../atoms/glass-panel';

export interface MetricCardProps {
  /** Значение метрики, например «400%» или «12ms». */
  value: string;
  /** Подпись метрики в стиле `label-caps`, например «Прирост пропускной способности». */
  label: string;
  /** Escape-hatch для внешних отступов/сетки. */
  className?: string;
}

/**
 * Молекула `MetricCard` — карточка метрики на странице проекта.
 *
 * Контракт:
 * - панель `glass-panel p-6 rounded-xl border-l-2 border-l-primary
 *   flex flex-col gap-2` (левая акцентная рамка — `border-l-2 border-l-primary`);
 * - значение: `text-display-lg-mobile md:text-display-lg text-on-surface`
 *   (мобильный размер шрифта переключается на десктопный классом `md:`);
 * - подпись: `text-label-caps text-on-surface-variant`;
 * - stateless серверный компонент без `'use client'`.
 */
export function MetricCard({ value, label, className }: MetricCardProps) {
  const classes = [
    'p-6 rounded-xl border-l-2 border-l-primary flex flex-col gap-2',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <GlassPanel padding="none" className={classes}>
      <span className="text-display-lg-mobile md:text-display-lg text-on-surface">
        {value}
      </span>
      <span className="text-label-caps text-on-surface-variant">{label}</span>
    </GlassPanel>
  );
}
