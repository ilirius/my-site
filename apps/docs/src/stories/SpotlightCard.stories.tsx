'use client';

import { SpotlightCard, TagItem } from '@repo/ui';
import type { SpotlightCardPadding, SpotlightCardTag } from '@repo/ui';
import type { Meta, StoryObj } from '@storybook/react';
import { useEffect, useRef, type ReactNode } from 'react';
import { expect, fireEvent, within } from 'storybook/test';

/**
 * Атом `SpotlightCard` — карточка с радиальным spotlight-эффектом дизайн-системы
 * «Kinetic Portfolio System».
 *
 * Контракт из OpenSpec:
 * - корень `glass-panel spotlight-card rounded-xl` (+ `p-card-padding`), внутри
 *   обёртка `content-relative`, поднимающая контент над слоем `::before`;
 * - `::before` рисует `radial-gradient(800px circle at var(--mouse-x, 50%)
 *   var(--mouse-y, 50%), var(--spotlight-color), transparent 40%)` и проявляется
 *   на hover (`opacity` 0.5s ease);
 * - сам атом — stateless серверный компонент без `'use client'`: переменные
 *   `--mouse-x` / `--mouse-y` он не пишет.
 *
 * Локальный компонент `SpotlightPointerStage` в этом файле повторяет
 * поведение клиентского слоя `apps/web` (`AmbientGlow`, design.md §11.1):
 * один слушатель `pointermove` на контейнере,
 * `event.target.closest('.spotlight-card')`, запись процентов от
 * `getBoundingClientRect()` в `style` карточки. В продакшене эту роль играет
 * `AmbientGlow`, в Storybook — локальный компонент, поэтому файл помечен
 * `'use client'`.
 */

const meta: Meta<typeof SpotlightCard> = {
  title: 'Atoms/SpotlightCard',
  component: SpotlightCard,
  tags: ['autodocs'],
  argTypes: {
    as: {
      control: 'inline-radio',
      options: ['div', 'article'] satisfies SpotlightCardTag[],
      description: 'Тег-обёртка карточки; по умолчанию `div`',
    },
    padding: {
      control: 'inline-radio',
      options: ['card', 'none'] satisfies SpotlightCardPadding[],
      description:
        'Внутренние отступы: `card` — адаптивный `p-card-padding`, `none` — без отступов',
    },
    children: {
      control: 'text',
      description: 'Содержимое карточки',
    },
  },
  args: {
    as: 'div',
    padding: 'card',
    children:
      'Радиальный spotlight следует за курсором: проценты --mouse-x и --mouse-y пишет клиентский слой.',
  },
};

export default meta;
type Story = StoryObj<typeof SpotlightCard>;

/**
 * Локальный компонент: слушает `pointermove` на контейнере, находит ближайшую
 * `.spotlight-card` и пишет `--mouse-x` / `--mouse-y` в процентах от её
 * габаритов — та же логика, что у `AmbientGlow` в `apps/web`.
 */
const SpotlightPointerStage = ({ children }: { children: ReactNode }) => {
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const handlePointerMove = (event: PointerEvent) => {
      const target = event.target;
      const card =
        target instanceof Element
          ? target.closest<HTMLElement>('.spotlight-card')
          : null;

      if (!card) return;

      const rect = card.getBoundingClientRect();
      const x =
        rect.width > 0 ? ((event.clientX - rect.left) / rect.width) * 100 : 50;
      const y =
        rect.height > 0
          ? ((event.clientY - rect.top) / rect.height) * 100
          : 50;

      card.style.setProperty('--mouse-x', `${x.toFixed(2)}%`);
      card.style.setProperty('--mouse-y', `${y.toFixed(2)}%`);
    };

    stage.addEventListener('pointermove', handlePointerMove);

    return () => stage.removeEventListener('pointermove', handlePointerMove);
  }, []);

  return (
    <div
      ref={stageRef}
      className="flex min-h-screen flex-col gap-6 bg-background p-8 text-on-background"
    >
      {children}
    </div>
  );
};

/**
 * Базовое состояние: карточка с текстом и тегом `div`.
 *
 * Play-тест: наведение указателя на карточку выставляет `--mouse-x` и
 * `--mouse-y` на её корне (до движения переменных нет).
 */
export const Default: Story = {
  render: (args) => (
    <SpotlightPointerStage>
      <SpotlightCard {...args} className="max-w-md" />
    </SpotlightPointerStage>
  ),
  play: async ({ canvasElement }) => {
    const card = canvasElement.querySelector<HTMLElement>('.spotlight-card');
    await expect(card).not.toBeNull();
    if (!card) return;

    await expect(card.style.getPropertyValue('--mouse-x')).toBe('');

    await fireEvent.pointerMove(card, { clientX: 40, clientY: 40 });

    await expect(card.style.getPropertyValue('--mouse-x')).not.toBe('');
    await expect(card.style.getPropertyValue('--mouse-y')).not.toBe('');
  },
};

/**
 * Карточка с группой тегов: контейнер помечен `group`, поэтому теги
 * реагируют на hover карточки (`group-hover:*`), оставаясь неинтерактивными.
 *
 * Play-тест: указатель на теге внутри карточки — spotlight всё равно следует за
 * курсором (делегирование через `closest('.spotlight-card')`).
 */
export const WithTagList: Story = {
  args: { as: 'article' },
  render: (args) => (
    <SpotlightPointerStage>
      <SpotlightCard {...args} className="group max-w-md">
        <h2 className="text-title-md text-on-surface">Portfolio Starter</h2>
        <p className="mt-2 text-body-lg text-on-surface-variant">
          Наведите курсор: spotlight идёт за указателем, а теги слегка
          приподнимаются на hover карточки.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <TagItem text="Next.js" />
          <TagItem text="TypeScript" />
          <TagItem text="Tailwind CSS" tone="secondary" />
          <TagItem text="Storybook" tone="tertiary" />
        </div>
      </SpotlightCard>
    </SpotlightPointerStage>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const card = canvasElement.querySelector<HTMLElement>('.spotlight-card');
    await expect(card).not.toBeNull();
    if (!card) return;

    const tag = canvas.getByText('TypeScript');
    await expect(tag).toBeTruthy();

    await fireEvent.pointerMove(tag, { clientX: 12, clientY: 12 });

    await expect(card.style.getPropertyValue('--mouse-x')).not.toBe('');
    await expect(card.style.getPropertyValue('--mouse-y')).not.toBe('');
  },
};
