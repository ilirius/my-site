import { TimelineDot } from '@repo/ui';
import type { Meta, StoryObj } from '@storybook/react';
import type { ReactNode } from 'react';

/**
 * Атом `TimelineDot` — маркер на вертикальной линии ленты опыта дизайн-системы
 * «Kinetic Portfolio System».
 *
 * Контракт из OpenSpec:
 * - база: `timeline-dot size-2 rounded-full bg-white/20 border border-white/40`
 *   плюс переход `all 0.3s ease` из слоя эффектов `@repo/config-tailwind`;
 * - `active` добавляет класс `active`: заливка `--color-primary`, свечение
 *   `box-shadow: 0 0 15px var(--color-primary)` и `transform: scale(1.5)`;
 * - декоративен: `aria-hidden="true"`, не элемент управления — фокуса с
 *   клавиатуры не получает и событий не порождает;
 * - stateless серверный компонент без `'use client'`.
 *
 * `className` — escape-hatch для позиционирования на линии: в продакшене точку
 * ставит виджет ленты опыта, в сторис — мок вертикальной линии.
 */

const meta: Meta<typeof TimelineDot> = {
  title: 'Atoms/TimelineDot',
  component: TimelineDot,
  tags: ['autodocs'],
  argTypes: {
    active: {
      control: 'boolean',
      description:
        'Активное состояние: класс `active` — primary-заливка, свечение и `scale(1.5)`',
    },
    className: {
      control: 'text',
      description: 'Escape-hatch для позиционирования на линии ленты опыта',
    },
  },
  args: {
    active: false,
  },
};

export default meta;
type Story = StoryObj<typeof TimelineDot>;

const Stage = ({ children }: { children: ReactNode }) => (
  <div className="flex min-h-screen flex-col gap-6 bg-background p-8 text-on-background">
    {children}
  </div>
);

interface MockEntry {
  /** Стабильный идентификатор записи ленты. */
  id: string;
  /** Период работы, например «2023 — НАСТ. ВРЕМЯ». */
  period: string;
  /** Компания или проект. */
  title: string;
  /** Подпись под заголовком. */
  caption: string;
  /** Активна ли точка (позиция в зоне видимости). */
  active: boolean;
}

const MOCK_ENTRIES: readonly MockEntry[] = [
  {
    id: 'current',
    period: '2023 — НАСТ. ВРЕМЯ',
    title: 'TechCorp',
    caption: 'Senior Backend Engineer',
    active: true,
  },
  {
    id: 'previous',
    period: '2021 — 2023',
    title: 'DataGen',
    caption: 'Backend Engineer',
    active: false,
  },
  {
    id: 'early',
    period: '2019 — 2021',
    title: 'StartupX',
    caption: 'Разработчик',
    active: false,
  },
];

/**
 * Мок вертикальной линии опыта: линия `w-px` на `left-[7px]`, точка `size-2`
 * центрируется на ней (`left-[3px]`), поэтому свечение и масштаб активной точки
 * не сдвигают раскладку.
 */
const TimelineLine = ({ entries }: { entries: readonly MockEntry[] }) => (
  <div className="relative max-w-md">
    <span
      aria-hidden="true"
      className="absolute top-2 bottom-2 left-[7px] w-px bg-outline-variant"
    />
    <ul className="flex flex-col gap-10">
      {entries.map((entry) => (
        <li key={entry.id} className="relative pl-10">
          <TimelineDot
            active={entry.active}
            className="absolute top-1 left-[3px]"
          />
          <p className="text-label-caps text-on-surface-variant">
            {entry.period}
          </p>
          <h3 className="mt-1 text-title-md text-on-surface">{entry.title}</h3>
          <p className="mt-1 text-body-sm text-on-surface-variant">
            {entry.caption}
          </p>
        </li>
      ))}
    </ul>
  </div>
);

/**
 * Пассивное состояние: точка — полупрозрачный маркер `bg-white/20` с рамкой
 * `border-white/40`. Все точки ленты неактивны.
 */
export const Idle: Story = {
  render: (args) => (
    <Stage>
      <TimelineDot {...args} />
      <TimelineLine
        entries={MOCK_ENTRIES.map((entry) => ({ ...entry, active: false }))}
      />
      <p className="max-w-md text-body-sm text-on-surface-variant">
        Точка декоративна:{' '}
        <code className="font-mono text-on-surface">aria-hidden</code> скрывает
        её от скринридеров, а фокус с клавиатуры она не получает.
      </p>
    </Stage>
  ),
};

/**
 * Активное состояние: класс `active` перекрашивает точку в `--color-primary`,
 * включает свечение `0 0 15px` и увеличивает её до `scale(1.5)`. Первая запись
 * ленты активна — так лента помечает секцию в зоне видимости.
 */
export const Active: Story = {
  args: { active: true },
  render: (args) => (
    <Stage>
      <TimelineDot {...args} />
      <TimelineLine entries={MOCK_ENTRIES} />
      <p className="max-w-md text-body-sm text-on-surface-variant">
        Активную точку выбирает обзервер ленты в `apps/web`: атом только
        переключает класс и остаётся неинтерактивным.
      </p>
    </Stage>
  ),
};
