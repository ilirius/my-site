import { TagItem } from '@repo/ui';
import type { Meta, StoryObj } from '@storybook/react';
import type { ReactNode } from 'react';

/**
 * Молекула `TagItem` — «Chips (Tags) / Pill Tags» дизайн-системы
 * «Lumina Static» (Stitch-проект 8294668701324244131, «Kinetic Portfolio
 * System»).
 *
 * Контракт из OpenSpec `tag-item`:
 * - форма full-pill (`rounded-full`), фон — акцентный цвет с прозрачностью
 *   ~10%, высококонтрастный текст, **без рамки**;
 * - не является интерактивным: нет `tabIndex`, нет интерактивных `role`, фокус с
 *   клавиатуры не получает;
 * - реакция на hover родительской карточки — `group-hover:*`, поэтому
 *   контейнер обязан иметь класс `group` (см. сторис `InCard`);
 * - окраска на семантических токенах, поэтому читается в Dark и Light
 *   (переключатель темы — в тулбаре Storybook).
 */

const meta: Meta<typeof TagItem> = {
  title: 'Molecules/TagItem',
  component: TagItem,
  tags: ['autodocs'],
  argTypes: {
    tone: {
      control: 'select',
      options: ['primary', 'secondary', 'tertiary'],
      description: 'Акцентный тон из семантической палитры Lumina Static',
    },
    text: { control: 'text', description: 'Текст тега' },
  },
  args: {
    text: 'TypeScript',
    tone: 'primary',
  },
};

export default meta;
type Story = StoryObj<typeof TagItem>;

const Stage = ({ children }: { children: ReactNode }) => (
  <div className="flex min-h-screen flex-col gap-6 bg-background p-8 text-on-background">
    {children}
  </div>
);

/** Базовое состояние: пилюля с primary-акцентом. */
export const Default: Story = {
  render: (args) => (
    <Stage>
      <TagItem {...args} />
    </Stage>
  ),
};

/** Длинные названия технологий: пилюля не ломает сетку и переносится по словам. */
export const LongText: Story = {
  render: () => (
    <Stage>
      <div className="flex max-w-md flex-wrap gap-2">
        <TagItem text="TypeScript" />
        <TagItem text="Feature-Sliced Design" tone="secondary" />
        <TagItem
          text="Turborepo + pnpm workspaces + Vitest + Storybook"
          tone="tertiary"
        />
      </div>
    </Stage>
  ),
};

/** Все три акцентных тона палитры. */
export const Tones: Story = {
  render: () => (
    <Stage>
      <div className="flex flex-wrap gap-3">
        <TagItem text="primary" tone="primary" />
        <TagItem text="secondary" tone="secondary" />
        <TagItem text="tertiary" tone="tertiary" />
      </div>
    </Stage>
  ),
};

/**
 * Группа тегов внутри Bento Card: карточка помечена `group`, поэтому при
 * наведении на неё теги слегка смещаются вверх и светлеют (`group-hover:*`).
 */
export const InCard: Story = {
  render: () => (
    <Stage>
      <article className="group max-w-md rounded-lg border border-outline-variant bg-surface-container p-6 transition-colors hover:border-primary">
        <h2 className="text-title-md text-on-surface">Portfolio Starter</h2>
        <p className="mt-2 text-body-md text-on-surface-variant">
          Наведите курсор на карточку — теги отреагируют, хотя сами остаются
          неинтерактивными.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <TagItem text="Next.js" />
          <TagItem text="TypeScript" />
          <TagItem text="Tailwind CSS" tone="secondary" />
          <TagItem text="Storybook" tone="tertiary" />
        </div>
      </article>
    </Stage>
  ),
};
