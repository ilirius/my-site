import { ICON_NAMES, ICONS, Icon } from '@repo/ui';
import type { Meta, StoryObj } from '@storybook/react';

/**
 * Витрина иконок дизайн-системы «Lumina Static».
 *
 * Реестр: `packages/ui/src/atoms/icon/icons.registry.ts` — 18 иконок,
 * перенесённых из макета (Stitch-проект 8294668701324244131):
 * 16 глифов Material Symbols Outlined и 2 контурные брендовые иконки
 * (`github`, `telegram`).
 *
 * Иконки наследуют цвет текста через `currentColor`, поэтому на витрине
 * окрашены токеном `--color-primary` и корректно выглядят в тёмной и
 * светлой теме (переключатель темы — в тулбаре Storybook).
 */

const MaterialIconTable = () => (
  <div className="flex min-h-screen flex-col gap-8 bg-[var(--color-background)] p-8 text-[var(--color-on-background)]">
    <header className="flex flex-col gap-2">
      <h1 className="text-[32px] font-bold leading-10 tracking-tight">
        ◆ Иконки — Lumina Static
      </h1>
      <p className="max-w-2xl text-base leading-6 opacity-80">
        Полный набор иконок из макета. Рендерятся атомом{' '}
        <code className="font-mono">Icon</code> из{' '}
        <code className="font-mono">@repo/ui</code> — без иконочного шрифта и
        сетевых запросов.
      </p>
    </header>

    <table className="w-full border-collapse text-left">
      <thead>
        <tr className="border-b border-[var(--color-outline-variant)]">
          <th className="w-[96px] py-3 pr-4 text-sm font-semibold uppercase tracking-[0.1em] text-[var(--color-on-surface-variant)]">
            Иконка
          </th>
          <th className="py-3 text-sm font-semibold uppercase tracking-[0.1em] text-[var(--color-on-surface-variant)]">
            Описание
          </th>
        </tr>
      </thead>
      <tbody>
        {ICON_NAMES.map((name) => (
          <tr
            key={name}
            className="border-b border-[var(--color-outline-variant)]/40 align-middle"
          >
            <td className="py-3 pr-4">
              <span className="inline-flex size-12 items-center justify-center rounded-lg border border-[var(--color-outline-variant)] bg-[var(--color-surface-container)] text-[var(--color-primary)]">
                <Icon name={name} size="md" />
              </span>
            </td>
            <td className="py-3">
              <div className="flex flex-col gap-1">
                <code className="font-mono text-[13px] leading-5">
                  {name}
                </code>
                <span className="text-sm leading-5 text-[var(--color-on-surface-variant)]">
                  {ICONS[name].description}
                </span>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>

    <footer className="text-sm opacity-60">
      Всего {ICON_NAMES.length} иконок: 16 — Material Symbols Outlined, 2 —
      lucide.
    </footer>
  </div>
);

const NAV_ICONS = [
  'home',
  'person',
  'route',
  'account-tree',
  'work',
  'mail',
  'settings',
] as const;

const FilledShowcase = () => (
  <div className="flex min-h-screen flex-col gap-8 bg-[var(--color-background)] p-8 text-[var(--color-on-background)]">
    <header className="flex flex-col gap-2">
      <h2 className="text-xl font-semibold">
        Контурная и залитая форма (FILL 0 / FILL 1)
      </h2>
      <p className="max-w-2xl text-base leading-6 opacity-80">
        Проп <code className="font-mono">filled</code> включает залитый глиф —
        так подсвечивается активный пункт навигации. Активный пункт дополнительно
        получает акцентный цвет.
      </p>
    </header>

    <div className="flex flex-wrap gap-3">
      {NAV_ICONS.map((name) => (
        <div
          key={name}
          className="flex w-[132px] flex-col items-center gap-3 rounded-xl border border-[var(--color-outline-variant)] bg-[var(--color-surface-container)] p-4"
        >
          <div className="flex items-center gap-4">
            <Icon name={name} size="lg" />
            <Icon
              name={name}
              size="lg"
              filled
              className="text-[var(--color-primary-container)]"
            />
          </div>
          <code className="font-mono text-[12px]">{name}</code>
        </div>
      ))}
    </div>
  </div>
);

const SizesShowcase = () => (
  <div className="flex min-h-screen flex-col gap-8 bg-[var(--color-background)] p-8 text-[var(--color-on-background)]">
    <h2 className="text-xl font-semibold">Размеры</h2>
    <div className="flex flex-wrap items-end gap-8">
      {(['xs', 'sm', 'md', 'lg', 'xl'] as const).map((size) => (
        <div key={size} className="flex flex-col items-center gap-3">
          <Icon name="home" size={size} />
          <code className="font-mono text-[12px]">{size}</code>
        </div>
      ))}
    </div>
  </div>
);

const meta: Meta<typeof MaterialIconTable> = {
  title: 'Docs/Icons',
  component: MaterialIconTable,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof MaterialIconTable>;

/** Таблица всех доступных иконок: иконка — описание. */
export const AllIcons: Story = {};

/** Залитая форма глифа для активных пунктов навигации. */
export const Filled: Story = {
  render: () => <FilledShowcase />,
};

/** Размерная сетка атома `Icon`. */
export const Sizes: Story = {
  render: () => <SizesShowcase />,
};
