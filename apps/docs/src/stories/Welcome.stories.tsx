import type { Meta, StoryObj } from '@storybook/react';
import type { ReactNode } from 'react';

/**
 * Точка входа в документацию дизайн-системы «Kinetic Portfolio System».
 *
 * Страница-инвентаризация: что уже есть в `@repo/config-tailwind` и
 * `@repo/ui`, какие классы слоя эффектов доступны и по каким маршрутам
 * собирается приложение `apps/web`. Контракт — OpenSpec
 * `adopt-kinetic-portfolio-layout` (`design.md` §3–§5, §11).
 */

type InventoryItem = {
  /** Имя сущности: компонент, класс эффекта или маршрут. */
  name: string;
  /** Краткое назначение из контракта OpenSpec. */
  note: string;
};

const TOKEN_GROUPS: readonly InventoryItem[] = [
  { name: '49 цветовых токенов', note: 'surface, on-*, outline, primary, secondary, tertiary, error, glow — @theme (тёмная) + :root (светлая)' },
  { name: '7 типографических ступеней', note: 'display-lg, display-lg-mobile, headline-md, title-md, body-lg, body-sm, label-caps' },
  { name: '5 отступов', note: 'gutter 24px, container-max 1200px, section-gap 120px, margin-mobile 16px, card-padding 24px → 32px (md)' },
  { name: '3 радиуса', note: '--radius-lg 0.5rem, --radius-xl 0.75rem, --radius-2xl 1rem (+ rounded и rounded-full)' },
  { name: '2 тени свечения', note: 'shadow-glow-cyan, shadow-glow-spotlight' },
  { name: '2 анимации', note: 'animate-pulse-subtle (3s), animate-ring-spin (20s)' },
];

const FONTS: readonly InventoryItem[] = [
  {
    name: 'inter — @repo/ui/quarks/fonts',
    note: 'Inter 4.1, вариативный 100–900, переменная --font-inter → токен --font-sans',
  },
  {
    name: 'geistMono — @repo/ui/quarks/fonts',
    note: 'Geist Mono, вариативный 100–900, переменная --font-geist-mono → токен --font-mono',
  },
];

const ATOMS: readonly InventoryItem[] = [
  { name: 'Icon', note: '18 глифов (16 Material Symbols Outlined + 2 lucide), формы outlined / filled' },
  { name: 'GlassPanel', note: 'glass-panel rounded-xl, padding card / none, hoverGlow' },
  { name: 'SpotlightCard', note: 'glass-panel spotlight-card + слой content-relative' },
  { name: 'TimelineDot', note: 'маркер линии опыта, active → primary + свечение + scale(1.5)' },
];

const MOLECULES: readonly InventoryItem[] = [
  { name: 'TagItem', note: 'пилюля-тег: accent (primary / secondary / tertiary) и neutral' },
  { name: 'ThemeSwitcher', note: 'три строки aria-pressed: Темная / Светлая / Системная' },
  { name: 'NavItem', note: 'пункт навигации: dock, bottom, header; aria-current="page"' },
  { name: 'MetricCard', note: 'метрика проекта: glass-panel + левая рамка border-l-primary' },
  { name: 'ProjectCard', note: 'карточка проекта: ссылка /projects/<slug>, теги, слот media' },
];

const EFFECT_CLASSES: readonly InventoryItem[] = [
  { name: '.glass-panel', note: 'полупрозрачный фон --glass-bg, blur(20px), рамка --glass-border' },
  { name: '.glow-border', note: 'подсветка рамки при hover (--glass-border-hover, 0.3s ease)' },
  { name: '.spotlight-card', note: 'радиальный spotlight в ::before по --mouse-x / --mouse-y' },
  { name: '.content-relative', note: 'поднимает контент над слоем ::before (z-index 1)' },
  { name: '.bg-glow', note: 'фиксированное фоновое свечение по --cursor-x / --cursor-y (с 48rem)' },
  { name: '.cursor-glow', note: 'пятно 600px, следующее за курсором' },
  { name: '.timeline-dot / .timeline-dot.active', note: 'переход all 0.3s ease; active — primary-заливка и свечение' },
  { name: '.bottom-sheet / .bottom-sheet.open', note: 'шторка настроек: translateY(100%) → translateY(0)' },
  { name: '.backdrop / .backdrop.open', note: 'подложка шторки: opacity 0 → 1, pointer-events' },
  { name: '.scroll-collapse-card', note: 'сворачивание карточки по view timeline (@supports)' },
];

const ROUTES: readonly InventoryItem[] = [
  { name: '/', note: 'главная: Hero, «Краткое резюме», «Опыт & Проекты», футер, док и нижняя капсула' },
  { name: '/projects/[slug]', note: 'страница проекта: статическая генерация по PROJECT_SLUGS, 404 при неизвестном slug' },
];

const THEME_MODES: readonly InventoryItem[] = [
  { name: 'dark', note: 'каноническая палитра из @theme, класс .dark на <html>, color-scheme: dark' },
  { name: 'light', note: 'производная палитра из :root, color-scheme: light' },
  { name: 'system', note: 'следует prefers-color-scheme, слушатель matchMedia в apps/web' },
];

const Stage = ({ children }: { children: ReactNode }) => (
  <div className="flex min-h-screen flex-col gap-6 bg-background p-8 text-on-background">
    {children}
  </div>
);

const Section = ({
  title,
  lead,
  items,
}: {
  title: string;
  lead: string;
  items: readonly InventoryItem[];
}) => (
  <section className="flex flex-col gap-3 rounded-xl border border-outline-variant bg-surface-container-lowest p-card-padding">
    <div className="flex flex-col gap-1">
      <h2 className="text-title-md text-on-background">{title}</h2>
      <p className="text-body-sm text-on-surface-variant">{lead}</p>
    </div>
    <ul className="flex flex-col gap-2">
      {items.map((item) => (
        <li key={item.name} className="flex flex-col gap-1 sm:flex-row sm:gap-3">
          <code className="font-mono text-body-sm text-primary sm:w-64 sm:shrink-0">
            {item.name}
          </code>
          <span className="text-body-sm text-on-surface-variant">
            {item.note}
          </span>
        </li>
      ))}
    </ul>
  </section>
);

const Welcome = () => (
  <Stage>
    <header className="flex flex-col gap-2">
      <h1 className="text-display-lg-mobile text-on-background md:text-display-lg">
        📚 Kinetic Portfolio System — Storybook
      </h1>
      <p className="max-w-3xl text-body-lg text-on-surface-variant">
        Документация дизайн-системы и компонентов{' '}
        <code className="font-mono">@repo/ui</code>. Токены живут в{' '}
        <code className="font-mono">
          packages/config-tailwind/tailwind.css
        </code>{' '}
        (блок <code className="font-mono">@theme</code> — тёмная палитра,{' '}
        <code className="font-mono">:root</code> — светлая,{' '}
        <code className="font-mono">@layer components</code> — слой эффектов).
        Переключатель темы — в тулбаре Storybook (Dark / Light / System).
      </p>
    </header>

    <Section
      title="Токены"
      lead="Источник: packages/config-tailwind/tailwind.css — см. Quarks/Colors и Quarks/Fonts."
      items={TOKEN_GROUPS}
    />

    <Section
      title="Шрифты"
      lead="Кварки из @repo/ui/quarks/fonts; @font-face для Storybook объявлены в .storybook/preview.css."
      items={FONTS}
    />

    <Section
      title="Атомы"
      lead="Stateless-компоненты без сети и бизнес-логики (packages/ui/src/atoms)."
      items={ATOMS}
    />

    <Section
      title="Молекулы"
      lead="Композиции атомов на семантических токенах (packages/ui/src/molecules)."
      items={MOLECULES}
    />

    <Section
      title="Слой эффектов"
      lead="Классы из @layer components — см. Quarks/Effects."
      items={EFFECT_CLASSES}
    />

    <Section
      title="Маршруты apps/web"
      lead="Next.js App Router, статический экспорт (`output: &quot;export&quot;`, `trailingSlash: true`)."
      items={ROUTES}
    />

    <Section
      title="Режимы темы"
      lead="Режим хранится в localStorage (ключ theme) и синхронизирует класс .dark на <html>."
      items={THEME_MODES}
    />
  </Stage>
);

const meta: Meta<typeof Welcome> = {
  title: 'Docs/Welcome',
  component: Welcome,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof Welcome>;

/** Инвентаризация дизайн-системы: токены, шрифты, компоненты, эффекты, маршруты. */
export const Default: Story = {};
