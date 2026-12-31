import { GlassPanel } from '@repo/ui';
import type { GlassPanelPadding, GlassPanelTag } from '@repo/ui';
import type { Meta, StoryObj } from '@storybook/react';
import type { ReactNode } from 'react';

/**
 * Атом `GlassPanel` — стеклянная панель дизайн-системы «Kinetic Portfolio
 * System».
 *
 * Контракт из OpenSpec:
 * - корень собирается из классов слоя эффектов `@repo/config-tailwind`:
 *   `glass-panel rounded-xl` (фон `--glass-bg`, `backdrop-filter: blur(20px)`,
 *   рамка `--glass-border`);
 * - `padding="card"` (по умолчанию) добавляет адаптивный `p-card-padding`
 *   (24px, с `md` — 32px), `padding="none"` оставляет отступы контенту;
 * - `hoverGlow` добавляет `glow-border` — подсветку рамки при наведении
 *   (`--glass-border-hover`, переход `border-color` 0.3s ease), поэтому эффект
 *   виден только под курсором;
 * - `as` меняет семантический тег-обёртку: `div`, `section`, `article`,
 *   `header`, `footer`;
 * - stateless серверный компонент без `'use client'`, без сети и логики.
 *
 * `className` — escape-hatch для внешних отступов и сетки (в сторис — `max-w-*`,
 * чтобы витрина не давала горизонтальной прокрутки). Переключатель темы в
 * тулбаре Storybook меняет `--glass-bg` / `--glass-border`, поэтому панель
 * читается и в Dark, и в Light.
 */

const meta: Meta<typeof GlassPanel> = {
  title: 'Atoms/GlassPanel',
  component: GlassPanel,
  tags: ['autodocs'],
  argTypes: {
    as: {
      control: 'select',
      options: [
        'div',
        'section',
        'article',
        'header',
        'footer',
      ] satisfies GlassPanelTag[],
      description: 'Семантический тег-обёртка панели; по умолчанию `div`',
    },
    padding: {
      control: 'inline-radio',
      options: ['card', 'none'] satisfies GlassPanelPadding[],
      description:
        'Внутренние отступы: `card` — адаптивный `p-card-padding`, `none` — без отступов',
    },
    hoverGlow: {
      control: 'boolean',
      description:
        'Добавляет класс `glow-border`: рамка подсвечивается при наведении',
    },
    children: {
      control: 'text',
      description: 'Содержимое панели',
    },
  },
  args: {
    as: 'div',
    padding: 'card',
    hoverGlow: false,
    children:
      'Стеклянная панель: полупрозрачный фон, размытие 20px и тонкая рамка.',
  },
};

export default meta;
type Story = StoryObj<typeof GlassPanel>;

const Stage = ({ children }: { children: ReactNode }) => (
  <div className="flex min-h-screen flex-col gap-6 bg-background p-8 text-on-background">
    {children}
  </div>
);

/** Базовое состояние: `padding="card"`, тег-обёртка `div`. */
export const Default: Story = {
  render: (args) => (
    <Stage>
      <GlassPanel {...args} className="max-w-md" />
      <p className="max-w-md text-body-sm text-on-surface-variant">
        Отступы задаёт сам атом{' '}
        <code className="font-mono text-on-surface">p-card-padding</code>, а
        внешние ограничения ширины приходят через{' '}
        <code className="font-mono text-on-surface">className</code>.
      </p>
    </Stage>
  ),
};

/** `padding="none"`: внутренние отступы полностью на стороне контента. */
export const NoPadding: Story = {
  args: { padding: 'none' },
  render: (args) => (
    <Stage>
      <GlassPanel {...args} className="max-w-md">
        <div className="p-6 text-body-sm text-on-surface-variant">
          При{' '}
          <code className="font-mono text-on-surface">
            padding=&quot;none&quot;
          </code>{' '}
          отступы задаёт вложенный контейнер — здесь это p-6.
        </div>
      </GlassPanel>
    </Stage>
  ),
};

/**
 * `hoverGlow` включает класс `glow-border`: под курсором рамка меняет цвет на
 * `--glass-border-hover`. Без наведения состояние неотличимо от `Default` —
 * наведите курсор на панель, чтобы увидеть подсветку.
 */
export const HoverGlow: Story = {
  args: { hoverGlow: true, as: 'section' },
  render: (args) => (
    <Stage>
      <GlassPanel {...args} className="max-w-md">
        <h2 className="text-title-md text-on-surface">Подсветка рамки</h2>
        <p className="mt-2 text-body-sm text-on-surface-variant">
          Наведите курсор: переход{' '}
          <code className="font-mono text-on-surface">border-color</code> 0.3s
          ease подсветит рамку.
        </p>
      </GlassPanel>
    </Stage>
  ),
};

/**
 * Панель как контейнер секции: тег `article`, заголовок, абзац и список
 * метаданных — типовое содержимое блока «Краткое резюме».
 */
export const WithContent: Story = {
  args: { as: 'article' },
  render: (args) => (
    <Stage>
      <GlassPanel {...args} className="max-w-md">
        <h2 className="text-title-md text-on-surface">Краткое резюме</h2>
        <p className="mt-3 text-body-lg text-on-surface-variant">
          Панель — контейнер адаптивных секций и карточек: отступы уже заданы
          атомом, поэтому контенту остаётся только типографика.
        </p>
        <ul className="mt-4 flex flex-col gap-2 text-body-sm text-on-surface-variant">
          <li>Москва, Россия (Удаленно)</li>
          <li>Senior Backend Engineer @ TechCorp</li>
        </ul>
      </GlassPanel>
    </Stage>
  ),
};
