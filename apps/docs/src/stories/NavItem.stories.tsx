import { NavItem } from '@repo/ui';
import type { NavItemVariant } from '@repo/ui';
import type { Meta, StoryObj } from '@storybook/react';
import type { ReactNode } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';

/**
 * Молекула `NavItem` — пункт навигации дизайн-системы «Kinetic Portfolio
 * System» (вертикальный док, мобильная нижняя капсула, меню шапки).
 *
 * Контракт из OpenSpec `nav-item`:
 * - рендерится `<a href>`, когда передан `href`, иначе `<button type="button">`;
 * - всегда `aria-label={label}` и `aria-current={active ? 'page' : undefined}`;
 * - активный пункт: `bg-primary/20 text-primary`, для `variant="dock"`
 *   дополнительно `scale-110 animate-pulse-subtle` и залитая иконка
 *   (`filled`), для `variant="header"` — `font-bold`;
 * - `tooltip` добавляет подпись слева через `group-hover` (`text-label-caps`),
 *   доступно только для `dock`;
 * - stateless: активность, ссылка и обработчик приходят пропсами
 *   (`'use client'` не нужен).
 *
 * Док-сторис обёрнуты в тёмный контейнер-«капсулу», чтобы пульсация активного
 * пункта и подсказка читались на фоне поверхности.
 */

const meta: Meta<typeof NavItem> = {
  title: 'Molecules/NavItem',
  component: NavItem,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'inline-radio',
      options: ['dock', 'bottom', 'header'] satisfies NavItemVariant[],
      description:
        'Вариант размещения: `dock` — вертикальный док, `bottom` — мобильная капсула, `header` — текстовый пункт меню шапки',
    },
    icon: {
      control: false,
      description: 'Имя иконки из реестра `Icon` (для `dock` и `bottom`)',
    },
    label: {
      control: 'text',
      description: 'Подпись пункта — она же доступное имя (`aria-label`)',
    },
    active: {
      control: 'boolean',
      description: 'Активный пункт: `aria-current="page"` и залитая иконка',
    },
    href: {
      control: 'text',
      description: 'Если задан — рендерится `<a href>`, иначе `<button>`',
    },
    tooltip: {
      control: 'boolean',
      description: 'Подсказка слева при наведении (`group-hover`), только `dock`',
    },
    onClick: {
      action: 'click',
      description: 'Обработчик клика пункта',
    },
    className: {
      control: 'text',
      description: 'Escape-hatch для внешних отступов/раскладки',
    },
  },
  args: {
    icon: 'home',
    label: 'Главная',
    active: false,
    variant: 'dock',
    onClick: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof NavItem>;

const Stage = ({ children }: { children: ReactNode }) => (
  <div className="flex min-h-screen flex-col gap-6 bg-background p-8 text-on-background">
    {children}
  </div>
);

/** Тёмная капсула дока: поверхность, на которой видны пульсация и подсказка. */
const DockShell = ({ children }: { children: ReactNode }) => (
  <div className="flex w-fit flex-col items-center gap-2 rounded-full border border-white/10 bg-surface-container-high/80 p-2 backdrop-blur">
    {children}
  </div>
);

/**
 * Док: четыре пункта, все неактивные. Пункт без `href` рендерится
 * `<button type="button">`.
 *
 * Play-тест: у пункта есть `aria-label`, он отрендерен как `<button>` (а не
 * `<a>`), и клик вызывает `onClick`.
 */
export const Dock: Story = {
  args: { variant: 'dock', icon: 'home', label: 'Главная', active: false },
  render: (args) => (
    <Stage>
      <DockShell>
        <NavItem {...args} />
        <NavItem variant="dock" icon="account-tree" label="Проекты" />
        <NavItem variant="dock" icon="person" label="О себе" />
        <NavItem variant="dock" icon="settings" label="Настройки" />
      </DockShell>
      <p className="max-w-md text-body-sm text-on-surface-variant">
        Неактивный пункт дока: `text-on-surface-variant` с рамкой
        `hover:border-primary/30` и масштабом `hover:scale-105`.
      </p>
    </Stage>
  ),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const item = canvas.getByRole('button', { name: 'Главная' });

    await expect(item.tagName).toBe('BUTTON');
    await expect(item.getAttribute('aria-label')).toBe('Главная');
    await expect(item.getAttribute('aria-current')).toBeNull();

    await userEvent.setup().click(item);
    await expect(args.onClick).toHaveBeenCalled();
  },
};

/**
 * Активный пункт дока: `aria-current="page"`, `bg-primary/20 text-primary`,
 * `scale-110`, `animate-pulse-subtle` и залитая иконка.
 *
 * Play-тест: активный пункт помечен `aria-current="page"` и остаётся
 * `<button>`; у неактивного соседа атрибута нет.
 */
export const DockActive: Story = {
  args: { variant: 'dock', icon: 'home', label: 'Главная', active: true },
  render: (args) => (
    <Stage>
      <DockShell>
        <NavItem {...args} />
        <NavItem variant="dock" icon="account-tree" label="Проекты" />
        <NavItem variant="dock" icon="person" label="О себе" />
        <NavItem variant="dock" icon="settings" label="Настройки" />
      </DockShell>
      <p className="max-w-md text-body-sm text-on-surface-variant">
        Активный пункт: primary-заливка `bg-primary/20`, `scale-110` и пульсация
        `animate-pulse-subtle`.
      </p>
    </Stage>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const activeItem = canvas.getByRole('button', { name: 'Главная' });
    const idleItem = canvas.getByRole('button', { name: 'Проекты' });

    await expect(activeItem.tagName).toBe('BUTTON');
    await expect(activeItem.getAttribute('aria-current')).toBe('page');
    await expect(activeItem.className).toContain('bg-primary/20');
    await expect(activeItem.className).toContain('animate-pulse-subtle');
    await expect(idleItem.getAttribute('aria-current')).toBeNull();
  },
};

/**
 * Мобильная нижняя капсула: `variant="bottom"` — компактные кнопки `p-2
 * rounded-full` с `hover:bg-white/5`; активный пункт заливается `primary/20`
 * без пульсации.
 */
export const Bottom: Story = {
  args: { variant: 'bottom', icon: 'person', label: 'О себе', active: true },
  render: (args) => (
    <Stage>
      <DockShell>
        <NavItem variant="bottom" icon="home" label="Главная" />
        <NavItem variant="bottom" icon="account-tree" label="Проекты" />
        <NavItem {...args} />
        <NavItem variant="bottom" icon="settings" label="Настройки" />
      </DockShell>
      <p className="max-w-md text-body-sm text-on-surface-variant">
        Нижняя капсула повторяет док на мобильных: активный пункт — `bg-primary/20
        text-primary` без масштаба и пульсации.
      </p>
    </Stage>
  ),
};

/**
 * Пункт меню шапки страницы проекта: `variant="header"` — текстовая подпись
 * `text-body-sm`, активный пункт `text-primary font-bold`, иконка не
 * рендерится. С `href` пункт становится ссылкой `<a href>`.
 *
 * Play-тест: с переданным `href` рендерится `<a href="/projects/data-architecture">`,
 * `aria-label` сохраняется, а активный пункт помечен `aria-current="page"`.
 */
export const Header: Story = {
  args: {
    variant: 'header',
    icon: 'work',
    label: 'Проекты',
    href: '/projects/data-architecture',
    active: false,
  },
  render: (args) => (
    <Stage>
      <nav className="flex items-center gap-6 rounded-xl border border-white/10 bg-surface-container p-4">
        <NavItem
          variant="header"
          icon="home"
          label="Обзор"
          href="/projects/data-architecture#overview"
          active
        />
        <NavItem {...args} />
        <NavItem
          variant="header"
          icon="target"
          label="Метрики"
          href="/projects/data-architecture#metrics"
        />
      </nav>
      <p className="max-w-md text-body-sm text-on-surface-variant">
        В шапке пункты — ссылки: активный выделен `text-primary font-bold`,
        остальные `hover:text-primary`.
      </p>
    </Stage>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const link = canvas.getByRole('link', { name: 'Проекты' });
    const activeLink = canvas.getByRole('link', { name: 'Обзор' });

    await expect(link.tagName).toBe('A');
    await expect(link.getAttribute('href')).toBe(
      '/projects/data-architecture',
    );
    await expect(link.getAttribute('aria-label')).toBe('Проекты');
    await expect(link.getAttribute('aria-current')).toBeNull();

    await expect(activeLink.getAttribute('aria-current')).toBe('page');
    await expect(canvas.queryByRole('button')).toBeNull();
  },
};

/**
 * Док с подсказкой: `tooltip` рендерит подпись слева (`text-label-caps`) и
 * показывает её на hover пункта (`group` + `group-hover:opacity-100`).
 *
 * Play-тест: подсказка присутствует в разметке пункта с классами
 * `group-hover:opacity-100`, а сам пункт остаётся доступным по `aria-label`.
 */
export const WithTooltip: Story = {
  args: {
    variant: 'dock',
    icon: 'account-tree',
    label: 'Проекты',
    tooltip: true,
  },
  render: (args) => (
    <Stage>
      <DockShell>
        <NavItem variant="dock" icon="home" label="Главная" tooltip />
        <NavItem {...args} />
        <NavItem variant="dock" icon="settings" label="Настройки" tooltip />
      </DockShell>
      <p className="max-w-md text-body-sm text-on-surface-variant">
        Наведите курсор на пункт: подпись слева проявляется через
        `group-hover:opacity-100`, не сдвигая раскладку дока.
      </p>
    </Stage>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const item = canvas.getByRole('button', { name: 'Проекты' });

    await expect(item.getAttribute('aria-label')).toBe('Проекты');
    await expect(item.className).toContain('group');

    const tooltip = within(item).getByText('Проекты');
    await expect(tooltip.className).toContain('group-hover:opacity-100');
    await expect(tooltip.className).toContain('text-label-caps');
  },
};
