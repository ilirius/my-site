import { TagItem } from '@repo/ui';
import type { TagItemTone, TagItemVariant } from '@repo/ui';
import type { Meta, StoryObj } from '@storybook/react';
import type { ReactNode } from 'react';
import { expect, within } from 'storybook/test';

/**
 * Молекула `TagItem` — неинтерактивный тег-«пилюля» дизайн-системы
 * «Kinetic Portfolio System».
 *
 * Контракт из OpenSpec `tag-item`:
 * - геометрия `rounded px-3 py-1 text-label-caps` (скругление 0.25rem);
 * - `variant="accent"` (по умолчанию): `bg-{tone}/10` + `border
 *   border-{tone}/20` + `text-{tone}` и отклик на hover родительской карточки
 *   (`group-hover:-translate-y-px group-hover:brightness-110`);
 * - `variant="neutral"`: `bg-surface-container-lowest border border-white/10
 *   text-on-surface hover:border-primary/50 transition-colors`;
 * - не является интерактивным: нет `tabIndex`, нет интерактивных `role`,
 *   фокус с клавиатуры не получает;
 * - реакция на hover родительской карточки работает через `group-hover:*`,
 *   поэтому контейнер обязан иметь класс `group` (см. сторис `InCard`);
 * - окраска на семантических токенах, поэтому читается в Dark и Light
 *   (переключатель темы — в тулбаре Storybook).
 */

const meta: Meta<typeof TagItem> = {
  title: 'Molecules/TagItem',
  component: TagItem,
  tags: ['autodocs'],
  argTypes: {
    text: { control: 'text', description: 'Текст тега' },
    variant: {
      control: 'inline-radio',
      options: ['accent', 'neutral'] satisfies TagItemVariant[],
      description:
        'Семейство поверхности: `accent` — цветной тег с тоном, `neutral` — нейтральный тег на поверхности карточки',
    },
    tone: {
      control: 'select',
      options: ['primary', 'secondary', 'tertiary'] satisfies TagItemTone[],
      description:
        'Акцентный тон из семантической палитры; учитывается только при `variant="accent"`',
    },
    className: {
      control: 'text',
      description: 'Escape-hatch для внешних отступов/анимаций контейнера тега',
    },
  },
  args: {
    text: 'TypeScript',
    variant: 'accent',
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

/**
 * Базовое состояние: `variant="accent"` с primary-тоном —
 * `bg-primary/10 border border-primary/20 text-primary`.
 *
 * Play-тест: тег не элемент управления — у отрендеренного `span` нет атрибута
 * `tabindex`, нет интерактивной `role`, поэтому фокус с клавиатуры он не
 * получает (`tabIndex` элемента отрицателен, `focus()` не меняет
 * `document.activeElement`).
 */
export const Accent: Story = {
  render: (args) => (
    <Stage>
      <TagItem {...args} />
      <p className="max-w-md text-body-sm text-on-surface-variant">
        Акцентный вариант: фон с прозрачностью 10%, рамка 20% и текст на
        семантическом токене тона.
      </p>
    </Stage>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const tag = canvas.getByText('TypeScript');

    await expect(tag).toBeTruthy();
    await expect(tag.tagName).toBe('SPAN');

    await expect(tag.getAttribute('tabindex')).toBeNull();
    await expect(tag.getAttribute('role')).toBeNull();
    await expect(tag.tabIndex < 0).toBe(true);

    await expect(canvas.queryByRole('button')).toBeNull();
    await expect(canvas.queryByRole('link')).toBeNull();

    tag.focus();
    await expect(document.activeElement).not.toBe(tag);
  },
};

/**
 * Нейтральный вариант: `bg-surface-container-lowest border border-white/10
 * text-on-surface hover:border-primary/50` — теги технологий на странице
 * проекта, где цвет уже занят акцентами метрик.
 */
export const Neutral: Story = {
  args: { variant: 'neutral', text: 'POSTGRESQL' },
  render: (args) => (
    <Stage>
      <div className="flex flex-wrap gap-2">
        <TagItem {...args} />
        <TagItem variant="neutral" text="KUBERNETES" />
        <TagItem variant="neutral" text="GO" />
        <TagItem variant="neutral" text="KAFKA" />
      </div>
      <p className="max-w-md text-body-sm text-on-surface-variant">
        Нейтральная поверхность `surface-container-lowest` с рамкой `white/10`;
        под курсором рамка подсвечивается `primary/50`.
      </p>
    </Stage>
  ),
};

/** Все три акцентных тона палитры: `primary`, `secondary`, `tertiary`. */
export const Tones: Story = {
  render: () => (
    <Stage>
      <div className="flex flex-wrap gap-3">
        <TagItem text="primary" tone="primary" />
        <TagItem text="secondary" tone="secondary" />
        <TagItem text="tertiary" tone="tertiary" />
      </div>
      <p className="max-w-md text-body-sm text-on-surface-variant">
        Тон выбирает пару токенов `bg-{'{tone}'}/10`, `border-{'{tone}'}/20` и
        `text-{'{tone}'}`.
      </p>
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
        <TagItem
          variant="neutral"
          text="Событийно-ориентированная архитектура"
        />
      </div>
      <p className="max-w-md text-body-sm text-on-surface-variant">
        Текст переносится внутри пилюли: `inline-flex` и `rounded` держат
        геометрию на любой длине.
      </p>
    </Stage>
  ),
};

/**
 * Группа тегов внутри карточки с классом `group`: при наведении на карточку
 * акцентные теги слегка приподнимаются и светлеют
 * (`group-hover:-translate-y-px group-hover:brightness-110`), сами оставаясь
 * неинтерактивными.
 *
 * Play-тест: контейнер-родитель обязан нести класс `group`, иначе
 * `group-hover:*` не сработает.
 */
export const InCard: Story = {
  args: { variant: 'neutral', text: 'Tailwind CSS' },
  render: (args) => (
    <Stage>
      <article className="group max-w-md rounded-xl border border-outline-variant bg-surface-container p-card-padding transition-colors hover:border-primary">
        <h2 className="text-title-md text-on-surface">Portfolio Starter</h2>
        <p className="mt-2 text-body-md text-on-surface-variant">
          Наведите курсор на карточку — акцентные теги отреагируют, хотя сами
          остаются неинтерактивными.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <TagItem text="Next.js" />
          <TagItem text="TypeScript" />
          <TagItem tone="secondary" text="Feature-Sliced Design" />
          <TagItem tone="tertiary" text="Storybook" />
          <TagItem {...args} />
        </div>
      </article>
    </Stage>
  ),
  play: async ({ canvasElement }) => {
    const card = canvasElement.querySelector<HTMLElement>('article');
    await expect(card).not.toBeNull();
    if (!card) return;

    await expect(card.className).toContain('group');

    const canvas = within(canvasElement);
    const tag = canvas.getByText('Next.js');
    await expect(tag.tagName).toBe('SPAN');
    await expect(tag.getAttribute('tabindex')).toBeNull();
  },
};
