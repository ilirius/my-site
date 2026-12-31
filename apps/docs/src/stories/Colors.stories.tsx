import type { Meta, StoryObj } from '@storybook/react';

/**
 * Палитра цветов дизайн-системы «Lumina Static».
 *
 * Источник токенов: `packages/config-tailwind/tailwind.css` (блок `@theme`).
 * Свачи рендерятся через `var(--color-*)`, поэтому реагируют на
 * переключение темы в тулбаре Storybook (dark / light / system).
 */

type ColorToken = {
  /** Полное имя CSS-переменной, например `--color-primary`. */
  var: string;
  /** Человекочитаемое имя токена, например `primary`. */
  label: string;
  /** Hex-значение из источника (для справки). */
  hex: string;
};

type PaletteGroup = {
  title: string;
  description: string;
  tokens: ColorToken[];
};

const groups: PaletteGroup[] = [
  {
    title: 'Neutral',
    description: 'Нейтральная шкала: фон, поверхности, контуры.',
    tokens: [
      { var: '--color-background', label: 'background', hex: '#0b1326' },
      { var: '--color-on-background', label: 'on-background', hex: '#dae2fd' },
      { var: '--color-surface', label: 'surface', hex: '#0b1326' },
      { var: '--color-surface-bright', label: 'surface-bright', hex: '#31394d' },
      {
        var: '--color-surface-container-lowest',
        label: 'surface-container-lowest',
        hex: '#060e20',
      },
      {
        var: '--color-surface-container-low',
        label: 'surface-container-low',
        hex: '#131b2e',
      },
      {
        var: '--color-surface-container',
        label: 'surface-container',
        hex: '#171f33',
      },
      {
        var: '--color-surface-container-high',
        label: 'surface-container-high',
        hex: '#222a3d',
      },
      {
        var: '--color-surface-container-highest',
        label: 'surface-container-highest',
        hex: '#2d3449',
      },
      { var: '--color-surface-variant', label: 'surface-variant', hex: '#2d3449' },
      { var: '--color-surface-tint', label: 'surface-tint', hex: '#4ddcc6' },
      { var: '--color-on-surface', label: 'on-surface', hex: '#dae2fd' },
      { var: '--color-on-surface-variant', label: 'on-surface-variant', hex: '#bbcac5' },
      { var: '--color-outline', label: 'outline', hex: '#859490' },
      { var: '--color-outline-variant', label: 'outline-variant', hex: '#3c4946' },
    ],
  },
  {
    title: 'Primary',
    description: 'Основной акцент (Teal / мятный).',
    tokens: [
      { var: '--color-primary', label: 'primary', hex: '#b5fff0' },
      { var: '--color-on-primary', label: 'on-primary', hex: '#003730' },
      { var: '--color-primary-container', label: 'primary-container', hex: '#5eead4' },
      {
        var: '--color-on-primary-container',
        label: 'on-primary-container',
        hex: '#00675b',
      },
    ],
  },
  {
    title: 'Secondary',
    description: 'Вторичный акцент (Indigo / фиолетовый).',
    tokens: [
      { var: '--color-secondary', label: 'secondary', hex: '#c3c0ff' },
      { var: '--color-on-secondary', label: 'on-secondary', hex: '#1d00a5' },
      {
        var: '--color-secondary-container',
        label: 'secondary-container',
        hex: '#3626ce',
      },
      {
        var: '--color-on-secondary-container',
        label: 'on-secondary-container',
        hex: '#b3b1ff',
      },
    ],
  },
  {
    title: 'Tertiary',
    description: 'Третичный акцент (Amber / тёплый).',
    tokens: [
      { var: '--color-tertiary', label: 'tertiary', hex: '#ffefd7' },
      { var: '--color-on-tertiary', label: 'on-tertiary', hex: '#412d00' },
      {
        var: '--color-tertiary-container',
        label: 'tertiary-container',
        hex: '#ffcd6c',
      },
      {
        var: '--color-on-tertiary-container',
        label: 'on-tertiary-container',
        hex: '#775600',
      },
    ],
  },
  {
    title: 'Error',
    description: 'Семантика ошибок.',
    tokens: [
      { var: '--color-error', label: 'error', hex: '#ffb4ab' },
      { var: '--color-on-error', label: 'on-error', hex: '#690005' },
      { var: '--color-error-container', label: 'error-container', hex: '#93000a' },
      {
        var: '--color-on-error-container',
        label: 'on-error-container',
        hex: '#ffdad6',
      },
    ],
  },
  {
    title: 'Accent',
    description: 'Брендовые акценты (terminal / data-viz).',
    tokens: [
      { var: '--color-accent', label: 'accent', hex: '#5eead4' },
      { var: '--color-accent-cyan', label: 'accent-cyan', hex: '#00f0ff' },
    ],
  },
];

function ColorSwatch({ token }: { token: ColorToken }) {
  return (
    <div className="flex flex-col gap-2">
      <div
        className="h-16 w-full rounded-md border border-[var(--color-outline-variant)]"
        style={{ backgroundColor: `var(${token.var})` }}
      />
      <div className="flex flex-col">
        <code className="font-mono text-[12px] leading-4">{token.label}</code>
        <code className="font-mono text-[11px] leading-4 opacity-60">
          {token.hex}
        </code>
      </div>
    </div>
  );
}

const Palette = () => (
  <div className="flex min-h-screen flex-col gap-10 p-8 text-[var(--color-on-background)]">
    <header className="flex flex-col gap-2">
      <h1 className="text-[32px] font-bold leading-10 tracking-tight">
        🎨 Палитра цветов — Lumina Static
      </h1>
      <p className="max-w-2xl text-base leading-6 opacity-80">
        Токены из <code className="font-mono">@repo/config-tailwind/tailwind.css</code>{' '}
        (блок <code className="font-mono">@theme</code>). Свачи связаны с
        CSS-переменными <code className="font-mono">var(--color-*)</code> и
        обновляются при переключении темы в тулбаре.
      </p>
    </header>

    {groups.map((group) => (
      <section key={group.title} className="flex flex-col gap-4">
        <div className="flex items-baseline gap-3 border-b border-[var(--color-outline-variant)] pb-2">
          <h2 className="text-xl font-semibold">{group.title}</h2>
          <span className="text-sm opacity-60">{group.description}</span>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {group.tokens.map((token) => (
            <ColorSwatch key={token.var} token={token} />
          ))}
        </div>
      </section>
    ))}

    <footer className="text-sm opacity-60">
      Всего {groups.reduce((n, g) => n + g.tokens.length, 0)} токенов.
    </footer>
  </div>
);

const meta: Meta<typeof Palette> = {
  title: 'Quarks/Colors',
  component: Palette,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof Palette>;

export const Default: Story = {};
