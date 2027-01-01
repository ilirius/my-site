'use client';

import { GlassPanel as GlassPanelAtom, TimelineDot } from '@repo/ui';
import type { Meta, StoryObj } from '@storybook/react';
import { useEffect, useState, type ReactNode } from 'react';
import { expect, fireEvent, within } from 'storybook/test';

/**
 * Слой эффектов дизайн-системы «Kinetic Portfolio System» — витрина классов
 * из `@layer components` в `packages/config-tailwind/tailwind.css`
 * (design.md §5).
 *
 * Классы объявлены именно в `@layer components`, чтобы утилиты Tailwind
 * (`bg-surface-container-lowest`, `border-primary/20`, …) могли их
 * перекрывать: правило вне слоёв победило бы `@layer utilities` и молча убило
 * бы override на выделенных карточках проектов.
 *
 * Состояния витрины: `GlassPanel`, `GlowBorder`, `BottomSheetOpen` /
 * `BottomSheetClosed`, `TimelineDotActive`, `ScrollCollapseCard`.
 *
 * Шторка настроек (`BottomSheetOpen` / `BottomSheetClosed`) — локальный
 * клиентский harness в этом файле: он повторяет разметку и поведение
 * `apps/web/src/features/settings-sheet/ui/SettingsBottomSheet.tsx` (классы
 * `backdrop` / `backdrop open` и `bottom-sheet` / `bottom-sheet open`, закрытие
 * по клику на подложку и по `Escape`), но держит флаг открытия в локальном
 * `useState`, чтобы состояние было видно на холсте без провайдера
 * `AppStateProvider`. Поэтому файл помечен `'use client'`.
 */

const Stage = ({ children }: { children: ReactNode }) => (
  <div className="flex min-h-screen flex-col gap-6 bg-background p-8 text-on-background">
    {children}
  </div>
);

const Note = ({ children }: { children: ReactNode }) => (
  <p className="max-w-2xl text-body-sm text-on-surface-variant">{children}</p>
);

/** Заголовок блока витрины эффектов. */
const EffectsShowcase = () => (
  <Stage>
    <h1 className="text-headline-md text-on-background">
      ✨ Слой эффектов — Kinetic Portfolio System
    </h1>
    <Note>
      Классы из <code className="font-mono">@layer components</code> в{' '}
      <code className="font-mono">packages/config-tailwind/tailwind.css</code>.
    </Note>
  </Stage>
);

const meta = {
  title: 'Quarks/Effects',
  component: EffectsShowcase,
  tags: ['autodocs'],
} satisfies Meta<typeof EffectsShowcase>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Стеклянная панель: `.glass-panel` даёт полупрозрачный фон `--glass-bg`,
 * `backdrop-filter: blur(20px)` и рамку `--glass-border`; атом `GlassPanel`
 * добавляет `rounded-xl` и адаптивный `p-card-padding`.
 *
 * Play-тест: у обоих элементов есть класс `glass-panel`, а у атома без
 * `hoverGlow` — нет класса `glow-border`.
 */
export const GlassPanel: Story = {
  render: () => (
    <Stage>
      <h2 className="text-title-md text-on-background">
        .glass-panel — стеклянная панель
      </h2>
      <div className="glass-panel max-w-md rounded-xl p-card-padding">
        <p className="text-body-lg text-on-surface">
          Класс <code className="font-mono">glass-panel</code>: фон{' '}
          <code className="font-mono">--glass-bg</code>, размытие 20px, рамка{' '}
          <code className="font-mono">--glass-border</code>.
        </p>
      </div>
      <GlassPanelAtom className="max-w-md">
        <p className="text-body-lg text-on-surface">
          Тот же эффект через атом <code className="font-mono">GlassPanel</code>{' '}
          (<code className="font-mono">padding=&quot;card&quot;</code>).
        </p>
      </GlassPanelAtom>
      <Note>
        Переменные <code className="font-mono">--glass-bg</code> /{' '}
        <code className="font-mono">--glass-border</code> переопределяются в
        светлой теме блоком <code className="font-mono">:root</code>, поэтому
        панель читается в обеих темах.
      </Note>
    </Stage>
  ),
  play: async ({ canvasElement }) => {
    const panels = canvasElement.querySelectorAll<HTMLElement>('.glass-panel');
    await expect(panels.length).toBe(2);

    for (const panel of panels) {
      await expect(panel.className).toContain('glass-panel');
      await expect(panel.className).not.toContain('glow-border');
    }
  },
};

/**
 * Подсветка рамки: `.glow-border` включает переход `border-color` 0.3s ease и
 * меняет цвет рамки на `--glass-border-hover` при наведении. Атом
 * `GlassPanel` добавляет класс через проп `hoverGlow`.
 *
 * Play-тест: класс `glow-border` есть и у «сырого» `div`, и у атома с
 * `hoverGlow`; наведение указателя не меняет высоту панели (эффект работает
 * только через `border-color`, без сдвига раскладки).
 */
export const GlowBorder: Story = {
  render: () => (
    <Stage>
      <h2 className="text-title-md text-on-background">
        .glow-border — подсветка рамки
      </h2>
      <div className="glow-border max-w-md rounded-xl p-card-padding">
        <p className="text-body-lg text-on-surface">
          Класс <code className="font-mono">glow-border</code> на обычном{' '}
          <code className="font-mono">div</code>.
        </p>
      </div>
      <GlassPanelAtom hoverGlow className="max-w-md">
        <p className="text-body-lg text-on-surface">
          Атом <code className="font-mono">GlassPanel hoverGlow</code>: под
          курсором рамка светлеет до{' '}
          <code className="font-mono">--glass-border-hover</code>.
        </p>
      </GlassPanelAtom>
      <Note>
        Наведите курсор на панель, чтобы увидеть подсветку: вне hover состояние
        неотличимо от <code className="font-mono">.glass-panel</code>.
      </Note>
    </Stage>
  ),
  play: async ({ canvasElement }) => {
    const glow = canvasElement.querySelector<HTMLElement>('.glow-border');
    await expect(glow).not.toBeNull();
    if (!glow) return;

    await expect(glow.className).toContain('glow-border');

    const atom = canvasElement.querySelector<HTMLElement>('.glass-panel');
    await expect(atom).not.toBeNull();
    if (!atom) return;

    await expect(atom.className).toContain('glow-border');

    const heightBefore = atom.offsetHeight;
    await fireEvent.pointerMove(atom, { clientX: 12, clientY: 12 });
    await fireEvent.mouseEnter(atom);
    await expect(atom.offsetHeight).toBe(heightBefore);
  },
};

interface SheetHarnessProps {
  /** Начальное состояние шторки. */
  initialOpen: boolean;
}

/**
 * Локальный harness шторки настроек: `backdrop` + `bottom-sheet` и класс
 * `open`, который переключает локальный `useState`. Повторяет контракт
 * `SettingsBottomSheet` из `apps/web`: клик по подложке и `Escape` закрывают
 * шторку, кнопка-триггер открывает её снова.
 */
const SheetHarness = ({ initialOpen }: SheetHarnessProps) => {
  const [open, setOpen] = useState(initialOpen);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open]);

  return (
    <div className="relative flex min-h-screen flex-col gap-6 bg-background p-8 text-on-background">
      <h2 className="text-title-md text-on-background">
        .bottom-sheet / .backdrop — шторка настроек
      </h2>

      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="w-fit rounded-xl border border-primary/20 bg-primary/10 px-4 py-2 text-body-lg text-primary"
      >
        Открыть настройки
      </button>

      <p className="max-w-2xl text-body-sm text-on-surface-variant">
        Класс <code className="font-mono">open</code> переключает{' '}
        <code className="font-mono">transform: translateY(0)</code> у панели и{' '}
        <code className="font-mono">opacity: 1</code> у подложки. Клик по
        подложке или <code className="font-mono">Escape</code> снимают класс.
      </p>

      <button
        type="button"
        tabIndex={-1}
        aria-label="Закрыть настройки"
        aria-hidden={!open}
        inert={!open}
        onClick={() => setOpen(false)}
        className={`backdrop fixed inset-0 z-50 bg-black/50 ${open ? 'open' : ''}`}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Тема оформления"
        aria-hidden={!open}
        inert={!open}
        data-state={open ? 'open' : 'closed'}
        className={`bottom-sheet fixed inset-x-0 bottom-0 z-50 rounded-t-2xl border-t border-white/10 bg-surface-container-high p-6 ${open ? 'open' : ''}`}
      >
        <div
          aria-hidden="true"
          className="mx-auto mb-6 h-1.5 w-12 rounded-full bg-white/20"
        />
        <h3 className="mb-2 text-title-md text-on-surface">
          Тема оформления
        </h3>
        <p className="text-body-sm text-on-surface-variant">
          В продакшене слот шторки занимает{' '}
          <code className="font-mono">ThemeToggle</code> (молекула{' '}
          <code className="font-mono">ThemeSwitcher</code>).
        </p>
      </div>
    </div>
  );
};

/** Узлы шторки: подложка и панель (по классам слоя эффектов). */
const getSheetNodes = (canvasElement: HTMLElement) => ({
  backdrop: canvasElement.querySelector<HTMLElement>('.backdrop'),
  panel: canvasElement.querySelector<HTMLElement>('.bottom-sheet'),
});

/**
 * Шторка открыта: у подложки и панели есть класс `open`.
 *
 * Play-тест: клик по подложке снимает `open` с обоих узлов; кнопка-триггер
 * возвращает `open`; `Escape` снова снимает класс.
 */
export const BottomSheetOpen: Story = {
  name: 'BottomSheet / Open',
  render: () => (
    <Stage>
      <SheetHarness initialOpen />
    </Stage>
  ),
  play: async ({ canvasElement }) => {
    const { backdrop, panel } = getSheetNodes(canvasElement);

    await expect(backdrop).not.toBeNull();
    await expect(panel).not.toBeNull();
    if (!backdrop || !panel) return;

    await expect(backdrop.classList.contains('open')).toBe(true);
    await expect(panel.classList.contains('open')).toBe(true);
    await expect(panel.getAttribute('data-state')).toBe('open');

    // Клик по подложке закрывает шторку.
    await fireEvent.click(backdrop);

    await expect(panel.classList.contains('open')).toBe(false);
    await expect(backdrop.classList.contains('open')).toBe(false);
    await expect(panel.getAttribute('data-state')).toBe('closed');

    // Кнопка-триггер открывает шторку снова.
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: 'Открыть настройки' });

    await fireEvent.click(trigger);

    await expect(panel.classList.contains('open')).toBe(true);
    await expect(backdrop.classList.contains('open')).toBe(true);
    await expect(trigger.getAttribute('aria-expanded')).toBe('true');

    // Escape снимает класс `open` с обоих узлов.
    await fireEvent.keyDown(document.body, { key: 'Escape' });

    await expect(panel.classList.contains('open')).toBe(false);
    await expect(backdrop.classList.contains('open')).toBe(false);
  },
};

/**
 * Шторка закрыта: класса `open` нет ни у подложки, ни у панели — панель
 * сдвинута за нижнюю границу вьюпорта (`translateY(100%)`), подложка
 * прозрачна и не перехватывает клики.
 *
 * Play-тест: кнопка-триггер открывает шторку (`open` появляется у обоих
 * узлов, `aria-expanded="true"`), `Escape` закрывает её.
 */
export const BottomSheetClosed: Story = {
  name: 'BottomSheet / Closed',
  render: () => (
    <Stage>
      <SheetHarness initialOpen={false} />
    </Stage>
  ),
  play: async ({ canvasElement }) => {
    const { backdrop, panel } = getSheetNodes(canvasElement);

    await expect(backdrop).not.toBeNull();
    await expect(panel).not.toBeNull();
    if (!backdrop || !panel) return;

    await expect(backdrop.classList.contains('open')).toBe(false);
    await expect(panel.classList.contains('open')).toBe(false);

    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: 'Открыть настройки' });
    await expect(trigger.getAttribute('aria-expanded')).toBe('false');

    await fireEvent.click(trigger);

    await expect(panel.classList.contains('open')).toBe(true);
    await expect(backdrop.classList.contains('open')).toBe(true);
    await expect(trigger.getAttribute('aria-expanded')).toBe('true');

    await fireEvent.keyDown(document.body, { key: 'Escape' });

    await expect(panel.classList.contains('open')).toBe(false);
    await expect(backdrop.classList.contains('open')).toBe(false);
  },
};

/**
 * Активная точка ленты опыта: `.timeline-dot.active` перекрашивает маркер в
 * `--color-primary`, включает свечение `box-shadow: 0 0 15px` и масштабирует
 * его до `scale(1.5)`; переход `all 0.3s ease` объявлен на базовом классе.
 *
 * Play-тест: у активной точки есть класс `active`, у пассивной — нет; обе
 * декоративны (`aria-hidden="true"`).
 */
export const TimelineDotActive: Story = {
  render: () => (
    <Stage>
      <h2 className="text-title-md text-on-background">
        .timeline-dot.active — маркер ленты опыта
      </h2>

      <div className="relative flex max-w-md flex-col gap-10">
        <span
          aria-hidden="true"
          className="absolute top-2 bottom-2 left-[7px] w-px bg-outline-variant"
        />
        <div className="relative flex flex-col gap-1 pl-10">
          <TimelineDot active className="absolute top-1 left-[3px]" />
          <p className="text-label-caps text-on-surface-variant">
            2023 — НАСТ. ВРЕМЯ
          </p>
          <h3 className="text-title-md text-on-surface">TechCorp</h3>
        </div>
        <div className="relative flex flex-col gap-1 pl-10">
          <TimelineDot className="absolute top-1 left-[3px]" />
          <p className="text-label-caps text-on-surface-variant">
            2021 — 2023
          </p>
          <h3 className="text-title-md text-on-surface">DataGen</h3>
        </div>
      </div>

      <Note>
        Активную точку выбирает обзервер ленты в <code className="font-mono">apps/web</code>{' '}
        (<code className="font-mono">useTimelineObserver</code>); атом только
        переключает класс.
      </Note>
    </Stage>
  ),
  play: async ({ canvasElement }) => {
    const dots = canvasElement.querySelectorAll<HTMLElement>('.timeline-dot');
    await expect(dots.length).toBe(2);

    const activeDots = canvasElement.querySelectorAll<HTMLElement>(
      '.timeline-dot.active',
    );
    await expect(activeDots.length).toBe(1);

    for (const dot of dots) {
      await expect(dot.getAttribute('aria-hidden')).toBe('true');
    }
  },
};

const COLLAPSE_CARDS = [
  { id: 'one', title: 'ФИНТЕХ ПЛАТФОРМА', caption: 'KUBERNETES · GO · POSTGRESQL' },
  { id: 'two', title: 'Система Обработки Потоковых Данных', caption: 'KAFKA · PYTHON' },
  { id: 'three', title: 'Масштабируемая Архитектура Данных', caption: 'SNOWFLAKE · DBT' },
  { id: 'four', title: 'Миграция на Микросервисы', caption: 'GRPC · OPENTELEMETRY' },
] as const;

/**
 * Сворачивание карточки при скролле: `.scroll-collapse-card` включает
 * `animation: collapse-card linear both` с `animation-timeline: view()` и
 * `animation-range: exit-crossing 0% exit-crossing 100%` — карточка уезжает
 * вверх, уменьшается до `scale(0.9)` и теряет `opacity`.
 *
 * Класс объявлен внутри `@supports (animation-timeline: view())`, поэтому в
 * браузерах без поддержки view timeline карточки остаются статичными;
 * `prefers-reduced-motion: reduce` отключает анимацию.
 *
 * Play-тест: у всех карточек есть класс `scroll-collapse-card`, а контейнер
 * действительно прокручивается (`scrollHeight` больше `clientHeight`), значит
 * `view()`-шкала отсчитывается от его границ.
 */
export const ScrollCollapseCard: Story = {
  render: () => (
    <Stage>
      <h2 className="text-title-md text-on-background">
        .scroll-collapse-card — сворачивание при скролле
      </h2>
      <Note>
        Прокрутите контейнер вниз: карточки, выходящие за верхнюю границу
        (`exit-crossing`), плавно уменьшаются и растворяются. Анимация работает
        только при поддержке <code className="font-mono">animation-timeline: view()</code>{' '}
        и отключается при <code className="font-mono">prefers-reduced-motion</code>.
      </Note>

      <div className="flex max-h-[420px] max-w-2xl flex-col gap-6 overflow-y-auto rounded-xl border border-outline-variant bg-surface-container-lowest p-card-padding">
        {COLLAPSE_CARDS.map((card) => (
          <article
            key={card.id}
            className="scroll-collapse-card rounded-xl border border-outline-variant bg-surface-container p-card-padding"
          >
            <h3 className="text-title-md text-on-surface">{card.title}</h3>
            <p className="mt-2 text-label-caps text-on-surface-variant">
              {card.caption}
            </p>
          </article>
        ))}
      </div>
    </Stage>
  ),
  play: async ({ canvasElement }) => {
    const cards = canvasElement.querySelectorAll<HTMLElement>(
      '.scroll-collapse-card',
    );
    await expect(cards.length).toBe(COLLAPSE_CARDS.length);

    for (const card of cards) {
      await expect(card.className).toContain('scroll-collapse-card');
    }

    const scroller = cards[0]?.parentElement;
    await expect(scroller).not.toBeNull();
    if (!scroller) return;

    await expect(scroller.scrollHeight > scroller.clientHeight).toBe(true);
  },
};
