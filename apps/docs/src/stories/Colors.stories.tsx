import type { Meta, StoryObj } from '@storybook/react';

/**
 * Палитра дизайн-системы «Kinetic Portfolio System» — все 49 цветовых токенов.
 *
 * Источник значений: `packages/config-tailwind/tailwind.css`:
 * - блок `@theme` — каноническая тёмная палитра (Tailwind v4 выводит каждый
 *   токен как CSS-переменную `--color-*` в `@layer theme`);
 * - `:root` вне слоёв — производная светлая палитра (переопределяет
 *   переменные в runtime);
 * - `.dark` — восстановление тёмных значений для того же набора.
 *
 * Правила переключения тем (design.md §4):
 * - `*-fixed*` токены (конвенция Material) theme-invariant — они не
 *   переопределяются в светлой теме и всегда несут тёмные значения;
 * - `--color-white` инвертируется в светлой теме (`#0b1325`), чтобы
 *   hairline-оверлеи `border-white/10`, `bg-white/5`, `bg-white/20` работали
 *   в обеих темах;
 * - `--color-glow-*` — полупрозрачные rgba-токены свечения.
 *
 * Свачи рендерятся через `var(--color-*)`, поэтому реагируют на переключение
 * темы в тулбаре Storybook (dark / light / system); hex-подписи показывают
 * значение в тёмной (`dark`) и светлой (`light`) теме.
 */

type ColorToken = {
  /** Полное имя CSS-переменной, например `--color-primary`. */
  var: string;
  /** Человекочитаемое имя токена, например `primary`. */
  label: string;
  /** Значение в тёмной теме (блок `@theme` / `.dark`). */
  dark: string;
  /** Значение в светлой теме (блок `:root`); `undefined` — токен theme-invariant. */
  light?: string;
};

type PaletteGroup = {
  title: string;
  description: string;
  tokens: ColorToken[];
};

const groups: PaletteGroup[] = [
  {
    title: 'Surface',
    description: 'Фон, поверхности и их контейнеры (11 токенов).',
    tokens: [
      { var: '--color-background', label: 'background', dark: '#0b1325', light: '#f6f8ff' },
      { var: '--color-surface', label: 'surface', dark: '#0b1325', light: '#f6f8ff' },
      { var: '--color-surface-dim', label: 'surface-dim', dark: '#0b1325', light: '#eef1fa' },
      { var: '--color-surface-bright', label: 'surface-bright', dark: '#31394d', light: '#ffffff' },
      { var: '--color-surface-variant', label: 'surface-variant', dark: '#2d3448', light: '#e4e9f7' },
      { var: '--color-surface-tint', label: 'surface-tint', dark: '#7bd0ff', light: '#00668a' },
      {
        var: '--color-surface-container-lowest',
        label: 'surface-container-lowest',
        dark: '#060e1f',
        light: '#ffffff',
      },
      {
        var: '--color-surface-container-low',
        label: 'surface-container-low',
        dark: '#131b2e',
        light: '#eff2fb',
      },
      {
        var: '--color-surface-container',
        label: 'surface-container',
        dark: '#181f32',
        light: '#eaeef9',
      },
      {
        var: '--color-surface-container-high',
        label: 'surface-container-high',
        dark: '#222a3d',
        light: '#e2e7f5',
      },
      {
        var: '--color-surface-container-highest',
        label: 'surface-container-highest',
        dark: '#2d3448',
        light: '#dae0f0',
      },
    ],
  },
  {
    title: 'On-surface / inverse',
    description: 'Текст на поверхностях и инверсные пары (5 токенов).',
    tokens: [
      { var: '--color-on-surface', label: 'on-surface', dark: '#dbe2fb', light: '#0b1325' },
      {
        var: '--color-on-surface-variant',
        label: 'on-surface-variant',
        dark: '#bdc8d1',
        light: '#45505c',
      },
      { var: '--color-on-background', label: 'on-background', dark: '#dbe2fb', light: '#0b1325' },
      { var: '--color-inverse-surface', label: 'inverse-surface', dark: '#dbe2fb', light: '#131b2e' },
      {
        var: '--color-inverse-on-surface',
        label: 'inverse-on-surface',
        dark: '#283043',
        light: '#dbe2fb',
      },
    ],
  },
  {
    title: 'Outline',
    description: 'Контуры и разделители (2 токена).',
    tokens: [
      { var: '--color-outline', label: 'outline', dark: '#87929a', light: '#5b6675' },
      { var: '--color-outline-variant', label: 'outline-variant', dark: '#3e484f', light: '#c2cbe0' },
    ],
  },
  {
    title: 'Primary',
    description: 'Основной акцент (Sky / голубой) — 9 токенов.',
    tokens: [
      { var: '--color-primary', label: 'primary', dark: '#8ed5ff', light: '#00668a' },
      { var: '--color-on-primary', label: 'on-primary', dark: '#00354a', light: '#ffffff' },
      {
        var: '--color-primary-container',
        label: 'primary-container',
        dark: '#38bdf8',
        light: '#c4e7ff',
      },
      {
        var: '--color-on-primary-container',
        label: 'on-primary-container',
        dark: '#004965',
        light: '#004965',
      },
      {
        var: '--color-primary-fixed',
        label: 'primary-fixed',
        dark: '#c4e7ff',
      },
      {
        var: '--color-primary-fixed-dim',
        label: 'primary-fixed-dim',
        dark: '#7bd0ff',
      },
      {
        var: '--color-on-primary-fixed',
        label: 'on-primary-fixed',
        dark: '#001e2c',
      },
      {
        var: '--color-on-primary-fixed-variant',
        label: 'on-primary-fixed-variant',
        dark: '#004c69',
      },
      {
        var: '--color-inverse-primary',
        label: 'inverse-primary',
        dark: '#00668a',
        light: '#8ed5ff',
      },
    ],
  },
  {
    title: 'Secondary',
    description: 'Вторичный акцент (Indigo / сине-фиолетовый) — 8 токенов.',
    tokens: [
      { var: '--color-secondary', label: 'secondary', dark: '#bdc2ff', light: '#3f47c9' },
      { var: '--color-on-secondary', label: 'on-secondary', dark: '#131e8c', light: '#ffffff' },
      {
        var: '--color-secondary-container',
        label: 'secondary-container',
        dark: '#2f3aa3',
        light: '#dfe1ff',
      },
      {
        var: '--color-on-secondary-container',
        label: 'on-secondary-container',
        dark: '#a8afff',
        light: '#131e8c',
      },
      {
        var: '--color-secondary-fixed',
        label: 'secondary-fixed',
        dark: '#e0e0ff',
      },
      {
        var: '--color-secondary-fixed-dim',
        label: 'secondary-fixed-dim',
        dark: '#bdc2ff',
      },
      {
        var: '--color-on-secondary-fixed',
        label: 'on-secondary-fixed',
        dark: '#000767',
      },
      {
        var: '--color-on-secondary-fixed-variant',
        label: 'on-secondary-fixed-variant',
        dark: '#2f3aa3',
      },
    ],
  },
  {
    title: 'Tertiary',
    description: 'Третичный акцент (Amber / тёплый) — 8 токенов.',
    tokens: [
      { var: '--color-tertiary', label: 'tertiary', dark: '#ffc177', light: '#8a5000' },
      { var: '--color-on-tertiary', label: 'on-tertiary', dark: '#472a00', light: '#ffffff' },
      {
        var: '--color-tertiary-container',
        label: 'tertiary-container',
        dark: '#e1a65e',
        light: '#ffddb8',
      },
      {
        var: '--color-on-tertiary-container',
        label: 'on-tertiary-container',
        dark: '#623c00',
        light: '#472a00',
      },
      {
        var: '--color-tertiary-fixed',
        label: 'tertiary-fixed',
        dark: '#ffddb8',
      },
      {
        var: '--color-tertiary-fixed-dim',
        label: 'tertiary-fixed-dim',
        dark: '#f8bb71',
      },
      {
        var: '--color-on-tertiary-fixed',
        label: 'on-tertiary-fixed',
        dark: '#2b1700',
      },
      {
        var: '--color-on-tertiary-fixed-variant',
        label: 'on-tertiary-fixed-variant',
        dark: '#653e00',
      },
    ],
  },
  {
    title: 'Error',
    description: 'Семантика ошибок (4 токена).',
    tokens: [
      { var: '--color-error', label: 'error', dark: '#ffb4ab', light: '#ba1a1a' },
      { var: '--color-on-error', label: 'on-error', dark: '#690005', light: '#ffffff' },
      { var: '--color-error-container', label: 'error-container', dark: '#93000a', light: '#ffdad6' },
      {
        var: '--color-on-error-container',
        label: 'on-error-container',
        dark: '#ffdad6',
        light: '#410002',
      },
    ],
  },
  {
    title: 'Glow',
    description: 'Полупрозрачные токены свечения (2 токена).',
    tokens: [
      {
        var: '--color-glow-cyan',
        label: 'glow-cyan',
        dark: 'rgba(142, 213, 255, 0.15)',
        light: 'rgba(0, 102, 138, 0.15)',
      },
      {
        var: '--color-glow-spotlight',
        label: 'glow-spotlight',
        dark: 'rgba(142, 213, 255, 0.03)',
        light: 'rgba(0, 102, 138, 0.05)',
      },
    ],
  },
];

function ColorSwatch({ token }: { token: ColorToken }) {
  const invariant = token.light === undefined;

  return (
    <div className="flex flex-col gap-2">
      <div
        className="h-16 w-full rounded-md border border-outline-variant"
        style={{ backgroundColor: `var(${token.var})` }}
      />
      <div className="flex flex-col">
        <code className="font-mono text-[12px] leading-4 text-on-surface">
          {token.label}
        </code>
        <code className="font-mono text-[11px] leading-4 text-on-surface-variant">
          dark {token.dark}
        </code>
        <code className="font-mono text-[11px] leading-4 text-on-surface-variant">
          {invariant ? 'theme-invariant' : `light ${token.light}`}
        </code>
      </div>
    </div>
  );
}

const Palette = () => (
  <div className="flex min-h-screen flex-col gap-10 bg-background p-8 text-on-background">
    <header className="flex flex-col gap-2">
      <h1 className="text-headline-md text-on-background">
        🎨 Палитра цветов — Kinetic Portfolio System
      </h1>
      <p className="max-w-3xl text-body-lg text-on-surface-variant">
        Токены из{' '}
        <code className="font-mono">packages/config-tailwind/tailwind.css</code>{' '}
        (блок <code className="font-mono">@theme</code> — тёмная палитра,{' '}
        <code className="font-mono">:root</code> — светлая). Свачи связаны с
        CSS-переменными <code className="font-mono">var(--color-*)</code> и
        обновляются при переключении темы в тулбаре Storybook.
      </p>
      <p className="max-w-3xl text-body-sm text-on-surface-variant">
        Токены <code className="font-mono">*-fixed*</code> theme-invariant
        (конвенция Material) — они не переопределяются в светлой теме.{' '}
        <code className="font-mono">--color-white</code> инвертируется в
        светлой теме (<code className="font-mono">#0b1325</code>), чтобы
        hairline-оверлеи <code className="font-mono">border-white/10</code>,{' '}
        <code className="font-mono">bg-white/5</code> и{' '}
        <code className="font-mono">bg-white/20</code> работали в обеих темах.
      </p>
    </header>

    {groups.map((group) => (
      <section key={group.title} className="flex flex-col gap-4">
        <div className="flex flex-wrap items-baseline gap-3 border-b border-outline-variant pb-2">
          <h2 className="text-title-md text-on-background">{group.title}</h2>
          <span className="text-body-sm text-on-surface-variant">
            {group.description}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {group.tokens.map((token) => (
            <ColorSwatch key={token.var} token={token} />
          ))}
        </div>
      </section>
    ))}

    <footer className="text-body-sm text-on-surface-variant">
      Всего {groups.reduce((n, g) => n + g.tokens.length, 0)} токенов: 11
      surface, 5 on-surface / inverse, 2 outline, 9 primary, 8 secondary, 8
      tertiary, 4 error, 2 glow.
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

/** Статичная витрина всех 49 цветовых токенов в обеих темах. */
export const Default: Story = {};
