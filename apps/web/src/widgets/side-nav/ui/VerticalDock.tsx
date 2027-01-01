'use client';

import { Icon, NavItem, type IconName } from '@repo/ui';

import { useActiveSection, useSettingsSheet } from '@/src/shared/model/app-state';
import type { ActiveSection } from '@/src/shared/lib/schemas';

/**
 * Описание основного пункта вертикального дока.
 *
 * `label` одновременно видимая подсказка-тултип и `aria-label` пункта,
 * `section` связывает пункт с активным разделом из `useActiveSection()`,
 * `href` — единственный источник адреса (локальных строк в разметке нет).
 */
interface DockNavItem {
  readonly href: string;
  readonly label: string;
  readonly icon: IconName;
  readonly section: ActiveSection;
}

/**
 * Основные пункты дока в порядке спецификации (OpenSpec
 * `openspec/changes/adopt-kinetic-portfolio-layout/specs/navigation-shell/spec.md`
 * — «Единый набор пунктов навигации»): «Главная», «Проекты», «Обо мне».
 * Пункт «Back to Top» отсутствует; четвёртый пункт — кнопка настроек —
 * рендерится отдельно (см. комментарий в разметке).
 *
 * Объявлены на уровне модуля, чтобы массив не пересоздавался на каждый
 * рендер.
 */
const DOCK_ITEMS: readonly DockNavItem[] = [
  { href: '/', label: 'Главная', icon: 'home', section: 'home' },
  {
    href: '/#timeline-section',
    label: 'Проекты',
    icon: 'account-tree',
    section: 'projects',
  },
  { href: '/#about', label: 'Обо мне', icon: 'person', section: 'about' },
];

export interface VerticalDockProps {
  /** Если задан — над основными пунктами рендерится «Назад» с разделителем (страница проекта). */
  backHref?: string;
}

/**
 * `VerticalDock` — вертикальная плавающая стеклянная капсула навигации для
 * десктопа (design.md §7, §11.4; OpenSpec
 * `openspec/changes/adopt-kinetic-portfolio-layout/specs/navigation-shell/spec.md`
 * — «Компонент VerticalDock из десктопного макета», «Связь навигации с
 * секциями страницы»; макет `.stitch/extracted/report-home.md` §4.1).
 *
 * Контракт:
 * - клиентский виджет (`'use client'`): читает активный раздел
 *   (`useActiveSection`) и видимость шторки настроек (`useSettingsSheet`) из
 *   `shared/model/app-state`; хук `features/nav` здесь не используется, так
 *   как он монтируется один раз на страницу;
 * - корень — `<nav aria-label="Основная навигация">` с `hidden md:flex`:
 *   ниже брейкпоинта `md` док не отображается (там работает `BottomNavBar`);
 * - на странице проекта (`backHref` задан) первым рендерится пункт «Назад»
 *   (`arrow-back`) и декоративный разделитель `aria-hidden`; пункта
 *   «Back to Top» нет никогда;
 * - активность пункта определяется сравнением `activeSection` с секцией
 *   пункта; `aria-current="page"`, залитая иконка и масштаб 1.1 приходят из
 *   молекулы `NavItem` (`variant="dock"`, `tooltip`);
 * - кнопка настроек — локальный `<button type="button">`, потому что
 *   `NavItem` не пробрасывает `aria-expanded`/`aria-haspopup`; её классы
 *   повторяют неактивный `dock`-вариант молекулы плюс focus-ring, а тултип
 *   «Настройки» — ту же разметку `group-hover`. Расширение `NavItem` этими
 *   ARIA-атрибутами — кандидат на будущее в `packages/ui`;
 * - `next/link`, локальные URL помимо `DOCK_ITEMS`, `data-testid`,
 *   собственные эффекты/состояние и `useMemo` в виджете отсутствуют.
 */
export function VerticalDock({ backHref }: VerticalDockProps) {
  const { activeSection } = useActiveSection();
  const { isSettingsOpen, toggleSettings } = useSettingsSheet();

  return (
    <nav
      aria-label="Основная навигация"
      className="hidden md:flex bg-surface/40 backdrop-blur-xl fixed right-6 top-1/2 -translate-y-1/2 w-16 rounded-full border border-white/10 shadow-glow-cyan flex-col items-center py-6 gap-4 z-50"
    >
      {backHref ? (
        <>
          <NavItem
            variant="dock"
            tooltip
            icon="arrow-back"
            label="Назад"
            href={backHref}
          />
          <span aria-hidden="true" className="h-px w-8 bg-white/10" />
        </>
      ) : null}

      {DOCK_ITEMS.map(({ href, label, icon, section }) => (
        <NavItem
          key={href}
          variant="dock"
          tooltip
          icon={icon}
          label={label}
          href={href}
          active={activeSection === section}
        />
      ))}

      {/*
        Кнопка настроек рендерится локально: `NavItem` не пробрасывает
        `aria-expanded`/`aria-haspopup`, а шторка настроек требует
        `aria-expanded="true"` на триггере. Классы повторяют неактивный
        `dock`-вариант молекулы; расширение `NavItem` — кандидат на будущее
        в `packages/ui`.
      */}
      <button
        type="button"
        aria-label="Настройки"
        aria-expanded={isSettingsOpen}
        aria-haspopup="dialog"
        onClick={toggleSettings}
        className="group relative inline-flex items-center justify-center p-3 rounded-full border border-transparent text-on-surface-variant hover:border-primary/30 hover:scale-105 transition-transform focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:outline-none"
      >
        <Icon name="settings" />
        <span className="pointer-events-none absolute top-1/2 right-full mr-3 -translate-y-1/2 rounded bg-surface-container-high px-2 py-1 text-label-caps whitespace-nowrap text-on-surface opacity-0 transition-opacity group-hover:opacity-100">
          Настройки
        </span>
      </button>
    </nav>
  );
}
