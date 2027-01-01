import { inter, geistMono } from '@repo/ui/quarks/fonts';
import type { Meta, StoryObj } from '@storybook/react';
import type { ReactNode } from 'react';

/**
 * Типографика дизайн-системы «Kinetic Portfolio System».
 *
 * Источник шкалы: `packages/config-tailwind/tailwind.css` (блок `@theme`,
 * токены `--text-*`). Семь ступеней: `display-lg`, `display-lg-mobile`,
 * `headline-md`, `title-md`, `body-lg`, `body-sm`, `label-caps`. Каждая
 * утилита `text-<token>` задаёт размер, интерлиньяж, вес и трекинг сразу,
 * поэтому пары вида `font-headline-md text-headline-md` не нужны.
 *
 * Гарнитуры (design.md §3.3):
 * - sans — **Inter** 4.1 (`packages/ui/src/assets/fonts/inter/`, вариативный
 *   100–900); quark объявляет переменную `--font-inter`, а токен
 *   `--font-sans: var(--font-inter), "Inter", ui-sans-serif, …` связывает её
 *   с утилитой `font-sans`;
 * - mono — **Geist Mono** (`packages/ui/src/assets/fonts/geist/`); quark даёт
 *   `--font-geist-mono`, токен `--font-mono: var(--font-geist-mono),
 *   "Geist Mono", ui-monospace, …`.
 *
 * Витрина подключает quark `@repo/ui/quarks/fonts` и вешает его классы
 * переменных на обёртку: так проверяется резолвинг подпути в Storybook. Сами
 * `@font-face` объявлены вручную в `.storybook/preview.css`, потому что
 * `@storybook/nextjs-vite` не гарантирует CSS шрифта из `next/font`.
 */

const CYRILLIC =
  'Широкая электрификация южных губерний даст мощный толчок подъёму сельского хозяйства';
const LATIN = 'The quick brown fox jumps over the lazy dog';
const DIGITS = '0123456789';
const CODE_SAMPLE = 'const inter = localFont({ variable: "--font-inter" });';

/** Стек без шрифтов дизайн-системы — для визуального контроля fallback. */
const FALLBACK_STACK = 'ui-sans-serif, system-ui, sans-serif';

type TypeStep = {
  /** Tailwind-утилита ступени (генерируется из токена `--text-*`). */
  className: string;
  /** Имя ступени в шкале `@theme`. */
  name: string;
  /** Метрики токена: размер / интерлиньяж / трекинг / вес. */
  metrics: string;
};

const STEPS: TypeStep[] = [
  {
    className: 'text-display-lg',
    name: 'display-lg',
    metrics: '64px / 1.1 / -0.04em / 800',
  },
  {
    className: 'text-display-lg-mobile',
    name: 'display-lg-mobile',
    metrics: '32px (md → 40px) / 1.2 / -0.02em / 800',
  },
  {
    className: 'text-headline-md',
    name: 'headline-md',
    metrics: '24px (md → 32px) / 1.3 / 700',
  },
  {
    className: 'text-title-md',
    name: 'title-md',
    metrics: '20px / 1.3 / 700',
  },
  {
    className: 'text-body-lg',
    name: 'body-lg',
    metrics: '16px (md → 18px) / 1.6 / 400',
  },
  {
    className: 'text-body-sm',
    name: 'body-sm',
    metrics: '14px / 1.5 / 400',
  },
  {
    className: 'text-label-caps',
    name: 'label-caps',
    metrics: '12px / 1 / 0.1em / 600',
  },
];

/** Обёртка витрины: классы переменных quark'а + фон/текст на токенах. */
function Shell({
  title,
  lead,
  children,
}: {
  title: string;
  lead: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`
        ${inter.variable}
        ${geistMono.variable}
        flex min-h-screen
        flex-col gap-10
        bg-background
        p-8
        font-sans
        text-on-background
        `}
    >
      <header className="flex flex-col gap-2">
        <h1 className="text-headline-md text-on-background">{title}</h1>
        <p className="max-w-3xl text-body-lg text-on-surface-variant">{lead}</p>
      </header>
      {children}
    </div>
  );
}

/** Подпись образца: имя проверки + метрика ступени. */
function SampleLabel({ children }: { children: ReactNode }) {
  return (
    <span className="font-mono text-label-caps text-on-surface-variant">
      {children}
    </span>
  );
}

function StepRow({ step }: { step: TypeStep }) {
  return (
    <section className="flex flex-col gap-4 rounded-lg border border-outline-variant bg-surface-container-lowest p-5">
      <div className="flex flex-wrap items-baseline gap-3 border-b border-outline-variant pb-2">
        <code className="font-mono text-title-md text-on-background">
          .{step.className}
        </code>
        <span className="text-body-sm text-on-surface-variant">
          {step.metrics}
        </span>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <SampleLabel>Кириллица</SampleLabel>
          <p className={`${step.className} text-on-background`}>{CYRILLIC}</p>
        </div>

        <div className="flex flex-col gap-1">
          <SampleLabel>Латиница</SampleLabel>
          <p className={`${step.className} text-on-background`}>{LATIN}</p>
        </div>

        <div className="flex flex-wrap gap-8">
          <div className="flex flex-col gap-1">
            <SampleLabel>Цифры</SampleLabel>
            <p className={`${step.className} text-on-background`}>{DIGITS}</p>
          </div>
          <div className="flex flex-col gap-1">
            <SampleLabel>Цифры · tabular-nums</SampleLabel>
            <p className={`${step.className} tabular-nums text-on-background`}>
              {DIGITS}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

const TypographyScale = () => (
  <Shell
    title="Aa Типографика — Kinetic Portfolio System"
    lead="Шкала из семи ступеней (блок @theme в packages/config-tailwind/tailwind.css). Для каждой ступени — кириллица, латиница, цифры и цифры с tabular-nums. Sans-гарнитура — Inter (вариативная, 100–900): quark объявляет --font-inter, токен --font-sans связывает переменную с утилитой font-sans."
  >
    <div className="flex flex-col gap-6">
      {STEPS.map((step) => (
        <StepRow key={step.className} step={step} />
      ))}
    </div>

    <footer className="text-body-sm text-on-surface-variant">
      Всего {STEPS.length} ступеней:{' '}
      <code className="font-mono">
        {STEPS.map((step) => step.name).join(', ')}
      </code>
      . Адаптивные переопределения (md = 48rem): display-lg-mobile 32px → 40px,
      headline-md 24px → 32px, body-lg 16px → 18px.
    </footer>
  </Shell>
);

const MonoShowcase = () => (
  <Shell
    title="⌘ Geist Mono — моноширинная гарнитура"
    lead="Утилита font-mono ведёт на токен --font-mono (var(--font-geist-mono), «Geist Mono», ui-monospace). Используется для кода, путей, идентификаторов и числовых таблиц."
  >
    <section className="flex flex-col gap-4 rounded-lg border border-outline-variant bg-surface-container-lowest p-5">
      <SampleLabel>Код · font-mono text-body-lg</SampleLabel>
      <pre className="overflow-x-auto rounded-md border border-outline-variant bg-surface-container p-4">
        <code className="font-mono text-body-lg text-on-background">
          {CODE_SAMPLE}
        </code>
      </pre>
    </section>

    <section className="flex flex-col gap-4 rounded-lg border border-outline-variant bg-surface-container-lowest p-5">
      <SampleLabel>
        Моно-цифры · font-mono text-headline-md tabular-nums
      </SampleLabel>
      <div className="flex flex-wrap gap-8">
        <p className="font-mono text-headline-md text-on-background">{DIGITS}</p>
        <p className="font-mono text-headline-md tabular-nums text-on-background">
          {DIGITS}
        </p>
      </div>
    </section>

    <section className="flex flex-col gap-4 rounded-lg border border-outline-variant bg-surface-container-lowest p-5">
      <SampleLabel>Кириллица · font-mono text-body-lg</SampleLabel>
      <p className="font-mono text-body-lg text-on-background">{CYRILLIC}</p>
    </section>
  </Shell>
);

const FallbackShowcase = () => (
  <Shell
    title="⟲ Fallback — текст без шрифтов дизайн-системы"
    lead="Те же образцы со стеком ui-sans-serif, system-ui, sans-serif (без классов font-sans / font-mono). Визуальный контроль того, как выглядит текст, если Inter не загрузился."
  >
    <section className="flex flex-col gap-4 rounded-lg border border-outline-variant bg-surface-container p-5">
      <div className="flex flex-col gap-1">
        <SampleLabel>Fallback · text-headline-md</SampleLabel>
        <p
          className="text-headline-md text-on-background"
          style={{ fontFamily: FALLBACK_STACK }}
        >
          {CYRILLIC}
        </p>
      </div>

      <div className="flex flex-col gap-1">
        <SampleLabel>Fallback · text-body-lg</SampleLabel>
        <p
          className="text-body-lg text-on-background"
          style={{ fontFamily: FALLBACK_STACK }}
        >
          {LATIN}
        </p>
      </div>

      <div className="flex flex-col gap-1">
        <SampleLabel>Fallback · text-label-caps</SampleLabel>
        <p
          className="text-label-caps text-on-background"
          style={{ fontFamily: FALLBACK_STACK }}
        >
          {DIGITS}
        </p>
      </div>
    </section>

    <section className="flex flex-col gap-4 rounded-lg border border-outline-variant bg-surface-container p-5">
      <SampleLabel>Сравнение · Inter (font-sans) / fallback</SampleLabel>
      <p className="text-body-lg text-on-background">{CYRILLIC}</p>
      <p
        className="text-body-lg text-on-background"
        style={{ fontFamily: FALLBACK_STACK }}
      >
        {CYRILLIC}
      </p>
    </section>
  </Shell>
);

const meta: Meta<typeof TypographyScale> = {
  title: 'Quarks/Fonts',
  component: TypographyScale,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof TypographyScale>;

/** Матрица всех семи ступеней шкалы: кириллица, латиница, цифры, tabular-nums. */
export const Scale: Story = {};

/** Geist Mono: код, моно-цифры, кириллица. */
export const Mono: Story = {
  render: () => <MonoShowcase />,
};

/** Контрольный блок без шрифтов дизайн-системы (системный стек). */
export const Fallback: Story = {
  render: () => <FallbackShowcase />,
};
