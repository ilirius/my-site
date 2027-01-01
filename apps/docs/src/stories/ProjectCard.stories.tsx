import { ProjectCard } from '@repo/ui';
import type { Meta, StoryObj } from '@storybook/react';
import type { ReactNode } from 'react';
import { expect, fireEvent, within } from 'storybook/test';

/**
 * Молекула `ProjectCard` — карточка проекта в ленте «Опыт & Проекты»
 * дизайн-системы «Kinetic Portfolio System».
 *
 * Контракт из OpenSpec `project-card`:
 * - корень `<article>` с `group glass-panel spotlight-card
 *   scroll-collapse-card p-card-padding rounded-xl mb-8` и внутренним слоем
 *   `content-relative`;
 * - `highlighted` добавляет `bg-surface-container-lowest border-l-2
 *   border-l-primary` и градиентную полосу слева (`w-1 bg-gradient-to-b
 *   from-primary/50 to-transparent`);
 * - заголовок `text-title-md` содержит единственную ссылку на `/projects/<slug>`
 *   (обычный `<a>`, без `next/link` — пакет не зависит от Next-роутера);
 * - описание `text-body-sm text-on-surface-variant`, теги — группа
 *   `TagItem variant="accent"` в `flex flex-wrap gap-2`;
 * - `group` на корне включает hover-отклик тегов (`group-hover:*`);
 * - `media` — слот для изображения: `packages/ui` не импортирует `next/image`,
 *   поэтому в сторис слот заполнен плейсхолдером-`div` с `role="img"`, а в
 *   продакшене туда приходит `<Image>` из `apps/web`;
 * - stateless серверный компонент без `'use client'`.
 *
 * Мок-данные повторяют контент проекта `data-architecture` (категория «ФИНТЕХ
 * ПЛАТФОРМА», 2024, теги KUBERNETES/GO/POSTGRESQL/KAFKA) из OpenSpec
 * `portfolio-content`.
 */

const meta: Meta<typeof ProjectCard> = {
  title: 'Molecules/ProjectCard',
  component: ProjectCard,
  tags: ['autodocs'],
  argTypes: {
    title: { control: 'text', description: 'Заголовок проекта (`text-title-md`)' },
    summary: {
      control: 'text',
      description: 'Краткое описание (`text-body-sm text-on-surface-variant`)',
    },
    tags: {
      control: 'object',
      description: 'Теги технологий: рендерятся группой `TagItem`',
    },
    href: {
      control: 'text',
      description: 'Ссылка на страницу проекта, например `/projects/data-architecture`',
    },
    highlighted: {
      control: 'boolean',
      description:
        'Выделенная карточка: `bg-surface-container-lowest`, левая акцентная рамка и градиентная полоса',
    },
    media: {
      control: false,
      description:
        'Слот медиа (изображение передаёт `apps/web`); переключает раскладку на две колонки',
    },
    className: {
      control: 'text',
      description: 'Escape-hatch для внешних отступов/сетки',
    },
  },
  args: {
    title: 'ФИНТЕХ ПЛАТФОРМА',
    summary:
      'Полная переработка ядра системы обработки транзакций, увеличившая пропускную способность на 400% при одновременном снижении задержки для конечных пользователей.',
    tags: ['KUBERNETES', 'GO', 'POSTGRESQL', 'KAFKA'],
    href: '/projects/data-architecture',
    highlighted: false,
  },
};

export default meta;
type Story = StoryObj<typeof ProjectCard>;

const Stage = ({ children }: { children: ReactNode }) => (
  <div className="flex min-h-screen flex-col gap-6 bg-background p-8 text-on-background">
    {children}
  </div>
);

/**
 * Базовое состояние: карточка без медиа — заголовок-ссылка, описание и группа
 * акцентных тегов (`group` на корне включает их hover-отклик).
 *
 * Play-тест: ссылка заголовка ведёт на `/projects/data-architecture`, а
 * наведение указателя на карточку и на тег не меняет высоту раскладки
 * (`offsetHeight` до и после совпадает — hover работает только через
 * `transform`, без сдвига контента).
 */
export const Default: Story = {
  render: (args) => (
    <Stage>
      <ProjectCard {...args} className="max-w-2xl" />
    </Stage>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const link = canvas.getByRole('link', { name: 'ФИНТЕХ ПЛАТФОРМА' });

    await expect(link.tagName).toBe('A');
    await expect(link.getAttribute('href')).toBe('/projects/data-architecture');

    const card = canvasElement.querySelector<HTMLElement>('article');
    await expect(card).not.toBeNull();
    if (!card) return;

    const heightBefore = card.offsetHeight;
    await expect(heightBefore).toBeGreaterThan(0);

    await fireEvent.pointerMove(card, { clientX: 24, clientY: 24 });
    await fireEvent.pointerOver(card, { clientX: 24, clientY: 24 });
    await fireEvent.mouseEnter(card);

    const tag = canvas.getByText('KUBERNETES');
    await fireEvent.pointerMove(tag, { clientX: 4, clientY: 4 });
    await fireEvent.mouseEnter(tag);

    await expect(card.offsetHeight).toBe(heightBefore);
  },
};

/**
 * Выделенная карточка: `highlighted` добавляет `bg-surface-container-lowest`,
 * левую рамку `border-l-2 border-l-primary` и декоративную градиентную полосу
 * слева (`aria-hidden`).
 *
 * Play-тест: у корня появились классы выделения и декоративная полоса, скрытая
 * от скринридеров.
 */
export const Highlighted: Story = {
  args: {
    title: 'Масштабируемая Архитектура Данных',
    highlighted: true,
  },
  render: (args) => (
    <Stage>
      <ProjectCard {...args} className="max-w-2xl" />
    </Stage>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const card = canvasElement.querySelector<HTMLElement>('article');

    await expect(card).not.toBeNull();
    if (!card) return;

    await expect(card.className).toContain('bg-surface-container-lowest');
    await expect(card.className).toContain('border-l-primary');

    const strip = card.querySelector<HTMLElement>('span[aria-hidden="true"]');
    await expect(strip).not.toBeNull();
    await expect(strip?.className ?? '').toContain('from-primary/50');

    const link = canvas.getByRole('link', {
      name: 'Масштабируемая Архитектура Данных',
    });
    await expect(link.getAttribute('href')).toBe('/projects/data-architecture');
  },
};

/**
 * Карточка со слотом медиа: `media` переключает раскладку на две колонки
 * (`flex-col md:flex-row`), а сам слот получает `w-full md:w-1/3 h-32
 * rounded-lg overflow-hidden border border-white/10`.
 *
 * В продакшене в слот приходит `<Image>` из `apps/web`; здесь —
 * плейсхолдер-`div` с `role="img"`, потому что `packages/ui` не зависит от
 * `next/image`.
 *
 * Play-тест: слот медиа отрендерен, ссылка ведёт на страницу проекта, hover не
 * меняет высоту карточки.
 */
export const WithMedia: Story = {
  args: {
    title: 'Система Обработки Потоковых Данных',
    summary:
      'Разработка конвейера данных реального времени для анализа поведения пользователей, обрабатывающего более 10k событий в секунду.',
    tags: ['KAFKA', 'PYTHON', 'CLICKHOUSE'],
    href: '/projects/stream-processing',
    media: (
      <div
        role="img"
        aria-label="Поток событий в реальном времени"
        className="h-full w-full bg-gradient-to-br from-primary/30 via-surface-container-high to-tertiary/20"
      />
    ),
  },
  render: (args) => (
    <Stage>
      <ProjectCard {...args} className="max-w-2xl" />
    </Stage>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const slot = canvas.getByRole('img', {
      name: 'Поток событий в реальном времени',
    });
    await expect(slot).toBeTruthy();

    const link = canvas.getByRole('link', {
      name: 'Система Обработки Потоковых Данных',
    });
    await expect(link.getAttribute('href')).toBe('/projects/stream-processing');

    const card = canvasElement.querySelector<HTMLElement>('article');
    await expect(card).not.toBeNull();
    if (!card) return;

    const heightBefore = card.offsetHeight;
    await fireEvent.pointerMove(card, { clientX: 16, clientY: 16 });
    await expect(card.offsetHeight).toBe(heightBefore);
  },
};

/**
 * Длинные названия технологий и длинное описание: теги переносятся по строкам
 * (`flex-wrap gap-2`), а карточка не выходит за пределы контейнера.
 *
 * Play-тест: все теги отрендерены, высота карточки при наведении не меняется.
 */
export const LongTags: Story = {
  args: {
    title: 'Миграция на Микросервисы',
    summary:
      'Полный рефакторинг монолитной архитектуры в распределенную систему: выделение сервисов по границам доменов, service mesh с автоматическим повтором запросов и независимое развертывание каждого сервиса.',
    tags: [
      'KUBERNETES',
      'GO',
      'POSTGRESQL',
      'KAFKA',
      'GRPC',
      'OPENTELEMETRY',
      'FEATURE-SLICED DESIGN',
    ],
    href: '/projects/microservices-migration',
  },
  render: (args) => (
    <Stage>
      <ProjectCard {...args} className="max-w-2xl" />
    </Stage>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    for (const tag of ['KUBERNETES', 'FEATURE-SLICED DESIGN']) {
      await expect(canvas.getByText(tag)).toBeTruthy();
    }

    const link = canvas.getByRole('link', { name: 'Миграция на Микросервисы' });
    await expect(link.getAttribute('href')).toBe(
      '/projects/microservices-migration',
    );

    const card = canvasElement.querySelector<HTMLElement>('article');
    await expect(card).not.toBeNull();
    if (!card) return;

    const heightBefore = card.offsetHeight;
    await fireEvent.pointerMove(card, { clientX: 8, clientY: 8 });
    await expect(card.offsetHeight).toBe(heightBefore);
  },
};
