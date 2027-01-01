'use client';

import { ThemeSwitcher } from '@repo/ui';
import type { ThemeMode } from '@repo/ui';
import type { Meta, StoryObj } from '@storybook/react';
import { useState, type ReactNode } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';

/**
 * Молекула `ThemeSwitcher` — вертикальный список из трёх строк выбора темы
 * дизайн-системы «Kinetic Portfolio System».
 *
 * Контракт из OpenSpec `theme-switcher`:
 * - три `<button type="button">` с `aria-pressed` («Темная», «Светлая»,
 *   «Системная») и иконками `dark-mode` / `light-mode` / `brightness-auto`;
 * - геометрия строки: `w-full p-4 rounded-xl flex items-center justify-between`,
 *   подпись `text-body-lg`;
 * - активная строка: `bg-primary/10 border border-primary/20 text-on-surface`
 *   и завершающая иконка `check` (`size-5 text-primary`); неактивная —
 *   `text-on-surface-variant hover:bg-white/5`;
 * - stateless: значение и обработчик приходят пропсами, состояния внутри нет.
 *
 * В сторис компонент обёрнут в локальный `ControlledThemeSwitcher`: он держит
 * `value` в `useState`, чтобы клик по строке был виден на канвасе — подсветка
 * строки и иконка `check` переезжают на выбранную тему. `key={args.value}`
 * пересоздаёт состояние при смене `value` в панели Controls.
 */

const meta: Meta<typeof ThemeSwitcher> = {
  title: 'Molecules/ThemeSwitcher',
  component: ThemeSwitcher,
  tags: ['autodocs'],
  argTypes: {
    value: {
      control: 'inline-radio',
      options: ['dark', 'light', 'system'] satisfies ThemeMode[],
      description: 'Текущий режим темы (`ThemeMode`)',
    },
    onChange: {
      action: 'onChange',
      description: 'Обработчик выбора режима; вызывается при клике по строке',
    },
    className: {
      control: 'text',
      description: 'Escape-hatch для внешних отступов/ширины списка',
    },
  },
  args: {
    value: 'dark',
    onChange: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof ThemeSwitcher>;

const Stage = ({ children }: { children: ReactNode }) => (
  <div className="flex min-h-screen flex-col gap-6 bg-background p-8 text-on-background">
    {children}
  </div>
);

interface ControlledThemeSwitcherProps {
  /** Начальный режим темы — он же `value` из args сторис. */
  initialValue: ThemeMode;
  /** Внешний обработчик (в args сторис — `fn()`-шпион). */
  onChange: (next: ThemeMode) => void;
  className?: string;
}

/** Локальная обёртка: держит выбранную тему в состоянии, чтобы клик был виден. */
const ControlledThemeSwitcher = ({
  initialValue,
  onChange,
  className,
}: ControlledThemeSwitcherProps) => {
  const [value, setValue] = useState<ThemeMode>(initialValue);

  return (
    <ThemeSwitcher
      value={value}
      className={className}
      onChange={(next) => {
        setValue(next);
        onChange(next);
      }}
    />
  );
};

/** Строка считается выбранной: `aria-pressed="true"` и завершающая иконка `check`. */
const expectRowSelected = async (row: HTMLElement) => {
  await expect(row.getAttribute('aria-pressed')).toBe('true');

  const icons = row.querySelectorAll('svg');
  await expect(icons.length).toBe(2);
  await expect(icons[1]?.getAttribute('class') ?? '').toContain('text-primary');
};

/** Строка не выбрана: `aria-pressed="false"` и только ведущая иконка режима. */
const expectRowUnselected = async (row: HTMLElement) => {
  await expect(row.getAttribute('aria-pressed')).toBe('false');
  await expect(row.querySelectorAll('svg').length).toBe(1);
};

/**
 * Тёмная тема выбрана (`value="dark"`): активна первая строка.
 *
 * Play-тест: клик по строке «Светлая» вызывает `onChange('light')`, после чего
 * `aria-pressed="true"` и иконка `check` переезжают на неё, а строка «Темная»
 * теряет обе метки выбора.
 */
export const Dark: Story = {
  args: { value: 'dark', onChange: fn() },
  render: (args) => (
    <Stage>
      <div className="max-w-sm">
        <ControlledThemeSwitcher
          key={args.value}
          initialValue={args.value}
          onChange={args.onChange}
          className={args.className}
        />
      </div>
      <p className="max-w-md text-body-sm text-on-surface-variant">
        Выбрана тёмная тема. Кликните «Светлая» — подсветка и галочка перейдут
        на неё.
      </p>
    </Stage>
  ),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const user = userEvent.setup();

    const darkRow = canvas.getByRole('button', { name: 'Темная' });
    const lightRow = canvas.getByRole('button', { name: 'Светлая' });

    await expectRowSelected(darkRow);
    await expectRowUnselected(lightRow);

    await user.click(lightRow);

    await expect(args.onChange).toHaveBeenCalledWith('light');
    await expectRowSelected(lightRow);
    await expectRowUnselected(darkRow);
  },
};

/**
 * Светлая тема выбрана (`value="light"`).
 *
 * Play-тест: клик по строке «Системная» вызывает `onChange('system')` и
 * переносит `aria-pressed="true"` вместе с иконкой `check`.
 */
export const Light: Story = {
  args: { value: 'light', onChange: fn() },
  render: (args) => (
    <Stage>
      <div className="max-w-sm">
        <ControlledThemeSwitcher
          key={args.value}
          initialValue={args.value}
          onChange={args.onChange}
          className={args.className}
        />
      </div>
      <p className="max-w-md text-body-sm text-on-surface-variant">
        Выбрана светлая тема. Кликните «Системная» — выбор перейдёт на неё.
      </p>
    </Stage>
  ),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const user = userEvent.setup();

    const lightRow = canvas.getByRole('button', { name: 'Светлая' });
    const systemRow = canvas.getByRole('button', { name: 'Системная' });

    await expectRowSelected(lightRow);
    await expectRowUnselected(systemRow);

    await user.click(systemRow);

    await expect(args.onChange).toHaveBeenCalledWith('system');
    await expectRowSelected(systemRow);
    await expectRowUnselected(lightRow);
  },
};

/**
 * Системная тема выбрана (`value="system"`): режим следует
 * `prefers-color-scheme` в `apps/web`.
 *
 * Play-тест: клик по строке «Темная» вызывает `onChange('dark')` и переносит
 * метки выбора.
 */
export const System: Story = {
  args: { value: 'system', onChange: fn() },
  render: (args) => (
    <Stage>
      <div className="max-w-sm">
        <ControlledThemeSwitcher
          key={args.value}
          initialValue={args.value}
          onChange={args.onChange}
          className={args.className}
        />
      </div>
      <p className="max-w-md text-body-sm text-on-surface-variant">
        Выбрана системная тема. Кликните «Темная» — выбор перейдёт на неё.
      </p>
    </Stage>
  ),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const user = userEvent.setup();

    const darkRow = canvas.getByRole('button', { name: 'Темная' });
    const systemRow = canvas.getByRole('button', { name: 'Системная' });

    await expectRowSelected(systemRow);
    await expectRowUnselected(darkRow);

    await user.click(darkRow);

    await expect(args.onChange).toHaveBeenCalledWith('dark');
    await expectRowSelected(darkRow);
    await expectRowUnselected(systemRow);
  },
};
