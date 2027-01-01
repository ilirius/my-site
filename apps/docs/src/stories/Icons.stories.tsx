import { ICON_NAMES, ICONS, Icon } from '@repo/ui';
import type { IconName, IconSize } from '@repo/ui';
import type { Meta, StoryObj } from '@storybook/react';

/**
 * Витрина иконок дизайн-системы «Kinetic Portfolio System».
 *
 * Реестр: `packages/ui/src/atoms/icon/icons.registry.ts` — 18 иконок:
 * 16 глифов Material Symbols Outlined (viewBox `0 -960 960 960`, заливка
 * `currentColor`) и 2 контурные брендовые иконки lucide (`github`, `telegram`,
 * viewBox `0 0 24 24`, отрисовка `stroke`).
 *
 * Иконки наследуют цвет текста через `currentColor`, поэтому на витрине
 * окрашены токеном `--color-primary` и корректно выглядят в тёмной и светлой
 * теме (переключатель темы — в тулбаре Storybook). Шрифт Material Symbols
 * намеренно не подключается: глифы инлайнятся как SVG, поэтому иконки не
 * зависят от сети.
 */

const MaterialIconTable = () => (
  <div className="flex min-h-screen flex-col gap-8 bg-background p-8 text-on-background">
    <header className="flex flex-col gap-2">
      <h1 className="text-headline-md text-on-background">
        ◆ Иконки — Kinetic Portfolio System
      </h1>
      <p className="max-w-3xl text-body-lg text-on-surface-variant">
        Полный набор иконок дизайн-системы. Рендерятся атомом{' '}
        <code className="font-mono">Icon</code> из{' '}
        <code className="font-mono">@repo/ui</code> — без иконочного шрифта и
        сетевых запросов.
      </p>
    </header>

    <table className="w-full border-collapse text-left">
      <thead>
        <tr className="border-b border-outline">
          <th className="w-12 py-3 pr-4 text-label-caps text-on-surface-variant">
            Иконка
          </th>
          <th className="py-3 text-label-caps text-on-surface-variant">
            Описание
          </th>
        </tr>
      </thead>
      <tbody>
        {ICON_NAMES.map((name) => (
          <tr
            key={name}
            className="border-b border-outline-variant/40 align-middle"
          >
            <td className="py-3 pr-4">
              <span className="inline-flex size-12 items-center justify-center rounded-lg border border-outline-variant bg-surface-container text-primary">
                <Icon name={name} size="md" />
              </span>
            </td>
            <td className="py-3">
              <div className="flex flex-col gap-1">
                <code className="font-mono text-body-sm text-on-background">
                  {name}
                </code>
                <span className="text-body-sm text-on-surface-variant">
                  {ICONS[name].description}
                </span>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>

    <footer className="text-body-sm text-on-surface-variant">
      Всего {ICON_NAMES.length} иконок: 16 — Material Symbols Outlined, 2 —
      lucide (`github`, `telegram`).
    </footer>
  </div>
);

/**
 * Навигационный набор Kinetic Portfolio System: док, нижняя капсула, меню
 * шапки, переключатель темы и действия карточки проекта.
 */
const NAV_ICONS = [
  'home',
  'account-tree',
  'person',
  'settings',
  'arrow-back',
  'location-on',
  'work',
  'dark-mode',
  'light-mode',
  'brightness-auto',
  'check',
] as const satisfies readonly IconName[];

const FilledShowcase = () => (
  <div className="flex min-h-screen flex-col gap-8 bg-background p-8 text-on-background">
    <header className="flex flex-col gap-2">
      <h2 className="text-headline-md text-on-background">
        Контурная и залитая форма (FILL 0 / FILL 1)
      </h2>
      <p className="max-w-3xl text-body-lg text-on-surface-variant">
        Проп <code className="font-mono">filled</code> включает залитый глиф —
        так подсвечивается активный пункт навигации. Активный пункт
        дополнительно получает акцентный цвет.
      </p>
    </header>

    <div className="flex flex-wrap gap-3">
      {NAV_ICONS.map((name) => {
        const supportsFilled = 'filled' in ICONS[name];

        return (
          <div
            key={name}
            className="flex w-[148px] flex-col items-center gap-3 rounded-xl border border-outline-variant bg-surface-container p-4"
          >
            <div className="flex items-center gap-4">
              <Icon name={name} size="lg" />
              <Icon
                name={name}
                size="lg"
                filled
                className="text-primary-container"
              />
            </div>
            <code className="font-mono text-label-caps text-on-surface">
              {name}
            </code>
            <span className="text-body-sm text-on-surface-variant">
              {supportsFilled ? 'outlined / filled' : 'только outlined'}
            </span>
          </div>
        );
      })}
    </div>

    <footer className="text-body-sm text-on-surface-variant">
      У <code className="font-mono">arrow-back</code> и{' '}
      <code className="font-mono">check</code> в реестре нет отдельной залитой
      формы: для них <code className="font-mono">filled</code> рендерит тот же
      контурный глиф.
    </footer>
  </div>
);

const SizesShowcase = () => (
  <div className="flex min-h-screen flex-col gap-8 bg-background p-8 text-on-background">
    <h2 className="text-headline-md text-on-background">Размеры</h2>
    <div className="flex flex-wrap items-end gap-8">
      {(['xs', 'sm', 'md', 'lg', 'xl'] satisfies IconSize[]).map((size) => (
        <div key={size} className="flex flex-col items-center gap-3">
          <Icon name="home" size={size} />
          <code className="font-mono text-label-caps text-on-surface-variant">
            {size}
          </code>
        </div>
      ))}
    </div>
    <p className="max-w-3xl text-body-sm text-on-surface-variant">
      Шаг сетки Tailwind: <code className="font-mono">xs</code> 16px,{' '}
      <code className="font-mono">sm</code> 20px,{' '}
      <code className="font-mono">md</code> 24px (номинальный размер Material
      Symbols), <code className="font-mono">lg</code> 32px,{' '}
      <code className="font-mono">xl</code> 48px.
    </p>
  </div>
);

const meta: Meta<typeof MaterialIconTable> = {
  title: 'Atoms/Icon',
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
