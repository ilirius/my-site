import { inter, geistMono } from '@repo/ui/quarks/fonts';
import type { Meta, StoryObj } from '@storybook/react';
import type { ReactNode } from 'react';

/**
 * Типографика дизайн-системы «Lumina Static».
 *
 * Источник шкалы: `packages/config-tailwind/tailwind.css` (блок `@theme`,
 * токены `--text-*`). Шрифты — вариативные Geist и Geist Mono (веса
 * 100–900), файлы в `packages/ui/src/assets/fonts/geist/`.
 *
 * Витрина подключает quark `@repo/ui/quarks/fonts` и вешает его классы
 * переменных на обёртку: так проверяется резолвинг подпути в Storybook.
 * Сами `@font-face` объявлены вручную в `.storybook/preview.css`, потому что
 * `@storybook/nextjs-vite` не гарантирует CSS шрифта из `next/font`.
 */

const CYRILLIC =
  'Широкая электрификация южных губерний даст мощный толчок подъёму сельского хозяйства';
const LATIN = 'The quick brown fox jumps over the lazy dog';
const DIGITS = '0123456789';
const CODE_SAMPLE = 'const geist = localFont({ variable: "--font-geist-sans" });';

/** Стек без шрифтов дизайн-системы — для визуального контроля fallback. */
const FALLBACK_STACK = 'ui-sans-serif, system-ui, sans-serif';

type TypeStep = {
  /** Tailwind-утилита ступени (генерируется из токена `--text-*`). */
  className: string;
  /** Имя ступени в шкале `@theme`. */
  name: string;
  /** Метрики токена: размер / вес / интерлиньяж / трекинг. */
  metrics: string;
};

const STEPS: TypeStep[] = [
  {
    className: 'text-display',
    name: 'display',
    metrics: '64px / 800 / 1.1 / -0.04em',
  },
  {
    className: 'text-headline-lg',
    name: 'headline-lg',
    metrics: '32px / 700 / 40px / -0.02em',
  },
  {
    className: 'text-title-md',
    name: 'title-md',
    metrics: '20px / 600 / 28px',
  },
  {
    className: 'text-body-lg',
    name: 'body-lg',
    metrics: '18px / 400 / 28px',
  },
  {
    className: 'text-body-md',
    name: 'body-md',
    metrics: '16px / 400 / 24px',
  },
  {
    className: 'text-label-caps',
    name: 'label-caps',
    metrics: '12px / 600 / 16px / 0.1em',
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
        <h1 className="text-headline-lg">{title}</h1>
        <p className="max-w-3xl text-body-md text-on-surface-variant">{lead}</p>
      </header>
      {children}
    </div>
  );
}

/** Подпись образца: имя проверки + метрика ступени. */
function SampleLabel({ children }: { children: ReactNode }) {
  return (
    <span className="
      font-mono
      text-[11px]
      leading-4
      text-blue-950
      dark:text-primary
    ">
      {children}
    </span>
  );
}

function StepRow({ step }: { step: TypeStep }) {
  return (
    <section className="
      flex
      flex-col
      gap-4
      rounded-lg
      border
      border-outline-variant
      p-5
      bg-background
      light:bg-on-background
    ">
      <div className="flex flex-wrap items-baseline gap-3 border-b border-outline-variant pb-2">
        <code className="font-mono text-title-md">.{step.className}</code>
        <span className="text-body-md text-on-primary dark:text-on-surface-variant">
          {step.metrics}
        </span>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <SampleLabel>Кириллица</SampleLabel>
          <p className={step.className}>{CYRILLIC}</p>
        </div>

        <div className="flex flex-col gap-1">
          <SampleLabel>Латиница</SampleLabel>
          <p className={step.className}>{LATIN}</p>
        </div>

        <div className="flex flex-wrap gap-8">
          <div className="flex flex-col gap-1">
            <SampleLabel>Цифры</SampleLabel>
            <p className={step.className}>{DIGITS}</p>
          </div>
          <div className="flex flex-col gap-1">
            <SampleLabel>Цифры · tabular-nums</SampleLabel>
            <p className={`${step.className} tabular-nums`}>{DIGITS}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

const TypographyScale = () => (
  <Shell
    title="Aa Типографика — Lumina Static"
    lead="Шкала из шести ступеней (блок @theme в @repo/config-tailwind/tailwind.css). Для каждой ступени — кириллица, латиница, цифры и цифры с tabular-nums. Гарнитура — Geist (вариативная, 100–900)."
  >
    <div className="flex flex-col gap-6">
      {STEPS.map((step) => (
        <StepRow key={step.className} step={step} />
      ))}
    </div>

    <footer className="text-body-md text-on-surface-variant">
      Всего {STEPS.length} ступеней:{' '}
      <code className="font-mono">
        {STEPS.map((step) => step.name).join(', ')}
      </code>
      .
    </footer>
  </Shell>
);

const MonoShowcase = () => (
  <Shell
    title="⌘ Geist Mono — моноширинная гарнитура"
    lead="Утилита font-mono ведёт на токен --font-mono (var(--font-geist-mono), «Geist Mono», ui-monospace). Используется для кода, путей, идентификаторов и числовых таблиц."
  >
    <section className="flex flex-col gap-4 rounded-lg border border-outline-variant p-5">
      <SampleLabel>Код · font-mono text-body-md</SampleLabel>
      <pre className="overflow-x-auto rounded-md light:bg-on-surface-variant bg-on-primary p-4">
        <code className="font-mono text-body-md">{CODE_SAMPLE}</code>
      </pre>
    </section>

    <section className="flex flex-col gap-4 rounded-lg border border-outline-variant p-5">
      <SampleLabel>Моно-цифры · font-mono text-headline-lg tabular-nums</SampleLabel>
      <div className="flex flex-wrap gap-8">
        <p className="font-mono text-headline-lg">{DIGITS}</p>
        <p className="font-mono text-headline-lg tabular-nums">{DIGITS}</p>
      </div>
    </section>

    <section className="flex flex-col gap-4 rounded-lg border border-outline-variant p-5">
      <SampleLabel>Кириллица · font-mono text-body-lg</SampleLabel>
      <p className="font-mono text-body-lg">{CYRILLIC}</p>
    </section>
  </Shell>
);

const FallbackShowcase = () => (
  <Shell
    title="⟲ Fallback — текст без шрифтов дизайн-системы"
    lead="Те же образцы со стеком ui-sans-serif, system-ui, sans-serif (без классов font-sans / font-mono). Визуальный контроль того, как выглядит текст, если Geist не загрузился."
  >
    <section className="flex flex-col gap-4 rounded-lg border border-outline-variant bg-surface-container p-5">
      <div className="flex flex-col gap-1">
        <SampleLabel>Fallback · text-headline-lg</SampleLabel>
        <p className="text-headline-lg" style={{ fontFamily: FALLBACK_STACK }}>
          {CYRILLIC}
        </p>
      </div>

      <div className="flex flex-col gap-1">
        <SampleLabel>Fallback · text-body-md</SampleLabel>
        <p className="text-body-md" style={{ fontFamily: FALLBACK_STACK }}>
          {LATIN}
        </p>
      </div>

      <div className="flex flex-col gap-1">
        <SampleLabel>Fallback · text-label-caps</SampleLabel>
        <p className="text-label-caps" style={{ fontFamily: FALLBACK_STACK }}>
          {DIGITS}
        </p>
      </div>
    </section>

    <section className="flex flex-col gap-4 rounded-lg border border-outline-variant bg-surface-container p-5">
      <SampleLabel>Сравнение · Geist (font-sans) / fallback</SampleLabel>
      <p className="text-body-lg">{CYRILLIC}</p>
      <p className="text-body-lg" style={{ fontFamily: FALLBACK_STACK }}>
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

/** Матрица всех ступеней шкалы: кириллица, латиница, цифры, tabular-nums. */
export const Scale: Story = {};

/** Geist Mono: код, моно-цифры, кириллица. */
export const Mono: Story = {
  render: () => <MonoShowcase />,
};

/** Контрольный блок без шрифтов дизайн-системы (системный стек). */
export const Fallback: Story = {
  render: () => <FallbackShowcase />,
};
