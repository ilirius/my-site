import { MetricCard } from '@repo/ui';
import type { Meta, StoryObj } from '@storybook/react';
import type { ReactNode } from 'react';
import { expect, within } from 'storybook/test';

/**
 * Молекула `MetricCard` — карточка метрики на странице проекта дизайн-системы
 * «Kinetic Portfolio System».
 *
 * Контракт из OpenSpec `metric-card`:
 * - панель `glass-panel p-6 rounded-xl border-l-2 border-l-primary flex
 *   flex-col gap-2`: левая акцентная рамка `border-l-2 border-l-primary` и
 *   стеклянный фон `glass-panel` (blur 20px);
 * - значение: `text-display-lg-mobile md:text-display-lg text-on-surface`;
 * - подпись: `text-label-caps text-on-surface-variant`;
 * - stateless серверный компонент без `'use client'`.
 *
 * Данные сторис дословно повторяют мок-данные проекта `data-architecture`
 * (`400%` / «Прирост пропускной способности», `12ms` / «Среднее время отклика
 * (P99)»), поэтому карточки читаются в Dark и Light (переключатель темы — в
 * тулбаре Storybook).
 */

const meta: Meta<typeof MetricCard> = {
  title: 'Molecules/MetricCard',
  component: MetricCard,
  tags: ['autodocs'],
  argTypes: {
    value: {
      control: 'text',
      description: 'Значение метрики, например «400%» или «12ms»',
    },
    label: {
      control: 'text',
      description: 'Подпись метрики в стиле `label-caps`',
    },
    className: {
      control: 'text',
      description: 'Escape-hatch для внешних отступов/сетки',
    },
  },
  args: {
    value: '400%',
    label: 'Прирост пропускной способности',
  },
};

export default meta;
type Story = StoryObj<typeof MetricCard>;

const Stage = ({ children }: { children: ReactNode }) => (
  <div className="flex min-h-screen flex-col gap-6 bg-background p-8 text-on-background">
    {children}
  </div>
);

/**
 * Метрика пропускной способности: `400%` / «Прирост пропускной способности» —
 * первая карточка блока метрик проекта `data-architecture`.
 *
 * Play-тест: значение и подпись отрендерены, а корневая панель несёт классы
 * `glass-panel` и `border-l-primary` (левая акцентная рамка).
 */
export const Throughput: Story = {
  render: (args) => (
    <Stage>
      <MetricCard {...args} className="max-w-xs" />
      <p className="max-w-md text-body-sm text-on-surface-variant">
        Левая рамка `border-l-2 border-l-primary` отделяет метрику от
        остального контента секции.
      </p>
    </Stage>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const value = canvas.getByText('400%');
    const label = canvas.getByText('Прирост пропускной способности');

    await expect(value).toBeTruthy();
    await expect(label).toBeTruthy();

    const panel = canvasElement.querySelector<HTMLElement>('.glass-panel');
    await expect(panel).not.toBeNull();
    if (!panel) return;

    await expect(panel.className).toContain('glass-panel');
    await expect(panel.className).toContain('border-l-primary');
    await expect(panel.className).toContain('border-l-2');
    await expect(value.className).toContain('text-display-lg-mobile');
    await expect(label.className).toContain('text-label-caps');
  },
};

/**
 * Метрика задержки: `12ms` / «Среднее время отклика (P99)» — вторая карточка
 * блока метрик; в продакшене обе карточки стоят в сетке `grid gap-4
 * md:grid-cols-2`.
 *
 * Play-тест: значение `12ms` и подпись отрендерены, корень — `glass-panel` с
 * `border-l-primary`.
 */
export const Latency: Story = {
  args: { value: '12ms', label: 'Среднее время отклика (P99)' },
  render: (args) => (
    <Stage>
      <div className="grid max-w-2xl gap-4 md:grid-cols-2">
        <MetricCard value="400%" label="Прирост пропускной способности" />
        <MetricCard {...args} />
      </div>
      <p className="max-w-md text-body-sm text-on-surface-variant">
        Пара метрик в сетке `md:grid-cols-2`: значение читается как
        `display-lg`, подпись — `label-caps`.
      </p>
    </Stage>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const value = canvas.getByText('12ms');
    const label = canvas.getByText('Среднее время отклика (P99)');

    await expect(value).toBeTruthy();
    await expect(label).toBeTruthy();

    const panels = canvasElement.querySelectorAll<HTMLElement>('.glass-panel');
    await expect(panels.length).toBe(2);

    const panel = value.closest<HTMLElement>('.glass-panel');
    await expect(panel).not.toBeNull();
    if (!panel) return;

    await expect(panel.className).toContain('border-l-primary');
  },
};
